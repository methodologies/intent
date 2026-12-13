# Write code with Intent

Use the project's records to understand the intended change. Keep
them intact while you apply the Checks so the work faces the same
expectations you started with. Record any missing or inaccurate
intent in your report.

Run `intent guide using` for [the agent instructions](../../spec/USING.md).
The outputs below come from a scripted change in
[Reminders](../../examples/reminders/README.md). A line of three dots
stands for omitted lines.

## 1. Find the intent behind the task

Give `intent fetch` words from the task, paths you expect to edit or
IDs you already know. You can name a proposed file before it exists.

```sh
intent fetch snooze src/reminders/snooze.js src/reminders/badge.js
```

Fetch lists the records it selected, the reasons and the names of
the selected Checks. Read each group for a different part of the task.

| Group | Holds | What it is to you |
| --- | --- | --- |
| The code | Descriptions | how the code works now, as last read |
| What it must still do | Behaviors | what the software must still do for someone after your change |
| How well and how safely | Assurances | quality targets, limits and exceptions |
| The design to keep | Blueprints | the structure you may not route around |
| How to build here | Disciplines | how work of this kind is done in this project |

Whole-product Assurances come first in the full text. The most
directly related records follow. Check the end of the answer.

- **May be out of date** identifies records with changed sources.
  Compare a flagged Description with the code.
- **Not covered** names unexplained paths and unmatched words.
- **Not searched** identifies omissions, including code contents
  and meanings beyond the words given.

The list retains the names of records that did not fit in full.
Use the continuation command to read the rest.

```text
$ intent fetch snooze src/reminders/snooze.js src/reminders/badge.js
11 records, 7 Checks bear on what you gave.
Took src/reminders/snooze.js as a path; src/reminders/badge.js as a path; "snooze" as words.

The code
  description:src.reminders.reminders-js  Confirm a reminder after saving it
      why: matched "snooze"
      explains: src/reminders/reminders.js
      Check failed-write-never-confirms  test: tests/store/crash.test.js "a reminder that could not be stored is not shown as set, and the ones set before it stay"
  description:src.reminders.snooze-js  How snoozing reschedules a reminder
      why: placed at src/reminders/snooze.js; matched "snooze"; serves behavior:snoozed-reminder-comes-back-once
      explains: src/reminders/snooze.js, src/reminders/snooze-times.js
  description:tests.reminders.snooze-test-js  Testing the snooze deadline and unaffected reminders
      why: matched "snooze"
      explains: tests/reminders/snooze.test.js
  description:src.notify.notifier-js  The notifier records sends in order
      why: serves behavior:snoozed-reminder-comes-back-once
      explains: src/notify/notifier.js
  description:src.scheduler.scheduler-js  The scheduler sends due reminders and records delivery
      why: serves behavior:snoozed-reminder-comes-back-once
      explains: src/scheduler/scheduler.js
  description:src  Where a new reminder sender could appear
      why: placed above src/reminders/snooze.js, at src/; placed above src/reminders/badge.js, at src/
      explains: nothing yet (placed at src/)
What it must still do
  behavior:snoozed-reminder-comes-back-once  A snoozed reminder comes back once, ten minutes later
      why: matched "snooze"; description:src.reminders.snooze-js serves it; description:tests.reminders.snooze-test-js applies its Check behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes; and 1 more
      Check once-after-ten-minutes  test: tests/reminders/snooze.test.js "comes back once"  (named or matched)
      Check others-untouched        test: none named yet  (named or matched)
  behavior:reminder-fires-time-once-even  A reminder fires at its time, once, even if the app was closed
      why: description:src.reminders.reminders-js serves it; blueprint:only-scheduler-fires-reminders serves it
      Check fires-once-after-restart  test: tests/scheduler/restart.test.js "fires once after restart"
How well and how safely
  assurance:no-reminder-shown-set-ever-lost  No reminder shown as set is ever lost
      why: description:src.reminders.reminders-js keeps it; description:src.reminders.snooze-js keeps it; bounds behavior:snoozed-reminder-comes-back-once; and 1 more
      Check kept-through-crash  test: tests/store/crash.test.js "kept after a crash"
The design to keep
  blueprint:only-scheduler-fires-reminders  Only the scheduler fires reminders
      why: description:src.reminders.reminders-js follows it; description:src.reminders.snooze-js follows it; serves behavior:snoozed-reminder-comes-back-once; and 2 more
      Check no-second-sender  judgment
How to build here
  discipline:js-async.errors-never-swallowed  Errors from the store are never swallowed
      why: Pack js-async applies to src/reminders/snooze.js (src/**); Pack js-async applies to src/reminders/badge.js (src/**)
      Check store-errors-surface  judgment

Each record, whole:
---
description:src.reminders.reminders-js  (intent/description/src/reminders/reminders.js.md)
# Confirm a reminder after saving it

`setReminder` returns a confirmation only after the queue has saved
the entry. `completeTodo` removes that entry, including a snoozed one.
...

After changing the code: intent checks

May be out of date:
  description:src.reminders.snooze-js: src/reminders/snooze.js changed
Not covered:
  nothing explains src/reminders/badge.js
Not searched:
  code contents
  meaning beyond the words given: words were matched as written and by simple stems, then relations were followed from the records they matched
```

