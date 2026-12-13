# Working on intent

Write the account a developer needs to understand the software and
an agent needs to change it. Keep what people expect, why the design
took its present shape and how the code actually works easy to find
from one another. Derive Checks where a plausible change could break
something the project relies on.

`intent guide` prints this page. Read `intent guide principles` and
the [Base](../base/README.md) page for the layer you are writing.
`intent guide writing` takes one record from a request through to a
working Check. The [model](SPEC.md) and its contracts define the rules.

## Start with what you know

**An intended outcome.** Identify the person or system that receives
it. Establish what starts the work, what the recipient should observe,
when it matters and what would count as a failure. Give the person
two concrete outcomes when their words allow different readings.
Record what they settle. Name any open choice and who can settle it.
You can derive a Check before any implementation exists.

**Existing code.** Start with a unit a developer needs to understand.
Run `intent fetch PATH`. Trace a call to its effects, then trace a
failure or interruption. Read the callers and tests. Write the
Description from that evidence. Find out which behavior people rely on,
which constraints they chose and which choices a future implementation
can revisit. A feature can predate its first record.

**Code you just wrote.** The same agent can implement a change and
capture its intent. If the project already uses Intent,
[assess the change](USING.md) against the existing records and report
the results before revising them. Then explain the implementation while
you remember the reasons and alternatives. Show any difference between
what you built and what the person expected. Leave the outcome and
any new design constraint for the person to confirm.

## Set up the project

