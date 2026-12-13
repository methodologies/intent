# Work on intent

Use this guide to explain part of a project, derive Checks and put the
result before the person who can confirm its meaning. The same agent
can write records before building a feature or after examining the
code it just wrote.

Run `intent guide` for the [agent instructions](../../spec/OPERATING.md).
For help with the writing itself, see [Base](../../base/README.md) or
run `intent guide writing`. The excerpts here come from
[Reminders](../../examples/reminders/README.md).

## Start

For a project with source and tests in separate folders, run this at
its root.

```sh
intent start --code-root src --code-root tests
```

Start creates `intent/intent.json`, five layer folders and a
`.gitignore` for the local index and reports. It lists existing code
that needs an explanation. Use `--code-root` once per file or folder
to define the scope. Omit it to include the whole project. If the
project already has `intent/intent.json`, begin with `intent gaps`.

### Begin with existing code

Choose a unit a developer wants to understand or another agent is
likely to change. Run `intent fetch <path>` to find the existing
account. Follow one operation from caller to result, including what
can go wrong. Read its tests and check which effects they observe.

If this is code you just wrote, finish [assessing the change](write-code-with-intent.md)
against any existing records first. Then work on the records with
the code, the task and your observations in front of you.

Write or update the [Description](../../base/description.md). Explain
the unit's purpose, how it produces the result, the reasons you know
and what callers rely on. Show the person where the code falls short
or goes beyond an agreement. A choice you made for convenience can
tell the next reader how the code works. Only the person responsible
for the design can adopt it as a constraint on future work.

### Begin with an intended outcome

Record the recipient, the conditions and what the recipient should
observe. Name the side effects that would spoil the outcome. When
the code comes later, link its Description back to that Behavior.
Keep unsettled expectations visible for the person who can decide.

## Create a record

Search for existing work with `intent search snooze reminder`. Choose
the command for the record you need. Run these in a project without
the corresponding records. Reminders already has them.

```sh
intent create behavior "A snoozed reminder comes back once, ten minutes later"
intent create assurance "No reminder shown as set is ever lost"
intent create blueprint "Only the scheduler fires reminders"
intent create description src/reminders/snooze.js
```

Create places the file, generates its ID and adds headings for the layer.

| Layer | File | Sections |
| --- | --- | --- |
| Behavior | `intent/behavior/<name>.md` | Outcome, Edge cases, Relations |
| Assurance | `intent/assurance/<name>.md` | Holds under, Limits, Relations |
| Blueprint | `intent/blueprint/<name>.md` | Decision, Why, Rejected, Cost accepted, Relations |
| Description | `intent/description/<path>.md` for a file, `intent/description/<path>/README.md` for a folder | How it works, Why it is shaped this way, What callers rely on, Relations |

For a Behavior, Assurance or Blueprint, Create uses whole words
from the title up to 32 characters and reports any it leaves out.
A Description takes its ID from the code path. Keep the ID after a
rename. Disciplines come from `intent adopt`.

Fill the skeleton before validating it. Put a summary paragraph under
the title, then write each section. A file with only headings gives
`RECORD_SUMMARY`. The pages
[behavior](../../base/behavior.md), [assurance](../../base/assurance.md),
[blueprint](../../base/blueprint.md) and
[description](../../base/description.md) say what each must settle. Any other
heading may be added.

## Write Checks

Start with a plausible mistake. A snooze might reset the queue and
silently move someone else's reminder. The Edge cases in the
[Behavior](../../examples/reminders/intent/behavior/snoozed-reminder-comes-back-once.md)
say what must stay the same. The [Description](../../examples/reminders/intent/description/src/reminders/snooze.js.md)
tells you where to observe it. A test that inspects only the snoozed
reminder could pass even after the mistake.

Write the Check in the section whose words rule out the mistake. Give
it a level-3 heading and one paragraph per field.

```markdown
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
```

| Field | Required | Says |
| --- | --- | --- |
| `**Claim.**` | yes | one statement that is true or false of the software |
| `**Holds when.**` | no | what establishes it, and where each expected result comes from |
| `**Fails when.**` | yes | the wrong programs it exists to catch |
| `**Evidence.**` | no | what must be done and observed to decide it, and where |
| `**Limits.**` | no | what holding does not establish |
| `**Applied by.**` | yes | `test`, `judgment` or `none yet` |

Choose a few lowercase words joined by hyphens for the slug.
Changing it creates a different Check. Choose `test` whenever a test
could decide the claim, even if you still need to write one. Use
`judgment` when another reader can decide it and `none yet` when
neither method is available. See [Writing Checks](../../base/checks.md).