The three dots omit the rest of the first record and the remaining
records. Look again at `badge.js`. Nothing explains it, yet a folder
rule selects the sender Check for it, and the Pack brings a practice.
A full record may contain more Checks than its entry in the list.

Name files where you can. For a folder, Fetch takes Descriptions at it
and above it and matches folder rules against code below it. To read a
child file's own Description, name that file. With no argument,
`intent fetch` takes your change from Git.

If your task cannot be done without breaking a record, say so to whoever gave
you the task, and do not build past it.

## 2. Look up details while you write

```sh
intent fetch src/scheduler/queue.js                                      # what bears on a file you just opened
intent read behavior:snoozed-reminder-comes-back-once                    # one record whole, with its relations both ways
intent read behavior:snoozed-reminder-comes-back-once:others-untouched   # one Check, with the record that holds it
intent search reminder late                                              # candidates for words, when you have no path and no ID
```

Keep references to records and Checks in `intent/`. Leave IDs out
of code, comments, test names and filenames. `intent validate`
reports references it finds in code.

## 3. Inspect the selection and start a report

```sh
intent checks --list
```

Check the base and paths first. Git includes uncommitted work, both
names of a rename and untracked files it does not ignore. On the
default branch the base is HEAD. Elsewhere it is where the branch left
the default branch. Use `--base REV` for a different start. Outside Git,
give the paths explicitly. Include deleted files by name.

Read what brought each Check. A `COVERS_MISSING` warning may be your
only lead to a Check after a deletion. Inspect the Description and
investigate the possible Checks it names. They don't join the form
unless another route selects them. Hand on any gap.

To start the form, run the same request without `--list`.

```sh
intent checks
```

When there are changed paths, this creates a fresh
`intent/.reports/<name>.md`, even if there are no Checks. To resume a
pending form, open it by name. A matching base does not establish that
the code stayed the same. Earlier answers remain in their own files.

| Listed as | Under it | What you do |
| --- | --- | --- |
| `test` | the test's file and its name | run that test |
| `test` | `no test is named for it: find one that decides it, or write one` | find or write a test that decides the whole claim; if you cannot, the Check was not applied |
| `judgment` | the command that prints the judge's material | give that material to a judge other than you |
| `none yet` | `nothing can apply it yet: report it as not applied` | report it as not applied |

