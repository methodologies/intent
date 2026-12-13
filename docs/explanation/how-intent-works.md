# How Intent works

The [Reminders app](../../examples/reminders/README.md) can return
a snoozed reminder at exactly the right time and still get snoozing
wrong. If the code resets the whole queue, the reminder to pay the
rent might move too.

The **Behavior** describes what should happen to the reminder you
snoozed. It also says every other reminder must stay as it was.
The **Check** under Edge cases gives that second expectation its
own evidence.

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

The Check has the ID
`behavior:snoozed-reminder-comes-back-once:others-untouched`. The first
part identifies the record. The last part, `others-untouched`, identifies
the Check within it. Whoever changes the promise can see the Check in
the same file and review both together.

## Two kinds of work

**Working on intent** can begin with an outcome someone wants or
with a piece of code already doing the work. An agent reads the
code, captures what it does in a Description and connects it to the
outcome. If you have settled an outcome before any code exists,
an agent can already write the Behavior and derive Checks. Another
reader challenges those Checks. The person responsible reviews the
proposed changes with `intent review` or in the
[Portal](../how-to/read-the-intent-in-the-portal.md).

**Writing code** uses the account the project already has. Before
editing, the agent looks up the relevant intent. Afterward it runs
tests, seeks judgment where needed and reports what it observed.
The original Checks stay in place during that assessment.

One agent can do both jobs. If the implementation returns a reminder
after nine minutes, the same agent can record that fact and explain
the calculation. The ten-minute expectation still stands until the
person who set it changes it.

The [guide to using intent](../../spec/USING.md) comes from
`intent guide using`. The [guide to working on intent](../../spec/OPERATING.md)
comes from `intent guide`. The [base](../../base/README.md) goes deeper
into writing and judging records and Checks.

## Where a Check gets its meaning

Suppose the app is closed when the ten minutes are up. The Behavior says
the alert comes on the next start, marked late. An **Assurance** says
what must survive a crash once the app confirms a reminder. A
**Blueprint** says only the scheduler can send it. A **Description**
explains how snoozing replaces a queue entry today. A **Discipline**
says how to handle a failed write.

Those [five layers](what-a-project-keeps.md) can change independently.
Replacing the queue can change the Description while leaving the ten
minutes intact. Each layer can hold [Checks](checks.md). One successful
delivery tells us little about whether a screen can bypass the scheduler
or whether another reminder moved. Each claim needs evidence that can
distinguish its own failures.

`intent read` with a Check ID shows the section it protects, the record
around it and the written connections in both directions. Follow a
connection to see where a failure could arise. Each demand in the Check
still needs support in its own record.

## How a Check reaches a change

The agent can ask about a file before it exists. Suppose a new sync job
could send a reminder. From the example project, try
`intent checks --list src/reminders/sync.js`. Two Checks arrive.

- The Description of `src/` uses `selects` to bring the Blueprint's
  `no-second-sender` to every JavaScript file under it. A new caller
  can bypass the queue without changing a line of the scheduler.
- The project adopted a Pack of Disciplines for `src/**`. That brings
  `store-errors-surface`, which asks whether the change drops a store
  error.

The path is still missing. Once the file exists it needs an explanation
of its own, by a Description placed at that file or a `covers` line
naming it. Selecting a Check answers which promise is at risk. Applying
it takes evidence. Here both Checks need a reader of the change.

Now try `intent checks --list src/scheduler/queue.js`. The queue's
Description also reaches the Blueprint through `follows`. The sender
Check appears once with both reasons. A second folder rule brings
`failed-write-never-confirms` from the caller's Description. The queue
could swallow a write error and let the caller announce success.

### What the commands follow

`intent fetch` takes paths, IDs or words from a task. `intent checks`
takes changed paths. With no arguments both use the Git change,
including uncommitted work and untracked files. A failed comparison
leaves the change unknown. Giving paths directly tells Intent which
files to consider and says nothing about their earlier contents.

