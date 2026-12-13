# Files

The `intent/` folder holds a JSON project file and Markdown records.
Git ignores the index, forms and kept reports. Each section below
links to the relevant [contract](../../spec/SPEC.md), available
through `intent guide spec/<name>`.

Use `intent create` for placement and IDs, `intent stamp` for source
stamps and `intent adopt` for Pack copies. Preserve the header that
`intent checks` writes when filling out a report.

## The `intent/` folder

```text
intent/
  intent.json                 the project file
  behavior/                   Behaviors
  assurance/                  Assurances
  blueprint/                  Blueprints
  description/<code mirror>/  Descriptions, placed where the code they explain lives
  discipline/<pack>/          Discipline copies from a Pack, as released
  .gitignore                  written by intent start: the index and reports are not tracked
  .index/                     the index, derived
  .reports/                   report forms, and kept reports in .reports/kept/
```

- The project root is the nearest folder, from where a command starts and
  up, that holds `intent/intent.json`.
- Under the five layer folders, every `.md` file is a record file. Any other
  file is a warning, `FILE_UNEXPECTED`, and is not read. A symbolic link is
  not followed (`FILE_SYMLINK`).
- An entry whose name begins with `.` is skipped, at any depth, so `.index/`,
  `.reports/` and `.gitignore` are never read as intent.
- Folders under `behavior/`, `assurance/` and `blueprint/` may nest, and file
  names there are free. `intent create` names a file after its ID.

A project path is relative to the project root, uses `/`, and is
case-sensitive. The root itself is `.`.

