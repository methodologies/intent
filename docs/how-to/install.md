# Install Intent

The package `@methodologies/intent` provides the `intent` command
and its MCP server.

## What you need

- [Node.js 22.23.2 or later](../../package.json). Check your installation
  with `node --version`.
- Git for automatic change discovery, `review` and `follow`. Outside
  a repository, give `fetch` and `checks` explicit paths. A report made
  with explicit paths can also be submitted without Git.

npm downloads the package. Intent reads local files, runs no project
code and fetches nothing from the network.

## Install the command

Install the command once for your user.

```sh
npm install --global @methodologies/intent
```

For a single command, use `npx` with the full package name.
`npx intent` looks for a different package.

```sh
npx @methodologies/intent --help
```

Every example in these pages writes `intent ...`. With `npx`, write
`npx @methodologies/intent ...` instead.

## Check that it works

Run `intent` alone. In an Intent project it exits 0 and prints the
following lines.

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

Outside a project it adds `No intent/ here or above: intent start creates it.`

`intent --help` shows the same lines on writing code and lists every command.
`intent <command> --help` explains one. Neither needs a project. See
[Commands](../reference/commands.md).

To try Intent on an existing project, run this from the
[Reminders example](../../examples/reminders/README.md) directory.

```sh
intent checks --list src/reminders/sync.js
```

The proposed file can introduce a second sender. The listing gives
the scheduler Check and the practice for handling store errors, with
the reason for each. It creates no report form.

## Add Intent to a project

Run `intent start` once at the project root. It creates
`intent/intent.json`, the five layer folders and `intent/.gitignore`.
It also lists existing files that need Descriptions. If the repository
contains more than code, name the files or folders to include.

```sh
cd todo
intent start --code-root src --code-root tests
```

Commit `intent/`. Its `.gitignore` keeps the index and reports local.
[Work on intent](work-on-intent.md) shows how to start from a feature
or from existing code.

## Connect an MCP host

`intent mcp DIR` runs the server over standard input and output.
Intent searches for the project from `DIR` upward. Without a path,
it starts in the working directory. Use the absolute project path
when the host can start in a different folder.

For a host that uses `mcpServers`, replace `/home/dev/todo` below with
your path. Other hosts may use a different key for the same `command`
and `args`.

```json
{
  "mcpServers": {
    "intent": {
      "command": "intent",
      "args": ["mcp", "/home/dev/todo"]
    }
  }
}
```

With `npx`, use this configuration.

```json
{
  "mcpServers": {
    "intent": {
      "command": "npx",
      "args": ["-y", "@methodologies/intent", "mcp", "/home/dev/todo"]
    }
  }
}
```

Use an absolute path for `DIR`. The server exits 2 at once, printing an
`ARGS` refusal, when `DIR` is not a folder.

The host lists sixteen tools. They are `fetch`,
`search`, `read`, `checks`, `report`, `start`, `create`, `validate`, `review`,
`gaps`, `drift`, `stamp`, `follow`, `reports`, `adopt` and `guide`. Each call
runs the command of the same name once and returns exactly what the command
prints. The server keeps nothing between calls, so edits to `intent/` show in
the next call with no restart. See [MCP server](../reference/mcp.md).

To check the server by hand, send it two requests and read the two answers it
prints, one JSON object per line:

```sh
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"probe","version":"1"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  | intent mcp /home/dev/todo
```

The first answer holds `"serverInfo":{"name":"intent",...}` and, as
`instructions`, the text `intent` alone prints. The second lists the sixteen
tools. The server stops when its input ends.

## Update

To update a global install, repeat `npm install --global @methodologies/intent`.
For a single invocation use `npx @methodologies/intent@latest --help`.
The project's adopted Packs have their own releases.
[Update them separately](work-on-intent.md#adopt-or-update-a-pack).
