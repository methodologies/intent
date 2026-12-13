# What a project keeps

In [Reminders](../../examples/reminders/README.md), the code stores
a ten-minute delay. The project's records explain when the clock
starts, what should happen to the other reminders and how to handle
a reminder that comes due while the app is closed.

Each record is a Markdown file under `intent/`. The five layers separate
things that change for different reasons. A product decision can set
the delay. A refactor can move the constant. A change to the way the
team handles errors can affect every project that follows that practice.

| In `intent/` | What belongs there |
| --- | --- |
| `intent.json` | The project's name, code roots, adopted Packs and where they apply |
| `behavior/` | What someone obtains from the software and under which conditions |
| `assurance/` | How well and how safely the software must do it, with the limits of that promise |
| `blueprint/` | Agreements about structure, the reasons for them and their costs |
| `description/` | How units of code work today, placed at the mirror of their paths |
| `discipline/<pack>/` | Practices copied from a Pack as released |

A [record's header](../../spec/records.md#header) is a JSON object
between two lines of three dashes. It holds only the record's ID.
The title states the point, the summary gives the short answer and
the sections supply the detail. A [Check](checks.md) can sit in any
prose section that supplies its meaning. The records below come from
the example, with any final `Read against` stamps left out.

## Behavior

A Behavior states the outcome from the side of the person or system
receiving it. Imagine the person lets the first alert ring for two
minutes before tapping Snooze. Should they get eight more minutes or
ten? The **Outcome** section settles that question. **Edge cases**
says what happens to the other reminders and leaves open what the
person sees on a second phone.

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
```

The two Checks ask independent questions. At 09:12 the snoozed reminder
could return exactly on time while another reminder is still delayed.
The first Check examines the return with the app running. The outcome
also covers a closed app. That part of the promise stands even where
this test leaves off.

## Assurance

Suppose the app confirms a reminder and is killed a moment later.
A person relying on the confirmation needs to know what survives.
An Assurance identifies the quality at risk, the conditions it must
hold under and the limits of the promise. This one concerns reliability.

```markdown
---
{"id":"assurance:no-reminder-shown-set-ever-lost"}
---
# No reminder shown as set is ever lost

When the app confirms a reminder, stopping, restarting or updating the
app must not lose it. The reminder still fires if it remains set.

## Holds under

- The app is killed at any moment after the reminder is shown as set.
- The phone restarts, or the app is updated to a new version.
- The disk is full when a later reminder is being saved.

### Check kept-through-crash

**Claim.** If the app is killed immediately after confirming a reminder,
that reminder fires when the app restarts after its due time.

**Holds when.** The caller saw the reminder confirmed. After restart,
the notifier receives at least one send for that same reminder. The
confirmation is what commits the app to delivery.

**Fails when.** The caller saw success but a pending write died with the
process, or startup ignores the overdue reminder.

**Evidence.** Set an identified reminder in a separate process. At
confirmation stop it without running shutdown handlers or waiting for
more writes. Open the same store after the due time in a different
process and observe sends for the confirmed ID.

**Limits.** This interruption leaves duplicates, phone restarts, loss of
power, updates and a later full disk unexamined.

**Applied by.** test

## Limits

- A late notification establishes survival. The Behaviors set the timing
  and count.
- This promise starts at confirmation and covers reminders that remain
  set. Completing the todo cancels the reminder.
- Clearing the app's data or removing the app ends the promise.
```

Confirmation gives the test a specific moment to interrupt the app.
A normal shutdown could let a delayed write finish. An app update and
a full disk need different evidence. For a quality expressed as a
number, the record also needs to say where to measure it, under what
load, over which cases and how many misses are allowed.

Read an Assurance alongside the Behaviors it bounds. A late reminder
can satisfy this promise of survival and still miss the time promised
in a Behavior. An Assurance can also bound the whole product. That puts
it in front of every agent with a change to make.

## Blueprint

Suppose a sync job sends a reminder directly. The person might get
exactly one alert today. The next time the scheduler wakes up, how will
it know that the job already sent it? The Blueprint records why the
project gave one component responsibility for that decision.

```markdown
---
{"id":"blueprint:only-scheduler-fires-reminders"}
---
# Only the scheduler fires reminders

Only the scheduler sends reminder notifications. Every send starts
with a due entry in the same queue.

## Decision

Screens, sync jobs and imports request a reminder by adding it to the
queue. The scheduler alone takes due entries and sends notifications.
Snooze replaces the queue entry and leaves delivery to the scheduler.

### Check no-second-sender

**Claim.** Only the scheduler sends reminder notifications, each for
the due entry it takes from the one queue.

**Holds when.** Every send is the scheduler acting on that reminder's
due entry, as Decision requires.

**Fails when.** A path bypasses the queue, sends for a different entry
or lets a screen send, even on a scheduler callback. A helper placed
next to the scheduler could still let an import send immediately.

**Evidence.** Trace every send through its callers, wrappers, callbacks
and recovery paths to the decision to send. Match the reminder sent to
the entry taken. Trace new callers forward too. A new import may reach an
old helper in a way it was never used before.

**Limits.** A single sender can still send twice or too late. The
Behavior Checks examine delivery.

**Applied by.** judgment

## Why

With one sender the scheduler can prevent repeats by keeping one record
of delivery. Two senders would need to agree on what each had sent.

## Rejected

Letting each open screen send its own reminders allowed the list screen
to send one and the scheduler to send it again after restart.

## Cost accepted

Every reminder waits on one scheduler. When it is slow, all reminders are late
together.

## Relations

- serves behavior:reminder-fires-time-once-even
- serves behavior:snoozed-reminder-comes-back-once
```

The cost matters when another sender starts to look attractive. A slow
scheduler delays everyone. The project accepted that cost to keep the
decision in one place. Where a reason, rejected alternative or cost was
never recorded, say so. A plausible reconstruction could mislead whoever
next revisits the design.

## Description

A Description reports what the code does today, including any gap
between that and what people meant. It explains how inputs become
outcomes, what callers rely on, how the code can fail and what is known
of the reasons behind its shape.

```markdown
---
{"id":"description:src.reminders.snooze-js"}
---
# How snoozing reschedules a reminder

`snooze.js` replaces the reminder's queue entry with one due ten
minutes after the tap. The scheduler sends the next notification.

## How it works

`snooze(queue, reminderId, now)` asks the queue to replace the entry
in one write. `now` is the time of the tap. `snooze-times.js` supplies
the delay in milliseconds.

## Why it is shaped this way

Removing the old entry before adding the new one lost a reminder when
the process stopped between the two writes. Replacing it in one write
closes that gap. The snooze Behavior sets the ten-minute delay.

## What callers rely on

- A return of `true` means the queue holds one entry for the reminder,
  ready to fire at the new time.
- When the entry is absent, `snooze` returns `false` and leaves the
  queue alone. Completing the todo removes the entry.

## Relations

- serves behavior:snoozed-reminder-comes-back-once
- follows blueprint:only-scheduler-fires-reminders
- keeps assurance:no-reminder-shown-set-ever-lost
- covers src/reminders/snooze-times.js
```

A caller can now predict the outcome of trying to snooze a completed
todo. The record also points to the Behavior that owns the ten minutes.
If the constant changes to nine, the Description can report the new
value while the Behavior still asks for ten. The gap is work to resolve.

The link to code runs from the record to the file. Source, tests and
comments stay free of Intent IDs. `intent validate` flags a known ID
in code. When Git can establish a move, `intent follow` moves the
Description with its code. The record keeps its ID.

## Discipline

A Discipline explains how to do work of a particular kind, when the
practice applies and what would justify setting it aside. Consider a
change that catches a failed store write and continues. The screen
could appear to work while the reminder was lost.

```markdown
---
{"id":"discipline:js-async.errors-never-swallowed"}
---
# Errors from the store are never swallowed

A failed read or write of the store reaches the code that can tell the person.
Nothing catches it and carries on as if it had worked.

## Practice

Let the failure travel up to code that can report it, or retry it in view of
the person. A `catch` that logs and returns a default hides a lost write
behind a screen that looks fine.

## Applicability

It applies wherever code reads or writes the store, directly or through a
helper. Set it aside for a background refresh of a cache, when the value
already shown is still right to show: the next refresh tries again.

## Guidance

Look at every `catch` around a store call. One that does anything but report
the failure, retry it in view of the person, or pass it on is the thing to
remove. An empty handler added to quiet a warning is the same thing.

## Checks

### Check store-errors-surface

**Claim.** The change adds no store call whose failure is caught and dropped.

**Fails when.** A new `catch` around a store call logs and continues, or a
store call's rejection is left unhandled.

**Evidence.** The diff, read at every new or changed store call.

**Applied by.** judgment
```

A failed refresh can leave a cached value on screen if it remains
valid and the next refresh tries again. The same exception cannot
justify telling someone a new reminder was saved after the write
failed.

The [project file](../../examples/reminders/intent/intent.json) names
the `js-async` Pack, version `1.0.0`, with a fingerprint of the copy and
the pattern `src/**`. The practice reaches matching changes even
when no Description mentions the store. The project keeps the Pack
exactly as released. A project-specific rule goes in a Blueprint with
a `practice` relation and its own Check, so the next Pack release can
replace the copy cleanly.

## How the records connect

A relation is written once, by whoever knows it. `intent read` shows
the connections in both directions. For example, both Behaviors write
`bounded by`. Reading the Assurance shows them both even though the
Assurance itself has no Relations section.

| Relation | Where it is written | What it tells the reader |
| --- | --- | --- |
| `serves` | Description or Blueprint | Which Behavior the code or design delivers |
| `follows` | Description | Which Blueprint the code follows |
| `keeps` | Description or Blueprint | Which Assurance the code or design upholds |
| `bounded by` or `bounds` | Behavior or Assurance respectively | Which Assurance applies to which Behavior, written on either side once |
| `bounds the whole product` | Assurance | The quality is required across the product |
| `practice` | Blueprint | Which adopted Discipline the project's own rule concerns |

Three more connections answer questions that often come up together
when a file changes.

### Files and their Descriptions

The [snooze Description](../../examples/reminders/intent/description/src/reminders/snooze.js.md)
explains `src/reminders/snooze.js` by its place at
`intent/description/src/reminders/snooze.js.md`. Its `covers` line adds
`src/reminders/snooze-times.js` to the same unit. Changing either file
brings the reader back to this explanation.

A folder Description sits at the folder's `README.md` in the mirror.
Its placement brings it to a reader working below that folder. It
explains only files it names with `covers`. If a covered file disappears,
`COVERS_MISSING` points back to the line. Any possible Checks listed
there are leads from today's Description. They establish no earlier
coverage and add nothing to the form.

### Selecting a Check for a new file

The [Description of `src/`](../../examples/reminders/intent/description/src/README.md)
has three rules. The patterns are relative to `src/`.

```markdown
- selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js
- selects description:src.reminders.reminders-js:failed-write-never-confirms for scheduler/queue.js
- selects behavior:reminder-fires-time-once-even:fires-once-after-restart for store/store.js
```

A new JavaScript file under `src/` could introduce a second sender.
The first rule brings that one Check with its Blueprint for context.
It stops there. The Blueprint serves two Behaviors, and their Checks
need a separate reason to appear. The file still needs an explanation,
and a reader still has to judge the sending path.

The other rules reach across a call. The queue can hide a failed write
from its caller. The store can lose the mark that keeps a reminder from
firing again. `intent checks --list src/store/store.js` lets you see the
restart Check arrive by that route without starting a report.

### Naming a test for a Check

The [snooze test file's Description](../../examples/reminders/intent/description/tests/reminders/snooze.test.js.md)
names a test that alone can decide the timing claim.

```markdown
- applies behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes, "comes back once"
```

A linked `applies` line reaches the record that holds the named Check.
For example, `intent checks --list tests/reminders/snooze.test.js` also
lists `others-untouched` because it shares that Behavior. Only
`once-after-ten-minutes` is tied to `comes back once`. The test
`leaves other reminders alone` exists in the file and still needs its
own tie. That is why `intent gaps` lists `others-untouched`.

A tie requires a Check that declares `test` and the quoted text
somewhere in the file. Renaming the test to `comes back once after
restart` leaves `comes back once` in the file, so the old tie can
still look active. Verify the full runnable name and its assertions.
If the text disappears, the listing marks the tie inactive. The
linked line still brings the record. A tie to a judgment Check leaves
the judgment with a reader.

See [How Intent works](how-intent-works.md) for what happens on a
change and [Checks](checks.md) for how to judge the evidence. The
[records](../../spec/records.md) and [relations](../../spec/relations.md)
contracts give the exact forms.
