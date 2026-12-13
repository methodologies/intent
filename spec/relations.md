# Relations and Check selection

Relations connect records to each other, to code and to tests. Fetch
and Checks for a change use those connections to select records and
Checks. Search ranks text matches. Read returns the requested records
or Checks with their direct connections. See [answer limits](presentation.md#answers)
for the exact output rules.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="relations-section"></a>

## The Relations section

From the model: M112, M154–176, M212–217, M311–316.

Read each nonblank line in Relations after stripping trailing white
space. Require the list marker `- ` followed by one of the forms below.
Treat a heading of level 3 through 6 other than a Check heading as a line
that fails rule 1.

| Line | Written by | Target | Meaning |
| --- | --- | --- | --- |
| `- serves <id>` | Description, Blueprint | a Behavior | this code or structure delivers that Behavior |
| `- follows <id>` | Description | a Blueprint | this code follows that structural decision |
| `- keeps <id>` | Description, Blueprint | an Assurance | this code or structure holds that Assurance |
| `- bounded by <id>` | Behavior | an Assurance | this Behavior is limited by that Assurance |
| `- bounds <id>` | Assurance | a Behavior | this Assurance limits that Behavior |
| `- bounds the whole product` | Assurance | none | this Assurance bears on every part of the product |
| `- covers <path>` | Description | a file | this Description also explains that file |
| `- applies <check id>, "<test name>"` | a file Description | a Check | the test of that name in the described file applies that Check |
| `- practice <id>` | Blueprint | a Discipline | this Blueprint holds the project's own Check on that practice |
| `- selects <check id> for <glob>` | a folder Description | a Check | this Check bears on matching paths under the folder |

The project file sets Pack scope. A Discipline writes no relations.

Match the verb immediately after `- `. Try `bounds the whole product`
before `bounds <id>`, and `bounded by` before `bounds`. Where the verb
takes a target, require exactly one space before it. The target occupies
the rest of the line and must begin with a nonwhite character.

For `applies`, write the Check ID, a comma, one or more spaces and the
test name in double quotes. The name includes everything between the
opening quote and the last character, which must be a double quote.
Require at least one character. Interior double quotes need no escape.

For `selects`, write the Check ID, one space, `for`, one space and a
[glob](project.md#globs). The glob takes the rest of the line and cannot
begin with white space. It is relative to the folder the Description is
placed at. For example, in the Description of `src/`,
`- selects blueprint:scheduler:only-sender for **/*.js` matches
`src/send.js` and `src/queue/send.js`. No file needs to match for the
line to link. A malformed ID or glob is `RELATION_LINE`.

Apply the four rules below in order. Report the first failure only.
Discard a line that fails rule 1 or gives `RELATION_LAYER`. Keep all
other lines as **relations**, even if they fail another rule. A
**linked** relation passes all four.

1. The line has the form above, with a known verb and a target of the right
   shape (a record ID, a Check ID, or a project path): `RELATION_LINE`. A
   `covers` target that is not a project path, or is `intent` or under
   `intent/`, is `PATH_INVALID`.
2. The record's layer may write the verb: `RELATION_LAYER`. An `applies` line
   in a folder Description is `APPLIES_FOLDER`. A `selects` line in a
   Description without a folder placement is `SELECTS_FOLDER`.
3. The target exists: a known record (`RELATION_TARGET_MISSING`), a Check that
   is read (`APPLIES_CHECK_MISSING` or `SELECTS_CHECK_MISSING` according to
   the verb), or, for `covers`, a regular file in the working tree
   (`COVERS_MISSING`).
4. A record target is of the layer the verb names: `RELATION_TARGET_LAYER`.

Only linked relations make the model's edges (see [§model-edges](#model-edges)) and
say which files a Description covers. A relation that is not linked still
names a source (see [currency.md §stamps](currency.md#stamps)), and Read and Review show it as written.
For both `applies` and `selects` that source is the named Check.

Then, on linked relations:

- A linked relation that repeats an earlier linked relation of the same
  record, verb and target is `RELATION_REPEATED`. For `applies` the test
  name must also agree, and for `selects` the glob must agree.
- For `applies`, look for the test name as an exact substring of the
  described file. Treat invalid UTF-8 as containing no test name. Report
  `APPLIES_TEST_MISSING` if the name is absent. Skip the substring
  check when there is no regular file. A missing file gives
  `DESCRIPTION_CODE_MISSING` and a directory in its place gives
  `DESCRIPTION_PLACE`. In all these cases keep the link but leave the
  tie inactive. A substring match alone cannot verify a runnable test.
- An `applies` whose Check does not declare `test` is `APPLIES_KIND`.
  It stays linked and is never in force while the conflict holds.
- When a Behavior writes `bounded by A` and the Assurance `A` writes
  `bounds` that Behavior, the `bounds` line is `RELATION_BOTH_SIDES`: one
  side is enough.

<a id="model-edges"></a>

## Relations in the model

From the model: M112, M154–156, M167–175, M212–217.

Write each relation once. Intent reads it in both directions.
Each linked relation in the table creates one edge from the dependent
record to the record it depends on.

| Written | Edge | Verb |
| --- | --- | --- |
| `serves B` in X | X to B | serves |
| `follows P` in X | X to P | follows |
| `keeps A` in X | X to A | keeps |
| `bounded by A` in B | B to A | bounded by |
| `bounds B` in A | B to A | bounded by |
| `practice D` in X | X to D | practice |
| `applies C` in X | X to the record holding C | applies |
| `selects C for G` in X | X to the record holding C | selects |

An incoming edge identifies a record that depends on this one. An
outgoing edge identifies a record this one depends on. Two relations
have no edge. `covers` extends the files a Description explains.
`bounds the whole product` gives an Assurance product-wide scope.

Both `applies` and `selects` edges identify the particular Check. A
`selects` edge also keeps the glob. It is visible from either record and
counts when [Gaps](currency.md#gaps) looks for Descriptions that relate
to nothing. It neither explains a file nor ties a test to the Check.

An `applies` relation is in force when it is linked, its Check declares
`test` and its test name occurs in the text of the file its Description is
placed at. Only an `applies` in force supplies a test for a Check.

<a id="change"></a>

## The change

From the model: M180–182, M219–224.

Fetch without arguments, Checks for a change without paths and Review
read the change from Git. Report repeats a Git comparison from the
form's saved base. Run each command from the project root with
`git -C <root> ...`.

**Prerequisites.** Check both conditions even with `--base REV`.

1. Require a working tree with `git rev-parse --show-toplevel`
   (`CHANGE_NO_GIT`).
2. If `git check-ignore -q intent/intent.json` succeeds, refuse with
   `CHANGE_IGNORED`.

Neither failure can be fixed by choosing another base. Suggest explicit
paths for Checks, paths, IDs or words for Fetch, and a working tree that
tracks the project for Review and Follow.

**Explicit base.** Resolve `--base REV` with
`git rev-parse --verify REV^{commit}`. Refuse with `CHANGE_REV_UNKNOWN`
on failure. Describe a successful comparison as `since <base>`.

**Default base.** Without `--base`, perform these steps in order.

1. Require a commit at HEAD with `git rev-parse --verify HEAD`
   (`CHANGE_NO_COMMIT`).
2. Require a branch with `git symbolic-ref --short HEAD`
   (`CHANGE_DETACHED`).
3. Require `git rev-parse --is-shallow-repository` to print `false`
   (`CHANGE_SHALLOW`). A shallow history can hide the branch point.
4. Prefer the branch named by `refs/remotes/origin/HEAD`, using its
   remote-tracking ref for comparisons. Otherwise try local `main`, then
   local `master`. If none exists, refuse with `CHANGE_NO_DEFAULT_BRANCH`.
5. On the default branch use HEAD's commit and describe the change as
   `in uncommitted work on <branch>`.
6. On another branch use `git merge-base HEAD <default>`. On failure
   refuse with `CHANGE_NO_BASE`. Describe the change as `since <branch>
   left <default> at <base>, uncommitted work included`.

Commits are shown by their first 7 characters, except in a command an answer
or a form gives to run, which names the whole commit.

**The changed paths** are every path that
`git diff --name-status -M --relative <base>` names, both sides of a rename or
copy included, and every path `git ls-files --others --exclude-standard`
prints, leaving out paths under `intent/.index/` and `intent/.reports/`, each
once, in path order. `--relative` and running in the project root keep only
paths inside the project, relative to it, so a project nested in a larger
repository reads only its own change. A path may name a file that no longer
exists.

Read the listings against the same private copy of the Git index,
including an alternate index if the caller supplied one. Git may refresh
its cached timestamps there. Keep the copy's modification time no newer
than the original, so same-size edits at the time of staging are still
checked. Exclude the comparison's own temporary files even if the
temporary folder is inside the project. Discard the copy after reading.
Never stage changes or write back a refreshed index. Git itself can
update the access or modification time of its shared index when reading
a split index. Failure to read the index gives `CHANGE_READ`.

**The revision** is `git rev-parse HEAD`. The change **holds uncommitted
work** when `git diff --name-only --relative HEAD` or the untracked listing
names a path outside `intent/.index/` and `intent/.reports/`.

A failure of either path listing, of the revision or of the uncommitted
comparison is `CHANGE_READ`. Stop before handing out Checks, writing or
keeping a form, or comparing records. Give paths instead for Checks, and
arguments for Fetch. For Review and a form begun from Git, restore the
comparison first.

Every refusal says why. Except for `CHANGE_READ`, `CHANGE_NO_GIT` and `CHANGE_IGNORED`
above, Fetch, Checks for a change and Review suggest `--base REV`. Checks
also suggests giving the changed paths. For a form made from Git, Report
needs a working tree where Git can read the change from the saved base.

<a id="walk"></a>

## The walk

From the model: M169, M180–201, M212–224.

Fetch and Checks for a change start from the same seeds and follow
the same edges. A seed is a record with a distance and a reason.
Take paths first in input order, then IDs, then the words as one query.

- **A path `P`** inside the project and outside `intent/` gives seeds
  whether or not it exists. Take the Descriptions placed at `P` at
  distance 0, `placed at P`. Take every other Description with a linked
  `covers P` at distance 0, `covers P`, even one with no placement.
  For each folder above `P`, nearest first, take its Description at a
  distance of the number of levels between them (1 for the parent),
  `placed above P, at F/`, or `placed above P, at the project root`
  for `.`. The Disciplines of every adopted Pack that applies to `P` are
  seeds too, reached through the Pack at distance 1, `Pack <name> applies
  to P (<glob>)`, naming the first glob that matches.
- **A record file** under `intent/` gives its record at distance 0.
  Use `named by its file P` or, for a change, `its file P is in the change`.
  Other paths under `intent/` give no seed.
- **An ID** gives the named record at distance 0 with reason `named`.
  For a Check ID, take its record at distance 0, mark the Check and
  use `holds the Check named, <check id>`.
- **Words** give every record with a positive [Fetch score](#words)
  at least half the highest score. Use distance 0 and the reason
  `matched "<word>", "<word>"` with the matching words as supplied.
  Mark each Check whose Claim contains a matching term.

Use the records in a Pack's copy folder as its Disciplines. Seeds from
IDs, words, record files and Packs are **down seeds**. Follow three steps.

1. **Up, all the way.** From each seed and each record this step reaches,
   follow every outgoing [edge](#model-edges) except `selects`. Follow an
   `applies` edge whether or not the tie is in force. The record at the
   edge's end is reached at one more than the least distance this step
   gives the record it is reached from, with the reason
   `<from> serves it`, `<from> follows it`,
   `<from> keeps it`, `bounds <from>` for `bounded by`,
   `<from> holds a Check on this practice` for `practice`, and
   `<from> applies its Check <check id>` for `applies`, which marks that
   Check.
2. **Down, one step.** From each down seed that is not a Description,
   follow every incoming edge except `applies` and `selects`. The record
   the edge comes from is reached at one more than the least distance
   step 1 gives the seed, with the reason
   `serves <seed>`, `follows <seed>`, `keeps <seed>`, `is bounded by <seed>`,
   or `holds this project's own Check on <seed>` for `practice`. A record
   reached only by this step is not walked from.
3. **The whole product.** When anything was given (a path, an ID or a word, or
   a change with at least one path), every Assurance that writes `bounds the
   whole product` is included, with the reason `bounds the whole product`.
   Count this route at distance 2.

**Distance.** A route is late when it starts from a Discipline selected
by Pack scope or comes from the whole-product step. Compute ordinary and
late distances separately through steps 1 and 2. Use the shortest
ordinary distance whenever one exists. Otherwise mark the record
**late** and use its shortest late distance, counting the whole-product
route where applicable.

**Order.** Sort by tier, distance, layer (Description, Blueprint,
Behavior, Assurance, Discipline), then ID. This gives the most direct
records first.

| Tier | Records |
| --- | --- |
| 1. Direct | Ordinary distance 0 |
| 2. One relation away | Ordinary distance 1 |
| 3. Further | Ordinary distance 2 or more |
| 4. Whole product or adopted practice | Late records |

**Reasons and marks.** Keep each distinct reason once. Start with seed
reasons in seed order, reserving Pack reasons for last. Then give edge
reasons in walk order of the contributing record (the other end in
step 1, the seed in step 2). For ties, use step 1 before step 2 and
then relation line order. Append `bounds the whole product` where
applicable, then Pack reasons in seed order. List marked Checks in file
order. Even an inactive `applies` marks its target.

**Selecting a Check by path.** The steps above select every Check read in
each record they reach. Separately, take the given paths outside `intent/`
in order. Use each file path as given, including a new or deleted file
and a file outside the code roots. Git supplies individual file paths.
Use each deletion's old name literally, even if a folder now stands
there. This applies to Pack matching too. Explicit folder arguments
work differently. `intent checks` expands a folder into current code files
[before the walk](#checks-for-a-change). For a folder given directly
to Fetch, use each [code file](project.md#code-files) under it in path
order for the selector comparison. Checking those
files against the globs adds no seeds for their own Descriptions.

For each such file path `P`, take the folders above it nearest first,
through the project root. For each linked `selects C for G` in that
folder's Description `X`, in line order, match `G` against the whole path
relative to the folder. A match selects `C` and brings the record holding
it, with the reason `X selects C for G (matches P)` using the project path.
Keep each distinct reason once, in match order, after any other reasons
for the record. Each such reason belongs only to its named Check.

A match never starts another step of the walk or marks a Check. A record
reached only by matches has distance 1, is not late and brings only the
Checks selected by those matches. If the steps above also reach it, it
keeps their distance, tier and full selection, even for a late record.
List each record and each selected Check once. The walk's Checks are the
selected Checks in record order and, within a record, in file order.

<a id="words"></a>

## Words

From the model: M189, M244.

Words are matched lexically. To find the terms of a text: decompose it to
Normalization Form KD, remove characters of general category Mn (by the
Unicode version the implementation carries), lowercase as [records.md §ids](records.md#ids) does,
take each maximal run of `a` to `z` and `0` to `9` of two or more characters,
and drop each that is on this list: `a an and are as at be by can could do
does doing for from has have how i if in into is it its me my no not of on or
our should so than that the their them then there these they this to too was
we were what when where which while who why will with would you your`.

Each term is then reduced to its stem:

1. A term of three characters or fewer is its own stem, and steps 2 to 4 do
   not apply to it.
2. Otherwise, the endings are tried in the order `ations`, `ation`, `ments`,
   `ment`, `ness`, `ings`, `ing`, `ies`, `ers`, `er`, `ed`, `es`, `ly`, `s`.
   The first one the term ends with, when at least three characters remain
   before it and it is not an `s` after `s`, is replaced: `ies` by `y`, every
   other one by nothing. An ending the term has but that breaks one of these
   conditions is passed over, and the next is tried. At most one ending is
   replaced.
3. Then a doubled final consonant (one of `b c d f g h j k l m n p q r s t v
   w x y z`, the same letter twice) loses one letter.
4. Then a final `e` is removed when at least three characters come before it.

For example, `filled`, `fills` and `fill` all give `fil`. Both
`exported` and `export` give `export`.

**Fields.** Fetch matches the title, summary and Check Claims. Search
also includes prose sections. Use all input words as one query. A
record contains a term if its stem occurs in the relevant fields.

**Ranking.** Let `N` count known records and `df` count records
containing the term. For each record, visit the query's distinct stems
in order of first occurrence. For every stem present, add the natural
logarithm of `1 + N / df` to its score in IEEE 754 double precision.
A word with no matching stems matches nothing. A word that yields no
terms is too common to search.

<a id="fetch"></a>

## Fetch

From the model: M203–208, M243.

Fetch accepts any mix of paths, IDs and words, plus `--base REV` and
`--more TOKEN`. Interpret each argument by the first matching rule.

1. Resolve an existing path from the start folder. Use `.` for the
   project root. List an outside path under `Outside the project:`
   and skip it.
2. Take the ID of a known record or a Check that was read as an ID.
3. Take any other argument shaped as a record or Check ID as an
   unresolved ID.
4. Treat text containing `/` as a missing path when it lies in the project.
5. Treat the remaining arguments as words.

**With no argument**, the seeds are the changed paths (see [§change](#change)). When
the change has no path, the answer is one line, `The change touches no paths
<how>, so there is no intent to fetch for it. Give paths, IDs or words, or
name another start with --base REV.`, and nothing else is printed. With
arguments, `--base` is not used, and the `Took` line ends with `; --base
ignored, since arguments were given`.

**Returns**, in this order:

1. The opening line: `<n> records, <m> Checks bear on what you gave.`, or, for
   a change, `<n> records, <m> Checks bear on your change.` When the walk found
   nothing, the line is `0 records, 0 Checks: nothing in intent bears on what
   was given.`
2. The line `Took <how each argument was taken>.`: the paths, as
   `<given> as a path`, or `<given> as the path <project path>` when they
   differ, with `, which does not exist yet` when it does not; then
   `<id> as an ID` for each ID; then the words, each in double quotes,
   followed by `as words`; joined with `; `. For a change: `Took the change
   <how>: <paths, joined with ", ">`. A continued answer ends this line as
   The token says.
3. An empty line, then **the list**, which names every record of the walk.
   The records are grouped by layer under these labels, in this order, and a
   group with no record is not printed:

   | Label | Layer |
   | --- | --- |
   | `The code` | Description |
   | `What it must still do` | Behavior |
   | `How well and how safely` | Assurance |
   | `The design to keep` | Blueprint |
   | `How to build here` | Discipline |

   Within a group the records are in the walk's order. Each record is the
   line `  <id>  <title>`; `      why: ` and its first three reasons joined
   with `; `, then `; and <n> more` when it has more; for a Description,
   `      explains: ` and its place (for a file Description) and the files it
   covers, joined with `, `, or `nothing yet (placed at <place>/)` when it
   explains none; then one line for each **selected** Check: `      Check <slug>`,
   the slug padded with spaces to the longest slug among the selected Checks,
   two spaces, and how it is applied, followed by `  (named or matched)` when
   the Check is marked. How a Check is applied is as
   [checks.md §how-applied](checks.md#how-applied) says. Count only
   selected Checks. When a rule brings a proper subset, repeat their slugs
   above that whole record, including on continued pages. Its other Checks
   are there for context.

   ```text
   What it must still do
     behavior:snoozed-reminder-comes-back-once  A snoozed reminder comes back once, ten minutes later
         why: matched "snooze"; description:src.reminders.snooze-js serves it; description:tests.reminders.snooze-test-js applies its Check behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes; and 1 more
         Check once-after-ten-minutes  test: tests/reminders/snooze.test.js "comes back once"  (named or matched)
         Check others-untouched        test: none named yet  (named or matched)
     behavior:reminder-fires-time-once-even  A reminder fires at its time, once, even if the app was closed
         why: blueprint:only-scheduler-fires-reminders serves it
         Check fires-once-after-restart  test: tests/scheduler/restart.test.js "fires once after restart"
   ```
4. An empty line and the line `Each record, whole:`, then **the records**, one
   entry for each record of the walk: a line holding exactly `---`, the line
   `<id>  (<file>)`, and the record's text. The Assurances that write `bounds
   the whole product` come first, by ID, and the other records follow in the
   walk's order. **A record's text** is its lines from the title line to the
   end, as written, without its Relations section and its Read against
   section, each from its heading to the line before the next level-2 heading
   or the end, and without the blank lines then left at its end. A record with
   no title line gives its lines from line 4.
5. The tail, when the bound requires one.
6. An empty line and the line `After changing the code: intent checks`.
7. The closing limits.

A continued answer leaves the list out, with the empty line before it: after
the `Took` line come an empty line, the line `Each record, whole:`, and its
entries.

**Writes** nothing but the index.

**Refuses** with `NO_PROJECT`, `ARGS`, `MORE_STALE`, and, with no argument,
the codes of The change.

**On broken intent** it answers from what is read. A record whose body has
errors is included with what was read; Checks that are not read are not
handed out, and the errors that explain their absence are under
`Could not read:`.

<a id="search"></a>

## Search

From the model: M244.

Search takes one or more words and an optional `--more TOKEN`.

**Returns**, in this order:

1. The opening line: `<n> candidates for "<word>" "<word>".`
2. An empty line, then the label `Candidates:` and one entry per record with a
   score above 0, by score, highest first, then by ID:
   `  <id>  <title>  (<file>)`; `    ` and the excerpt; and `    Check <check
   id>` for each of its Checks whose claim holds a matched term.
3. The tail, when the bound requires one, with `intent search` in its command.
4. When there is a candidate, an empty line and the line `Read one with intent
   read <id>, or fetch what bears on it with intent fetch <id>.`
5. The closing limits: `Not covered:` for words that matched nothing or are too
   common; `Not searched:`; `Could not read:`.

**Excerpt.** Use the first sentence containing a matched term. Look in
the summary, then each prose paragraph, then `Check <slug>: <claim>`
for each Check. For prose, take runs of nonblank lines other than
headings. Trim each line and join with a single space.

Split sentences after `.`, `!` or `?` followed by white space and an
ASCII capital, backtick, double quote or `(`. If no sentence matches,
use the summary. After 240 characters, replace the rest with `...`.

Search writes only the index. It can refuse with `NO_PROJECT`, `ARGS`
(no word) or `MORE_STALE`. Handle broken records as Fetch does.
Search reads no change.

<a id="read"></a>

## Read

From the model: M122–150, M219–224, M245.

**Takes** one or more IDs. An argument that is not a record ID or a Check ID
in form is refused with `ARGS`, which says to fetch a path with Fetch.

**Returns**, in this order:

1. The opening line: `<r> records and <c> Checks, each complete, with its
   relations both ways.`
2. For each ID, in the order given, each once, after a line holding exactly
   `---`:
   - **For a record**: the line `<id>  <title>  (<file>)`; the record's lines
     from line 4 to the end, as written; then these labelled sections, each
     printed when it has an item: `Relations:` each relation the record
     writes, linked or not, as written, followed, except for `covers` and
     `bounds the whole product`, by two spaces and the title of the record it
     names (for `applies` and `selects`, the record holding the Check, when it is
     read), or `(no such record)` when there is none;
     `Related from:` each record with an edge to it, as `<id> <verb> it
     <title>`, by ID; `Tests that apply its Checks:` each `applies` in force on
     one of its Checks, as `<check id>: <path> "<test name>" (<description
     id>)`; `Explains:` for a Description, its place and covered files;
     `Where it applies:` for a Discipline, `Pack <name> <version>, applies to
     <globs>`. Identify each Check's protected section. Finish with the
     written connections below.
   - **For a Check**: what [checks.md §judge-of-strength](checks.md#judge-of-strength)
     says: its line, its fields, how it is applied, the lines for a judge of
     its strength, and the record that holds it, complete, as above.
3. The closing limits: `May be out of date:` for the records printed;
   `Not covered:` for IDs that name nothing; `Could not read:`.

**Written connections.** For each direct edge in either direction show
the IDs in dependency order and the verb. Give the other record's
summary and the Check IDs a reader can open there. For `selects` name
the Check and the glob. For `applies` name the Check, test and file and
say when the tie is inactive. For one Check leave out incoming
`selects` and `applies` for its siblings. Show drift beside the
connected record. Include a question appropriate to each connected
layer, drawn from [the case](SPEC.md#deriving-a-check-across-layers).
A connection supplies context. It neither adds a demand nor expands
the selection.

**Writes** nothing but the index. **Refuses** with `NO_PROJECT`, `ARGS`. An ID
that names nothing is not a refusal; it is listed. **On broken intent** it
prints the record as written, whatever its errors. It reads no change.

<a id="checks-for-a-change"></a>

## Checks for a change

From the model: M212–224, M228–233, M246, M285–287, M302–307.

Supply zero or more paths, optional `--base REV` and at most one of
`--list` and `--judge CHECK-ID`. Using both flags gives `ARGS`.

**Scope.** Without paths, use the [Git change](#change). With paths,
resolve each from the start folder and require it to lie inside the
project (`ARGS`). Expand a folder to its current code files. Treat
a missing path as a deleted file. Keep each path once, in path order.
Use no base and describe the change as `given on the command line, not
read from git`. The listing acknowledges an ignored `--base`. The
judge's material omits that notice.

**Selection.** Run the [walk](#walk) on the changed paths to get the
Checks. For each Check, determine its [kind](checks.md#how-applied).
To attribute paths, walk each changed path on its own. Include the path
for a Check only if that walk selects the Check. A whole-product
Assurance bears on every changed path.

**Empty change.** For a listing with no changed paths, the answer is the line `No Checks: the change
touches no paths <how>. No form was written. Give the changed paths (intent
checks PATH...), or name another start with --base REV.`

**Otherwise**, without either flag, start a fresh form in `intent/.reports/`
(see [reports.md §form](reports.md#form)). Reserve a new name exclusively.
Retry collisions and refuse with `FORM_WRITE` if no fresh form can be
written. An unreadable file needed for the fingerprint gives `CHANGE_READ`,
even for given paths. Never remove another form or carry over an answer.

**With `--list`** return the same selection and warnings. Write no
project files, including no Intent index. In either listing, identify
[pending forms](reports.md#forms) with a
readable header for the same start. For Git that means `given` false and
the same `base`. For a given change it means `given` true and the same
ordered `paths`. A shared start says nothing about the current bytes.

**Returns**, in this order:

1. `<m> Checks bear on your change: <k> paths changed <how>.` (or `<k> paths
   given on the command line, not read from git.`), with `1 Check bears`
   for one; then, on the same line, when paths and `--base` were both given,
   ` --base was ignored, since paths were given.`
2. Name any pending forms for the same start in name order. Give the
   complete path list, marking paths inside code roots that have no
   explanation, even past the closing list's limit.
3. An empty line, the label `Checks:`, and for each Check, in the walk's
   order: `  <kind, padded with spaces to 11 characters><check id>`, then,
   indented 13 spaces under the Check's ID, the claim, its section, the
   paths responsible (or `all changed paths`) and each distinct route
   below. Show drift in the Description providing a test beside it
   and flag inactive ties with the reason. Then for `test`, each `<path> "<test name>"` in force, or `no
   test is named for it: find one that decides it, or write one`; for
   `judgment`, `for a judge other than you: ` and the command that prints the
   judge's material, `intent checks --judge <check id>` followed by the paths
   and the `--base` this command was given; for `none yet`, `nothing can apply
   it yet: report it as not applied`; for `not stated`, `it states no way to
   apply it: report it as not applied`.
4. An empty line and `Code your change edits:` each changed path that a
   Description explains, as `<path>, which <id> explains: if your change
   alters how that code works, say so in the form.`
   For a missing changed file named by an unresolved `covers`, give the
   path, `COVERS_MISSING` and the writer even if that record was never
   reached. Separately name possible Checks a walk from that Description's
   ID reaches today, leaving out ones already selected. This is a lead to
   investigate. It establishes no earlier state, adds no edge and puts
   no extra Check on the form.
5. With `--list`, say no form was written and give the command to start
   one with these inputs. Otherwise an empty line, then the two lines
   `Apply each Check: run the tests named,
   and give each judgment Check to a judge other than you.` and `Then fill
   intent/.reports/<name>.md, and run: intent report <name>`.
6. The closing limits.

**Routes for one Check.** Keep the walk's reasons in order, including
whole-product scope, and only the folder matches for this particular
Check. An `applies` edge can bring the whole record through a sibling.
Name the actual target and say when that is why the sibling is here.
For an inactive tie give the applicable diagnostic from the test
Description, including a placement error if the file became a folder.
For `APPLIES_KIND` name the Check whose declaration conflicts with
the tie. A sibling on the same route may have its own active test.
Use the same routes for the listing, the judge and Changed paths.

**Judgment.** With `--judge CHECK-ID` write nothing and return the
[material for a judge](checks.md#judge-of-a-change). Refuse with
`ID_UNKNOWN` if the ID fails to name a Check that was read. Refuse
with `JUDGE_NOT_IN_CHANGE` if the change does not select it, including
when the change has no paths.

**Other refusals and limits.** `NO_PROJECT`, `ARGS`, `FORM_WRITE` and
`CHANGE_READ` apply as above. Without paths, the other [Git
refusals](#change) also apply. List the Checks that were read and name
the errors behind omissions under `Could not read:`.
