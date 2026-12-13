# Security

Intent reads and writes project files on this machine. The CLI and MCP server can change
the project's records. The portal serves read-only pages on `127.0.0.1`.
Only the portal opens a listening port. Intent uses the host's Git and
leaves execution of project code and tests to the agent doing the work.

## Files Intent reads

Intent looks up from the working directory for the nearest
`intent/intent.json`. The folder containing
`intent/` is the project root.

- Intent reads records, project settings and local reports under
  `intent/`. It reads files under the configured code roots to calculate
  hashes and locate Intent IDs and test names. It ignores symbolic links
  when identifying code files and skips linked entries during discovery
  in `intent/`.
- Git supplies repository information, changed paths and earlier file
  contents for comparison.
- `intent adopt DIR` reads a Pack release from the local directory you
  name, which can lie outside the project.
- `intent guide` reads pages from the installed package.

Fetch names an outside path in its answer without reading it. Checks,
Create and Reports refuse paths outside the project. Report accepts
forms only from the project's `intent/.reports/` directory.

## Writes and processes

`intent start` creates `intent/` in the current directory. Intent stores
the project file, records, adopted Packs, local reports and derived index
under that directory. Submission retains the editable form and creates a
separate final report. Keep secrets out of both files. Start writes
ignore rules for `.reports/` and `.index/`.

Git runs in the project repository with an argument list. Comparisons
use a temporary directory for a private copy of the Git index and remove
it after the comparison. Intent never executes a command supplied in a
record, Check or Pack.

`intent portal --export OUT` writes static pages to a directory outside
`intent/` and the code roots. The destination cannot contain the project.
Use a new folder or one that holds an earlier export.
Intent replaces files listed in the earlier export. An export includes the
project records. It omits Review, Changed paths
and Reports. Review the exported content before sharing it.

## Who can read the project

**MCP.** The host starts the server and controls its working directory
and access. Each tool call runs one operation over standard input and
output. The MCP server opens no port.

**Portal.** Anyone on this machine who can reach the printed port can
read the records and kept reports until the server stops. The server
accepts `GET` and `HEAD` on the local address and rejects requests for
other hosts and cross-site requests. It reads project files on demand
without updating the index. It displays raw HTML as text and loads no
images from records. A Content Security Policy restricts scripts and
styles to the portal's own assets.

**Agents.** Records, Checks and adopted Disciplines influence what agents
do. Review changes to `intent/` as carefully as changes to code. A Pack
can reach every agent changing a matching path. Adopt only releases you
trust and inspect the changes reported by `intent adopt` before committing
an update.

## Package and vulnerability reports

The npm package uses the host's Node.js and Git. It has no runtime
dependencies or install script.

Report a vulnerability using the [contact and terms](CONTRIBUTING.md).
Include the Intent version, platform, Node.js version, expected boundary
and smallest reproduction. Omit secrets and personal data.