Give each new or revised Check to another reader.
`intent read <check id>` identifies the protected section, gives the
record and shows what it connects to in both directions. Ask the judge
to find a wrong implementation that could still pass and a permitted
one that would fail. Here, a waiting reminder could keep its stored
time but never fire. That is why the observation runs through C's due
time. An early return of A belongs to the separate Check under Outcome.

## Write relations

Write each relationship on one line under Relations. Intent follows
the link in both directions.

| Line | Written in | Says |
| --- | --- | --- |
| `- serves <behavior id>` | a Description, a Blueprint | this code, or this structure, delivers that Behavior |
| `- follows <blueprint id>` | a Description | this code keeps that agreement |
| `- keeps <assurance id>` | a Description, a Blueprint | this code, or this structure, meets that Assurance |
| `- bounded by <assurance id>` | a Behavior | that Assurance applies to this Behavior |
| `- bounds <behavior id>` | an Assurance | the same connection from the other end. Write it once. |
| `- bounds the whole product` | an Assurance | it applies to everything |
| `- covers <path>` | a Description | that file belongs to the unit this Description explains |
| `- selects <check id> for <glob>` | a folder Description | paths matching the glob under this folder bring that particular Check |
| `- applies <check id>, "<test name>"` | the Description of a test file | the test of that name in the file decides that Check |
| `- practice <discipline id>` | a Blueprint | this Blueprint holds the project's own rule about that practice |

