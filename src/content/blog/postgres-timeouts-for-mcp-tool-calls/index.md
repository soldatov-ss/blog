---
title: 'Stop the query, not just the wait'
description: 'MCP clients stop waiting after 60 seconds, but a sync Django query keeps running. Per-call Postgres timeouts stop the query itself within 30 seconds.'
pubDate: '2026-12-09'
tags: ['mcp', 'ai-agents', 'postgresql', 'django']
---

An MCP client waits a limited time for a tool call. The official TypeScript SDK gives up
after 60 seconds by default
([`DEFAULT_REQUEST_TIMEOUT_MSEC`](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/packages/core-internal/src/shared/protocol.ts)).

Our Django app gives every database query up to 5 minutes. We set that limit long before
we had an MCP server, to stop runaway queries. So a stuck tool call went like this:

1. The agent calls a tool. Its query waits on a lock, or misses an index.
2. After about a minute, the client stops waiting.
3. The agent gets no error it can act on. It can't tell whether to retry or give up.
4. On the server, the query keeps running for up to 5 minutes, but nobody waits for the
   result.

We needed a limit that fires while the agent is still waiting, and that stops the query
itself.

## A timeout in Python doesn't stop sync work

The first idea is a timeout around the tool call. FastMCP has one: `@tool(timeout=30)`.
It runs the tool under `anyio.fail_after`. An async tool stops at its next `await`. With
an async database driver, the query stops too: psycopg's async connection asks Postgres
to cancel the query when its task is cancelled
([psycopg, `connection_async.py`](https://github.com/psycopg/psycopg/blob/3.3.9/psycopg/psycopg/connection_async.py)).
A sync tool runs in a worker thread, and Python can't stop a thread from the outside. So
FastMCP waits for the thread to finish, then throws the result away. Its own code says
so: "Worker threads shield cancellation until they finish. Reject their result if
execution outlasted the deadline."
([FastMCP, `function_tool.py`](https://github.com/PrefectHQ/fastmcp/blob/5001be5389917e06610e4b1e02db426d6b033b63/fastmcp_slim/fastmcp/tools/function_tool.py#L470-L500)).

A timeout at the HTTP layer has the same problem. When the client disconnects, Django
stops only async views. A sync view keeps its query running
([Django, Handling disconnects](https://docs.djangoproject.com/en/5.2/topics/async/#handling-disconnects)).

Django ORM code is sync. Whatever Python does, the query keeps running inside Postgres.
Only Postgres can stop it. It has two settings for this: `statement_timeout` limits how
long a query runs, and `lock_timeout` limits how long it waits for a lock
([PostgreSQL, Client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html)).
When either one fires, Postgres cancels the query, and the tool's thread gets the error
at once.

## What other MCP servers do

In December 2026 we read the code of seven open-source MCP projects. They may have
changed since.

| Project | Time limit on a tool call |
|---|---|
| [FastMCP](https://github.com/PrefectHQ/fastmcp) | Optional per tool. Doesn't stop a sync tool |
| [Official Python SDK](https://github.com/modelcontextprotocol/python-sdk) | None on the server. A PR adding one was closed unmerged ([#1685](https://github.com/modelcontextprotocol/python-sdk/pull/1685)) |
| [Postgres MCP Pro](https://github.com/crystaldba/postgres-mcp) | 30 s `asyncio.timeout` around the query, only in its restricted mode. Its tools are async, so psycopg then cancels the query in Postgres |
| [n8n-mcp](https://github.com/czlonkowski/n8n-mcp) | 30 s on the HTTP client that calls the n8n API |
| [Supabase MCP](https://github.com/supabase-community/supabase-mcp) | None of its own. Its SQL tool doesn't turn on the API's per-query timeout, so only the timeouts set on the database role or server apply |
| [Sentry MCP](https://github.com/getsentry/sentry-mcp) | None on its own API calls. It relies on the client to cancel, and on Cloudflare's limits |
| [GitHub MCP server](https://github.com/github/github-mcp-server) | None |

Only Postgres MCP Pro stops the query itself, and only because its code is async. None
of them sets `statement_timeout` per tool call. None gives lock waits their own, shorter
limit. Where a limit exists, it is on the tool, the driver, the HTTP client or the
platform.

## The numbers

- **30 seconds per query.** In 30 days of logs, the slowest tool call took 47 seconds,
  on an older release. Our slowest metrics query today runs in under a second. So the
  limit fires only when something is wrong: a lock, a missing index, or a database under
  load. 10 seconds would also fit the data. We chose 30 to leave room for larger
  workspaces. It is still well under the client's 60.
- **5 seconds per lock wait.** We picked this number; we didn't measure it. If a tool
  waits more than a few seconds for a lock, it should fail fast so the agent can retry.
  Otherwise it hangs until the client gives up.

The rest of the app keeps its 5 minutes.

## A timeout for one group of requests

Postgres sets a timeout for a whole session or for one transaction. Django sets it per
database alias, in `OPTIONS`. Neither lets us say "only for MCP tool calls". We looked at
these options:

| Option | Verdict |
|---|---|
| A separate database alias with its own `OPTIONS` | `transaction.atomic()` without `using=` still goes to `default`, so one call's work runs on two connections |
| A Postgres role with `ALTER ROLE ... SET statement_timeout` | Django's own suggestion ([#24777](https://code.djangoproject.com/ticket/24777), closed as wontfix). Same two-connection problem. Also, `-c` startup options override role settings ([PostgreSQL, Setting parameters](https://www.postgresql.org/docs/current/config-setting.html)) |
| Wrap the whole call in a transaction and use `SET LOCAL` | Can't leak. But a tool that writes would commit only at the end of the call, and a timeout would roll back everything |
| `SET LOCAL` around the queries you expect to be slow | Misses the slow queries and lock waits nobody expected |
| Session `SET` at the start of the call, `RESET` at the end | **Our choice.** Covers every query and every lock wait |

django-pgactivity uses the same session setting in its `timeout()`
([docs](https://django-pgactivity.readthedocs.io/en/1.4.1/timeout/)). The risk is a
leak: if the `RESET` doesn't run, the next request on that connection also gets 30
seconds. In our app that can't happen. `CONN_MAX_AGE` is 0, so every request closes its
connection.

## Where the code sits

We also had to choose where the code runs:

| Where | Verdict |
|---|---|
| A wrapper around each tool function | **Our choice.** We already wrap every tool to turn its errors into advice for the agent, so the timeout goes there too. Later it also lets us give one tool a different limit |
| A decorator on the MCP view in `urls.py` | Works just as well. It covers the whole request, including the token check. A good place for it if the tool wrapper ever goes away |
| Middleware | No. It runs on every request in the app, so it must check the path to act on one URL. A view decorator does the same without the check |

## The code

Two details matter.

1. **Set it on a connection's first query, not at the start of the call.** A tool call
   can read from the main database and from a read replica. We use Django's
   `connection.execute_wrapper`
   ([docs](https://docs.djangoproject.com/en/5.2/topics/db/instrumentation/)) to run the
   `SET` just before a connection's first query. So a tool that never reads the replica
   never opens a connection to it. If the replica is down, tools that don't use it still
   work.
2. **Skip the `RESET` in a failed transaction.** Postgres refuses every command there,
   and the rollback undoes the setting anyway.

```python
@contextmanager
def timeouts():
    limited = []

    def limit(execute, sql, params, many, context):
        connection = context["connection"]
        if connection not in limited:
            limited.append(connection)
            # The raw driver connection, so this query skips the wrapper.
            connection.connection.execute(
                "SELECT set_config('statement_timeout', %s, false),"
                " set_config('lock_timeout', %s, false)",
                ["30s", "5s"],
            )
        return execute(sql, params, many, context)

    with ExitStack() as stack:
        for alias in ["default", "read-replica"]:
            stack.enter_context(connections[alias].execute_wrapper(limit))
        try:
            yield
        finally:
            for connection in limited:
                reset(connection)  # RESET both, unless the transaction failed
```

## What a timeout does to a write

A timeout can stop a tool call at any query, even in the middle of a write. Our tool that
starts a workflow run does all its writes in one `transaction.atomic()`. There are two
cases:

- **The timeout fires during the write.** Postgres cancels the query, and Django rolls
  back the whole transaction: the run, its steps, everything. Events, websocket messages
  and background tasks are queued with `transaction.on_commit`, so the rollback drops
  them too. Nothing is left half done.
- **The timeout fires after the commit**, for example while building the reply. The run
  exists, but the agent gets an error and may retry. So the tool requires an idempotency
  key. A retry with the same key gets back the run that already started, and no second
  run starts.

So a timeout is safe for a write only when all three are true:

1. The write runs in one transaction.
2. Anything sent outside the database waits for the commit. A rollback can't undo an
   email or a call to another API.
3. A retry can't do the work twice, because the error can arrive after the commit.

Don't open a transaction in the timeout code to get rule 1. The code that writes should
open its own transaction. A transaction around the whole tool call would move every
commit to the end of the call.

## When this stops working

A session setting is safe only while each request has its own connection. PgBouncer in
transaction pooling mode breaks it: the next transaction can run on another server
connection ([PgBouncer features](https://www.pgbouncer.org/features.html)). The setting
also leaks when requests share connections (`CONN_MAX_AGE > 0`, or a pool). Then you
need `SET LOCAL` inside a transaction around each query instead.

So check your setup before you copy this. We checked our infrastructure code: the app
connects straight to the database, with no pooler in between.

## What the agent hears

Now a stuck tool call fails within 30 seconds, while the client is still waiting. The
database is free again at once, and the agent gets an error in time. The next article is
about what that error should say, so the agent knows whether to retry.