```text
$ intent checks
6 Checks bear on your change: 2 paths changed since snooze-late left main at 32b7f1f, uncommitted work included.

Changed paths:
  src/reminders/badge.js (no Description explains this file)
  src/reminders/snooze.js

Checks:
  judgment   blueprint:only-scheduler-fires-reminders:no-second-sender
             Only the scheduler sends reminder notifications, each for the due entry it takes from the one queue.
             protects: Decision
             paths: all changed paths
             why: description:src.reminders.snooze-js follows it
             why: description:src selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js (matches src/reminders/badge.js)
             why: description:src selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js (matches src/reminders/snooze.js)
             for a judge other than you: intent checks --judge blueprint:only-scheduler-fires-reminders:no-second-sender
  test       behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes
             With the app running and the todo still open, one snooze brings that reminder back once, ten minutes from the tap.
             protects: Outcome
             paths: src/reminders/snooze.js
             why: description:src.reminders.snooze-js serves it
             why: blueprint:only-scheduler-fires-reminders serves it
             tests/reminders/snooze.test.js "comes back once"
  test       behavior:snoozed-reminder-comes-back-once:others-untouched
             Snoozing one reminder changes no other reminder.
             protects: Edge cases
             paths: src/reminders/snooze.js
             why: description:src.reminders.snooze-js serves it
             why: blueprint:only-scheduler-fires-reminders serves it
             no test is named for it: find one that decides it, or write one
  test       assurance:no-reminder-shown-set-ever-lost:kept-through-crash
             If the app is killed immediately after confirming a reminder, that reminder fires when the app restarts after its due time.
             protects: Holds under
             paths: src/reminders/snooze.js
             why: description:src.reminders.snooze-js keeps it
             why: bounds behavior:snoozed-reminder-comes-back-once
             why: bounds behavior:reminder-fires-time-once-even
             tests/store/crash.test.js "kept after a crash"
  test       behavior:reminder-fires-time-once-even:fires-once-after-restart
             Each reminder missed while the app was closed sends one notification marked late on the next start. Later starts do not repeat it.
             protects: Outcome
             paths: src/reminders/snooze.js
             why: blueprint:only-scheduler-fires-reminders serves it
             tests/scheduler/restart.test.js "fires once after restart"
  judgment   discipline:js-async.errors-never-swallowed:store-errors-surface
             The change adds no store call whose failure is caught and dropped.
             protects: Checks
             paths: all changed paths
             why: Pack js-async applies to src/reminders/badge.js (src/**)
             why: Pack js-async applies to src/reminders/snooze.js (src/**)
             for a judge other than you: intent checks --judge discipline:js-async.errors-never-swallowed:store-errors-surface

Code your change edits:
  src/reminders/snooze.js, which description:src.reminders.snooze-js explains: if your change alters how that code works, say so in the form.

Apply each Check: run the tests named, and give each judgment Check to a judge other than you.
Then fill intent/.reports/2026-11-16-a3f9.md, and run: intent report 2026-11-16-a3f9

May be out of date:
  description:src.reminders.snooze-js: src/reminders/snooze.js changed
Not covered:
  nothing explains src/reminders/badge.js
```

## 4. Apply each Check

**A test.** Run it and record what it showed. Check the observations
against the words of the Check. If you can, introduce the named mistake
in a disposable copy and see whether the test catches it. A return
after nine minutes can pass a test that jumps straight to ten. The
example also checks one millisecond before the expected return.
An inactive tie does not supply a test. Read the reason beside it
and use the method the Check calls for.

If you add a test or change the code, repeat selection on the complete
change. Include the new test in any paths you give explicitly. A form
made from a path list continues to use its original list. Start a fresh
form for the work you will submit and recheck the results against it.

**A judgment.** Use the command from the current listing so the judge
gets the same paths or base. Give its output and the change to a second
model or a person. In the Git example above the command is

```sh
intent checks --judge blueprint:only-scheduler-fires-reminders:no-second-sender
```

Start with the protected section and its connections. The Git commands
show the paths that brought this Check and the whole change. Read each
untracked file separately. For given paths, supply the before and after
yourself. Trace every possible send, including callbacks, to the sender
and its due entry. Seeing no new send in the diff alone cannot settle
the question. If no other judge is available, disclose self-judgment.

## 5. Fill the report form

Give one result for each selected Check.

| Result | Observation |
| --- | --- |
| `held` | The evidence establishes the claim for the case examined. |
| `failed` | You observed a failure the Check names. |
| `did not decide` | You applied the Check but the evidence was inconclusive. |
| `not applied` | You did not apply the Check. Give the reason. |

In **Applied by**, name the test as
`tests/reminders/snooze.test.js "comes back once"`, write `judgment`
for a reader's assessment or `nothing` for an unapplied Check.
In **Evidence**, explain what happened in enough detail to repeat
the examination. Include anything important you could not observe.
In **Judged by**, name the judge or write `the author; no other judge`
when you had to decide alone. Use `-` for other methods.

If the test never ran, report `not applied` and say why. If it ran and
counted one send but recorded no time, report `did not decide` for a
Check that requires timely delivery. Name the missing observation.

Fill both lists under **Handing on**, one item per line. Use `- none`
when a list is empty.

- Under **Tests that apply Checks**, name each test that decides
  a whole Check as `- <check id>, <test file> "<test name>"`. The
  Check can be outside the selection.
- Under **Intent that looked missing, wrong or unclear**, identify
  the relevant path, record or Check. Include unexplained code,
  a Description you made inaccurate, a gap in an outcome or a
  partial test and its limits.

Never edit a Check, or the record around it, so that your change passes.
Report what you found.

Here are two of the six results and the handoff from the scripted
example. The judgment illustrates the limit of reading only the diff.

