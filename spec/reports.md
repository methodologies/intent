# Reports

A report records one agent's evidence for one change. Use `intent checks`
to prepare the form, `intent report` to validate and keep the completed
account, and `intent reports` to retrieve accounts by Check, record,
path or date.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="results"></a>

## What a result means

From the model: M110–118, M285–298.

Each Check on a form gets one result for that change. **Evidence** in a
[Check](checks.md#check-block) describes the observation to make. **Evidence**
in a report records what the agent actually saw, including what prevented
a decision.

Consider the [Check for missed reminders](checks.md#check-block). The
test observes A and B from before they fall due through two further
starts. Each row describes a different run.

| Result | What happened | Example evidence |
| --- | --- | --- |
| `held` | The Check was applied and what it requires was observed. | From 08:55 through 09:35 the only arrivals were one each for A and B, both marked late, on the first restart by the time the list appeared. |
| `failed` | The Check was applied and a named failure was observed. | A arrived on the first start and again on the second. |
| `did not decide` | The Check was applied but the evidence could not settle it. | A and B each arrived once, marked late, after restart. The recorder missed the first display, so the order relative to that display is unknown. |
| `not applied` | The agent could not or did not apply the Check. | The test runner could not start on this machine. |

An observed repeat refutes the claim even if the recorder missed the first
display. Missing observations matter when they leave the answer open.
For an inconclusive attempt, name the test or judgment used. For an
unapplied Check, give `nothing` under **Applied by** and the reason under
**Evidence**. The [field rules](#filled-form) check the account's form.
Keeping it gives no verdict on the software.

<a id="forms"></a>

## Report forms and kept reports

From the model: M246–247, M285–290, M352.

`intent checks` writes a Markdown form in `intent/.reports/`.
Report writes a separate, final account in `intent/.reports/kept/`.
Both stay out of the index. Start's `intent/.gitignore` keeps them out
of Git.

**Names.** A form's name is the date it was made, in UTC, as `YYYY-MM-DD`, a
hyphen, and 4 lowercase hexadecimal characters chosen at random, such that
neither `intent/.reports/<name>.md` nor `intent/.reports/kept/<name>.md`
exists. Create `intent/.reports/<name>.md` exclusively. A name taken
in the meantime calls for another name. Leave earlier forms intact.
A form is pending only while its name has no entry in `kept/`. Apply
this rule to every list and count of unkept forms, even if a kept
report is damaged.

<a id="form"></a>

### The form

From the model: M285–290, M302–306.

The form's first three lines are `---`, one JSON object, and `---`.
The object has exactly these members in order.

| Member | Value |
| --- | --- |
| `form` | the form's name |
| `made` | when it was made, as `YYYY-MM-DDTHH:MM:SS.sssZ` in UTC |
| `revision` | the commit at HEAD, 40 hexadecimal characters, or `null` when there is none |
| `base` | the commit the change starts from, or `null` when the paths were given |
| `given` | `true` for explicitly supplied paths |
| `uncommitted` | whether the Git change included uncommitted work, or `null` for explicit paths |
| `paths` | the changed paths, in path order |
| `change` | the fingerprint of the change |
| `checks` | the IDs of the Checks the form lists, in its order, none repeated |
| `version` | the number `2` |
| `basis` | one [entry](#basis) for each ID in `checks`, in that order |

Every form carries the Check basis, including an empty array when
the change selects no Checks. Never infer missing entries from the
body or from the project at submission.

**Change fingerprint.** Start with the base commit or the word `given`.
Append one line per changed path in path order. Write the path, a tab
and `sha256` of the file's exact bytes. Use `deleted` in place of the
digest when there is no regular file. Join the lines with LF and omit
the final LF. Prefix `sha256` of this text with `sha256:`.

Failure to inspect a path or read a regular file leaves the fingerprint
unknown. Refuse with `CHANGE_READ` before writing a form or keeping an
account. Only a successful read of zero bytes gives the digest of an
empty file.

**Body.** Generate the following sections in order. Format commands
according to the [answer rules](presentation.md#answers).

1. Start with `# Report form <name>`. State the form's purpose, require
   every Check to be filled in and give the exact submission command.
2. In `## The change` list the paths. For explicit paths, identify that
   scope and ask the reader to inspect the files as they stand. For a
   Git comparison, give the base, revision and command
   `git -C <root> diff --relative <base>`. List any untracked paths
   separately as `- Not tracked by git, so read them as they are: <paths>.`
3. In `## How to fill this form` give enough instructions to complete
   every field and both handoff lists without another reference.
4. In `## Checks` write one block per ID in `checks` order. Start with
   `### <check id>` and `Protects: <record id>, "<title>"`. Follow with
   `Claim: <claim>`, `Holds when: <holds when>`, `Fails when: <fails when>`,
   `Evidence: <evidence>` and `Limits: <limits>` on separate lines. Omit
   Holds when, Evidence or Limits when absent. Add one or more
   `How to apply it: ...` lines. Leave four empty fields, one per line,
   in order (`**Result.**`, `**Applied by.**`, `**Evidence.**`,
   `**Judged by.**`). End each block with an empty line.
5. Under `## Handing on` add `### Tests that apply Checks` and
   `### Intent that looked missing, wrong or unclear`. Give each one
   instruction line and one line holding `- `.

<a id="basis"></a>

### What the form remembers about a Check

From the model: M90–103, M110–114, M292–295, M302–307, M311–316.

Each entry in `basis` is an object with exactly three members in order.
`id` is the Check ID. `claim` is the Claim as read when the form was made.
`hash` is `sha256:` followed by the 64 lowercase hexadecimal characters of
`sha256` of the UTF-8 text that JavaScript's `JSON.stringify` gives for
this array, without indentation or a final LF.

1. The Check ID.
2. Six separate values in this order, as [read](checks.md#check-block)
   from the record. Use Claim, Holds when, Fails when, Evidence, Limits
   and the declared Applied by. An absent text is the empty string.
   A missing or invalid method is `null`.
3. A pair `[name, number]` for the [section](records.md#sections)
   holding the Check. Number the named prose sections from 1 in file
   order, so two with the same name remain distinct. Use
   `["(before the first section)", 0]` for the lead section.
4. The text used for the owning record's
   [meaning hash](currency.md#stamps). This includes its title, summary
   and prose. Its other Checks, relations and stamp are left out.
5. An array of the tests in force for this Check. Each is a pair
   `[file path, test name]`. Include each pair once, ordered by path
   then by name, both in UTF-8 byte order. Use `[]` for no tests.

For example, a change from judgment to test leaves the
[Check hash used by stamps](checks.md#hash) alone and changes this hash.
Changing a test's code while keeping its path, name and tie in force
leaves this hash alone. An agent still has to examine what the test does.

<a id="filled-form"></a>

### How a filled form is read

From the model: M116–118, M285–290, M292–295, M302–306.

Read the header first. Check the two `---` lines in order. A missing or
incorrect delimiter gives `FORM_HEADER` at its line, 1 or 3. Then check
line 2 for exactly the [listed members](#form) in the given order and with
the given types. The `form` must match the file's name and `checks` must
contain no repeated ID. Require `version` to be the number `2`. Check
the length of `basis` and every entry's members, order and types, the
form of the ID and hash, and the ID against the corresponding position
in `checks`. The Claim is a string without LF and
may be empty on a broken record. A violation, even swapping two members,
gives `FORM_HEADER` at line 2. Stop at the first header error.

**Sections.** Recognize headings and fences as in
[records.md §line-forms](records.md#line-forms). Match heading text exactly.
Each level-2 heading starts a section that runs to the next level-2 heading
or the end of the file. Within it, each level-3 heading starts a subsection
that runs to the next heading of level 1 to 3 or the end of the file. Inside
a fence, lines still count as fields or items when they fit the rules below,
but never as headings.

All `## Checks` sections contribute blocks to one list in file order. All
`## Handing on` sections contribute items to the same two lists. Headings in
other sections contribute to neither.

- Report `FORM_SECTION` at line 2 once for each of these two sections that
  never appears. A missing section gives no diagnostics for its contents.
- When `## Handing on` appears, report `FORM_SECTION` at its first heading
  once for each required subsection missing from every `## Handing on` section.

**Test reference.** Write `<test file> "<test name>"`. The opening
double quote is the first one preceded by white space. The closing
quote must end the text. Between the two, require at least one
character and allow interior quotes. Take everything before the run
of white space introducing the opening quote as a project path.

| Input | File | Test name |
| --- | --- | --- |
| `tests/my file.js "loads it"` | `tests/my file.js` | `loads it` |
| `tests/q.js "says "hi""` | `tests/q.js` | `says "hi"` |
| `tests/a "b".js "n"` | `tests/a` | `b".js "n` |

The last case shows why a path containing white space immediately
followed by a double quote cannot be represented.

**Blocks.** Each subsection of `## Checks` is a block keyed by its heading's
text. In a block, a field line is a line that begins with exactly `**Result.**`,
`**Applied by.**`, `**Evidence.**` or `**Judged by.**`. A field's value is the
rest of its line, trimmed, followed by every nonblank line after it up to the
next field line or the block's end, each trimmed and joined with one space.
Lines before a block's first field line are not read. A field line that
repeats a field in the same block gives `FORM_FIELD_REPEATED`. Keep the first.

- Report `FORM_BLOCK_MISSING` at the first `## Checks` heading for each ID
  in `checks` without a block anywhere in the list.
- For a key absent from `checks`, report `FORM_BLOCK_UNLISTED` at its first
  block's heading. For any key, report `FORM_BLOCK_REPEATED` at every later
  block's heading, even in another `## Checks` section. For example, if a
  listed Check says `held` in its first block and `failed` in the next, the
  reader returns `held` with the diagnostic. Report refuses the whole form.

**Fields.** In the first block for each listed Check, remove one final
period from each value and trim. Read a missing field as empty. Report
each broken rule once at the field's line, or at the block heading
if the field is missing.

1. **Result.** Lowercase and collapse white space to single spaces.
   Require [one of the four results](#results). On `FORM_RESULT` skip
   the remaining field rules for this block.
2. **Applied by.** For `not applied` require `nothing`. For `held`,
   `failed` or `did not decide` require `judgment` or a test reference
   as above. Ignore case for `nothing` and `judgment`. Report
   `FORM_APPLIED_BY` for any other value.
3. **Judged by.** For a result applied by judgment, name the judge or
   disclose `the author; no other judge`. An empty value or `-` gives
   `FORM_JUDGED_BY`. Ignore this field for all other applications.
4. **Evidence.** An empty value or `-` gives `FORM_EVIDENCE`.

These checks establish that the author supplied an account. A name
alone cannot establish the judge's independence. The reader must
assess whether the observations support the result.

**Handing on.** Each of the two subsection names below identifies one list.
Append the items from every subsection with that name under `## Handing on`
in file order. An item is a line that is `-` or begins with `- `. Its text
is the rest, trimmed. Ignore empty items and other lines.

- A subsection that appears must supply at least one item across all its
  occurrences. For an empty list report `FORM_HANDING_ON` once at its first
  subsection heading. An item `none`, in any case and with or without a
  full stop, says there is nothing to hand on.
- Each item of `### Tests that apply Checks` is `none` or `<check id>, <test
  file> "<test name>"`. Use a comma followed by one or more spaces. The
  Check must be read in the current project. It can be outside the change
  and absent from `checks`. Naming it here adds no result block. Report a
  malformed item or unknown Check as `FORM_HANDING_ON` at the item's line.
- Each item of `### Intent that looked missing, wrong or unclear` is free text:
  what looked missing, wrong or unclear, and the record ID, Check ID or path it
  is about.

<a id="kept-report"></a>

### The kept report

From the model: M93–94, M285–289, M292–296, M302–307.

After staging the complete report, take a final reading of the form.
This is the submission snapshot. If the bytes differ from the ones
assessed or cannot be read, stop with `FORM_EDITED`. Publish that
snapshot with the header changes below at `intent/.reports/kept/<name>.md`
exclusively. Never replace a kept report, even if another writer kept
it during assessment. A failed write gives `FORM_WRITE`.

Leave the source form in place on success and refusal. An editor may
still have it open or may replace it on save. The kept file must be
independent of that file. A save after the snapshot leaves the report
final. Check once after publication and, if the source now differs,
tell the author where to find it and to use a fresh form for a correction.
No operation watches for subsequent edits.

Replace only line 2. Keep the form's members and their values in order,
including the original `basis`. Append these members in order.

| Member | Value |
| --- | --- |
| `kept` | when the report was kept, in the form of `made` |
| `codeMoved` | whether the current fingerprint of the change differs from `change` |
| `changeWhenKept` | that current fingerprint, present only when `codeMoved` is `true` |
| `changedChecks` | the IDs whose [basis](#basis) changed, each once in `checks` order |

An empty `changedChecks` means the comparison found no difference.
A missing `changedChecks` makes the kept header invalid.

<a id="report"></a>

## Report

From the model: M247, M292–295, M302–307.

**Input.** Give the form name or its path. If a kept file of that name
exists, refuse with `FORM_KEPT`. For a missing name or absent source,
refuse with `FORM_MISSING`, list pending forms and suggest `intent checks`.
For a Git comparison the [change refusals](relations.md#change) apply.

**Assessment and response.** Follow these steps.

1. Read the [filled form](#filled-form). A `FORM_HEADER` error ends
   assessment. Return the findings described in step 4.
2. Use the saved `paths` for explicit input. Otherwise read the current
   Git change from the saved `base`. Compute the Checks for those paths.
   Compare ID sets independently of order. On `FORM_CHECKS_CHANGED` name
   both added and dropped IDs. A Check the project can no longer read
   drops out of the set.
3. Collect all other form diagnostics. Compare the [change
   fingerprint](#form). For matching ID sets, also recompute each
   [basis](#basis) by ID. Include a Check in `changedChecks` if the
   Claim or hash differs. An unreadable fingerprint gives `CHANGE_READ`.
4. For any diagnostic, return findings. Leave the form intact and print `Refused: <n> problems in intent/.reports/<name>.md. Nothing was
   kept.`, then each diagnostic, in the order of
   [project.md §diagnostics](project.md#diagnostics), then `Fix each, then
   run: intent report <name>`. With `FORM_CHECKS_CHANGED` its last line is
   instead `Run intent checks again: it makes a new form, and the results in
   this one are not carried over.` With `FORM_HEADER` the last line is
   `Run intent checks for a fresh form. Apply the Checks to the change again.`
5. Otherwise [keep the report](#kept-report). A changed fingerprint
   or Check basis leaves the results intact. Return `Kept
   intent/.reports/kept/<name>.md: <m> Checks, each with a result. A kept
   report is final.` Append the following lines as applicable.
   - For `codeMoved`, `The code moved after the form was made. These results
     describe the earlier change.`
   - For each changed ID, `Warning: the basis for <id> changed between
     preparation and submission. Read the result against the original claim.`

**Writes.** Apart from the project index, Report writes only the kept
account. The [publication refusals](#kept-report) and `CHANGE_READ`
apply to both explicit paths and Git comparisons.

<a id="reports"></a>

## Reports

From the model: M256, M297–298, M302–307.

**Filters.** Read `intent/.reports/kept/`. List only reports whose
headers match every supplied filter. Accept each filter at most once.
Malformed arguments give `ARGS`.

| Filter | Required match |
| --- | --- |
| `--check ID` | A Check ID in `checks` |
| `--record ID` | A record ID owning a Check in `checks` |
| `--path PATH` | A path in `paths` equal to or below the argument resolved from the start folder |
| `--since DATE` | A report kept on or after this UTC calendar day (`YYYY-MM-DD`) |

Pending forms never appear as reports. An ID in a handoff alone cannot
match `--check` or `--record`. Use `--since` to look for handoffs about
Checks outside the selection.

The [kept header](#kept-report) must have the prescribed members in order,
with the prescribed types, and satisfy the [form header rules](#filled-form)
for the form name and Check IDs. `changedChecks` must be an
array of IDs from `checks`, in that order and without repetitions.
Reports lists a file whose header fails these rules under `Could not read`
and continues with the other reports.

**Returns**, in this order:

1. `<n> kept reports match.`, with `1 kept report matches.` for one.
2. For each, newest `kept` first, then by name: `Report <name>, kept <kept>:
   <k> paths <since base, or given>, revision <revision>`, adding `; the code
   moved after its form was made` when `codeMoved`.
   - For each Check, print `  <check id>`. Show the blocks in the order
     the agent wrote them. If the file has lost a block, include its
     listed ID after the readable blocks, in header order. Under
     `--check` or `--record` show only matching Checks.
   - Print `    original claim: <claim>` from the entry for
     that ID. For an ID in `changedChecks` follow it with
     `    Warning: this Check's basis changed between preparation and submission.`
     Both lines describe the kept account, even if the Check has since
     changed again or disappeared.
   - Print `    result: `, `    applied by: ` and `    evidence: `.
     Add `    judged by: ` only for a result applied by judgment. For a
     missing block retain the header information above and print only
     `    result: (not read)` in place of those fields. A missing
     observation does not establish that the Check was never applied.
   - After the Checks print `  Tests that apply Checks:` and `  Intent that
     looked missing, wrong or unclear:`, each with its items.
3. When a report matches, an empty line and the two lines `Each is one
   agent's account of one change: what it found when it applied the Checks it
   was handed. Nothing here adds them up or says that a Check passes.` and
   `Act on what each hands on: intent guide keeping-true says how.`
4. The closing limits: `Could not read:` each kept file whose header cannot
   be read; then `Not listed:` `<u> unkept forms in intent/.reports/, which
   are no account` when there are any.

Reports reads the accounts as written, independently of the current
records. It reads no change, writes nothing and gives no totals by
result. The refusals are `NO_PROJECT` and `ARGS`.
