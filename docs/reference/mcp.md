# MCP server

`intent mcp [DIR]` serves sixteen tools over standard input and output.
Each command except `mcp` and `portal` has a corresponding tool.
For host configuration see [Install Intent](../how-to/install.md#connect-an-mcp-host).
The [MCP contract](../../spec/presentation.md#mcp) defines the protocol.

## Each call is one command

- **A tool is a command of the same name.** Its parameters are the command's
  arguments and options, and its result's text is exactly what the command
  prints, closing limits included.
- **Each call reads the files anew.** The server starts from `DIR`, or the
  working directory. It looks for the project there and above it on each
  call that needs one. An edit to `intent/` shows in the next call.
- **Relative paths resolve against the server's folder**, as a command's
  resolve against the working directory.
- **`more` continues an answer** as `--more` does.

See [Commands](commands.md) for each operation and the [project contract](../../spec/project.md#operations) for shared rules.

## Tool results

A tool returns the command's text in a single item.

```json
{"content": [{"type": "text", "text": "<what the command prints>"}], "isError": false}
```

- A refusal (exit 2) sets `isError` to `true`. Arguments outside the input
  schema give such a result with the code `ARGS`.
- Findings (exit 1) leave `isError` `false`. Read the text before going on.
  For example, `FORM_CHECKS_CHANGED` means nothing was kept and a new
  [form](commands.md#report) is needed.
- If the server itself fails to answer a call, the client gets the JSON-RPC
  error `-32603`. The server goes on to the next message.

## The tools

`tools/list` returns the tools in this order.

| Tool | Parameters | Required | The command |
| --- | --- | --- | --- |
| `fetch` | `args` (array), `base` (string), `more` (string) | none | `intent fetch [ARG]... [--base REV] [--more TOKEN]` |
| `search` | `words` (array, at least one), `more` (string) | `words` | `intent search WORDS... [--more TOKEN]` |
| `read` | `ids` (array, at least one) | `ids` | `intent read ID...` |
| `checks` | `paths` (array), `base` (string), `judge` (string), `list` (boolean) | none | `intent checks [PATH]... [--base REV] [--list \| --judge CHECK-ID]` |
| `report` | `form` (string) | none | `intent report [FORM]` |
| `start` | `codeRoot` (array) | none | `intent start [--code-root PATH]...` |
| `create` | `layer`, `title`, `path` (strings) | `layer` | `intent create LAYER TITLE...` or `intent create description PATH` |
| `validate` | none | none | `intent validate` |
| `review` | `base` (string) | none | `intent review [--base REV]` |
| `gaps` | none | none | `intent gaps` |
| `drift` | `ids` (array) | none | `intent drift [ID]...` |
| `stamp` | `ids` (array, at least one) | `ids` | `intent stamp ID...` |
| `follow` | none | none | `intent follow` |
| `reports` | `check`, `record`, `path`, `since` (strings) | none | `intent reports [--check ID] [--record ID] [--path PATH] [--since DATE]` |
| `adopt` | `dir` (string), `applies` (array) | `dir` | `intent adopt DIR [--applies GLOB]...` |
| `guide` | `topic` (string) | none | `intent guide [TOPIC]` |

**How parameters map to the command line.**

- `args`, `words`, `ids` and `paths` are positional. Each element is one
  argument, even when it holds spaces. `form`, `dir` and `topic` each give
  their command's one positional argument.
- [Create](commands.md#create) takes `layer` first. Give `description` a
  `path` and `behavior`, `assurance` or `blueprint` a `title` in one string.
  Giving one of those layers the wrong parameter is `ARGS`.
- `codeRoot` is `--code-root`. Other options take their own name, including
  `path` on `reports`, which is `--path`.
- For [Checks](commands.md#checks), `"list": true` supplies `--list` and
  writes nothing, even to the index. `false` omits the flag. Give `judge`
  a Check ID for the material to hand a judge. Combining it with
  `"list": true` gives `ARGS`. With neither flag and at least one changed
  path, `checks` starts a fresh form and leaves earlier forms intact.
- `report` keeps a separate final snapshot. A form with a kept report
  of the same name stays on disk and drops out of the pending list.
  For `FORM_HEADER`, request a fresh form with `checks` and apply the
  Checks again. For `FORM_EDITED`, read the newer answers before retrying.
  After success, use a fresh form for a correction.

**Input schemas** take an object with no extra properties. Each parameter
is a string, a boolean or an array of strings, with `"minItems": 1` where
at least one is needed. Only required parameters appear in `required`.
There are no enums. An unknown `layer` or `topic` gets the command's own
refusal. No property has a description and no tool has a `title` or an
`outputSchema`.

Here is `checks` as `tools/list` gives it.

```json
{
  "name": "checks",
  "description": "Select Checks for a change and explain how to apply them. Use list=true to inspect without writes, or pass a Check ID in judge for independent review. Otherwise create a fresh report form.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "paths": {"type": "array", "items": {"type": "string"}},
      "base": {"type": "string"},
      "judge": {"type": "string"},
      "list": {"type": "boolean"}
    },
    "additionalProperties": false
  }
}
```

This call inspects the Checks for one path. The result is abridged.

```json
{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "checks", "arguments": {"paths": ["src/reminders/snooze.js"], "list": true}}}
```

```json
{"jsonrpc": "2.0", "id": 3, "result": {"content": [{"type": "text", "text": "[...]\nNo form was written. To start one: intent checks src/reminders/snooze.js\n[...]"}], "isError": false}}
```

## Transport

- Messages are JSON-RPC 2.0, one JSON object per line, UTF-8, with no LF
  inside a message.
- The server writes nothing but messages to standard output.
- It answers every request that has an `id`, and no notification.
- It handles requests one at a time, in the order they arrive, and runs until
  its input ends.
- It sends no notification and makes no request of the client.

## Protocol revisions

The server supports `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26`
and `2024-11-05`, and serves both ways a client may open.

### With a handshake: 2025-11-25 and earlier

The client sends `initialize`. Its result holds four members.

- `protocolVersion` is the version the client asked for when it is one
  of the four, and `2025-11-25` otherwise.
- `capabilities` is `{"tools": {}}`.
- `serverInfo` is `{"name": "intent", "version": <the package version>}`.
- `instructions` is the text `intent` alone prints in the server's folder.

`notifications/initialized` is accepted and needs no answer.

```json
{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "probe", "version": "1"}}}
```

### Per request: 2026-07-28

A request whose `params._meta` holds `io.modelcontextprotocol/protocolVersion`
is served on its own, by that version, with no handshake.

- It must also hold `io.modelcontextprotocol/clientCapabilities`, or it is
  the error `-32602`.
- A version the server does not support is the error `-32022`, with `data`
  holding `supported` (the five revisions, newest first) and `requested`.
- Every result holds `resultType` `"complete"`, and `_meta` holding
  `io.modelcontextprotocol/serverInfo`, `{"name": "intent", "version": <the
  package version>}`.
- `server/discover` returns `supportedVersions` (the five revisions, newest
  first), `capabilities` `{"tools": {}}` and `instructions`.
- The results of `server/discover` and `tools/list` also hold `ttlMs`
  `3600000` and `cacheScope` `"public"`, since neither changes while the
  server runs.

```json
{"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "gaps", "arguments": {}, "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}}}
```

### Both ways

- `ping` returns an empty result.
- `tools/list` returns every tool, in the order above, with no `nextCursor`.
- `tools/call` runs one tool.

| Error | When |
| --- | --- |
| `-32700` | a message that is not JSON |
| `-32600` | a message that is not a request |
| `-32601` | an unknown method |
| `-32602` | `params` is not an object, `tools/call` lacks a string `name` or names an unknown tool, or a per-request call lacks client capabilities |
| `-32603` | the server itself failed while answering a request |
| `-32022` | a per-request call for a version the server does not support |

See [Transport and protocol](../../spec/presentation.md#protocol) and
[The tools](../../spec/presentation.md#tools) for the full contract.