```markdown
### blueprint:only-scheduler-fires-reminders:no-second-sender
...
**Result.** did not decide
**Applied by.** judgment
**Evidence.** The edited lines add no send. I saw only the diff and could not trace the existing send through its callers to a due queue entry.
**Judged by.** a second model, given the Check, the Blueprint and the diff

### behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes
...
**Result.** held
**Applied by.** tests/reminders/snooze.test.js "comes back once"
**Evidence.** After the 09:00 alert and a tap at 09:02, no return by 09:11:59.999. One return at 09:12 and none in the following hour. A nine-minute delay made the early observation fail.
**Judged by.** -

...

## Handing on

### Tests that apply Checks
...
- behavior:snoozed-reminder-comes-back-once:others-untouched, tests/reminders/snooze.test.js "leaves other reminders alone"

### Intent that looked missing, wrong or unclear
...
- behavior:snoozed-reminder-comes-back-once says nothing about a snooze taken while the phone is offline.
- src/reminders/badge.js: nothing explains it.
```

## 6. Keep the report

```sh
intent report <name>
```

Correct field errors in the form and try again. For `FORM_HEADER` or
`FORM_CHECKS_CHANGED`, repeat `intent checks` with the complete change
and apply the Checks on the new form. Leave the header intact.

With matching IDs, Intent keeps the completed report. Read each result
against the original claim. Separate warnings tell you whether the code
moved and which Checks changed between preparation and submission.

On success, `intent/.reports/kept/<name>.md` is final. The editable
source stays where it was and drops out of the pending list. If you
saved a correction during submission, compare the two files. Use a
fresh form to report a correction to a kept result.

## Capture what changed in the implementation

A report stays in this checkout. When your task includes keeping
the project's intent current, [switch to writing records](work-on-intent.md#begin-with-existing-code)
after the report. You can do both jobs. Trace the change through the
final code and explain its effect in the Description. Include why you
chose that approach and anything the next agent needs to preserve.
Leave open product choices to the person responsible.

## When a command refuses

A refusal prints `error <CODE> <message>` and a line saying what to do
instead, and exits 2. It writes nothing.

| Code | What to do |
| --- | --- |
| `NO_PROJECT` | Run the command inside the project. If it has no `intent/`, there is no intent to fetch. |
| `CHANGE_DETACHED`, `CHANGE_SHALLOW`, `CHANGE_NO_COMMIT`, `CHANGE_NO_DEFAULT_BRANCH`, `CHANGE_NO_BASE` | Name the start with `--base REV`, or give the changed paths. |
| `CHANGE_NO_GIT`, `CHANGE_IGNORED` | Git cannot say what changed: give the changed paths. |
| `CHANGE_REV_UNKNOWN` | The `--base` you gave names no commit. |
| `CHANGE_READ` | Restore access to the comparison or unreadable files. Giving paths can replace Git discovery. A form still needs the file contents. |
| `JUDGE_NOT_IN_CHANGE`, `ID_UNKNOWN` | Give `--judge` a Check that `intent checks` lists for this change. |
| `FORM_MISSING` | No such unkept form; the message lists the forms there. Run `intent checks` to make one. |
| `FORM_KEPT` | That report is already kept. A new change needs a new form. |
| `FORM_EDITED` | The form changed or could not be reread. Check the latest answers, then resubmit. |
| `FORM_WRITE` | Check space and write access under `intent/.reports/`. If you were submitting a form, retry that form. |
| `MORE_STALE` | Intent changed under the token. Run the fetch again without `--more`. |
| `ARGS` | Bad arguments. Run `intent <command> --help`. |

Every code is in [Commands](../reference/commands.md) and in
[project.md](../../spec/project.md#outcomes).

## Through an MCP host

The [MCP tools](../reference/mcp.md) return the same text as their
commands.

| Command | Tool call |
| --- | --- |
| `intent fetch snooze src/reminders/snooze.js` | `fetch` with `{"args": ["snooze", "src/reminders/snooze.js"]}` |
| `intent read behavior:snoozed-reminder-comes-back-once` | `read` with `{"ids": ["behavior:snoozed-reminder-comes-back-once"]}` |
| `intent checks --list` | `checks` with `{"list": true}` |
| `intent checks` | `checks` with `{}` |
| `intent checks --judge <check id>` | `checks` with `{"judge": "<check id>"}` |
| `intent report <name>` | `report` with `{"form": "<name>"}` |

Edit the report form as a file, as you would without MCP. A result with
`isError` true is a refusal.
