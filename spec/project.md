# The project

A project stores its records, settings and local state under `intent/`.
The project file identifies the code roots and adopted Packs. Start
creates that structure. Validate reports faults in it.

Given the same files, two conforming readers must produce the same
records, Checks, relations and hashes. Compare diagnostics by code,
severity, file and line. The CLI and MCP server return each operation's
text unchanged.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="words"></a>

## Shared terms

| Word | Where it is defined |
| --- | --- |
| white space, a line, `sha256`, `short`, path order | [§text](#text) |
| a project path, under, the project root | [§paths](#paths) |
| a code root, a code file | [§code-files](#code-files) |
| a glob | [§globs](#globs) |
| an answer, findings, a refusal | [§outcomes](#outcomes) |
| a diagnostic, its code, severity, file and line | [§diagnostics](#diagnostics) |
| a known record | [records.md §header](records.md#header) |
| a place, a file Description, a folder Description, explains | [records.md §descriptions](records.md#descriptions) |
| a Check that is read, the Check hash | [checks.md §check-block](checks.md#check-block), [checks.md §hash](checks.md#hash) |
| a relation, linked | [relations.md §relations-section](relations.md#relations-section) |
| an edge, in force | [relations.md §model-edges](relations.md#model-edges) |
| the change, the base, the changed paths | [relations.md §change](relations.md#change) |
| the walk, a seed, late, a tier | [relations.md §walk](relations.md#walk) |
| the closing limits, the bound, the token | [presentation.md §answers](presentation.md#answers) |
| a source, the meaning hash, a stamp, drift | [currency.md §stamps](currency.md#stamps) |
| a form, a kept report | [reports.md §forms](reports.md#forms) |
| a Pack release, an adoption, the fingerprint | [packs.md §release](packs.md#release) |

<a id="folder"></a>

## The folder

From the model: M341–356.

| Location under `intent/` | Governing rules |
| --- | --- |
| `intent.json` | [Project file](#project-file) |
| `behavior/`, `assurance/`, `blueprint/`, `description/` | [Record files](records.md#record-file), [placement](records.md#placement) and [IDs](records.md#ids) |
| `discipline/<pack>/` | [Adopted copy](packs.md#adopted-copy) |
| `.reports/` | [Forms and kept reports](reports.md#forms) |
| `.index/` | [Index](#index) |
| `.gitignore` | [Start](#start) |

A record can contain [Check blocks](checks.md#check-block),
[Relations](relations.md#relations-section) and, where allowed,
[Read against](currency.md#read-against).

```text
intent/
  intent.json                 the project file
  behavior/                   Behaviors
  assurance/                  Assurances
  blueprint/                  Blueprints
  description/<code mirror>/  Descriptions, placed where the code they explain lives
  discipline/<pack>/          Discipline copies from a Pack, as released
  .gitignore                  written by Start: the index and reports are not tracked
  .index/                     the index, derived
  .reports/                   report forms, and kept reports in .reports/kept/
```

Find the project root by walking up from the operation's start folder.
Stop at the first folder that contains `intent/intent.json` as a regular
file. Read that file and the five layer folders as intent. Under `intent/`
the only other files Intent uses are `.gitignore` for Start, the index
and the forms and kept reports used by report operations.

Apply these rules at the top of `intent/` and within the layers.

- Skip names starting with `.` at any depth without a diagnostic.
- Report `FILE_SYMLINK` for a symbolic link, including one named after a
  layer. Never follow it.
- Report `FILE_UNEXPECTED` for any other entry directly under `intent/`
  except the project file and layer folders. Ignore its contents.
- Treat a missing layer folder as empty. Within a layer, read regular
  files ending in `.md` as records. Report `FILE_UNEXPECTED` for any
  other file and skip it.

Behavior, Assurance and Blueprint files may have any name and nest to any
depth under their respective layer folders. A Description's path
[places it in the code](records.md#placement). Each direct subfolder
of `discipline/` holds one Pack's copy.

<a id="text"></a>

## Text

From the model: M355–356.

**Characters.** A character is a Unicode scalar value. Lengths and bounds in
characters count scalar values.

**White space.** In these contracts white space is the space (U+0020) and the
tab (U+0009), and nothing else. To trim text is to remove white space from
both of its ends. A blank line is a line that is empty or holds only white
space.

**Case.** To lowercase is to map the ASCII letters `A` to `Z` to `a` to `z`
and leave every other character as it is. Comparisons are exact unless a rule
says otherwise.

**Order.** Strings are sorted by their UTF-8 bytes, which is Unicode code
point order. "Path order" is this order applied to project paths.

**Encoding.** Every file Intent reads as text is UTF-8. A record file or
project file whose bytes are not valid UTF-8 is `FILE_UTF8` and is not read
further. A byte order mark (U+FEFF) at the start of a record file or a report
form is removed before the file is read. It is not removed from a JSON file,
so a JSON file that begins with one is not valid JSON. Intent writes UTF-8
with no byte order mark.

**Lines.** The text is split into lines at each LF (U+000A). A CR (U+000D)
immediately before an LF is removed with it. Every other CR counts as
an ordinary character. When the text ends with an LF, no empty line follows it, and
empty text has no line. Lines are numbered from 1. Intent writes LF line
endings and a final LF. When [Follow](currency.md#follow) edits paths or
[Report](reports.md#kept-report) replaces a header, it preserves the
original byte order mark, line endings and presence or absence of a final LF.

**Hashes.** `sha256(b)` is the SHA-256 digest of the bytes `b` as 64
lowercase hexadecimal characters. `short(b)` is the first 16 characters of
`sha256(b)`. When a rule hashes text, the bytes are the text's UTF-8 encoding.

**JSON.** JSON is RFC 8259 JSON. An object with two members whose names are
equal is not valid JSON for Intent.

<a id="paths"></a>

## Project paths

Not in the model: the contract adds this.

A project path names a file or folder relative to the project root.
Separate components with `/`. Require at least one component. Reject
empty components (including a leading or trailing `/`) and components
named `.` or `..`. Reject `\` and characters U+0000 through U+001F
or U+007F anywhere in the path.

Write `.` alone for the project root only where a rule allows it. Compare
paths exactly, including case. A path lies under folder `F` when it begins
with `F/`. Every project path lies under `.`.

<a id="project-file"></a>

## The project file

From the model: M331–334, M345.

`intent/intent.json` is a JSON object with exactly the members `name`, `code`
and `packs`.

```json
{
  "name": "todo",
  "code": [
    "src",
    "tests"
  ],
  "packs": [
    {
      "name": "js-async",
      "version": "1.2.0",
      "fingerprint": "sha256:9f2c0e1d4b7a5c3e8f6d2b1a0c9e8d7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d",
      "applies": [
        "src/**/*.js"
      ]
    }
  ]
}
```

- `name` is a string that is not blank once trimmed and holds no character
  U+0000 to U+001F or U+007F (`PROJECT_NAME`).
- `code` is an array of code roots (`PROJECT_CODE`). Each code root is a
  project path or `.`, and is neither `intent` nor under `intent/`
  (`CODE_ROOT_INVALID`). A code root that does not exist is
  `CODE_ROOT_MISSING`. A repeated code root is read once. An empty array is
  `CODE_ROOTS_EMPTY`: no file is code. When every code root is left out for
  breaking its rule, no file is code either, with no further diagnostic.
- `packs` is an array of adoptions (`PROJECT_PACKS`), each an object with
  exactly `name`, `version`, `fingerprint` and `applies` (`PACK_ENTRY`, once
  for the adoption, which is then not checked further):
  - `name` is a Pack name, and no two adoptions without `PACK_ENTRY` have the
    same name (`PACK_REPEATED`, on the later one);
  - `version` is a Pack version;
  - `fingerprint` is `sha256:` followed by 64 lowercase hexadecimal characters;
  - `applies` is an array of globs (`GLOB_INVALID` for each that is not one).
    An empty `applies` is `PACK_APPLIES_EMPTY`. No path matches the Pack by
    scope. A linked `practice` can still lead to one of its Disciplines.

Text that is not valid JSON, or valid JSON with a repeated member name, is
`PROJECT_JSON`. A value that is not an object is `PROJECT_OBJECT`. Each
missing member is `PROJECT_FIELD_REQUIRED` and each member not named here is
`PROJECT_FIELD_UNKNOWN`.

**Recovery.** For invalid UTF-8, invalid JSON or a value other than an
object, use the project root's folder name, `["."]` and `[]` as the
values of `name`, `code` and `packs`. For a readable object, apply these
defaults only to missing or invalid members. Omit individual code roots
and adoptions that break their rules. Retain the diagnostics.

**Writing.** Start and Adopt write the whole file with JavaScript's
`JSON.stringify(value, null, 2)` followed by an LF. Order the top-level
members as `name`, `code`, `packs` and each adoption's members as `name`,
`version`, `fingerprint`, `applies`. Append a new adoption to `packs`.
Update an existing adoption in place. [Adopt](packs.md#adopt) refuses
to rewrite a project file with errors. Other operations can read the
project using the recovery rules above.

<a id="code-files"></a>

### Code files

From the model: M345.

Treat project path `P` as code only when it meets all six conditions.

1. `P` names a regular file in the working tree. Exclude symbolic links.
2. `P` is a code root, or is under one.
3. `P` is neither `intent` nor under `intent/`.
4. No component of `P` begins with `.`, and no component is `node_modules`.
5. If the project lies in a Git working tree that tracks or allows
   `intent/intent.json`, `P` must appear in the output of
   `git ls-files --cached --others --exclude-standard`, run in the project
   root. Otherwise every file meets this condition.
6. The first 8,000 bytes of the file contain no NUL byte.

A file is explained when a file Description is placed at it or a Description
covers it (see [records.md §descriptions](records.md#descriptions)).

<a id="globs"></a>

### Globs

From the model: M169, M212–217, M331–334.

Match a glob against the whole path. Treat all characters literally
except these wildcards.

| Wildcard | Matches |
| --- | --- |
| `*` | Zero or more characters within one component |
| `?` | One character within one component |
| `**` | Zero or more whole components |

Require a valid project path when treating wildcards as ordinary
characters. A component containing `**` must consist of just those two
characters. For an invalid glob report `GLOB_INVALID` in a Pack adoption
and `RELATION_LINE` in a folder's `selects`.

For example, `src/**/*.js` matches `src/a.js` and `src/x/y/a.js`.
It excludes `src/a.ts` and `lib/a.js`. A Pack applies to a path when one
of its globs matches the path or, for a folder, a code file under it.

<a id="index"></a>

## The index

From the model: M84–86, M260–261, M351.

Intent derives `intent/.index/` entirely from the files described here.
Each implementation chooses the format. An answer must agree with a fresh
read of the files at the start of the operation, even after the index
has been deleted.

Refresh the index when a dependency changes. Rebuild or bypass an
unreadable or unwritable index. An index fault must never block an
operation. Keep reports outside the index so rebuilding it preserves them.

<a id="operations"></a>

## The rules every operation follows

<a id="start-folder"></a>

### Where an operation starts

Not in the model: the contract adds this.

Use the working directory for the CLI and the server's folder for MCP.
Except for Start and Guide, [find the project root](#folder) first.
Refuse with `NO_PROJECT` if there is none. Resolve path arguments from
the start folder, then express them relative to the project root with
`/` as the separator.

<a id="outcomes"></a>

### Outcomes

From the model: M265–267.

| Outcome | CLI exit | Meaning |
| --- | --- | --- |
| answer | 0 | The operation succeeded. Give the result, the next action and the limits of the answer. |
| findings | 1 | The operation ran and found work to do. Examples include validation errors, a report that needs correction and moves Follow could not resolve. |
| refused | 2 | The operation could not run as asked. It writes nothing. |

A refusal gives one line `error <CODE> <message>` per reason, then a
line explaining how to proceed. Print a value from the input or
environment as a JSON string if it contains U+0000 through U+001F or
U+007F. This keeps each reason on one line, including arguments, IDs,
tokens, paths and start folders.

Faults in records alone never block a read. Return an answer with what
Intent could read and name the omissions.

| Refusal code | When |
| --- | --- |
| `NO_PROJECT` | no `intent/intent.json` in the start folder or above it |
| `ARGS` | an unknown option, a missing or malformed value, a repeated option that does not repeat, or the wrong number of arguments |
| `CHANGE_NO_GIT` | the change must come from Git, and the project root is not in a Git working tree |
| `CHANGE_IGNORED` | the repository holding the project ignores `intent/intent.json`, so Git cannot say what changed in it |
| `CHANGE_REV_UNKNOWN` | `--base REV` names no commit |
| `CHANGE_NO_COMMIT` | HEAD has no commit yet |
| `CHANGE_DETACHED` | HEAD is detached |
| `CHANGE_NO_DEFAULT_BRANCH` | no default branch |
| `CHANGE_SHALLOW` | the change must come from Git without `--base`, and the repository is shallow |
| `CHANGE_NO_BASE` | Git finds no commit where the branch left the default branch |
| `CHANGE_READ` | a required Git listing, revision or file needed to compare a change could not be read |
| `FORM_WRITE` | a fresh form or kept report could not be written |
| `MORE_STALE` | a `--more` token does not belong to the answer the same arguments now give |
| `ID_UNKNOWN` | an ID that must name a known record or a Check names none |
| `STAMP_NOT_RECORD`, `STAMP_DISCIPLINE`, `STAMP_NO_SOURCES`, `STAMP_SOURCE_MISSING`, `STAMP_SECTION` | see [currency.md §stamp](currency.md#stamp) |
| `START_EXISTS`, `START_CODE_ROOT` | see [§start](#start) |
| `CREATE_LAYER`, `CREATE_TITLE`, `CREATE_PATH`, `CREATE_PLACE_TAKEN` | see [records.md §create](records.md#create) |
| `JUDGE_NOT_IN_CHANGE` | see [relations.md §checks-for-a-change](relations.md#checks-for-a-change) |
| `FORM_MISSING`, `FORM_KEPT`, `FORM_EDITED` | see [reports.md §report](reports.md#report) |
| `ADOPT_RELEASE`, `ADOPT_PROJECT` | see [packs.md §adopt](packs.md#adopt) |
| `GUIDE_TOPIC` | see [presentation.md §guide](presentation.md#guide) |

<a id="reading"></a>

### Reading intent

From the model: M84–86, M265–267.

Read the files as they stand at the start of the operation. A read can
update the [index](#index) unless the operation forbids it. Include the
readable parts of each known record. Use `(no title)` or `(no summary)`
for empty values. Omit unknown records and unread Checks. Report the
diagnostics that explain their absence.

<a id="start"></a>

## Start

From the model: M248.

**Input.** Start works in the start folder and never searches its
parents. Accept `--code-root PATH` once per file or folder of code.

**Refusals.** Report `START_EXISTS` if `intent/intent.json` exists there.
Report `START_CODE_ROOT` for each path that is missing, lies outside the
start folder, names `intent` or a descendant, or resolves to neither
`.` nor a project path. The general `ARGS` and one-line refusal rules
apply.

**Writes.** Preserve existing records and directories.

1. Write the [project file](#project-file). Use the folder name for
   `name`, each distinct root in input order for `code` (default
   `["."]`) and `[]` for `packs`.
2. Create missing `behavior/`, `assurance/`, `blueprint/`, `description/`
   and `discipline/` folders under `intent/`.
3. Add `/.index/` and `/.reports/` to `intent/.gitignore`. Create the
   file if missing. Append only lines it lacks.
4. Read the project, including any existing records, for the first
   Gaps listing. This read can create or update the index. Start reads
   no change. Use Validate for diagnostics on existing records.

**Response.** Print `Created intent/ for <name>.` Under `Wrote:` list
each path created or appended to in the order above. Include
`intent/.index/` only when the folder first appeared during that read.
If Gaps found unexplained code, show its items under `Code nobody
explains:`. End with the following instruction.

```text
Next: write a Description for each, starting where the code matters most (intent guide description), and narrow "code" in intent/intent.json if it holds what is not code.
```

<a id="validate"></a>

## Validate

From the model: M174–175, M250.

Validate requires a project (`NO_PROJECT`) and takes no arguments
(`ARGS`). Check the project file, every record, each Pack copy against
its adoption and every code file for `CODE_NAMES_ID`. Collect all
diagnostics even when another file has errors. Validate reads no change
and writes only the index.

Print `<r> records, <c> Checks; <e> errors, <w> warnings.` followed by
each [diagnostic](#diagnostics) in order. Give the outcome **findings**
for any error and print `Fix every error, then run intent validate again.`
Otherwise give an **answer** and print `Nothing to fix.` End with
`Not checked:` followed by `what records mean`, `whether a Check is
strong` and `whether a reread recorded by a stamp happened`.

<a id="diagnostics"></a>

## Diagnostics

From the model: M250.

Implementations must agree on code, severity, file and line. The
message can vary. An error breaks a format rule and fails validation.
A warning identifies a permitted choice that may be unintentional.

- Use a project path or, for a Pack release, a path relative to the
  release folder. End a folder path with `/`. Omit the line for folders
  and whole-file diagnostics.
- In the project file, use the line where a member's name starts or an
  array element begins, including an adoption.
- Print `<file>:<line>: <severity> <code> <message>` on one line. Omit
  `<line>:` when there is no line. Sort by file in path order, then line
  (missing first), then code.

Report one diagnostic per fault. Stop at an unreadable header and skip
further checks on an unread Check. Report only the first broken rule
on a relation line. Count a wrapped field once and treat an unknown
field as the one it most likely represents. Suppress `RECORD_SUMMARY`
after `RECORD_TITLE`. For a different layer in a Pack copy, report only
`RECORD_FOLDER` for the placement. An omitted adoption still names its
copy folder.

| Code | Severity | Points at | Rule |
| --- | --- | --- | --- |
| `FILE_UTF8` | error | the file | a record file or the project file is not valid UTF-8 |
| `FILE_SYMLINK` | error | the link | a symbolic link directly in `intent/` or under a layer folder, which is not followed |
| `FILE_UNEXPECTED` | warning | the file or folder | an entry Intent does not read: in `intent/`, or not a `.md` file in a layer folder |
| `PROJECT_JSON` | error | `intent/intent.json`, line 1 | the project file is not valid JSON |
| `PROJECT_OBJECT` | error | `intent/intent.json`, line 1 | the project file is not a JSON object |
| `PROJECT_FIELD_REQUIRED` | error | `intent/intent.json`, line 1 | `name`, `code` or `packs` is missing |
| `PROJECT_FIELD_UNKNOWN` | error | the line of the member's name | a member other than `name`, `code` and `packs` |
| `PROJECT_NAME` | error | the line of `name` | `name` is not a nonblank string |
| `PROJECT_CODE` | error | the line of `code` | `code` is not an array |
| `CODE_ROOT_INVALID` | error | the line of the element | a code root that is not a project path or `.`, or is `intent` or under it |
| `CODE_ROOT_MISSING` | warning | the line of the element | a code root that does not exist |
| `CODE_ROOTS_EMPTY` | warning | the line of `code` | `code` is an empty array |
| `PROJECT_PACKS` | error | the line of `packs` | `packs` is not an array |
| `PACK_ENTRY` | error | the line where the adoption begins | an adoption that is not an object with exactly `name`, `version`, `fingerprint` and `applies` of the right forms |
| `PACK_REPEATED` | error | the line where the later adoption begins | two adoptions with the same name |
| `GLOB_INVALID` | error | the line of the element | an `applies` element that is not a glob |
| `PACK_APPLIES_EMPTY` | warning | the line of `applies` | an adoption that applies nowhere |
| `PACK_COPY_MISSING` | error | the line of the adoption's `name` | no copy folder for an adoption |
| `PACK_COPY_CHANGED` | error | the copy folder | the copy's fingerprint differs from the adoption's |
| `PACK_NOT_ADOPTED` | error | the folder | a folder in `intent/discipline/` that no adoption names |
| `PACK_MANIFEST` | error | `pack.json`, line 1, in a release | a missing or invalid manifest |
| `PACK_EMPTY` | error | `pack.json`, line 1, in a release | a release with no record |
| `RECORD_HEADER` | error | line 1 or 3 | the header's delimiters |
| `HEADER_JSON` | error | line 2 | the header is not a JSON object |
| `HEADER_FIELD_UNKNOWN` | error | line 2 | a header member other than `id` |
| `ID_INVALID` | error | line 2 | `id` is missing or not a record ID |
| `ID_DUPLICATE` | error | line 2 of the later file | two records with one ID |
| `RECORD_FOLDER` | error | line 2 | a record outside its layer's folder |
| `DISCIPLINE_ID_PACK` | error | line 2 | a Discipline ID that does not name its Pack |
| `DESCRIPTION_PLACE` | error | line 2 | a Description placed under `intent/`, or at code of the other kind |
| `DESCRIPTION_CODE_MISSING` | error | line 2 | a Description placed at code that does not exist |
| `RECORD_TITLE` | error | the line where the title should be | no level-1 heading after the header |
| `RECORD_SUMMARY` | error | the line where the summary should be | no summary paragraph after the title |
| `TITLE_REPEATED` | error | the heading | a second level-1 heading |
| `SECTION_REPEATED` | error | the heading | a second Relations or Read against section |
| `SECTION_NAME` | error | the heading | `Relations` or `Read against` not written exactly |
| `READ_AGAINST_NOT_LAST` | error | the first level-2 heading after it | the Read against section is not last |
| `FENCE_UNCLOSED` | error | the opening line | a fence that never closes |
| `CHECK_HEADING` | error | the heading | a Check heading of the wrong level or case |
| `CHECK_SLUG` | error | the heading | a missing or malformed slug |
| `CHECK_SLUG_REPEATED` | error | the heading | a slug used twice in one record |
| `CHECK_PLACE` | error | the heading | a Check in the Relations or Read against section |
| `CHECK_LABEL_FORM` | error | the field line | a known label not written exactly |
| `CHECK_FIELD_UNKNOWN` | error | the field line | a label that is none of the six |
| `CHECK_FIELD_REPEATED` | error | the later field line | a field written twice |
| `CHECK_FIELD_EMPTY` | error | the field line | a field with no value |
| `CHECK_FIELD_MISSING` | error | the Check heading | Claim, Fails when or Applied by is missing |
| `CHECK_TEXT` | error | the first line of the run | text in a Check block that is not a field |
| `CHECK_APPLIED_BY` | error | the field line | Applied by is not `test`, `judgment` or `none yet` |
| `RELATION_LINE` | error | the line | a line of the Relations section not in a relation line's form, with a known verb and a target of the right shape |
| `PATH_INVALID` | error | the line | a `covers` target that is not a project path outside `intent/` |
| `RELATION_LAYER` | error | the line | a verb this record's layer does not write |
| `APPLIES_FOLDER` | error | the line | `applies` in a folder Description |
| `SELECTS_FOLDER` | error | the line | `selects` in a Description without a folder placement |
| `RELATION_TARGET_MISSING` | error | the line | a relation to no known record |
| `APPLIES_CHECK_MISSING` | error | the line | `applies` names no Check that is read |
| `SELECTS_CHECK_MISSING` | error | the line | `selects` names no Check that is read |
| `COVERS_MISSING` | error | the line | `covers` names no regular file |
| `RELATION_TARGET_LAYER` | error | the line | a relation to a record of the wrong layer |
| `APPLIES_TEST_MISSING` | error | the line | the test name does not occur in the described file |
| `RELATION_REPEATED` | warning | the later line | the same linked relation written twice in a record |
| `APPLIES_KIND` | warning | the line | `applies` names a Check that does not declare `test`. The tie is inactive |
| `RELATION_BOTH_SIDES` | warning | the `bounds` line | both sides of one Behavior and Assurance relation written |
| `READ_AGAINST_LINE` | error | the line | a Read against line not in the stamp's form, or a repeated source |
| `DISCIPLINE_READ_AGAINST` | error | the heading | a Read against section in a Discipline |
| `CODE_NAMES_ID` | error | the code file and line | code that names an Intent ID |
| `FORM_HEADER` | error | line 2, or 1 or 3 | a form's header is missing or changed |
| `FORM_SECTION` | error | line 2, or the `## Handing on` heading | a form section or subsection is missing |
| `FORM_BLOCK_MISSING` | error | the `## Checks` heading | a listed Check has no block |
| `FORM_BLOCK_REPEATED` | error | the heading | a Check's block appears twice |
| `FORM_BLOCK_UNLISTED` | error | the heading | a block for a Check the form does not list |
| `FORM_FIELD_REPEATED` | error | the later field line | a field written twice in one block |
| `FORM_RESULT` | error | the Result line, or the block heading | a missing Result or one outside [the four choices](reports.md#filled-form) of `held`, `failed`, `did not decide` and `not applied` |
| `FORM_APPLIED_BY` | error | the Applied by line, or the block heading | an Applied by that does not fit the Result |
| `FORM_JUDGED_BY` | error | the Judged by line, or the block heading | a judgment Check with no one named as judge |
| `FORM_EVIDENCE` | error | the Evidence line, or the block heading | no evidence |
| `FORM_HANDING_ON` | error | the subsection heading or the item | an empty or malformed handing-on list |
| `FORM_CHECKS_CHANGED` | error | line 2 | the Checks for the change no longer match the form |

**Code that names an ID.** Code never names a record or a Check. In each code
file whose bytes are valid UTF-8, a token is a maximal run of the characters
`a` to `z`, `0` to `9`, `_`, `.`, `:` and `-` within one line, with every `.`,
`:` and `-` at its end removed. A token that is the ID of a known record or of
a Check that is read is `CODE_NAMES_ID`, at that file and line, once for each
distinct ID on the line. Only existing IDs count, so a word such as
`description:hover` is a finding only when a record has that ID.

Two form checks depend on the current project. [Report](reports.md#report)
compares the listed Check IDs with those the change brings now
(`FORM_CHECKS_CHANGED`). A test handed on must name a Check the project
still reads (`FORM_HANDING_ON`), even if the change does not bring it.
