# Records

A record is a Markdown file with an ID, title, summary and sections.
Create supplies the ID and placement. Separate contracts define
[Check blocks](checks.md#check-block), [Relations](relations.md#relations-section)
and [Read against](currency.md#read-against).

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="record-file"></a>

## A record file

From the model: M32–34, M36–63, M65–73, M90–94, M105–108.

A record file is Markdown that Intent reads line by line. It does not parse
CommonMark beyond the line forms below.

Each record supplies the meaning for its own Checks. A Behavior supplies
an outcome, an Assurance a quality under stated conditions, a Blueprint a
decision about structure, a Description a fact about the code, and a
Discipline a practice with its exceptions. Each can have zero or more
[Checks](checks.md#check-block).

In this example the Behavior settles what happens after a missed reminder.
The Check in Outcome protects just that case. Removing the Check would
leave the requirement in the record.

```markdown
---
{"id":"behavior:reminder-fires-time-once-even"}
---
# A reminder fires at its time, once, even if the app was closed

A user who sets a reminder on a todo gets one notification at its time
or, if the app was closed, when the app next starts.

## Outcome

While the app is open the notification arrives at the reminder's time.
If the reminder falls due while the app is closed, it waits for restart.
The user gets one notification marked late between the start of the app
and the first display of the list, inclusive. Later starts never repeat it.

### Check fires-once
**Claim.** A missed reminder waits for restart, appears once with the late
mark by the first list display and stays silent on later starts.
**Fails when.** A reminder arrives before restart, has not arrived by that
display, lacks the late mark or appears more than once.
**Applied by.** test

## Relations

- bounded by assurance:reminder-app-accepted-never-lost

## Read against

- assurance:reminder-app-accepted-never-lost sha256:3f9c2a1b7d4e6f80
```

This is the short form. The [six-field example](checks.md#check-block)
shows how to specify the observations and their limits for the same claim.

<a id="line-forms"></a>

### Line forms

Not in the model: the contract adds this.

**Headings.** At the start of a line, one to six `#` characters followed
by one space and text containing a nonwhite character introduce a heading.
The number of `#` characters gives its level. Trim the text after the
space. For example, `##  Relations` names the section `Relations`.
Ignore leading spaces only in heading text. Indenting the `#` characters
prevents recognition. Lines inside a fence cannot form headings.

**Fences.** Outside Check blocks, Relations and Read against, a run of
at least three backticks or tildes opens a fence at the start of a line
after at most three spaces. Close it with the same character repeated at
least as many times, after at most three leading spaces and followed only
by white space. Include both delimiter lines in the fence. For an
unclosed fence, report `FENCE_UNCLOSED` at the opening line and include
the rest of the file.

<a id="header"></a>

### Header

From the model: M65–69.

Read the first three lines in order of precedence below.

1. Require exactly `---` on lines 1 and 3. Report `RECORD_HEADER` at
   line 1 if there are fewer than three lines. Otherwise use the first
   incorrect delimiter's line.
2. Require a JSON object on line 2 (`HEADER_JSON`).
3. Require a valid record ID in `id` (`ID_INVALID` at line 2).
4. With a valid ID, report any additional members as a single
   `HEADER_FIELD_UNKNOWN` at line 2.

A failure in steps 1 through 3 ends the read. The file contributes
no record. Once the ID is known, retain the record
even with an extra header field or errors in its body.

<a id="title"></a>

### Title and summary

From the model: M65–66.

The first nonblank line after the header must be a level-1 heading.
Use its text as the title. Otherwise report `RECORD_TITLE` at that line,
leave the title empty and start reading the summary at that same line.
When no nonblank line follows the header, use line 3 for the diagnostic.

Skip blank lines after the title. Read the summary as one run of nonblank
lines up to the next heading, blank line or end of file. A fence opener
cannot start a summary. A fence opener after the first summary line is
part of the text and opens no fence. Trim each line and join with a
single space.

An absent summary has the empty string as its value. Report
`RECORD_SUMMARY` at the first nonblank line after the title or at the
title itself if no such line exists. Suppress this diagnostic when
`RECORD_TITLE` applies.

Any level-1 heading after the title position gives `TITLE_REPEATED` at
that heading. It ends a Check block and otherwise counts as an ordinary
line in its section. Suppress additional diagnostics on that line in
Relations or Read against.

<a id="sections"></a>

### Sections

From the model: M65–73.

The unnamed lead section contains the lines after the summary up to
the first level-2 heading. Each level-2 heading starts a section named
by its text and ending just before the next level-2 heading or at end
of file. Levels 3 through 6 belong to that section. [Check headings](checks.md#reading-a-block)
introduce blocks within it.

Authors choose their own prose headings. Two names have special rules.

- Compare `Relations` and `Read against` exactly. If a name matches only
  after lowercasing and removing one final `:` when present, report
  `SECTION_NAME` and read it as the corresponding special section.
- Allow at most one of each. A repeated heading gives `SECTION_REPEATED`.
  Read the lines under it with the same rules as the first occurrence.
- Read against comes last. Report `READ_AGAINST_NOT_LAST` on the first
  subsequent level-2 heading other than another Read against heading.

<a id="placement"></a>

## Placement

From the model: M36–63, M346–350.

Each record sits in the folder of its ID's layer: a Behavior under
`intent/behavior/`, an Assurance under `intent/assurance/`, a Blueprint under
`intent/blueprint/`, a Description under `intent/description/` and a
Discipline directly in a folder `intent/discipline/<pack>/`. A record anywhere
else is `RECORD_FOLDER`, at line 2, and is still read with its ID's layer.

<a id="descriptions"></a>

### Descriptions

From the model: M75–79.

The Description file determines its place in the code tree.

| Under `intent/description/` | Place |
| --- | --- |
| `README.md` | Project root (`.`) |
| `<P>/README.md` | Folder `P` |
| Any other `<P>.md` | File `P` |

A file Description explains the file at its place and each additional
file it covers. A folder Description participates in Fetch for a path
under the folder. It explains only the files it covers by name. A code
file named exactly `README` would use the folder's own Description path.
Cover that file from the folder Description.

For [Create](#create) and [Follow](currency.md#follow), the new Description
must be visible to the [project reader](project.md#folder). A component
beginning with `.` would hide it. The destination file must be free and
each existing parent under the project root must be a directory. A file
or symbolic link in place of a directory blocks the placement. If the
destination cannot be checked, for example because the added `.md` makes
the filename too long, the placement is blocked.

Report placement errors at line 2. Apply the first matching rule.

1. Use `DESCRIPTION_PLACE` for `intent` or anything under it, for a file
   Description placed at a folder or a folder Description placed at a file.
2. Otherwise use `DESCRIPTION_CODE_MISSING` when the expected regular
   file or folder does not exist.

A Description may explain a file outside the code roots.

<a id="discipline-copies"></a>

### Discipline copies

From the model: M60–63, M330–331, M350.

`intent/discipline/<pack>/` holds the copy of the Pack named `<pack>`, as
released (see [packs.md §release](packs.md#release)). Each record in it is a Discipline whose ID has
[the form](#ids) `discipline:<pack>.<name>`. Report `DISCIPLINE_ID_PACK`
at line 2 for the wrong Pack or an invalid Discipline name. A record of another layer there is
`RECORD_FOLDER` only, since it sits outside its layer's folder.

<a id="ids"></a>

## IDs

From the model: M67–69.

A record ID has the form `<layer>:<name>`. The layer is `behavior`,
`assurance`, `blueprint`, `description` or `discipline`. The name must
match `^[a-z0-9_]([a-z0-9._-]*[a-z0-9_])?$`.

A Check ID adds a second colon and the Check's slug. For example,
`behavior:reminder-fires-time-once-even:fires-once` identifies a single
Check. Both ID forms work unquoted in common shells.

A title edit or file move leaves the record ID intact. Changing a slug
creates a different Check. If two files declare the same record ID,
report `ID_DUPLICATE` at line 2 of the later file in path order and
stop reading that file.

Create derives the name from a title or path. A name is taken when
`<layer>:<name>` identifies a known record or, for layers other than
`description`, when `intent/<layer>/<name>.md` exists. In that case try
`<name>-2`, `<name>-3` and so on until a name is free.

Normalization and general categories are those of the Unicode version the
implementation carries. An ID is made once and then kept in its file, so a
later Unicode version changes no existing ID.

**Names from titles.** Use this sequence for a Behavior, Assurance or Blueprint.

1. Decompose the title to Unicode Normalization Form KD and remove every
   character of general category Mn (nonspacing marks).
2. Remove every `'` (U+0027) and `’` (U+2019).
3. Lowercase.
4. The words are the maximal runs of `a` to `z` and `0` to `9`.
5. Drop each word on this list: `a`, `an`, `and`, `are`, `as`, `at`, `be`,
   `been`, `by`, `for`, `from`, `had`, `has`, `have`, `if`, `in`, `into`, `is`,
   `it`, `its`, `of`, `on`, `or`, `so`, `than`, `that`, `the`, `their`,
   `then`, `there`, `these`, `they`, `this`, `those`, `to`, `was`, `were`,
   `when`, `where`, `which`, `while`, `with`. Words such as `no`, `not`,
   `never`, `only` and `once` stay.
6. If no word remains, use the words of step 4. If there are none, the name is
   `untitled`.
7. Join the words with `-`. If the result is longer than 32 characters, keep
   the longest run of whole words from the start, joined with `-`, that has at
   most 32 characters. If the first word alone is longer, keep its first 32
   characters.

"A reminder fires at its time, once, even if the app was closed" gives
`reminder-fires-time-once-even`. "A reminder the app accepted is never lost"
gives `reminder-app-accepted-never-lost`.

**Names from paths.** A Description at `.` has the name `root`. For
other paths, apply these steps to each component and join the results
with `.`.

1. Decompose to Normalization Form KD and remove every character of general
   category Mn.
2. Lowercase.
3. Replace every character other than `a` to `z`, `0` to `9`, `_` and `-` with
   `-`. This replaces each `.`.
4. Replace each run of `-` with one `-`, and remove `-` from both ends.
5. If nothing remains, the component is `x`.

`src/scheduler/queue.js` gives `description:src.scheduler.queue-js`,
`tests/reminders/firing.test.js` gives
`description:tests.reminders.firing-test-js`, and the folder `src` gives
`description:src`. `src/a-b.js` and `src/a.b.js` both map to `src.a-b-js`.
Whichever is created second becomes `description:src.a-b-js-2`.

**Discipline IDs.** Pack authors assign each Discipline an ID of the form `discipline:<pack>.<name>`, where `<pack>` is the Pack's name and
`<name>` matches `^[a-z0-9]([a-z0-9._-]*[a-z0-9])?$`. A Pack name has no `.`,
so the Pack is the part between the colon and the first `.`.

<a id="create"></a>

## Create

From the model: M122–150, M212–217, M235–239, M249.

**Takes** a layer and a title, or `description` and a path. The title is
every argument after the layer, joined with one space.

**Refusals.** Check the layer, its input and the destination.

- `CREATE_LAYER` applies outside `behavior`, `assurance`, `blueprint`
  and `description`. For `discipline`, direct the author to Adopt.
- `CREATE_TITLE` applies to a title that is blank after trimming or
  contains CR or LF. A title occupies one line.
- `CREATE_PATH` names the first applicable problem in this order.
  The path does not exist, lies outside the project, names `intent` or
  a descendant, qualifies as neither the root nor a project path,
  includes a component beginning with `.`, names a file called `README`
  or identifies neither a regular file nor a folder. A backslash or
  control character (U+0001 through U+001F or U+007F) makes a project
  path invalid.
- `CREATE_PLACE_TAKEN` identifies an existing Description at that place
  or names the obstacle blocking its [destination](#descriptions).

Print paths containing U+0000 through U+001F or U+007F as JSON strings
to keep refusals on one line.

**ID.** Derive the name from the title or path as [§ids](#ids) says.

**Destination.** Create one file. A Behavior, Assurance or Blueprint
goes in `intent/<layer>/<name>.md`. A file Description goes in
`intent/description/<path>.md` and a folder Description in
`intent/description/<path>/README.md`. Use `intent/description/README.md`
for the project root.

**Content.** Start with `---`, `{"id":"<id>"}`, `---`, `# <title>` and
a blank line, each on its own line. For a Description use its path as
the title, or `the project root` for `.`. Write each section as
`## <name>` followed by a blank line. End with `## Relations` and an LF.

| Layer | Sections |
| --- | --- |
| Behavior | Outcome, Edge cases, Relations |
| Assurance | Holds under, Limits, Relations |
| Blueprint | Decision, Why, Rejected, Cost accepted, Relations |
| Description | How it works, Why it is shaped this way, What callers rely on, Relations |

The skeleton has no summary, so Validate reports `RECORD_SUMMARY` until the
summary is written.

**Existing faults.** Read every record header to avoid collisions with
known IDs. Other records' errors do not block Create. It reads no change.
The general refusals `NO_PROJECT` and `ARGS` still apply.

**Response.** Begin with `Created <file> with the ID <id>.` If step 7
shortened the name, print the omitted words in order, joined with `, `.

```text
The ID leaves out the title's last words, <words>: a name keeps whole words up to 32 characters. An ID never changes, so if this one misleads, remove <file> and create the record again under a shorter title.
```

If the first word alone was cut, replace the first sentence with
`The ID is the first 32 characters of the title's first word.`

Give writing guidance for the selected layer. Explain the summary, each
section, the six Check fields, which three are required and how to name
a stable slug. Show the layer's relations and explain that each connection
needs only one writer.

| Layer | Distinction the author should make |
| --- | --- |
| Behavior | Actor, trigger, observable outcome and a near miss |
| Assurance | Conditions, measure or interruption point, and a limit |
| Blueprint | Decision, permitted implementation and forbidden shortcut |
| Description | A title naming the code's effect, an entry point, an observation available to a caller and a failure path |

For a Description, distinguish `covers` for another file, `applies` for
a test that decides a whole Check and `selects` for a folder rule that
brings a Check to matching paths. Ask the author to locate support for
the Claim in the section, use related records to find evidence and
compare a failure with a permitted case. Point to `intent guide writing`
for a worked example.

Finish with `Before writing, see what intent already says: intent search
<the title's words>` (use `intent fetch <path>` for a Description) and
`When it is written: intent validate. More: intent guide <layer>.`
