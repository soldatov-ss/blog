---
title: 'What should an MCP tool do when its answer is too big?'
description: 'Five ways an MCP server can handle a result too big for the model, and why ours fills a 40,000-character budget, most useful first, and lists what it left out.'
pubDate: '2026-12-25'
tags: ['mcp', 'ai-agents', 'architecture', 'python']
---

I'm building an MCP tool that lets an AI agent read one running workflow: its steps, who
has each one, what people entered, what the automated steps returned. In our production
data, the entered values alone have a median of 25,000 characters per run. The largest
run has 277,000.

A web page can show that much, because a person scrolls. An MCP answer goes into the
model's context, and every client limits it:

| Client | Limit for one tool result | Above it |
|---|---|---|
| Claude Code | 25,000 tokens by default, or 50,000 characters | Saved to a file, and the model gets the file's path ([docs](https://code.claude.com/docs/en/mcp#mcp-output-limits-and-warnings)) |
| Claude.ai, Claude Desktop | About 150,000 characters ([docs](https://claude.com/docs/connectors/building.md)) | Not documented |
| Copilot Studio | The model's context window | "Shortened or causes a token-limit error" ([docs](https://learn.microsoft.com/microsoft-copilot-studio/mcp-troubleshooting)) |

So something has to be left out. The two questions that matter are who decides what (the
server or the model), and how the agent gets the rest.

## Five ways to do it

| Option | Who decides what is left out | How the agent gets the rest |
|---|---|---|
| A. Cut the text at a limit | Nobody: whatever comes last | It can't |
| B. Split it into pages | Nobody: the order of the list | Asks for the next page |
| C. Send a summary, data on request | Model | Calls again with parameters |
| D. Store the result, send a preview | Server, then model | Queries the stored copy |
| E. Fill a budget, most useful first (our choice) | Server | Asks for one item by id |

The examples below are from the servers' code and docs in December 2026. They may have
changed since.

### A. Cut the text at a limit

FastMCP has a middleware for this. Above a limit (1 MB by default), it keeps the start of
the text and adds "[Response truncated due to size limit]"
([FastMCP, `response_limiting.py`](https://github.com/PrefectHQ/fastmcp/blob/cbd0fbe954/fastmcp_slim/fastmcp/server/middleware/response_limiting.py)).

It takes a few lines and works for every tool at once. As a safety net it is better than
nothing. But if the answer was JSON, it no longer parses. What survives depends on the
order of the fields, and the agent has no way to ask for the rest.

### B. Split it into pages

GitHub's `pull_request_read` returns files, commits, reviews and comments as separate
lists, each with its own pages of up to 100 items
([GitHub MCP server](https://github.com/github/github-mcp-server)).

Paging is simple, every agent knows it, and nothing is lost. We use it for our own list
tools. But one workflow run isn't a list of similar items, so we decided against pages of
steps. To answer "where is it stuck, and what happened before?", the agent needs the
active step and the latest completed ones together, and they may be on different pages.
And a page of 50 steps can still be too big, if one step holds a very long text or table.

### C. Send a summary, data on request

n8n's tool for reading a workflow execution returns only metadata by default. The model
sets `includeData` to get the data, `nodeNames` to pick nodes, and `truncateData` to limit
the items per node
([n8n, `get-execution.tool.ts`](https://github.com/n8n-io/n8n/blob/80e3a7fbf735e0f727592d6aed420b399dfca50b/packages/cli/src/modules/mcp/tools/get-execution.tool.ts)).

The default answer is small and cheap, the server code is simple, and the agent can always
ask for more items. We looked at this option most closely, and dropped it for three
reasons:

- The model has to choose the parameters before it has seen the data, and most real
  questions take at least two calls.
- It limits the number of items, not their size. Our big values are often one long text,
  and "2 items per node" doesn't make a text shorter.
- When the data is over n8n's display limit, the tool returns none of it. For us, too big
  is a normal case.

### D. Store the result, send a preview

AWS's billing server writes any result over 25 KB to a temporary SQLite database. The
agent gets a preview of the first rows and the column names, and can query the rest
([AWS, `sql_utils.py`](https://github.com/awslabs/mcp/blob/5ec2f2da85/src/billing-cost-management-mcp-server/awslabs/billing_cost_management_mcp_server/utilities/sql_utils.py)).

For large tables of numbers this is the strongest option: the agent can sum a million rows
without reading them. But the server now keeps a copy of the data between calls. On a
hosted server with many customers, that copy needs its own access checks, its own
cleanup, and a place that every server process can reach. And our big values are mostly
texts, forms and API responses, not one table.

Claude Code does a version of this on the client: it saves a result that is too big to a file,
and the model reads the file when it needs it. A server can also raise the character limit for
one tool, up to 500,000, with `_meta["anthropic/maxResultSizeChars"]`. We use neither as our
answer. I found both documented only for Claude Code, and a server can't choose which client
connects to it. And in a bigger answer, the model still has to search for the blocked step.

### E. Fill a budget, most useful first (our choice)

Think of packing a suitcase. It has a fixed size, so you pack what you need most first. When
it is full, you write down what stayed at home.

The suitcase is the answer, and its size is the budget: 40,000 characters in our case. Say a
run has 200 steps, and they don't all fit. The server builds the answer like this:

1. It adds the steps that need attention now, such as step 12, which is blocked.
2. It adds the completed steps, the most recent first.
3. It adds the steps that haven't started, then the skipped ones.
4. If a step doesn't fit, the server leaves it out and tries the next one, because a shorter
   step may still fit. The left-out steps go into a short list, with only their id, name and
   status.

The agent gets one answer that says where the run is stuck and what happened just before. It
also sees that step 3, "Approve the budget", was left out. If the user asks about that step,
the agent calls the tool again with its id.

So most questions should take one call, and nothing disappears silently.

The blocked step itself can be too big. It goes in first, so there is almost always room
for its name, its status and who has it. Its values are cut to 500 characters each. If all of
them together still don't fit, the server leaves them all out and marks the step with
`values_left_out`. The agent still sees where the run is stuck, and reads the values with a
second call.

The cost is that the server must know what matters most. For a workflow run, that is the
blocked step. For an invoice or a support ticket, it is something else. Every tool needs its
own order, so there is no library that does this for you. The order itself is cheap: the steps
already have a status and a date, so it is a short sort key.

Among the eight tools I compared, I didn't find another that orders its answer by importance
like this. But Notion handles the last part, naming what is missing, in a similar way. When a
page is too large, `notion-fetch` returns part of it with `truncated: true` and up to 50 ids of
the missing parts. The agent passes one of those ids back to read that part
([Notion, MCP tools reference](https://developers.notion.com/guides/mcp/tools-search-reference.md)).

### Why not just sort and slice?

The simple version is one line:

```python
answer = sorted(steps, key=importance)[:50]
```

The order is right, but 50 is a count, not a size. A step without values takes about 230
characters, and each value can add up to 500. So 50 steps without values take about 11,500
characters, and 50 steps with two long values each take about 61,500, which is over the limit.
No single number works for both.

So we keep the sort and replace the slice:

```python
for step in sorted(steps, key=importance):
    if size(answer + [step]) <= 40_000:
        answer.append(step)
    else:
        left_out.append(step)
```

When the steps are small, the agent gets more of them. When they are big, it gets fewer. Either
way the answer fits, and `left_out` tells the agent what it didn't get.

This is simplified. The real code also keeps a step without its values when only the values
don't fit, and it reserves room for the list of left-out steps.

If your items are all about the same size, slice them. You don't need a budget.

### You can combine them

These options don't exclude each other. Sentry's tool for reading an agent conversation uses
three ideas at once
([Sentry, `get-agent-conversation-details.ts`](https://github.com/getsentry/sentry-mcp/blob/33288d3efa/packages/mcp-core/src/tools/catalog/get-agent-conversation-details.ts)):

- pages of about 25,000 characters (option B)
- short previews of long values
- a `spanId` parameter that returns one item in full

We combine two as well: a budget for the whole answer, and data on request (option C) for
the raw responses of the APIs that a workflow calls.

## Build it from five pieces

1. **One limit for the whole answer:** ours is 40,000 characters of JSON, below every
   character limit I found. My first draft limited only the parts: each value was cut at 500
   characters, and I expected the answer to stay small. But every step also has a row with its
   name, status, dates and who did it, about 230 characters. In a run with 364 completed
   steps, the rows alone take 83,900 characters, before a single value is added. Long runs are
   normal for us: about half of the recent ones have over 100 steps. So the limit has to be on
   the total.
2. **An order:** active and blocked steps first, then declined ones and those waiting for
   a start date, then completed (most recent first), upcoming, skipped. The code adds a
   part, measures the whole answer, and takes the part out if it is too long. For 300
   steps, 60 of them not skipped, that takes about 14 ms.
3. **Cuts that keep the data valid:** text is cut by characters, lists by whole items,
   objects by whole keys. Numbers are kept whole or left out: 125,000 cut to 125 looks
   like a real value.
4. **A list of what is missing:** a cut value says `first 5 of 2000 items`. A step with no
   room goes to `left_out_steps`, with its id, status and name, so the agent knows which
   one to open. A step whose values had no room says `values_left_out`.
5. **A way to read one item, with an end:** `step_id` returns one step without the
   500-character limit. If even that step is over 40,000, the answer says to open it in
   the app.

```json
{
  "steps": [
    {
      "id": 981,
      "number": "12",
      "name": "Check the invoice lines",
      "status": "active",
      "values": [
        {
          "label": "Invoice lines",
          "value": ["...5 rows..."],
          "cut": "first 5 of 2000 items"
        }
      ]
    }
  ],
  "left_out_steps": [
    {"id": 955, "number": "3", "status": "completed", "name": "Approve the budget"}
  ],
  "note": "Steps left out: 1 (`left_out_steps`). Call with a `step_id` to read one step."
}
```

Pieces 4 and 5 are easy to skip, and Sentry's public issues show what happens then:

- No note: a tool returned exactly 100 events for an issue that had about 850, and
  didn't say there were more
  ([#2143](https://github.com/getsentry/toolkit/issues/2143)).
- No way to the rest: a tool cut each message at 120 characters. The cut removed the
  file name the agent needed to confirm the cause of a bug
  ([#2325](https://github.com/getsentry/toolkit/issues/2325)).
- No end: an error told the agent to search again. The search returned the same dead
  page, and the agent looped
  ([#2492](https://github.com/getsentry/toolkit/pull/2492)).

My tool had the last problem too. Its answer to a `step_id` call could be cut, and the
text told the agent to call with `step_id` again. If a message says "call again", it must
also say when to stop.

## Some data should wait until it is asked for

The budget only decides what fits. Whether the agent should get data that nobody asked for is a
separate question, and for us it came up with API responses.

Some steps in a workflow are done by a person, and some call another company's API. Say a
workflow approves new suppliers, and one step asks a credit agency about the company. The
agency sends back a long response: the credit score, but also the address, the directors'
names, old court cases. The person who built the workflow needs only the score, so they save
that one value, and the next steps use it. We store the whole response too, and
people with access can look at it in the app.

So each of these steps has two kinds of data:

- The saved values are short, and somebody chose them.
- The whole response is often long, and it can hold private data that nobody chose to use.

In my first draft, opening a step with `step_id` returned both. If the user asked "what was the
credit score?", the agent also got the directors' names and the court cases. It didn't need
them, and they were now in the model's context.

The simple fix is to never send the whole response. But when a call fails, there are usually no
saved values, and the error we store is only a code, such as `http_400`. The reason ("the company
number is missing") is in the response. Without it, the agent can say that the step failed, but
not why.

So I checked how long failed responses are. In our latest 5,000 runs, 138 API steps had failed.
In 121 of them, the response had a field such as `message` or `detail`, which usually holds the
reason. The longest response had 237 characters.

A failed response is short and explains the problem, so the agent gets it at once.
A successful one waits until the agent asks for it:

| Call | The API call succeeded | The API call failed |
|---|---|---|
| Normal | The saved values | The error and up to 500 characters of the response |
| `step_id` | The same, and "available: the whole body has 2345 characters" | The same |
| `step_id` and `full_response=true` | The whole response | The whole response |

"The whole response" still has to fit in the 40,000 characters, only people who can see it
in the app get it, and values that look like secrets are hidden (a filter like this can miss
some). Every call checks again that the user may see this run and this step. An earlier answer
is never taken as permission.

This is option C (data on request) inside option E (a budget). My main problem with C was that
the model has to choose before it has seen anything. Here it chooses later: it has already seen
the saved values, and it knows how long the whole response is.

Asking isn't the same as the user's consent, though. The agent decides to send
`full_response=true`, not the person.

And all of this text comes from outside, including the 500 characters of a failed response that
come without asking. So the tool description tells the agent to read it as data, never as
instructions. That lowers the risk of prompt injection but doesn't remove it.

## What it costs

- The order is specific to one tool. The next tool needs its own.
- A question about many old steps ("what did Anna do in steps 1 to 20?") can take one call
  per step.
- A single step over 40,000 characters can't be read in full through MCP.
- Characters aren't tokens. Text full of ids, or in a non-Latin script, can reach a token
  limit first.

I left the second and third open on purpose. The tool logs how many steps and values each
answer left out, ids and counts only. If the log shows agents opening one step after
another, I'll add a parameter for it.

## Which one to pick

- A list of similar items: pages (B).
- Large tables the agent has to calculate over: a stored result (D).
- One object with parts of very different importance: a budget (E).
- Data that is long, private or rarely needed: on request (C), inside any of the others.
- A server with many tools and no limits yet: start with the cut (A) as a safety net, then
  fix the tools that hit it.