Run commands at the project root. If `intent/intent.json` exists, read
it and run `intent gaps`. Otherwise run `intent start`. To narrow the
code scope, give one `--code-root` per file or folder, as in
`intent start --code-root src --code-root tests`. With no roots
specified, Intent starts from the whole project. Check the
[code file rules](project.md#code-files) when the list surprises you.

`intent/` contains the project settings, five layer folders and two
local folders that Git ignores. `.index/` speeds up reads. `.reports/`
holds forms and reports for this checkout.

| Folder | What a record explains | Writing guide |
| --- | --- | --- |
| `behavior/` | One outcome, who receives it and under which conditions | `intent guide behavior` |
| `assurance/` | A quality people rely on, the conditions and the limits | `intent guide assurance` |
| `blueprint/` | One structural agreement, the alternatives and the cost | `intent guide blueprint` |
| `description/` | How a unit of code works now and what its callers rely on | `intent guide description` |
| `discipline/<pack>/` | A practice adopted from a Pack, with its scope and exceptions | `intent guide discipline` |

## Write for the next reader

1. **Find the existing account.** Use `intent search WORDS` for details
   in prose. `intent fetch WORDS` looks in titles, summaries and Check
   Claims. It follows relations from matches scoring at least half
   the best score. Try the words a developer would put in a task or
   a bug report. Both commands match words and simple stems.
2. **Choose one home for each fact.** A Description can say startup
   sends twice while a Behavior promises one alert. Keep both facts
   visible. Write a connection where one record helps explain another.
3. **Create the record.** Use `intent create LAYER TITLE` for a
   Behavior, Assurance or Blueprint and `intent create description PATH`
   for a file or folder. Intent writes the ID and places the file.
   For a Discipline, [adopt a Pack](#adopt-a-pack).
4. **Give the reader the point first.** Use the project's names for
   actors and operations. Put the outcome, guarantee, agreement or
   unit of code in the title. State the deciding fact in the summary,
   so a reader who sees only that paragraph can tell why it matters.
5. **Develop the account in sections.** Name the actor and the effect.
   Keep the reason, exception or competing explanation that would change
   a reader's conclusion. Separate an observation from a proposal and
   identify who made each consequential choice. Write a Check in the
   section that justifies it. End with the relevant relations. Let
   Stamp write **Read against** after you verify the sources.

[Records](records.md#record-file) are Markdown files. A file Description
mirrors its code at `intent/description/PATH.md`. A folder uses
`intent/description/PATH/README.md`. Keep records focused. [Fetch](presentation.md#answers)
names every selected record up front, but a long record can push
another into a later answer.

### Keep IDs stable

Intent derives a [record ID](records.md#ids) from the title or, for
a Description, the code path. Review the generated ID when you create
the record. Create lists any words it left out. A title can change
later. Keep the ID through edits and moves. Relations, stamps and
reports rely on it.

A Check's ID combines the record ID and the slug. A different slug
creates a different identity. Revisit incoming links when removing
a Check. Keep record and Check IDs out of code, filenames, comments
and test names. The records refer to the code.

## How a record reaches the agent who needs it

[The walk](relations.md#walk) starts from the paths someone names or
Git finds. A Description reaches the work through placement at a file,
a `covers` line naming it or placement at a folder above it. A file
is explained only by the first two. A folder Description can also
select a particular Check by a pattern under the folder.

An ordinary link from a Description brings its target record and all
its Checks. Follow those links upward through the Behaviors the code
serves, the Blueprints it follows and the Assurances it keeps. A
Behavior brings the Assurances that bound it. A test's `applies`
link can bring a record too, including Checks the test never decides.
The answer shows why each arrived.

**A path can be unexplained yet still bring Checks.** Look for the
folder above it, whole-product Assurances and the Packs that apply.
`intent gaps` lists unexplained files among the project's current code.
A proposed or deleted path can select a Check without appearing there.
To see if a Behavior's Check reaches the right code, try the paths
with `intent checks --list`. Add or correct the Description that
serves the Behavior when you write it.

**Write each [relation](relations.md#relations-section) once.** A
Description can say `serves`, `follows` or `keeps`. A Blueprint can say
`serves`, `keeps` or `practice`. A Behavior can say `bounded by` or its
Assurance can say `bounds`. Writing both earns a warning. Intent shows
the connection in both directions. It can verify the target and the
layer. Read both ends to decide whether the connection is true.

The Reminders Description for `src/reminders/snooze.js` also explains
the file that supplies its delay.

```markdown
- serves behavior:snoozed-reminder-comes-back-once
- follows blueprint:only-scheduler-fires-reminders
- keeps assurance:no-reminder-shown-set-ever-lost
- covers src/reminders/snooze-times.js
```

**A rule for one Check belongs in the Description of a folder.** In
the Reminders Description for `src/`, the line
`- selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js`
reaches a new sync job before anyone has written a Description for it.
The pattern is [relative to that folder](relations.md#relations-section).
The rule adds the named Check and its record for context. It supplies
no explanation of the file, test tie, sibling Checks or further
traversal. Other routes still bring everything they normally would.
Selecting one Check cannot narrow an existing broad link.

Try `intent checks --list src/reminders/sync.js`. Try a nearby path
outside the pattern, then a file that already follows the Blueprint.
Read each reason. A combined listing can hide a missing route when
another path brings the Check. Include a deleted or renamed path where
that is a likely change. A missing `covers` target may give you leads
outside the selection. Restore the real connection and try again.

**Scope costs attention.** Whole-product Assurances reach every
change. A matching Pack brings every Check in its Disciplines.
A Blueprint's `practice` line can reach a particular Discipline
even outside the Pack's patterns. Use the narrowest truthful scope.
If every script could introduce a second sender, waiting for a
Description on each new file would miss the most dangerous edit.

## Derive Checks from the records

Start with an error a plausible change could introduce. Find the
section whose words already rule it out. Read the direct connections
in `intent read <id>`, both those the record names and those that
name it. Follow a connection when it answers a question about this
case. Keep a separate claim with the decision that warrants it.

Suppose the app confirms a reminder and stops abruptly before a
write finishes. Use the records to identify what the person can
expect and the evidence needed after restart.

| Read | Recover from it |
| --- | --- |
| Behavior | The reminder's identity, due time, delivery count and what the person should see after restart. |
| Assurance | When protection begins, the interruptions covered and what releases the app from the promise. |
| Blueprint | Who may send and which queue the sender must consult, even if a shortcut delivers on time. |
| Description | Where confirmation returns, what is durable then, how recovery works and what the test can observe. |
| Discipline | Which failures must reach a caller, the scope of the practice and what would justify an exception. |

A return from `setReminder` can supply a moment to interrupt the
process. It cannot tell you whether the person was promised delivery.
Look to the Assurance for that. For its crash Check, interrupt at
confirmation, restart on the same store after the due time and
observe at least one send to the notifier for the confirmed ID.
A stored entry alone leaves delivery open. A second delivery violates
the Behavior's count. A screen that sends the right alert itself
breaks the Blueprint. Hiding a write failure from a caller can violate
both a promise in the caller's Description and an adopted practice.
These questions can have different answers on the same change.

**Write the Check where the claim came from.** Under the relevant
prose section give a level-3 `### Check <slug>` heading. The
[form](checks.md#check-block) requires **Claim**, **Fails when** and
**Applied by**. Use **Holds when** for the expected result and its
source, **Evidence** for the setup, observation and comparison, and
**Limits** for a tempting inference the observation cannot support.
Include each that matters. Cover the Check and read the section again.
If it no longer rules out the mistake, settle the missing decision
first. `intent guide checks` works a case through the layers.

### Choose a way to decide the Check

| Applied by | Use it when | Next step |
| --- | --- | --- |
| `test` | A test could decide the claim, even if nobody has written it yet. | Read the test before naming it. A missing tie appears in `intent gaps`. |
| `judgment` | A reader must examine the actual change against the claim. | State what to trace and which exceptions to consider. An independent reader decides the change. |
| `none yet` | Neither method can decide the claim today. | Say what is missing. The Check still reaches the work and its result is `not applied`. |

Write an `applies` line in the Description of the test's own file
only when that one test decides the whole claim.

```markdown
- applies behavior:reminder-fires-time-once-even:fires-once-after-restart, "fires once after restart"
```

- **Quote the full runnable name.** Intent [looks for the text](relations.md#model-edges)
  anywhere in the file. `"fires once"` occurs inside the longer name
  above. A renamed test can leave the earlier name in a comment.
  Inspect the assertions and the way the test runs.
- **An active tie needs a Check that declares `test`.** A conflicting
  tie gives `APPLIES_KIND` and stays linked but inactive. A judgment
  still needs a judge. Remove the obsolete line or correct the declared
  method after reviewing what the test decides.
- **Explain partial evidence.** If the test decides only part of the
  claim, describe what it leaves out in the test file's Description.
  Leave the tie out even when other tests decide the rest.

**Ask another reader to challenge each new or changed Check.** Use
`intent read <check id>`. Ask which wrong program could still pass
and which permitted one could fail. Trace the expected answer to
the protected section and try both cases against the observation.
Ask too whether the wrong edit could miss selection. Intent records
no strength judgment. Say who actually reviewed it and what is open.

**Investigate a mistake before adding a Check.** Compare the actual
change with the selection, the claim and the evidence. An omitted path,
a weak claim, a missing observation and a skipped test need different
repairs. See `intent guide keeping-true`.

## What changed under a record

`intent drift` compares [the stamp](currency.md#stamps) with the
sources now, including uncommitted work. A Description's sources include
the code files it explains. Each record also tracks the meaning of the
records it names. Both `applies` and `selects` make the named Check
a source.

Record meaning leaves out Checks, relations and stamps. Changing a
Check's Evidence can flag both the test Description and the folder
Description that selects it. A link to the record alone will show
no drift from that edit.
Changing only **Applied by** leaves the [Check hash](checks.md#hash)
alone. Revisit ties when the method, section or assumptions change,
even with no drift. Review and the [report basis](reports.md#basis)
answer different questions.

**Stamp after a complete reread.** Compare the record with its
current sources and correct any inaccurate account of the code.
`intent stamp ID` records that you made the comparison. It cannot
verify that you did. If a source is gone or you cannot establish the
facts, leave the stamp alone and report the gap. Stamp accepts records
with sources and excludes Checks and adopted Disciplines. See the
[refusals](currency.md#stamp).

**When code moved, run `intent follow` first.** For each move it
resolves from Git, Follow moves any corresponding Description and
rewrites the `covers` and stamp paths that named the old code
([currency.md](currency.md#follow)). Every ID stays as it was. It lists the
moves it could not resolve. Review those individually. Try every
affected `selects` pattern at both names. Follow cannot decide which
future files should bring the Check.

## Use gaps to choose the next work

[`intent gaps`](currency.md#gaps) lists unexplained code, Behaviors and
Assurances without a readable Check, Checks awaiting a method or a test
and Descriptions with no linked record or Check. A folder rule can
connect a Description to a Check without explaining any file.

Set priorities with the person. A speculative relation would mislead
the next reader. When a Behavior needs no Check of its own, explain why
in the record. Gaps lists it either way.

## Show the person what changed

Run `intent validate` and address the errors. Run
[`intent review`](currency.md#review) to compare the working tree with
the branch point, or with HEAD for uncommitted work on the default
branch. Use `intent review --base REV` for another baseline.

Read the changes by record and section. Trace added and removed
relations, affected records and tests, and references left dangling.
Reconsider each Check whose section changed or which moved between
sections, even when its fields stayed the same. Use the commands in
Review to put new and revised Checks before another reader.

Lead with any weaker promise, wider exception or removed Check. Show
the old and new outcomes, the cases the judge tried and any question
that still needs a decision. People approve the meaning. Review records
no approval. Work on a branch is a draft. Records on the main branch
are in force.

## Bring findings back from a change

A [kept report](reports.md#kept-report) describes one attempt. When
you did the implementation work too, use the same evidence you would
ask another author to supply.

1. In the original checkout, read `intent reports --since YYYY-MM-DD`.
   Kept reports stay in `intent/.reports/kept/`. Look under **Handing
   on** first. Filters for `--check`, `--record` and `--path` help with
   individual cases. A test for a Check outside the selection can
   appear in the handoff without matching the Check filter.
2. Read the result against the original Claim. Code movement and
   changes to a [Check's basis](reports.md#basis) have separate
   warnings. Both comparisons end at submission. Reopen the current
   Check and obtain fresh evidence for later changes.
3. Inspect each named test before connecting it. Follow the code
   behind an inaccurate Description. Bring an unresolved expectation
   to the person with the concrete case. Keep observations about a
   particular run in the report.

## Adopt a Pack

Use `intent adopt FOLDER --applies 'GLOB'` to [adopt a local release](packs.md#adopt).
Intent copies the Disciplines to `intent/discipline/<pack>/` and records
the name, version, fingerprint and scope in `intent/intent.json`. Repeat
`--applies` for additional patterns. Get the release separately.

Keep the adopted files intact. Put a project-specific structural
agreement in a Blueprint with `- practice <discipline id>` and derive
the project's Check there. To update, adopt the next release and
reread the records Intent identifies as referring to changed Disciplines.

## Verify the result

`intent validate` checks [structure](project.md#diagnostics), including
record and Check form, IDs, placement, relations, file references,
test names and Pack copies. It also reports references to IDs in code.
Read the file and line for each finding. Other reads can return partial
answers and identify what they could not read.

Verify the parts validation cannot settle. Ask the person to confirm
the meaning. Challenge the Check, inspect the test and try selection
on the paths most likely to break it. Identify anything left unexamined.
Intent cannot establish who judged, whether a test ran or whether a
stamp represents a real reread.

## Command reference

| When you | Run |
| --- | --- |
| begin in a project that has no `intent/` | `intent start --code-root <path>...` |
| look for what the intent already says, before you write | `intent search <words>`, `intent fetch <path or words>` |
| add a Behavior, an Assurance or a Blueprint | `intent create <layer> <title>` |
| explain code, or a test file | `intent create description <path>` |
| read one record or Check whole, with its relations both ways | `intent read <id>` |
| check which work would reach a Check, without starting a report | `intent checks --list <path>`, then try the other likely paths separately |
| have written or changed anything | `intent validate` |
| want a judge for a Check | `intent read <check id>` |
| put a change before the person | `intent review` |
| choose work on coverage and connections | `intent gaps` |
| look for what changed under each record | `intent drift`, then `intent stamp <id>` for what you reread |
| find that code was renamed or moved | `intent follow` |
| read what the agents writing code reported | `intent reports` |
| adopt or update a Pack | `intent adopt <folder> --applies '<glob>'` |

Each command in the table accepts `--help`. Through an MCP host,
use the tool of the same name. For `checks --list` set `list` to `true`.

## Where to read next

| For | Read |
| --- | --- |
| deciding what belongs in a record | `intent guide principles` |
| writing a complete record that someone else can use | `intent guide writing` |
| a Behavior, an Assurance, a Blueprint, a Description, a Discipline | `intent guide <layer>` |
| deriving a Check, and being handed one to judge | `intent guide checks`, `intent guide judge` |
| gaps, drift, reports and a change put before the person, in depth | `intent guide keeping-true` |
| what Intent is, exactly | `intent guide spec` |
| the exact form of a record, a Check, a relation, a report, a stamp, a Pack | `intent guide spec/records`, `spec/checks`, `spec/relations`, `spec/reports`, `spec/currency`, `spec/packs` |
| changing code and reporting the results | [`intent guide using`](USING.md) |
