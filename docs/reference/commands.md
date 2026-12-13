# Commands

Use `intent --help` for the command list and `intent <command> --help`
for arguments, options and exit codes. Each entry below links to the
operation it runs. See the contracts for [command line syntax](../../spec/presentation.md#command-line),
[commands](../../spec/presentation.md#commands) and
[shared operation rules](../../spec/project.md#operations).

## How arguments are read

```text
intent <command> [ARGUMENT]... [OPTION]...
```

- An argument beginning with `--` is an option. A `--` on its own makes
  everything after it positional. Put options before it, as in
  `intent fetch --more TOKEN -- --x.js`.
- Give an option's value as the next argument or after `=`, as in
  `--base main` or `--base=main`. The `--list` flag takes no value.
- Options and positional arguments may come in any order.
- Only `--code-root` and `--applies` may repeat.
- An unknown option, a missing or malformed value, a disallowed repetition
  or the wrong number of positional arguments gives `ARGS`.
- `--help` after a command prints its synopsis, what it does, its arguments
  and options, and its exit codes, and does nothing else. It needs no project.
- Paths resolve against the working directory. Intent then gives them
  relative to the [project root](../../spec/project.md#start-folder), the
  nearest folder here or above that holds `intent/intent.json`.

## Output and exit codes

Everything a command prints goes to standard output, refusals included, as
UTF-8 with LF line endings and a final LF. Standard error is used only when
the program itself fails.

| Code | Outcome | Meaning |
| --- | --- | --- |
| 0 | answer | it did what was asked |
| 1 | findings | `validate` found errors, `report` found problems in the form or `follow` could not resolve every move |
| 2 | refused | the command could not run as asked |
| 3 | program failure | nothing on standard output, the reason on standard error |

Any command can exit 3. The entries below list its other exits. A reading
command answers from what it could read and names what it could not.
Broken intent alone never makes a read exit 1 or 2.

See [Outcomes](../../spec/project.md#outcomes).

## Refusals

A refusal (exit 2) writes nothing. It prints one line
`error <CODE> <message>` for each reason, then one saying what to do.

```text
$ intent read src/scheduler/queue.js
error ARGS src/scheduler/queue.js is not a record or Check ID
To fetch the intent bearing on a path, run: intent fetch src/scheduler/queue.js
```

| Code | When | Commands |
| --- | --- | --- |
| `NO_PROJECT` | no `intent/intent.json` in the start folder or above it | all but `start`, `guide` and `mcp` |
| `ARGS` | bad arguments | all |
| `CHANGE_NO_GIT` | the change needs Git and the project has no working tree | `fetch`, `checks`, `report`, `review`, `follow` |
| `CHANGE_IGNORED` | the repository ignores `intent/intent.json` | `fetch`, `checks`, `report`, `review`, `follow` |
| `CHANGE_REV_UNKNOWN` | the requested or saved base names no commit | `fetch`, `checks`, `report`, `review` |
| `CHANGE_NO_COMMIT` | HEAD has no commit yet | `fetch`, `checks`, `review` |
| `CHANGE_DETACHED` | HEAD is detached | `fetch`, `checks`, `review` |
| `CHANGE_NO_DEFAULT_BRANCH` | no `origin/HEAD`, `main` or `master` | `fetch`, `checks`, `review` |
| `CHANGE_SHALLOW` | the repository is shallow, and no `--base` was given | `fetch`, `checks`, `review` |
| `CHANGE_NO_BASE` | Git finds no commit where the branch left the default branch | `fetch`, `checks`, `review` |
| `CHANGE_READ` | Git could not read the comparison or Intent could not read a file needed to fingerprint the change | `fetch`, `checks`, `report`, `review`, `follow` |
| `MORE_STALE` | a `--more` token no longer matches the answer | `fetch`, `search` |
| `ID_UNKNOWN` | an ID that must name a known record or a Check names none | `checks --judge`, `stamp` |
| `JUDGE_NOT_IN_CHANGE` | `--judge` names a Check the change does not bring | `checks` |
| `FORM_MISSING` | no form named or no such pending form | `report` |
| `FORM_KEPT` | a report of that name is already kept | `report` |
| `FORM_EDITED` | the pending form changed during submission | `report` |
| `FORM_WRITE` | a fresh form or kept report could not be written | `checks`, `report` |
| `START_EXISTS`, `START_CODE_ROOT` | `intent/intent.json` exists or a code root is invalid | `start` |
| `CREATE_LAYER`, `CREATE_TITLE`, `CREATE_PATH`, `CREATE_PLACE_TAKEN` | a bad layer, title or path, or a Description's place is taken or blocked | `create` |
| `STAMP_NOT_RECORD`, `STAMP_DISCIPLINE`, `STAMP_NO_SOURCES`, `STAMP_SOURCE_MISSING`, `STAMP_SECTION` | a Check ID, a Discipline, no sources, a missing source or a Read against section that cannot be rewritten | `stamp` |
| `ADOPT_RELEASE`, `ADOPT_PROJECT` | an invalid release or an error in the project file | `adopt` |
| `GUIDE_TOPIC` | no such topic | `guide` |
| `PORT_IN_USE` | `--port` names a port already in use | `portal` |
| `EXPORT_PLACE`, `EXPORT_EXISTS`, `EXPORT_CONFLICT` | [an unsafe location, an existing folder or a file in the way](portal.md#exporting) | `portal --export` |

## Where the change starts

`fetch` with no arguments, `checks` with no paths and `review` compare the
working tree with a base commit. Set it with `--base REV`. With no base
given, Intent uses HEAD on the default branch. On any other branch it
uses the commit where that branch left the default branch.

[The change](../../spec/relations.md#change) includes uncommitted work,
both paths of a rename or copy, deleted files and untracked files Git
does not ignore. It stays within this project and leaves out
`intent/.index/` and `intent/.reports/`. Intent compares with a temporary
copy of the Git index and never writes it back. If Git uses a split
index, Git itself may refresh the shared file's modification time.

If Git cannot find the start, name a known commit with `--base REV`.
If Git cannot read the change (`CHANGE_READ`), give `fetch` paths, IDs or
words and `checks` the changed paths. The same alternatives work outside
a Git working tree or when Git ignores the project. Restore the comparison
before retrying `review`, `follow` or a form made from Git.

## What each command writes

Reading intent may refresh `intent/.index/`. The table gives the other
writes. `checks --list`, `checks --judge` and the portal leave even the
index alone.

| Command | Writes |
| --- | --- |
| `fetch`, `search`, `read`, `validate`, `review`, `gaps`, `drift`, `reports`, `guide` | nothing |
| `checks` | a fresh `intent/.reports/<name>.md` for a change with paths, unless given `--list` or `--judge` |
| `report` | a separate, final `intent/.reports/kept/<name>.md`. The source stays in place. |
| `start` | `intent/intent.json`, the five layer folders, `intent/.gitignore` |
| `create` | one record file |
| `stamp` | the Read against section of each record named |
| `follow` | moved Description files, `covers` lines and stamp lines |
| `adopt` | the copy in `intent/discipline/<pack>/` and the adoption in `intent/intent.json` |
| `mcp` | what each tool call's command writes |
| `portal` | nothing when serving, only `OUT` with `--export OUT` |

## `intent` alone

Prints eight lines covering Fetch, selection, forms, submission,
the coding guide and help. Exits 0. Outside a project it adds
`No intent/ here or above: intent start creates it.`

See [`intent` alone](../../spec/presentation.md#intent-alone).

## `intent --help`

Opens with the usage line, then the lines of `intent` alone on what to run
before and after writing code, then prints every command, grouped by the kind
of work, each with one line on what it does, and ends with
`Run intent <command> --help for details. To maintain records, run intent guide.` Exits 0.
Needs no project.

See [The command line](../../spec/presentation.md#command-line).

## Reading, for both kinds of work

### fetch

```text
intent fetch [ARG]... [--base REV] [--more TOKEN]
```

Lists every record that bears on the arguments or the change, why it is
there and the Checks selected. Then it gives the records whole, with
whole-product Assurances first, and says what may be out of date, what
nothing covers and what it did not search.

- `fetch` tries each `ARG` first as an existing path, then a record or
  Check ID (even one that names nothing), then a path containing `/`,
  then words. With no arguments it reads
  [the change](#where-the-change-starts) from Git.
- A folder's [`selects` rule](files.md#relations) can bring just one Check.
  The list counts only selected Checks. When it selects only some of a
  record's Checks, their slugs appear above the whole record. The others
  are there for context.
- Given a folder, `fetch` checks the paths of its code files against the
  rules. It does not descend into their Descriptions. Give a file path
  to fetch its Description too.
- `--base REV` is ignored with arguments.
- `--more TOKEN` continues an answer cut at the 28,000-character bound.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS`, `MORE_STALE`, and with no
  `ARG` the `CHANGE_` codes. Writes nothing.

See [Fetch](../../spec/relations.md#fetch), [The walk](../../spec/relations.md#walk)
and [Answers](../../spec/presentation.md#answers).

### search

```text
intent search WORDS... [--more TOKEN]
```

Candidate records and Checks for words, with excerpts, highest score first.
Matches words as written and by simple stems in titles, summaries,
prose sections and Check claims. It does not search by meaning.

- `WORDS`: one or more.
- `--more TOKEN`: continue a bounded answer.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS` (no word), `MORE_STALE`.
- Writes nothing.

See [Search](../../spec/relations.md#search) and
[Words](../../spec/relations.md#words).

### read

```text
intent read ID...
```

Gives the record as written, its relations both ways, the tests in force
and the section each Check protects. It says which files a Description
explains and where a Discipline applies. A Check ID gives its fields, the
question for a judge of its strength and the complete record.

The written connections give each directly related record's summary,
Checks and drift, with a question for its layer. For one Check, the
connections leave out incoming `applies` and `selects` for its siblings.
A connection supplies context. It adds no demand and selects no Check.

- Give one or more record or Check IDs. An ID that names nothing is listed
  under `Not covered:`.
- Exits 0 or 2. Refuses with `NO_PROJECT`, and `ARGS` for an argument that is
  not an ID in form (it says to use `intent fetch` for a path).
- Writes nothing.

See [Read](../../spec/relations.md#read) and
[Judging a Check's strength](../../spec/checks.md#judge-of-strength).

## Code work

### checks

```text
intent checks [PATH]... [--base REV] [--list | --judge CHECK-ID]
```

Lists every changed path, including files no Description explains. For
each selected Check it gives the claim, the section it protects, the paths
that brought it, why they did and how to apply it. It names matching
[folder rules](files.md#relations), shows drift beside named tests and
says why a tie is inactive. A test cannot take the place of a judgment.
Report `none yet` and `not stated` as `not applied`.

- Give paths inside the project or leave them out to read
  [the change from Git](#where-the-change-starts). A folder stands for
  its code files. A missing path stands for a deleted file. With paths,
  `--base REV` is ignored.
- `--list` gives the same selection and warnings without writing a form
  or even the index. It takes no value. Repeating it, writing `--list=`
  with or without a value, or adding `--judge` gives `ARGS`.
- Without either flag, a change with paths gets a fresh
  [form](files.md#report-forms-and-kept-reports), even for zero Checks.
  A change with no paths gets no form. Both listings name pending forms
  whose headers give the same Git base or the same ordered list of given
  paths. The files may have changed since. Earlier answers stay in their
  own forms.
- `--judge CHECK-ID` writes nothing. Give its answer and the change to
  a judge other than the author. It shows what the Check protects, its
  written connections, the paths that brought it and the whole change.
  For Git it gives two diff commands with the full base commit, one for
  those paths and one for the whole project. Read untracked files
  separately. Given paths alone tell nothing about earlier code.

After a deletion or move, `COVERS_MISSING` names the Description that
referred to the missing file. Investigate any possible Checks listed
there. They come from today's Description, establish no earlier coverage
and add nothing to the form.

Exits 0 or 2. Refusals are `NO_PROJECT`, `ARGS`, `ID_UNKNOWN`,
`JUDGE_NOT_IN_CHANGE`, `FORM_WRITE`, `CHANGE_READ` and, without paths, the
other `CHANGE_` codes. If a form cannot be written, check space and write
access in `intent/.reports/`. Use `--list` to inspect the selection.

See [Checks for a change](../../spec/relations.md#checks-for-a-change),
[How a Check is applied](../../spec/checks.md#how-applied) and
[What a judge of a change is given](../../spec/checks.md#judge-of-a-change).

### report

```text
intent report [FORM]
```

Give the name or path of a filled form. `report` checks it against the
change as it stands now, using the form's Git base or its given paths.

After preparing the report, Intent reads the form again. If the text
differs from what it assessed or cannot be read, it refuses. On success
(exit 0) that snapshot becomes the final `intent/.reports/kept/<name>.md`.
The source stays in place and ceases to count as pending. Intent looks
once for an edit saved after the snapshot. A later save to the source
cannot change a kept report. For a correction, start a fresh form.
On exits 1 and 2 this command keeps no report.

| Exit | Problem | What to do |
| --- | --- | --- |
| 1 | `FORM_HEADER` | The header is incomplete or invalid. Run `intent checks` on the complete change and apply the Checks again. |
| 1 | `FORM_CHECKS_CHANGED` | The set of Check IDs differs. Run `intent checks` for the intended change. Fill the new form from scratch. Earlier answers stay in the old one. |
| 1 | other findings | Fix the problems at the lines given and submit the same form again. |
| 2 | `FORM_MISSING` | Choose a name from the pending forms listed, or start a form with `intent checks`. |
| 2 | `FORM_KEPT` | Read the final account with [`intent reports`](#reports). |
| 2 | `FORM_EDITED` | Read the newer answers saved in the pending form before resubmitting. |
| 2 | `FORM_WRITE` | Check space and write access in `intent/.reports/` and `kept/`, then retry the same form. |
| 2 | `CHANGE_READ` | Restore access to the change, including files given explicitly, then retry the same form. |
| 2 | `CHANGE_NO_GIT`, `CHANGE_IGNORED`, `CHANGE_REV_UNKNOWN` | Submit the Git form where Git can read the change from its saved base. |
| 2 | `NO_PROJECT`, `ARGS` | Run `intent report FORM` in the project. |

With the same IDs, Intent keeps a valid form and warns separately about
code movement and changes to a Check's [basis](../../spec/reports.md#basis).
Read each result against the original claim.

See [Report](../../spec/reports.md#report),
[How a filled form is read](../../spec/reports.md#filled-form) and
[The kept report](../../spec/reports.md#kept-report).

## Intent work

### start

```text
intent start [--code-root PATH]...
```

Creates `intent/` in the working directory, which it does not walk up from,
and lists the code nobody explains.

- `--code-root PATH`: a file or folder holding code, repeatable, in the order
  given. With none, the code root is `.`, the whole folder.
- Exits 0 or 2. Refuses with `START_EXISTS` when `intent/intent.json` exists,
  `START_CODE_ROOT` for a root that does not exist, is outside the folder, is
  `intent` or under it, or is not a project path, and `ARGS`.
- Writes what does not exist and changes nothing that does:
  `intent/intent.json` (`name` the folder's name, `code` the roots, `packs`
  empty), `intent/behavior/`, `intent/assurance/`, `intent/blueprint/`,
  `intent/description/`, `intent/discipline/`, and `intent/.gitignore` with
  `/.index/` and `/.reports/`. To a `.gitignore` already there it appends
  those of the two lines it lacks.

See [Start](../../spec/project.md#start).

### create

```text
intent create LAYER TITLE...
intent create description PATH
```

Creates one record with its ID and its layer's skeleton, says when the ID
left words of the title out, and prints the craft notes for writing it.

- `LAYER`: `behavior`, `assurance` or `blueprint`. `TITLE`: the rest of the
  arguments, joined with spaces. The ID is made from the title's words, whole
  words up to 32 characters.
- `description PATH`: the file or folder the Description explains, `.` for
  the project root. The ID comes from the path. The title starts as the
  path, or as `the project root`.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS`, `CREATE_LAYER` (for
  `discipline` too: Disciplines come through `adopt`), `CREATE_TITLE` (a
  title that is blank or holds a line break), `CREATE_PATH` (a path that does
  not exist, is outside the project, is `intent` or under it, is not a
  project path, has a part beginning with `.`, is a file named `README`, or
  is neither a regular file nor a folder), `CREATE_PLACE_TAKEN` (a
  Description is already placed there, or the destination is blocked).
- Writes one file: `intent/<layer>/<name>.md`, or for a Description
  `intent/description/<PATH>.md` for a file and
  `intent/description/<PATH>/README.md` for a folder
  (`intent/description/README.md` for `.`). It has no summary yet, so
  `validate` reports `RECORD_SUMMARY` until you write one.

See [Create](../../spec/records.md#create) and
[IDs](../../spec/records.md#ids).

### validate

```text
intent validate
```

Checks the project file, every record file, every Pack copy against its
adoption, and every code file for an Intent ID. Each finding gives the
file, line when applicable, severity, code and message.

- No arguments.
- Exits 0 with no error, 1 with an error, 2 when refused (`NO_PROJECT`,
  `ARGS`).
- Writes nothing.

See [Validate](../../spec/project.md#validate) and
[Diagnostics](../../spec/project.md#diagnostics).

### review

```text
intent review [--base REV]
```

Compares intent at the base with the working tree, record by record and
section by section. It names affected records, tests in force at either
end and dangling references, including `selects` pointing at a missing
Check. It records no judgment.

`reconsider` means a Check's fields stayed the same but its record's title,
summary or the prose of its own section changed, or the Check moved between
sections. A move names both sections, numbered when the names coincide.
The `intent read` commands for judging strength include these Checks
alongside new and changed ones. This list leaves out Checks from Packs.

- `--base REV` sets the commit to compare with. Otherwise `review` uses
  [where the change starts](#where-the-change-starts).
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS` and the `CHANGE_` codes.
  A failed read at the base gives `CHANGE_READ`. Restore the comparison
  before drawing conclusions about removals.
- Writes nothing.

See [Review](../../spec/currency.md#review).

### gaps

```text
intent gaps
```

Lists unexplained code files, Behaviors and Assurances with no Check,
Checks nothing applies, and Descriptions that relate to nothing. A linked
`selects` counts as a relation even when no file matches. By itself it
neither explains a file nor applies a Check. Each item ends with the
command that starts the work.

- No arguments.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS`.
- Writes nothing.

See [Gaps](../../spec/currency.md#gaps).

### drift

```text
intent drift [ID]...
```

What changed under each record since it was last read against its sources,
and the records never stamped. It compares the files as they are with the
stamps. It needs no Git history.

- Give record IDs or leave them out for every record. A Check ID is
  listed under `Not covered:` with the record that holds it.
- Exits 0 or 2. Refuses with `NO_PROJECT`, and `ARGS` for an argument that is
  not an ID in form.
- Writes nothing.

See [Drift](../../spec/currency.md#drift) and
[Stamps](../../spec/currency.md#stamps).

### stamp

```text
intent stamp ID...
```

Records that each record was reread against its sources as they are now.
Nothing checks the reread.

- `ID`: one or more record IDs.
- Exits 0 or 2. If any ID fails, it names each failure and writes nothing.
  Refusals are `STAMP_NOT_RECORD`, `ARGS`, `ID_UNKNOWN`, `STAMP_DISCIPLINE`,
  `STAMP_NO_SOURCES`, `STAMP_SOURCE_MISSING`, `STAMP_SECTION` and
  `NO_PROJECT`.
- Writes each record's `## Read against` section, one line per source, or
  leaves a file unchanged when its stamp already matches.

See [Stamp](../../spec/currency.md#stamp) and
[Stamps](../../spec/currency.md#stamps).

### follow

```text
intent follow
```

Moves Descriptions with their code. It looks for renames against HEAD,
untracked files with the same content and renames in the commits that
removed the path.

- No arguments.
- Exits 0 when every move was resolved or nothing was missing, 1 when a
  move could not be resolved, 2 when refused (`NO_PROJECT`, `ARGS`,
  `CHANGE_NO_GIT`, `CHANGE_IGNORED`, `CHANGE_READ`). A failed Git listing
  or comparison stops `follow` before any move.
- Checks all destinations before writing. Conflicting Description files,
  blocked parent folders and paths that a `covers` line cannot preserve
  appear under `Could not resolve`. Other moves still go ahead.
- Writes, for each resolved move: the Description file renamed to the new
  place, each `covers` line rewritten, and each stamp line of the old path
  renamed with the hash it had. Every ID stays the same.

See [Follow](../../spec/currency.md#follow).

### reports

```text
intent reports [--check ID] [--record ID] [--path PATH] [--since DATE]
```

Lists kept reports matching every filter, newest first. Each gives the
agent's results, evidence and what it handed on. There are no totals.

- `--check ID` and `--record ID` select reports listing that Check or a
  Check of that record. Only matching Check blocks and their warnings
  appear. Both lists under Handing on stay whole.
- `--path PATH` selects reports whose changed paths include this path or
  one under it.
- `--since DATE` selects reports kept on this UTC day, `YYYY-MM-DD`, or later.
- Each Check shows its original claim and a warning if its basis changed
  before submission, even if the Check has since changed again or gone.
  A warning about moved code applies to the report as a whole.
- A damaged header puts that file under `Could not read:`. Other reports
  remain available. With a readable header and a missing result block,
  the listed Check keeps its place in the account with `result: (not read)`.
  The original claim and any warning about its basis remain visible.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ARGS`.
- Writes nothing. Unkept forms are never listed.

See [Reports](../../spec/reports.md#reports).

### adopt

```text
intent adopt DIR [--applies GLOB]...
```

Copies a Pack release as released and records where it applies. An update
says what changed and which project records name a changed Discipline.

- `DIR`: a Pack release folder on this machine. Intent fetches nothing from
  the network.
- `--applies GLOB`: where the Pack applies, repeatable. Quote it for the
  shell. With none, an update keeps the recorded globs and a first
  adoption applies nowhere.
- Exits 0 or 2. Refuses with `NO_PROJECT`, `ADOPT_RELEASE`, `ADOPT_PROJECT`,
  and `ARGS` for a glob that is not one.
- Copies the record files byte for byte into `intent/discipline/<name>/`,
  removes record files absent from the release and writes the adoption in
  `intent/intent.json`. When both already match and no glob is given, it
  writes nothing and says so.

See [Adopt](../../spec/packs.md#adopt) and
[Pack releases](../../spec/packs.md#release).

### guide

```text
intent guide [TOPIC]
```

With no topic, prints [Working on intent](../../spec/OPERATING.md).
Choose a topic for the other pages.

- `using` prints [Using intent](../../spec/USING.md).
- `base` prints the [Base index](../../base/README.md). To read
  one page, give `principles`, `writing`, `behavior`, `assurance`,
  `blueprint`, `description`, `discipline`, `checks`, `judge` or
  `keeping-true`.
- `spec` prints the [model](../../spec/SPEC.md). Give a contract as
  `spec/project`, `spec/records`, `spec/checks`, `spec/relations`,
  `spec/reports`, `spec/currency`, `spec/packs`, `spec/presentation` or
  `spec/portal`.
- Exits 0 or 2. Refuses with `GUIDE_TOPIC` for an unknown topic, `ARGS` for
  more than one. Needs no project.
- Writes nothing.

See [Guide](../../spec/presentation.md#guide) and
[OPERATING.md](../../spec/OPERATING.md).

## The servers

### mcp

```text
intent mcp [DIR]
```

Runs the MCP server over standard input and output, for the project found by
walking up from `DIR`.

- `DIR` is the folder the server starts in, by default the working directory.
- Exits 0 when its input ends, 2 when `DIR` is not a folder.
- Writes what each tool call's command writes.

See [MCP server](mcp.md) and [the contract](../../spec/presentation.md#mcp).

### portal

```text
intent portal [DIR] [--port PORT] [--base REV]
intent portal --export OUT [DIR]
```

Serves the portal, where a person reads the project's intent, on
`127.0.0.1`, for the project found by walking up from `DIR`. It prints its
address as soon as it listens, then serves until it is stopped:

```text
$ intent portal
The portal of reminders is at http://127.0.0.1:52341/
It reads the files at each request and writes nothing. Stop it with Ctrl-C.
```

- `DIR` is the folder the project is found from, by default the working
  directory.
- `--port PORT` selects the port. With `0` or no port, it takes a free one.
- `--base REV` sets the base for Review and Changed paths. The default is
  [where the change starts](#where-the-change-starts).
- `--export OUT` writes Home, the records, Gaps and Help to `OUT` and
  serves nothing. Review, Changed paths and Reports stay on this machine.
- Exits 0 when stopped or when the export is written, 2 for `ARGS`,
  `NO_PROJECT`, `PORT_IN_USE` and the `EXPORT_` refusals.
- Writes nothing when serving and only `OUT` when exporting.

See [The portal](portal.md) and [the contract](../../spec/portal.md).
