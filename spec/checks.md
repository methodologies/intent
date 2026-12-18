# Checks

A Check states a claim that an observation can refute. Its block
defines the claim, the mistakes that matter and the method of application.
Read supplies a reviewer with the material to judge its strength. Checks
for a change supplies the material to judge one change against it. The
[Relations contract](relations.md#model-edges) defines the test tie.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="check-block"></a>

## A Check block

From the model: M90–94, M96–108, M110–118.

A Check belongs in the section of a record that supplies its claim.
The record says what matters. The Check says how a change could break it.
The [report](reports.md#results) says what someone observed on one change.

| Field | What it tells the next agent | Required by the reader |
| --- | --- | --- |
| Claim | What must be true, and in which case | Yes |
| Holds when | What establishes the claim and where the expected result comes from, independently of the implementation | No |
| Fails when | Which mistakes would refute it | Yes |
| Evidence | What to do or inspect and where to observe the result | No |
| Limits | What that observation leaves open | No |
| Applied by | The declared method, `test` (even if unwritten), `judgment` or `none yet` | Yes |

Here is the Check from the [example Behavior](records.md#record-file)
with all six fields. The Behavior supplies the deadline and count. Three
starts are a choice of evidence. They give a repeatable way to expose a
failure without putting an expiry on the promise.

```markdown
### Check fires-once

**Claim.** A missed reminder waits for restart, appears once with the late
mark by the first list display and stays silent on later starts.

**Holds when.** For each missed reminder the user sees one late notification
from restart through the first list display and none outside that interval,
as Outcome requires.

**Fails when.** A reminder arrives before restart, has not arrived by that
display, lacks the late mark or appears more than once.

**Evidence.** Set A for 09:00 and B for 09:10. Close the app at 08:55.
Start it at 09:20, 09:25 and 09:30, closing it between starts and retaining
all writes. From 08:55 through 09:35 record each notification outside the
app, its reminder, time and late mark, and the order of arrivals relative
to each start and first list display.

**Limits.** This sequence examines two missed reminders and two further
starts. It leaves later repeats and delivery during continuous use unexamined.

**Applied by.** test
```

Reading the fields establishes their form. A [judge of strength](#judge-of-strength)
asks whether the stated evidence can distinguish the mistakes from a
permitted implementation. A [judge of a change](#judge-of-a-change)
examines a particular change when the method is judgment.

<a id="reading-a-block"></a>

### How a Check block is read

From the model: M90–94, M96–103, M105–108.

A Check heading is a level-3 heading whose text is `Check` or begins with
`Check` followed by white space. The text after `Check`, trimmed, is the
Check's slug. A Check block is the Check heading and the lines after it, up to the
next heading of any level or the end of the file. Fences do not open inside a
Check block.

Report `CHECK_HEADING` for either of the following. Read each as a
block boundary and skip the Check. A level-2 heading still starts a
section with its full text. That section includes the lines after
the skipped block.

- A level-3 heading would qualify if the reader ignored the case of
  `Check`, but fails the exact spelling.
- A heading of level 2, 4, 5 or 6 contains exactly `Check`, white space
  and a valid slug.

Test for `CHECK_HEADING` before the following rules.

A slug consists of words of lowercase ASCII letters or digits separated
by single hyphens. Its pattern is `^[a-z0-9]+(-[a-z0-9]+)*$`.

Stop at the first failure in this order. Skip the Check and its fields.

1. A Check in Relations or Read against gives `CHECK_PLACE`.
2. A missing or malformed slug gives `CHECK_SLUG`.
3. A slug already used by a Check read in this record gives
   `CHECK_SLUG_REPEATED`.

In the Relations and Read against sections, the block of a Check heading
holds only the field lines after it, blank lines, and the lines that continue
a field line and do not begin with `- `; the first other line ends the block
and is read under its section's rules, so a misplaced Check hides no relation
or stamp line.

**Fields.** A field line begins with `**`, then a label of one or more ASCII
letters and spaces, then optionally `.` or `:`, then `**`, then optionally `.`
or `:`, then the value: the rest of the line, trimmed, whether or not a space
comes before it. The six labels are `Claim`, `Holds when`, `Fails when`,
`Evidence`, `Limits` and `Applied by`, written exactly `**Claim.**`,
`**Holds when.**`, `**Fails when.**`, `**Evidence.**`, `**Limits.**` and
`**Applied by.**`. A field's value may run over several lines, and an empty
line may stand between two fields.

**Reading field lines.** Process the lines after the heading in order.

1. Skip a blank line. It ends a continuation or a run of unrecognized
   text.
2. For a field line, trim the label's spaces and compare it to the six
   labels ignoring case. Read a matching field. If its spelling,
   capitalization, internal padding or punctuation differs from the
   exact form, also report `CHECK_LABEL_FORM`.
3. Treat a field line with any other label as an unknown field.
4. A nonblank line immediately after a field or continuation continues
   that field. Append its trimmed text after one space, then trim the
   result. This produces one paragraph. Ignore continuations of unknown
   fields without further diagnostics.
5. For any other run of consecutive lines, report `CHECK_TEXT` once
   on the first line. Skip the run.

**Checking the block.** Fields can occur in any order. Resolve repeats
and empty values before matching unknown labels.

- Keep the first occurrence. Report `CHECK_FIELD_REPEATED` on each
  later one and skip its value and continuations. `CHECK_LABEL_FORM`
  still applies to a repeat. `CHECK_FIELD_EMPTY` does not.
- An empty value gives `CHECK_FIELD_EMPTY` on its field line. Count the
  field as present and skip further checks on its value.
- Report `CHECK_FIELD_UNKNOWN` on each unknown field in file order.
  Compare first words ignoring case. Choose the first matching label
  that is absent and still unmatched, in the sequence Claim, Fails when,
  Holds when, Evidence, Limits, Applied by. If no first word matches
  and exactly one required field is absent and unmatched, choose it.
  A match suppresses a missing-field finding. Never use the unknown
  field's value.
- Claim, Fails when and Applied by are required. Report
  `CHECK_FIELD_MISSING` at the heading for each absent, unmatched
  required field.
- For Applied by, remove one final period, trim, lowercase and collapse
  each run of white space to one space. Accept `test`, `judgment` and
  `none yet`. Any other nonempty input gives `CHECK_APPLIED_BY` at its
  field line and leaves the method unspecified. Missing or empty input
  leaves it unspecified without this additional diagnostic.

**Result.** The ID is `<record id>:<slug>`. Store the five text values as
read, using the empty string for an absent field, and the declared method
if valid. Answer and form displays give Claim, Holds when, Fails when,
Evidence and Limits in that order on separate lines. Omit empty optional
fields (Holds when, Evidence and Limits).

<a id="hash"></a>

## The Check hash

From the model: M93–94, M311–316.

The ID identifies a Check across edits. The hash lets a [stamp](currency.md#stamps)
detect changes to the words a test was read against. Editing **Fails when**
can change the hash while keeping the ID. Editing **Applied by** alone
leaves this hash unchanged.

Compute the hash with [`short`](project.md#text). Join the values of
Claim, Fails when and Holds when, in that order, with LF. If Evidence
or Limits has a value, append both fields in that order using the same
separator. Include the empty string for any missing value in the
selected sequence. An empty final value therefore leaves a final LF.

<a id="how-applied"></a>

## How a Check is applied

From the model: M110–114.

A Check's **kind** is what its author declared in Applied by, or
`not stated` when it states no valid way. A test tied to a judgment Check
may give the judge evidence. The judge is still needed. The same conflict
on `none yet` leaves the Check unapplied.

Print each active tie as `test: <path> "<test name>"`, joining multiple
ties with `; `. With no active tie, print `test: none named yet` for a
Check declaring `test`. Otherwise print the kind.

<a id="judge-of-strength"></a>

## Reviewing the strength of a Check

From the model: M105–108, M122–150, M245.

Read returns these parts in order for a Check ID.

1. The line `<check id>, in <record id>  <title>  (<file>:<line of its
   heading>)`.
2. Its fields, each indented two spaces, as `  claim: `, `  holds when: `,
   `  fails when: `, `  evidence: ` and `  limits: `, then `  applied by: ` and
   how it is applied.
3. `  protects: <section>`, the last prose section begun before the Check,
   or `(before the first section)`. If two prose headings have that
   name, append ` (section <n>)`, numbering all prose headings from 1.
   Use the same label in Read, Checks and the change judge's material.
   This label is for display. The report basis keeps the name and number
   separately. Then these lines, the first not indented and the others
   indented two spaces:

   ```text
   Give only this Check and its record to a reader who did not write the Check.
   Find a plausible implementation that breaks the decision but passes the Check.
   Start with the protected section. Quote the words that justify each demand. A related record can expose a question. It cannot add a requirement.
   Name the independent source of each expectation. Say what to observe, where and for how long.
   Try a refusal, a constant answer, success without an effect, state kept only in memory, a target met by doing less or a shortcut around an agreed structure.
   For each case, identify the words that catch it. If it escapes, suggest a change to the Check and state what that change still leaves open.
   Try a permitted implementation close to the boundary. Identify any demand that would reject it.
   Consider a new file that could violate the rule without selecting this Check and a named test that could miss the failure. State what you cannot tell from the material.
   Report the cases you tried and your findings. Leave the record intact. A search that finds no counterexample cannot prove sufficiency.
   ```
4. `The record that holds it, complete:` and the record, as Read gives a
   record ([relations.md §read](relations.md#read)).

<a id="judge-of-a-change"></a>

## Judging a change against a Check

From the model: M113, M145–150, M219–224, M246.

`intent checks --judge CHECK-ID` returns these parts in order.

1. The line `For a judge of <check id>, other than the author of the change.
   Give the judge everything below, and the change, and nothing else.`
2. An empty line, the label `How to judge:`, and these lines, each indented
   two spaces more than shown:

   ```text
   Judge this change independently. Use the Check, its record and the change itself.
   Read the Claim and Fails when. Identify the decision that each failure would violate.
   Read the whole change, including new files and paths outside the selection. Trace callers and effects beyond changed lines where the claim requires it.
   Try a failure and an allowed case. Name the observation that separates them and any missing evidence.
   Give one result and identify what you examined.
     held: show how the evidence establishes the claim for the case.
     failed: identify the failure and where you observed it.
     did not decide: name the evidence needed to decide.
   Missing evidence alone establishes neither success nor failure.
   Apply the Check as written. Report any defect in the Check separately.
   ```
3. An empty line, the label `The Check:`, its ID indented two spaces, its
   fields indented four, and `    applied by: ` and how it is applied.
4. An empty line, the label `What it protects:`, the record's line `  <id>
   <title>  (<file>)`, its summary indented two spaces, and the text its
   meaning hash covers, indented four. Name its protected section. Include
   [the written connections](relations.md#read) for this Check.
5. `The change it bears on:` lists the paths that brought this Check,
   including any matching folder rule. `The whole change:` gives every
   supplied or discovered path once, even ones with no relation to the
   Check. Each list is in path order. Given paths carry no claim about the
   earlier code. For Git, give both commands with the full base commit:

   ```text
   git --literal-pathspecs -C <root> diff --relative <base> -- <paths that brought the Check>
   git -C <root> diff --relative <base>
   ```

   Quote as [Commands to run](presentation.md#answers) requires. Suppress
   conflicting Git pathspec settings for the focused command. Identify all
   untracked files in the change separately so the judge also reads them.
6. An empty line and the line `The author records your decision and
   your name in the report.`

<a id="library-context"></a>

## Library context

From the model: M90–94, M105–118, M145–150, M167.

A consumer can use `checkContext(project, id)` to read one Check
in the project that owns it. The caller supplies a Project from
`readProject`, checks its diagnostics and keeps the project identity.
The same ID can occur in a different project. Return `null` for a
missing Check. The function reads only the supplied Project and returns
a detached JSON value with these fields.

| Field | Contents |
| --- | --- |
| `check` | The Check fields from the project, including the record ID, line, hash and declared method |
| `owner` | The record's `id`, project-relative `file`, `title`, `summary` and `meaningHash` |
| `section` | Protected prose heading `name`, heading `line`, one-based prose section `number` and its `prose` lines joined with LF, excluding Check blocks. Before the first heading, name and line are null and number is zero. |
| `method` | The method returned by `kindOf`, including `not stated` when absent |
| `tests` | Copies of the ties in force from `testsInForce`, ordered by path, test and declaring Description ID in UTF-8 byte order |

A change of method, section or active tests can leave the Check hash
unchanged. Compare those fields separately when deciding whether to
reuse an earlier interpretation. A tie identifies a test. A result for
a particular change belongs in a [report](reports.md#results).
