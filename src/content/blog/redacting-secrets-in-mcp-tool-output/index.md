---
title: 'Whack-a-mole with secrets in an MCP answer'
description: "How I kept secrets out of an MCP tool's answers with name, shape and URL rules, why that list never ends, and why sending less beats hiding more."
pubDate: '2026-12-21'
tags: ['mcp', 'ai-agents', 'security', 'python']
---

I'm building an MCP tool that lets an AI agent read a running workflow: its steps, the
form answers, the results of automated steps. I'd just noticed the tool returned raw HTTP
response headers, `Set-Cookie` included. So I replaced them with a short allowlist of safe
headers, wrote a test, and thought the security part was done.

It wasn't. That fix was the first mole, and the smallest one.

## Wait, where does this answer go?

I hadn't thought this through. A web page shows data to one person, who is
signed in, looks at it, and closes the tab. An MCP tool's answer doesn't vanish like that.
It lands in the model's context, then in the chat history, maybe in a shared transcript,
and in the AI provider's logs. Anyone can copy it out of there.

So a value that's harmless on a screen can turn into a leak once it's in an answer. The
MCP specification says servers must "sanitize tool outputs"
([MCP spec, Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#security-considerations)).
It doesn't say how.

With that in mind, I looked at my tool's default answer again. Not the raw data, just the
short summary I'd designed to be helpful.

## The token hiding in plain sight

Workflows in our product call other companies' APIs all the time. A step makes the call
and saves values from the response under names, so later steps can use them. A very
common setup: step one logs in to a CRM and saves the access token, and step two uses that
token to fetch some data.

To my tool, a saved token looked just like a saved order number. So the default answer
returned both:

```json
{
  "success": true,
  "values": {
    "order_id": "A-1042",
    "crm_access_token": "eyJhbGciOi..."
  }
}
```

That second value is a working key to the CRM. Until it expires, whoever holds it can act
as the account that logged in. And my tool was about to put it into chat logs, on every
call. I caught this before the tool was released.

The fix looked obvious.

## Hide anything called "token"

My first rule was a one-liner. If a value's name contains `token`, replace the value with
`[hidden]`.

It turned out to be too broad and too narrow at the same time.

Too broad, because the word "token" shows up all over our data in a harmless
sense. Workflows that call AI models save usage counts like `total tokens` and
`prompt tokens`. Hide those and you've hidden a number nobody would ever steal. A second
candidate word, `auth`, had the same problem: it matches `author`.

So the pattern got pickier:

```python
SECRET_NAME = re.compile(
    r"token(?!s)|(access|refresh|id)[_-]?tokens"
    r"|secret|password|api[_-]?key|credential"
    r"|authorization|auth[_-]?key|auth(?![a-z])",
    re.IGNORECASE,
)
```

`token(?!s)` skips usage counts, and the second branch brings back real plurals like
`refresh_tokens`. `auth(?![a-z])` skips `author`, so `Authorization` and `AuthKey` need
their own branches. The real rule is longer (it also covers names like `cookie`,
`session` and `private_key`). It came from the names in my own data, not from a generic list
of suspicious words.

It was also too narrow, and that is the harder problem. A name is just a label someone
typed. If a user saves the token as `result1`, no name rule will ever catch it.

## Look at what it is, not what it's called

The way around that was to stop trusting labels and look at the values themselves. Lots of
secrets have a recognizable shape. A JWT starts with `eyJ` and has three dot-separated
parts. A private key starts with `-----BEGIN PRIVATE KEY-----`. An `Authorization` header
starts with `Bearer` or `Basic`. Many API keys carry a provider prefix, like `AKIA` for AWS
or `ghp_` for GitHub.

When I added a check for these shapes, it found more tokens than the name rule had. A
name tells you what someone called a value; a shape tells you
what it actually is.

One more case: APIs often return JSON inside a string field. A check that only reads
object keys walks right past it. So both checks parse those strings and look inside.

## Why not just use a library?

A list of secret shapes is exactly what secret scanners maintain, so the obvious question
was why I was writing my own. I looked at the usual tools, and none of them fit how this
check runs.

They're built to scan code and files and warn a person, who then takes a look. My check
runs inside a web request, on nested JSON, and has to return the same data with
`[hidden]` in the right places. A false alarm doesn't cost a person a glance; it silently
hides data from the agent.

The specifics settled it:

- detect-secrets, the main Python option, hasn't had a release since May 2024.
- TruffleHog checks each secret it finds by calling the provider's API. Here, that means
  sending a customer's token to one more service.
- Gitleaks is a Go program, not a Python library.
- Hosted scanners are one more company that would receive customer data.

Their rule lists were a different story. Gitleaks publishes its rules under the MIT
licence, and they cover provider formats I didn't have: Stripe keys, GitLab runner tokens,
Slack app tokens and more. So I copied the patterns, where Gitleaks had them, and not the
tool.

I didn't copy everything, though. Scanners also have generic rules for "a long
random-looking string" (an entropy check), and those match IDs, hashes and UUIDs as well
as keys. Here, a rule that is wrong that often hides ordinary data from the agent. So I
kept to prefixes and fixed shapes.

At this point it seemed safer to hide more.

## So why not hide everything?

Some response bodies aren't JSON at all: plain text, HTML, CSV. They have no keys, so a
name rule can't read them. The safe-sounding move was to hide every one of them.

But a response body is often the only place where the agent can see what an API actually
said. Hide it, and the agent can't answer a question like "what did the CRM send back?".

So before paying, I counted. Of about 90,000 response bodies from recent workflow runs,
28% weren't JSON. Almost all of
them came from successful calls, and not one looked like a secret. Hiding them would have
made the agent blind for more than a quarter of all responses, and protected nothing.

I went with a narrow rule instead. A text body gets hidden as a whole only when it
contains something like `access_token=...`, which is how some OAuth servers reply.

A filter that hides too much is not extra safety. It makes the tool worse and protects
nothing. Count first, then decide.

## Some URLs are keys

Then there were URLs. They don't have a secret name, and they
don't have a token shape. Some of them are still keys.

Take a signed download link from cloud storage. It looks like an ordinary URL, but one
query parameter (a signature, a temporary auth code) means anyone who has the link can
open the file without signing in. The whole URL is the credential.

Then there are flow trigger URLs. Automation services like Power Automate and Azure Logic
Apps give a flow a URL like this:

```
https://prod-12.westeurope.logic.azure.com/workflows/abc123/triggers/manual/paths/invoke?api-version=...&sv=1.0&sig=...
```

Send a request to it, and the flow starts. This one is worse than a file link: it doesn't
just reveal something, it lets anyone run the flow, with whatever input they like.

Both kinds carry a `sig=` parameter, because Azure Blob Storage file
links use one too. A rule that hides every `sig=` can't tell a file someone can read from
a flow someone can start. The path can: trigger URLs have `/triggers/` in them. So my
rule hides URLs by what they do, matched on the path, and not by which parameters happen
to appear in them.

## The UI sets the ceiling

All of this raised a broader question: how much should the agent see, anyway?

The answer that settled most debates was simple. The agent acts for a user, so it should
never get more than that user can see in the web app. If the web app shows a raw API
response only to an admin, the workflow lead, or the assignee, the tool has to make the
same check on the server before it sends one.

A ceiling isn't a target, though. The agent can get less than the UI shows, and for
tokens it does: they stay hidden from the agent no matter who's asking, because a copy in
a chat log is a new risk.

## How do I know it works?

A filter like this fails quietly both ways: a missed secret ends up in a chat log, and an
over-eager rule gives the agent worse answers. So every leak above got a test, and the
tests also check the other side: `total tokens`, `author` and "Basic plan" must stay
visible. Without that half, a rule that hides everything would pass.

Tests only cover the formats I thought of. The last check ran every shape rule against
the production sample, and no match turned out to be ordinary data. That covers what's in
the sample, and nothing more.

## The moles keep coming

At this point I had name rules, shape rules and URL rules, and the question was whether
the list would ever be complete.

Other projects' security advisories answered it. n8n-mcp, an open-source MCP server for
the n8n automation tool, cleans secrets out of its telemetry with name and pattern rules,
like mine. In October 2026 it published an advisory because some secrets still got
through: short API keys and signatures in query or header parameters, and secrets inside
JSON strings
([GHSA-rqgx-cvr7-hc6x](https://github.com/czlonkowski/n8n-mcp/security/advisories/GHSA-rqgx-cvr7-hc6x)).
The same advisory had a second leak: when an argument couldn't be parsed, the warning
written to the server's log included the start of the raw value. Neither leak reached an
agent. But the gaps were the same ones I'd just been closing, one at a time, and the log
leak is a reminder that a server's own logs are an output too. A project's advisories tell
you more than its docs: the docs say how things should work, and the advisories say where
they didn't.

So no, the list is never done. There's always another format.

The only defense that doesn't depend on a list is sending less. n8n itself offers a strict
version: an optional Enterprise setting that replaces each node's input and output with an
empty object. What stays is metadata (node names, status, timing, the workflow's
structure), and an error keeps only its type and HTTP status. Its docs are clear about the
limits, though: "It's not a backend access control", and stored data "stays as it is" in
the database
([n8n, Execution data redaction](https://docs.n8n.io/workflows/executions/execution-data-redaction/)).
It controls what people see, not what exists. A tool that never sends the data is a
stronger version of the same idea.

My design is less strict:

- The default answer says whether a step succeeded, gives a short error, and lists the
  saved values.
- The full response body comes only when the agent asks for one specific step. It goes
  through the same hiding, and keeps only a few safe headers.
- Text written by people outside the workspace is marked as untrusted.

Hiding by name, shape and URL then cleans up whatever is still sent. It's the second line
of defense, not the first.

## What no filter fixes

One problem sits outside all of this: prompt injection. An
agent that can read private data, reads text written by a stranger, and has some way to
send data out can be talked into leaking that data by the stranger's text
([Simon Willison, The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)).

Hiding secrets doesn't break that chain. It only leaves less to steal. Actions that change
data need their own guard: a person confirms them before they run.

## What I'd tell myself on day one

- Look at the default answer first. It's sent on every call, and it held the biggest leak.
- Build name rules from your own data, or they'll hide usage counts and authors.
- Check what a value is, not only what it's called.
- Copy a scanner's rule list, not the scanner, and skip its generic rules.
- Treat some URLs as keys, and sort them by what they do.
- Count before you add a rule, and before you reject one.
- Never send more than the UI shows. Sending less is fine.
- Treat your server's logs as an output too, especially when parsing fails.
- Send less first. Hide second. You'll never finish the hiding.

I started out thinking secret hiding was a feature I would ship once. It isn't: new
formats keep appearing. What helped most was sending less in the first place.