Both commands use the same [rules](../../spec/relations.md#walk).

- A code file brings the Descriptions placed at it, those that cover it and
  those of folders above it. Intent follows written dependencies, for
  example from a Description to a Behavior it serves and on to an
  Assurance that bounds that Behavior.
- Starting from a Behavior by ID, file or matching words also reaches
  one step back to the code and designs that serve it. Words match
  text. A differently worded promise can escape a search.
- A whole-product Assurance reaches every change with paths. A Pack
  brings its Disciplines where its patterns match, along with project
  Blueprints that set their own rules for those practices.
- A folder's `selects` rule brings only the named Check and its record
  for context. Other Checks in that record need a separate reason
  to appear. If a Description also reaches
  that record through `follows` or `serves`, Intent brings all its
  Checks and continues along its dependencies.

Fetch names the records and selected Checks before it gives the records
in full. If the answer runs long, the list still names them all and a
continuation gives the rest. Read the limits too. A file may lack an
explanation, a source may have changed or a broken record may have lost
a Check from the answer. `intent validate` lists faults in the files.

## What the evidence says about one change

`intent checks --list` shows the selection, reasons and warnings without
writing a form or even an index. Plain `intent checks` starts a fresh
form when the change has paths, even if it brings zero Checks. Earlier
forms and their answers stay intact. Both listings point out pending
forms for the same Git base or the same list of given paths. The files
can have changed in the meantime.

For a judgment, `intent checks --judge CHECK-ID` lists the paths that
brought the Check and all the paths in the change. Give the judge the
change itself too. For Git, the answer supplies commands for the focused
diff and the whole diff. Read untracked files separately. A new caller
elsewhere can change how an old helper is used.

For each Check the agent records `held`, `failed`, `did not decide` or
`not applied`, with the method, evidence or reason and, for a judgment,
who judged. Intent runs no tests. It can check that every selected Check
has one answer. It cannot tell whether the test ran or the judge saw
the whole change.

### Why the dates matter

The [form header](../../spec/reports.md#form) records
when it was made, a fingerprint of the change and the original claim
and [basis](../../spec/reports.md#basis) for each Check. When the agent
submits it with `intent report FORM`, Intent compares the selection
again. A different set of Check IDs needs a fresh form. With the same
IDs, two things can still change.

- **The code moved.** A test run before the last edit describes the
  earlier change. Check which version the agent actually ran.
- **A Check's basis changed.** Its words, method, protected section,
  record's meaning or tests in force changed. Read the result against
  the original claim. A test can also change what it observes while
  keeping the same file and name. Someone must still read the test.

Intent keeps a complete account with separate warnings for each
difference. Every result stays with the Claim the agent received, even
if someone later removes that Check from the project.

[Submission](../../spec/reports.md#kept-report) takes a final snapshot.
If Intent cannot reread the form or its contents differ from what it
assessed, it stops with `FORM_EDITED`. On success it records the time
of submission and writes a separate, final account in
`intent/.reports/kept/`. The source form stays intact in
`intent/.reports/`. Only forms with no entry of the same name in
`kept/` count as pending, even if a kept report is unreadable.
A later save changes the source alone. A correction takes a fresh form.

`intent reports --check CHECK-ID` lists the accounts for that ID,
newest first. The date in `--since YYYY-MM-DD` refers to when the
account was kept, in UTC. In the local portal,
[Changed paths](../reference/portal.md#changed-paths)
shows what brings the Check today. [Reports](../reference/portal.md#reports)
opens its history. The comparisons in each account end when it was kept.
A result belongs to that attempt, even if today's Check has the same ID.
Intent never adds up the results or gives a Check a lasting verdict.

## What the next agent inherits

The project keeps plain Markdown records and a JSON project file in
Git. A record's header holds only its ID. It has no status field. A
draft lives on a branch. The main branch holds the intent in force and
Git keeps its history. You can search the files with `grep`. The index
in `intent/.index/` speeds up reads and can be rebuilt from the files.
Reports stay out of Git and out of the index.

A record's [stamp](../../spec/currency.md#stamps) says which sources
an agent last read it against. `intent drift` compares those sources
with today's files. That includes code a Description explains, records
named in relations and Checks named by `applies` or `selects`. A change
to a Check can call for rereading a test's Description even when the
Behavior's prose is unchanged. `intent stamp` records the reread on the
agent's word.

In the example, the test `leaves other reminders alone` already examines
B and C. Its file's Description has yet to name it for `others-untouched`.
The agent writing code can run that test and name it under **Handing
on**. Later, [working on intent](../how-to/work-on-intent.md), the same
agent or another can read the assertions and add the tie. The next time someone changes
snoozing, the answer will point straight to that test.

The [model](../../spec/SPEC.md) and its contracts give the exact rules.
[Write code with Intent](../how-to/write-code-with-intent.md) follows
one change from fetch to report.
