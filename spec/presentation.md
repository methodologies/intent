# Presentation

The CLI and MCP server use the same operations and return the same text.
Each of the sixteen tools has a command with the same name. Drift and
Stamp have separate commands and tools. Two more commands, `mcp` and
`portal`, start servers. The [operation contracts](project.md#operations)
define what each operation reads, writes and returns.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="command-line"></a>

## The command line

From the model: M260–263.

```text
intent <command> [ARGUMENT]... [OPTION]...
```

**Arguments and options.** Mix options and positional arguments after
the command. Treat arguments starting with `--` as options until a
standalone `--`. All subsequent arguments are positional. Supply an
option's value as the next argument or after `=` in the same argument,
as in `--base main` or `--base=main`.

Refuse with `ARGS` for an unknown option, a missing value, a repeated
option other than `--code-root` or `--applies`, or an incorrect number of
positional arguments. The `checks --list` flag accepts no value. Reject
`--list=` even with an empty value. Reject `--list` with `--judge`.

**Help.** With `--help` anywhere after a command, print only that
command's synopsis, purpose, arguments, options and exit codes. For
exit 2, list the refusals specific to that command, including `no
intent/ found` only when the operation needs a project.

For `intent --help`, print `Usage: intent <command> [ARGUMENT]... [OPTION]...`,
a blank line, the lines of [the introduction](#intent-alone) from
`While writing code:` through `how` and a blank line. Give each command
a one-line description in the groups [below](#commands). End with
`Run intent <command> --help for details. To maintain records, run intent guide.`
Both help forms work outside a project.

**Output.** Everything a command prints goes to standard output, refusals
included, as UTF-8 with LF line endings and a final LF. Standard error is used
only when the program itself fails.

**Exit codes.**

| Code | Outcome | Meaning |
| --- | --- | --- |
| 0 | answer | it did what was asked |
| 1 | findings | `validate` found errors, `report` found problems or `follow` could not resolve a move |
| 2 | refused | the command could not proceed with the arguments, project, change or input supplied |
| 3 | none | the program failed and wrote the reason to standard error only. Any command can fail this way. |

Record errors alone never cause a reading command to exit 1 or 2.

<a id="intent-alone"></a>

### `intent` alone

From the model: M228–233.

Print these lines and exit 0. The final notice below depends on the project.

```text
Intent helps you understand and shape the software you build with coding agents.
While writing code:
  before   intent fetch <task words> <paths you expect to change>
  inspect  intent checks --list    see which Checks apply without writing a form
  after    intent checks           apply each Check and fill in the new form
           intent report <form>
  how      intent guide using
All commands: intent --help
```

When no project is found from the working directory, it adds the line
`No intent/ here or above: intent start creates it.`

<a id="commands"></a>

### The commands

From the model: M241–263.

Reading, for both kinds of work:

| Command | Operation | Arguments and options | Exits |
| --- | --- | --- | --- |
| `intent fetch [ARG]...` | Fetch | Mix paths, IDs and words. `--base REV` sets the base only without arguments. `--more TOKEN` continues an answer. | 0, 2 |
| `intent search WORDS...` | Search | `WORDS`: one or more; `--more TOKEN` | 0, 2 |
| `intent read ID...` | Read | `ID`: one or more record or Check IDs | 0, 2 |

Code work:

| Command | Operation | Arguments and options | Exits |
| --- | --- | --- | --- |
| `intent checks [PATH]...` | Checks for a change | Give explicit paths or let Git find them. `--base REV` applies only without paths. `--list` shows the selection and `--judge CHECK-ID` prepares a review. Neither writes a form. | 0, 2 |
| `intent report [FORM]` | Report | `FORM`: a form's name or the path of its file | 0, 1, 2 |

Intent work:

| Command | Operation | Arguments and options | Exits |
| --- | --- | --- | --- |
| `intent start` | Start | `--code-root PATH`: a file or folder holding code, repeatable | 0, 2 |
| `intent create LAYER TITLE...` | Create | `LAYER`: `behavior`, `assurance` or `blueprint`; `TITLE`: the rest of the arguments, joined with spaces | 0, 2 |
| `intent create description PATH` | Create | `PATH`: the file or folder the Description explains | 0, 2 |
| `intent validate` | Validate | none | 0, 1, 2 |
| `intent review` | Review | `--base REV` | 0, 2 |
| `intent gaps` | Gaps | none | 0, 2 |
| `intent drift [ID]...` | Drift | `ID`: record IDs; none means every record | 0, 2 |
| `intent stamp ID...` | Drift (Stamp) | `ID`: one or more record IDs | 0, 2 |
| `intent follow` | Follow | none | 0, 1, 2 |
| `intent reports` | Reports | `--check ID`, `--record ID`, `--path PATH`, `--since DATE` | 0, 2 |
| `intent adopt DIR` | Adopt | `DIR`: a Pack release folder; `--applies GLOB`, repeatable | 0, 2 |
| `intent guide [TOPIC]` | Guide | `TOPIC`: one of the topics [§guide](#guide) lists | 0, 2 |

The servers:

| Command | Arguments | Exits |
| --- | --- | --- |
| `intent mcp [DIR]` | `DIR`: the folder the server starts in; the working directory when absent | 0 when its input ends, 2 when `DIR` is not a folder |
| `intent portal [DIR]` | Find the project from `DIR` or the working directory. `--port PORT` defaults to a free port, as does `0`. `--base REV` sets the base for Review and Changed paths. | 0 when it is stopped, 2 as [portal.md](portal.md#serving) says |
| `intent portal --export OUT [DIR]` | `OUT`: the folder the pages are written to | 0, 2 as [portal.md](portal.md#export) says |

An unknown command is refused with `ARGS`, naming `intent --help`. A command
that needs a project and finds none is refused with `NO_PROJECT`.

<a id="answers"></a>

## Answers

From the model: M21–28, M203–208, M265–267.

**Layout.** Print labels flush left, with a trailing `:` except on the
five Fetch group names. Indent each item two spaces and its details
further. For whole records in Fetch and Read, use a line holding `---`
as the separator and preserve the record's original text as specified
by the operation.

**Order.** Open with the count alone or, for a write, the result of the
write. Follow with the items and their reasons, any next actions, then
the limits. Separate these parts with an empty line.

**Counts.** Use the singular only for 1. Write `1 record`, `0 records`
or `2 Checks`. Match the verb to a single count, as in `1 Check bears`
and `2 Checks bear`.

**Commands to run.** A command that an answer or a form gives to run is
written so that a POSIX shell runs it as printed. Each value in it that
Intent did not make, such as a path, an argument as given, the name of a
form file or the project root, is written as it is when it holds only `A` to
`Z`, `a` to `z`, `0` to `9` and `_ . / : @ % + = , -`, and otherwise in
single quotes with each `'` written `'\''`. IDs, commits and the names Checks
for a change gives its forms hold only those characters, so they are always
written as they are. A value that begins with `--` and stands where the
command takes an argument is written after an argument `--`, with every
option of the command before it, so that the command reads it as an argument
and not as an option: `intent create description -- --x.js`,
`intent fetch --more <token> -- --x.js`.

**The closing limits.** Answers close with the limits that apply, in this
order and with exactly these labels:

- `May be out of date:` each record of the answer whose drift is not empty,
  as `<id>: <source> <change>; ...`, and each Description of the answer that
  was never stamped, as `<id>: never read against its code`;
- `Not covered:` what nothing in intent covers: `nothing explains <path>` and
  `nothing explains <path>, which does not exist yet` (for a change,
  `<path> is missing from the working tree`), each only for a path
  that is a code root or under or above one (a path outside the code roots is
  listed under `Outside the code roots:` alone), `the word "<word>"
  matched nothing`, `"<word>" is too common a word to search`, `no record or
  Check has the ID <id>`, `<path> holds no record`;
- `Below the paths:` for a folder that was given, each Description placed
  under it and not at it, as `<id>, placed at <place>`: the walk takes the
  Descriptions at and above a path, so these were not included;
- `Outside the code roots:` each path given that is neither a code root, nor
  under one, nor above one;
- `Outside the project:` each argument that names a path outside the project;
- `Not searched:` for Fetch, `code contents`, then `meaning beyond the words
  given: words were matched as written and by simple stems, then relations
  were followed from the records they matched`, or `meaning: no words were
  given`; for Search, `meaning: the words were matched as written and by
  simple stems, in titles, summaries, sections and Check claims`, then `code
  contents`;
- `Could not read:` the error diagnostics of the project file and of the files
  of the answer's records, as [project.md §diagnostics](project.md#diagnostics) prints them, then, when other files
  have errors, `<n> errors in other intent files: intent validate lists them`;
- last, the one limit an operation names as its own: `Not checked:` (Validate,
  Drift), `Not listed:` (Gaps, Reports) or `Not judged:` (Review), with the
  items that operation gives.

Omit empty groups except `Not searched:` in Fetch and Search. Each
group shows at most 20 items. If there are more, use item 20 for
`and <n> more` and name the command that lists them all if one exists.

**Size limit.** For Fetch and Search, count 28,000 characters including
each LF. Keep each entry whole. In Search an entry is one candidate.
In Fetch it includes the separator, ID line and record text. The
initial Fetch list belongs to the opening. It names every record.

1. Begin with the first entry still to show. Always print that entry.
   In Fetch also print every Assurance with `bounds the whole product`.
   These entries can take the answer over the limit.
2. For each additional entry count the opening, preceding entries, this
   entry and the closing lines. Include the smallest possible tail if
   entries would remain. The closing lines are the limits and, in
   Fetch, the two lines that precede them.
3. Reserve three lines for a minimal tail (a blank line, the omission
   notice and the command). In Search also reserve `  and <n> more`
   counting all remaining entries.
4. Stop at the first entry that would exceed the limit. It and every
   subsequent entry belong to the tail.

**Search tail**

```text

Not shown in full, past the 28000-character bound: <r> records with <c> Checks, by ID and title. Print them with:
  intent search <the same arguments> --more <token>
  <id>  <title>
```

List remaining entries by ID and title in order. Include each while the
answer still fits, allowing room for `  and <n> more` when entries
remain. At the first that does not fit, end with that count.

**Fetch tail.** The initial list already names the records.

```text

Not given whole, past the 28000-character bound: <r> records, named in the list above. Print them with:
  intent fetch <the same arguments> --more <token>
```

Print the closing lines after the tail. Repeat the original arguments
using the command quoting rules above.

**Continuation.** Write the token as `<k>-<h>`. Count the entries
already printed in decimal (`k`). Hash the ordered list of entry IDs
joined by LF using `sha256`. Use the first eight characters as `h`.
In Fetch use the order of whole records.

On `--more <token>` recompute the answer. Refuse with `MORE_STALE`
when the hash differs or the count falls outside `0 < k < n` for
`n` entries. Otherwise begin at entry `k + 1`. Append
` Continuing from record <k + 1> of <n>.` to the last line of the
opening (the `Took` line in Fetch). Keep the same limits and bound.
Compute the new tail from the remaining entries.

Print every other answer in full.

<a id="guide"></a>

## Guide

From the model: M258.

Guide accepts one optional topic. It works without a project, reads
neither records nor changes and writes nothing.

| Topic | Returns |
| --- | --- |
| none | `spec/OPERATING.md` for writing and maintaining records |
| `using` | `spec/USING.md` for working from records during code changes |
| `principles`, `writing`, `behavior`, `assurance`, `blueprint`, `description`, `discipline`, `checks`, `judge`, `keeping-true` | the page of that name in `base/` |
| `base` | `base/README.md`, which says which page to read for which work |
| `spec` | the model page, `spec/SPEC.md` |
| `spec/project`, `spec/records`, `spec/checks`, `spec/relations`, `spec/reports`, `spec/currency`, `spec/packs`, `spec/presentation`, `spec/portal` | the contract of that name in `spec/` |

Print the page as written, converting CR LF to LF and including a final
LF. Refuse extra topics with `ARGS`. For `GUIDE_TOPIC` list the accepted
topics in table order and end with `Run intent guide TOPIC with one of
them, or intent guide to learn how to maintain records.`

<a id="mcp"></a>

## The MCP server

From the model: M260–263.

`intent mcp [DIR]` runs a Model Context Protocol server over standard input and
output for the project found by walking up from `DIR`, or from the working
directory. A host's configuration names that command, with `DIR` when the host
starts servers in another folder.

**Calls.** Map each tool to the command of the same name. Return the
command's text exactly. For each call, find the project afresh when
needed, resolve paths from the server's folder and run the operation
once. Use `more` as the CLI uses `--more`.

<a id="protocol"></a>

### Transport and protocol

Not in the model: the contract adds this.

Messages are JSON-RPC 2.0, one JSON object per line, UTF-8, with no LF inside
a message. The server writes nothing but messages to standard output, answers
every request that has an `id`, answers no notification, and handles requests
one at a time in the order they arrive. It runs until its input ends.

The server supports the protocol revisions `2026-07-28`, `2025-11-25`,
`2025-06-18`, `2025-03-26` and `2024-11-05`, and serves both ways a client may
open:

- **With a handshake** (`2025-11-25` and earlier). A request whose
  `params._meta` holds no `io.modelcontextprotocol/protocolVersion` is served
  this way, whether or not `initialize` came first. `initialize` returns
  `protocolVersion`, the version the client asked for when it is one of these
  four and `2025-11-25` otherwise; `capabilities`, `{"tools": {}}`;
  `serverInfo`, `{"name": "intent", "version": <the package version>}`; and
  `instructions`, the text `intent` alone prints. `notifications/initialized`
  is accepted and needs no answer.
- **Per request** (`2026-07-28`). A request whose `params._meta` holds
  `io.modelcontextprotocol/protocolVersion` is served on its own, by that
  version, with no handshake. Such a request that lacks
  `io.modelcontextprotocol/clientCapabilities` is the error `-32602`. A
  version the server does not support is the error `-32022`, with `data`
  holding `supported` (the five revisions, newest first) and `requested`.
  Every result for this version holds `resultType` `"complete"`, and `_meta`
  holding `io.modelcontextprotocol/serverInfo`, `{"name": "intent",
  "version": <the package version>}`. `server/discover` returns
  `supportedVersions` (the five revisions, newest first), `capabilities`
  `{"tools": {}}` and `instructions`, the text `intent` alone prints. The
  results of `server/discover` and `tools/list` also hold `ttlMs` `3600000`
  and `cacheScope` `"public"`, since neither changes while the server runs.

Both modes support `ping` (empty result), `tools/list` (every tool
in table order, no `nextCursor`) and `tools/call` (one operation).
The server sends no notifications and makes no requests of the client.

| Protocol error | Cause |
| --- | --- |
| `-32700` | Invalid JSON |
| `-32600` | Invalid request |
| `-32601` | Unknown method |
| `-32602` | Non-object params, missing or non-string tool name, or unknown tool |
| `-32603` | Internal error while answering a request. Continue with the next message. |

**Tool result.** Return `{"content": [{"type": "text", "text": <command output>}], "isError": <boolean>}`.
Set `isError` to `true` for a refusal (CLI exit 2). Invalid tool
arguments give this result with the command's `ARGS` refusal text.
Findings (exit 1) have `isError` set to `false`. Read the text to see
what requires action.

<a id="tools"></a>

### The tools

From the model: M260–263.

Use the exact names and descriptions below. Omit `title` and
`outputSchema`. Build input schemas as
`{"type": "object", "properties": {...}, "additionalProperties": false}`.
Add `"required": [...]` only for required parameters. Keep properties
and required names in table order. Add neither `$schema` nor property
descriptions.

| Kind | Schema | Interpretation |
| --- | --- | --- |
| String | `{"type": "string"}` | One value |
| Boolean | `{"type": "boolean"}` | True supplies the flag. False omits it. |
| Array | `{"type": "array", "items": {"type": "string"}}` | Each element supplies one argument even with spaces. Add `"minItems": 1` where the table requires at least one. |

| Tool | Parameters | Required | Description |
| --- | --- | --- | --- |
| `fetch` | `args` (array), `base` (string), `more` (string) | none | Find records and Checks for paths, IDs, words or the current change. Show why each record appears and which paths lack coverage. |
| `search` | `words` (array, at least one), `more` (string) | `words` | Search titles, summaries, Claims and prose for words. Return ranked excerpts. |
| `read` | `ids` (array, at least one) | `ids` | Read complete records or Checks and their direct connections. For a Check, include instructions for reviewing its strength. |
| `checks` | `paths` (array), `base` (string), `judge` (string), `list` (boolean) | none | Select Checks for a change and explain how to apply them. Use list=true to inspect without writes, or pass a Check ID in judge for independent review. Otherwise create a fresh report form. |
| `report` | `form` (string) | none | Check a completed form against the current selection. Keep a final report or explain what prevents submission. |
| `start` | `codeRoot` (array) | none | Create intent/ in this folder and list code that needs a Description. |
| `create` | `layer` (string), `title` (string), `path` (string) | `layer` | Create a record with its ID and initial sections. Supply a title for a Behavior, Assurance or Blueprint, or a path for a Description. |
| `validate` | none | none | Check record structure, links, placements and Pack copies. Report each finding with its code, file and line. |
| `review` | `base` (string) | none | Compare records and Checks with a Git base. Show affected records and Checks to reconsider. |
| `gaps` | none | none | Find unexplained code, Behaviors and Assurances without Checks, Checks without a method or named test, and unconnected Descriptions. |
| `drift` | `ids` (array) | none | Compare the stamp on each record with its current sources. |
| `stamp` | `ids` (array, at least one) | `ids` | After rereading records against their sources, save the source hashes. Intent cannot verify the reread. |
| `follow` | none | none | Use Git to move Descriptions and update covered paths after code moves. |
| `reports` | `check`, `record`, `path`, `since` (strings) | none | Read kept reports by Check, record, path or date. Each report describes one change. |
| `adopt` | `dir` (string), `applies` (array) | `dir` | Copy a local Pack release into the project and set its scope. On updates, show what changed. |
| `guide` | `topic` (string) | none | Read the guide to maintaining intent. Choose using for code changes, writing for record prose, or a topic from Base or the specification. |

Leave allowed values to the command. An unknown `layer` or `topic`
receives the command's own refusal. Apply these mappings.

- Pass `args`, `words`, `ids` and `paths` as positional arguments.
  Pass `form`, `dir` and `topic` as single positional arguments.
- For `create` pass `layer` first and the entire `title` or `path` second.
  Refuse with `ARGS` for a title with `description`, a path with
  `behavior`, `assurance` or `blueprint`, or either without a layer.
- Map `codeRoot` to `--code-root`. Map remaining parameters to options
  of the same name, including `path` to `--path` for `reports`.