Write a relation only after reading both ends. Write an `applies` line only
when that one test decides the whole claim
([base/description.md](../../base/description.md#the-description-of-a-test-file)).
If the Check calls for judgment, an `applies` line leaves that judgment
in force. A test that decides only part of a claim belongs in its file's
Description with its limits.

### Try the paths that should bring a Check

The [Description of src](../../examples/reminders/intent/description/src/README.md)
contains this line.

```markdown
- selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js
```

Try a new sender, a file outside the pattern and a known caller.

```sh
intent checks --list src/reminders/sync.js
intent checks --list src/reminders/labels.json
intent checks --list src/reminders/snooze.js
```

Only the JavaScript paths match this rule. The Pack's error practice
also reaches the JSON path. The known caller reaches whole records by
other routes. Read the reasons even when the same Check appears in
two listings. The rule neither explains the new file nor names a test.
These commands start no forms.

## Validate

```sh
intent validate
```

Validate checks the structure of records, references and placement.
It lists faults as `<file>:<line>: <severity> <code> <message>` and
exits 1 for errors. Review the [diagnostics](../../spec/project.md#diagnostics).
A clean reading still leaves meaning, Check strength and any claim of
a reread for people and agents to assess.

## Put a change before the person

```sh
intent review
```

It compares the intent where your branch left the default branch, or at
`--base REV`, with the working tree: each record added, removed or changed,
section by section, each Check added, removed or changed with the fields that
changed, the relations added and removed, what each change affects, and the
references left dangling. It ends with the command that gives a judge each new
or changed Check. On the branch that adds snoozing to the example:

```text
$ intent review
Intent at 4155218 against the working tree: 1 record added, 0 removed, 1 changed.

Added:
  behavior:snoozed-reminder-comes-back-once  A snoozed reminder comes back once, ten minutes later  (intent/behavior/snoozed-reminder-comes-back-once.md)
    Check once-after-ten-minutes
    Check others-untouched
    - bounded by assurance:no-reminder-shown-set-ever-lost
Changed:
  blueprint:only-scheduler-fires-reminders  Only the scheduler fires reminders  (intent/blueprint/only-scheduler-fires-reminders.md)
    section "Decision": changed
      + Snooze replaces the queue entry and leaves delivery to the scheduler.
    relation added: - serves behavior:snoozed-reminder-comes-back-once
    stamp rewritten
    reconsider blueprint:only-scheduler-fires-reminders:no-second-sender: context changed for "Decision"
    read against it: description:src, description:src.reminders.reminders-js, description:src.reminders.snooze-js, description:src.scheduler.queue-js, description:src.scheduler.scheduler-js
    related from: description:src, description:src.reminders.reminders-js, description:src.reminders.snooze-js, description:src.scheduler.queue-js, description:src.scheduler.scheduler-js
For a judge of each new or changed Check's strength:
  intent read behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes
  intent read behavior:snoozed-reminder-comes-back-once:others-untouched
  intent read blueprint:only-scheduler-fires-reminders:no-second-sender

Put this before the person who judges what the changes mean. Nothing here says that a change is right, and nothing records who judged it.

Not judged:
  what each change means, and whether it is right: that is the person's to judge
```

Here the sender Check kept its fields but the Decision changed.
Reconsider whether the Check still protects what the new text says.
Moving it between sections can change that answer too. Bring the person
the change in plain words, the weakening of a record or a Check first
([base/keeping-true.md](../../base/keeping-true.md#putting-a-change-before-the-person)).

## Find the work nobody has done

```sh
intent gaps
```

Gaps lists unexplained code, Behaviors and Assurances without Checks,
Checks that lack a method or named test, and unconnected Descriptions.
It suggests where to begin. Leave a gap visible until you have a
real connection or a useful Check to add.

## Reread what changed, and stamp it

```sh
intent drift
```

Drift identifies changed sources and records that have never been
stamped. Sources include the code a Description explains, the records
named in relations and the Checks named by `selects` or `applies`.
Read each flagged record against its current sources before deciding
what to change.

In this example the snooze code changed and the Check now calls for
two hours of observation after the return instead of one.

```text
$ intent drift
Sources changed under 2 records; never stamped: 0; unchanged: 12.

Changed:
  description:src.reminders.snooze-js  How snoozing reschedules a reminder
    src/reminders/snooze.js changed
  description:tests.reminders.snooze-test-js  Testing the snooze deadline and unaffected reminders
    behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes the Check changed

Reread each against what changed, edit it where it no longer holds, then: intent stamp <id>

Not checked:
  whether the reread a stamp records happened
```

The named test still stops after one hour. Until it covers the full
observation, take off the `applies` line and describe the missing hour
in the test file's Description. Reread both Descriptions against the
work they explain. Stamping alone would hide the gap.

After [rereading and correcting the records](../../base/keeping-true.md#what-changed-under-a-record),
stamp each one you examined in full. The stamp records your declaration
of a reread. Intent cannot verify it.

```sh
intent stamp description:src.reminders.snooze-js
```

## Follow code moves

```sh
intent follow
```

Run Follow before editing records for a rename or move. When Git can
resolve the move, Intent moves the Description to mirror the new code
path. It updates `covers` and the paths in stamps. Each record keeps
its ID.

Check any folder patterns that should still reach the moved code.
Follow cannot decide whether a rule should change. Try the new path
with `intent checks --list` and read why each Check arrived.

If Follow exits 1, read both `Moved` and `Could not resolve`. Independent
moves may already have been applied. Resolve the named conflicts before
running `intent follow` again. For example, if a filename ends in a space,
a `covers` line would lose it. Rename the file so the line can name it
exactly.

A file named `README` shares its Description path with the folder. A
`covers` line can follow a rename to `README` when the file has no
Description of its own. If it has one, review its text and incorporate what
still holds in the folder Description before removing the old record. Run
`intent validate` and `intent drift` to check the result.

## Read the reports of agents writing code

```sh
intent reports --check behavior:snoozed-reminder-comes-back-once:others-untouched
intent reports --since 2026-11-01
```

To find incoming handoffs, use `--since` in the original checkout.
The `--check` filter looks for selected IDs. A report can hand on a test
for a Check outside its selection and will be missed by that filter.

Read the newest handoffs first. Each report preserves the results,
methods, evidence and any judgment for one change. You can also filter
by `--record ID` and `--path PATH`. Before writing an `applies` line,
[read the test](../../base/keeping-true.md#what-the-agents-writing-code-reported)
and establish that it decides the whole Check.

Read the result against the original Claim. Check separately whether
the code or the Check changed between making and submitting the form.
Both comparisons end at submission. Open the current Check and
compare what it asks you to observe with the evidence in the report.

## Adopt or update a Pack

A Pack is a set of Disciplines with its own releases. Obtain a
local release folder with `pack.json` and one file per Discipline,
like [js-async](../../examples/packs/README.md). Intent reads the
folder locally.

```sh
intent adopt ../packs/js-async --applies 'src/**'
```

It copies the release's records byte for byte into
`intent/discipline/js-async/` and records the Pack's name, version,
fingerprint and globs in `intent/intent.json`. From then on, every fetch and
every change that touches those paths brings its Disciplines and their
Checks, so choose the paths narrowly. Give `--applies` once for each glob,
quoted so that the shell does not expand it.

- **Never edit the copy.** `intent validate` reports a copy that differs
  from its release, and the next adoption replaces it.
- **The project's own rule about a practice** goes in a Blueprint, with
  `- practice <discipline id>` and the project's own Check.
- **Update** by adopting the new release. With no `--applies` it keeps the
  globs already recorded. It says what changed in the Pack and which of the
  project's records name a changed Discipline: reread those.

See [base/discipline.md](../../base/discipline.md#adopting-a-pack).

## Through an MCP host

Use the [MCP tool](../reference/mcp.md) of the same name. Pass
`codeRoot` to `start`. Give `create` a `layer` and `title`, or
`layer: "description"` and a `path`. Give `adopt` a `dir` and `applies`.