Contract: [project.md, The folder](../../spec/project.md#folder),
[Project paths](../../spec/project.md#paths).

## The project file

`intent/intent.json` is a JSON object with exactly `name`, `code` and
`packs`. Here is the reminders project's file.

```json
{
  "name": "reminders",
  "code": [
    "src",
    "tests"
  ],
  "packs": [
    {
      "name": "js-async",
      "version": "1.0.0",
      "fingerprint": "sha256:baf6175fc12e686e7892d4285a82d06a40afb88622d2fba428a0ed9a0bbc13f1",
      "applies": [
        "src/**"
      ]
    }
  ]
}
```

- `name` is the project's name.
- `code` lists the code roots, each a project path or `.`, never `intent/`
  or a path under it. An empty array means no file is code.
- `packs` holds one adoption per Pack. `intent adopt` writes the name,
  version, fingerprint of the records and `applies`, the globs where the
  Pack applies. An empty `applies` means it applies nowhere (a warning).

When the file cannot be read, Intent uses the folder's name, `["."]`
for `code` and `[]` for `packs`. `intent validate` names the faults.
`intent adopt` refuses to rewrite a project file with errors.

**Code files** are regular files at or under a code root, outside `intent/`,
with no path component beginning with `.` or named `node_modules` and no
NUL byte in their first 8,000 bytes. In a Git working tree that does not
ignore `intent/intent.json`, Git must list the file as tracked, or as
untracked and not ignored. A file is explained by a Description placed
at it or by a linked `covers` line.

**Globs** match a whole path. Within one part, `*` matches any run of
characters and `?` matches one. A part consisting of `**` matches zero or
more whole parts. A Pack's globs start at the project root. A folder
Description's [`selects`](#relations) globs start at that folder.

Contract: [project.md, The project file](../../spec/project.md#project-file),
[Code files](../../spec/project.md#code-files),
[Globs](../../spec/project.md#globs).

## Record files

Intent reads a Markdown record file line by line.

```markdown
---
{"id":"behavior:snoozed-reminder-comes-back-once"}
---
# A snoozed reminder comes back once, ten minutes later

Tap Snooze and the reminder returns once on the same phone, ten minutes
from the tap.

## Outcome

Tapping Snooze dismisses the notification. The phone shows the reminder
once more, ten minutes after the tap. The person can snooze it again.
If the app is closed when the ten minutes end, the reminder returns
when the app next starts, marked as late.

### Check once-after-ten-minutes

**Claim.** With the app running and the todo still open, one snooze
brings that reminder back once, ten minutes from the tap.

**Holds when.** After the first alert at 09:00 and a tap at 09:02, the
next alert for this reminder comes at 09:12. Outcome starts the ten
minutes at the tap. No further alert follows during the observation.

**Fails when.** The alert comes early, arrives late, never returns or
returns again without a second tap. Counting from 09:00 would give 09:10.

**Evidence.** With no further tap, record notifications by reminder
from the first alert. Advance the app clock to one millisecond before
the due time, then to the due time. Compare the count at each step.
Keep observing for an hour after the return to catch another send.

**Limits.** The test observes the app clock and notifier. It leaves
later repeats, display time on a phone, a closed app, another snooze
and a second phone unexamined.

**Applied by.** test

## Edge cases

- Snoozing one reminder leaves every other reminder as it was.
- A reminder whose todo is completed during the ten minutes does not come
  back.
- The delay is fixed at ten minutes. There is no setting.
- The team has yet to decide what a person signed in on two phones
  should see on the second phone.

### Check others-untouched

**Claim.** Snoozing one reminder changes no other reminder.

**Holds when.** The other reminders keep their own due times and
delivery state. The one that already fired stays quiet. The one still
waiting fires once at its original time.

**Fails when.** A different reminder is delayed, dismissed or sent again,
as when the snooze reschedules every reminder.

**Evidence.** Let A and B fire together and leave C due later. Record B
and C before snoozing A and compare them immediately afterwards. Count
each one's notifications separately through C's original due time.

**Limits.** This leaves the timing of A's return to the Check in Outcome.

**Applied by.** test

## Relations

- bounded by assurance:no-reminder-shown-set-ever-lost

## Read against

- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
```

- **The header** takes three lines, `---`, one JSON object holding only
  `id`, and `---`. A file without a readable header is not a record.
- **The title** must be a level-1 heading on the first nonblank line
  after the header.
- **The summary** is the first paragraph after the title. Answers show it
  beside the title. A record without one is an error (`RECORD_SUMMARY`).
- **Sections** start at each level-2 heading. Prose sections take any name.
  `intent create` writes the layer's usual ones. `## Relations` and
  `## Read against` are written exactly so, at most once each, and
  `## Read against` comes last.
- Text between the summary and the first level-2 heading is the lead
  section. Nothing inside a code fence in prose is a heading.

Contract: [records.md, Record files](../../spec/records.md#record-file),
[Header](../../spec/records.md#header),
[Title and summary](../../spec/records.md#title),
[Sections](../../spec/records.md#sections).

## Check blocks

Write the Check in the section that supplies its claim. A Check block
starts at the level-3 heading `### Check <slug>` and runs up to the next
heading of any level or the end of the file. Each field is one paragraph
on any number of lines. An empty line may stand between fields.

| Field | Required | Value |
| --- | --- | --- |
| `**Claim.**` | yes | one statement that is true or false of the software |
| `**Holds when.**` | no | what establishes it, and where each expected result comes from |
| `**Fails when.**` | yes | the wrong programs it exists to catch |
| `**Evidence.**` | no | what must be done and observed to decide it, and where |
| `**Limits.**` | no | what holding does not establish |
| `**Applied by.**` | yes | `test`, `judgment` or `none yet` |

- The slug is lower-case ASCII letters and digits in words joined by single
  hyphens, used once per record. The Check's ID is the record's ID, a colon
  and the slug.
- The fields may come in any order. Any other text in the block, or a label
  written another way, is an error.
- Keep Checks out of Relations and Read against. Write the section's
  prose before its Checks so the reader knows where the prose ends.

Contract: [checks.md, Check blocks](../../spec/checks.md#check-block).

## Relations

Each nonblank line of `## Relations` begins with `- ` followed by the verb
and, when it takes a target, one space and that target.

| Line | Written by | Target |
| --- | --- | --- |
| `- serves <id>` | Description, Blueprint | a Behavior |
| `- follows <id>` | Description | a Blueprint |
| `- keeps <id>` | Description, Blueprint | an Assurance |
| `- bounded by <id>` | Behavior | an Assurance |
| `- bounds <id>` | Assurance | a Behavior |
| `- bounds the whole product` | Assurance | none |
| `- covers <path>` | Description | a file |
| `- applies <check id>, "<test name>"` | a file Description | a Check |
| `- practice <id>` | Blueprint | a Discipline |
| `- selects <check id> for <glob>` | a folder Description | a Check |

A Discipline writes no relation. A line links when its form and writer
fit the table and any target exists and is of the right kind. Read and
Review show unlinked lines too.

Intent reads a linked relation both ways. `bounds B` in an Assurance
gives the same edge as `bounded by` in B. Writing both is a warning.
`covers` and `bounds the whole product` make no edge.

**Selecting a Check.** In the Description of `src/`, a rule ending in
`for **/*.js` matches both `src/send.js` and `src/queue/send.js`. It can
link before either file exists. Within the project, any file path outside
`intent/` can match, including a new or deleted path or one outside the
code roots.

A match brings the named Check and its record for context, without
following the record's other relations. It neither explains the file
nor ties a test. If the walk reaches that record without `selects` too,
it still brings all the record's Checks. Each Check appears once.

A malformed ID or glob gives `RELATION_LINE`. A Description without a
folder placement gives `SELECTS_FOLDER`, and a rule naming a Check that
cannot be read gives `SELECTS_CHECK_MISSING`.

**Tying a test.** A linked `applies` is in force only while the Check
declares `test` and the quoted text occurs in the described file, even
inside a longer name or a comment. A missing name in a readable test
file gives `APPLIES_TEST_MISSING`. A conflicting method gives
the warning `APPLIES_KIND`. Either leaves the tie inactive. A judgment
still needs a judge, and `none yet` stays unapplied.

See [The Relations section](../../spec/relations.md#relations-section),
[Relations in the model](../../spec/relations.md#model-edges) and
[The walk](../../spec/relations.md#walk).

## Stamps

The `## Read against` section is the record's stamp. Only `intent stamp`
writes it. Each line is `- <source> sha256:<16 hexadecimal characters>`.

- Take a file Description's own file first, then each `covers` target,
  then the targets of the record's other relations, each source once.
  `applies` and `selects` name the Check ID. A missing target is still a
  source.
- A code file's hash covers its exact bytes. A record's meaning hash
  covers its title, summary and prose, leaving out Checks, relations
  and the stamp. A [Check's hash](../../spec/checks.md#hash) covers its
  claim, fails when, holds when, evidence and limits. Changing only
  Applied by leaves this hash alone.
- [Drift](../../spec/currency.md#drift) names changed, missing and unstamped
  sources and the ones stamped but no longer used.
- A Discipline has no Read against section.

Contract: [currency.md, The Read against section](../../spec/currency.md#read-against),
[Stamps](../../spec/currency.md#stamps).

## Where records sit

- A Behavior, an Assurance and a Blueprint sit under `intent/behavior/`,
  `intent/assurance/` and `intent/blueprint/`. A record outside its layer's
  folder is an error (`RECORD_FOLDER`).
- **A Description's path is its place in the code.**
  The file `P` has `intent/description/<P>.md`, as in
  `intent/description/src/scheduler/queue.js.md`. The folder `P` has
  `intent/description/<P>/README.md` and the project root has
  `intent/description/README.md`. A file named exactly `README` needs a
  `covers` line in its folder's Description.
- A file Description explains its file and each file it covers. A folder
  Description is brought by every fetch under its folder, but explains only
  the files it covers.
- A Discipline sits directly in `intent/discipline/<pack>/`.

Contract: [records.md, Placement](../../spec/records.md#placement),
[Descriptions](../../spec/records.md#descriptions),
[Discipline copies](../../spec/records.md#discipline-copies).

## IDs

- **A record ID** is a layer, a colon and a name:
  `behavior:reminder-fires-time-once-even`. A **Check ID** adds a colon and
  the slug: `behavior:snoozed-reminder-comes-back-once:others-untouched`.
- **From a title** (Behavior, Assurance, Blueprint): the title's words,
  lowercased, accents and apostrophes removed, small words such as `a`, `the`
  and `when` dropped (`no`, `not`, `never`, `only` and `once` stay), joined
  with `-` and cut to whole words within 32 characters. "No reminder shown as
  set is ever lost" gives `no-reminder-shown-set-ever-lost`.
- **From a path** (Description): each part lowercased, every character other
  than `a`-`z`, `0`-`9`, `_` and `-` replaced with `-`, joined with `.`.
  `tests/reminders/snooze.test.js` gives
  `description:tests.reminders.snooze-test-js` and `.` gives
  `description:root`.
- **A name that is taken** gets `-2`, `-3` and so on.
- **A Discipline's ID** is chosen by its Pack's authors:
  `discipline:<pack>.<name>`, as `discipline:js-async.errors-never-swallowed`.
- A record keeps its ID when its title changes or its file moves.
  Changing a Check's slug gives it a different ID.

Contract: [records.md, IDs](../../spec/records.md#ids).

## Pack releases and adopted copies

A Pack release is a folder holding `pack.json` and one record file per
Discipline, directly in the folder:

```json
{"name": "js-async", "version": "1.0.0", "title": "Asynchronous JavaScript that fails loudly"}
```

- `name` is lower-case letters and digits joined by hyphens. `version` is
  compared exactly, never ordered. `title` is not blank.
- A release is valid when its manifest is, it holds at least one record, and
  every record is a Discipline of this Pack with no error.
- Its fingerprint is a hash over each record file's name and bytes, not
  `pack.json`.
- `intent adopt` copies the record files byte for byte into
  `intent/discipline/<name>/`. The copy is never edited: a copy that differs
  from its adoption's fingerprint is `PACK_COPY_CHANGED`, an adoption with no
  copy `PACK_COPY_MISSING`, and a copy no adoption names `PACK_NOT_ADOPTED`.

Contract: [packs.md, Pack releases](../../spec/packs.md#release),
[The adopted copy](../../spec/packs.md#adopted-copy).

## Report forms and kept reports

[`intent checks`](commands.md#checks) starts a fresh
`intent/.reports/<name>.md` for a change with paths unless given `--list`
or `--judge`. The name is the UTC day and four random lowercase hexadecimal
digits, as in `2026-05-04-7c1e`. A fresh form leaves every earlier form
intact. Forms and kept reports stay out of the index and out of Git.

**The header** takes three lines, `---`, one JSON object and `---`.
`intent checks` writes these members in order. Leave them as written.
Even a change in their order gives `FORM_HEADER`.

| Member | Value |
| --- | --- |
| `form` | the form's name |
| `made` | when it was made, in UTC |
| `revision` | the commit at HEAD, or `null` |
| `base` | the commit the change starts from, or `null` when the paths were given |
| `given` | `true` for paths given explicitly, `false` for a change read from Git |
| `uncommitted` | whether the Git change held uncommitted work, or `null` for given paths |
| `paths` | the changed paths in path order |
| `change` | a fingerprint of the base or `given`, then each path with the hash of its bytes or `deleted` |
| `checks` | the Check IDs in form order, each once |
| `version` | the number `2` |
| `basis` | one entry per Check, in `checks` order, holding `id`, `claim` and `hash` |

**The basis** keeps the original claim. Its hash covers the Check ID, all
six fields, the protected section's name and number, the record's meaning
and the paths and names of tests in force. Changing Applied by can change
this hash while leaving the [stamp](#stamps) unchanged. Editing a test
without changing its path, name or tie leaves the basis alone.

**The body** has `## The change`, `## How to fill this form`, `## Checks`
with one level-3 block per listed Check, and `## Handing on`.

| Field to fill | Value |
| --- | --- |
| `**Result.**` | `held`, `failed`, `did not decide` (applied but inconclusive) or `not applied` |
| `**Applied by.**` | `nothing` for `not applied`, otherwise `judgment` or `<test file> "<test name>"` |
| `**Evidence.**` | what you observed or why you could not apply the Check, never blank or `-` |
| `**Judged by.**` | for a judgment, who judged, or `the author; no other judge` |

A value may continue on the following lines. Under `## Handing on`, each of
`### Tests that apply Checks` and `### Intent that looked missing, wrong or
unclear` holds at least one item `- ...`, or `- none`. A test item is
`- <check id>, <test file> "<test name>"`. You can hand on a test for any
Check the project currently reads, including one outside this change.

If `## Checks` or `## Handing on` appears more than once, Intent reads all
the sections in file order. Give each listed Check exactly one result block
across the whole form. A second block for the same ID prevents submission.

**A kept report** lives at `intent/.reports/kept/<name>.md`. Only the
JSON line changes. [`intent report`](commands.md#report) appends `kept`
(the time), `codeMoved` (whether the change fingerprint differed) and,
if it differed, `changeWhenKept`. The last member, `changedChecks`, lists
the IDs whose basis changed between making and keeping the form, in
form order. An empty array means every basis matched. The original
claims and the agent's results stay as written.

A kept report is final. The source form stays in place, independent of
the kept file. A form counts as pending only while it has no kept report
of the same name. Saving the source again cannot amend a report.

A missing basis gives `FORM_HEADER` on line 2. Start a fresh form and
apply the Checks again. [Reports](commands.md#reports) lists a kept file
with an incomplete header under `Could not read` and continues with
the other files.

See [The form](../../spec/reports.md#form),
[What the form remembers about a Check](../../spec/reports.md#basis),
[What a result means](../../spec/reports.md#results),
[How a filled form is read](../../spec/reports.md#filled-form) and
[The kept report](../../spec/reports.md#kept-report).

## The index

`intent/.index/` is derived from the files above and holds nothing else. Its
format is not part of the contract. Every answer is the one the files give,
with or without it, so deleting it changes no answer. It is refreshed whenever
a file it depends on changed, bypassed when it cannot be read or written, and
never holds reports.

Contract: [project.md, The index](../../spec/project.md#index).

## Diagnostics

`intent validate` prints each fault as one line:

```text
intent/description/tests/scheduler/restart.test.js.md:22: error APPLIES_TEST_MISSING the test name does not occur in the described file: "fires exactly once" is not in tests/scheduler/restart.test.js
```

- The form is `<file>:<line>: <severity> <code> <message>`, or
  `<file>: <severity> <code> <message>` for a file or folder as a whole.
- They are listed by file in path order, then by line, then by code.
- An error breaks a rule. A warning names something allowed but probably
  unintended. Validation fails when there is an error.
- One fault gives one diagnostic. Two implementations agree on the code,
  severity, file and line. The message is prose and may differ.

See [Diagnostics](../../spec/project.md#diagnostics) for each code, its
severity and where it points.
