# Writing an Assurance

An Assurance states a quality people can rely on, the conditions in
which it must hold and the limits of the promise. Write it from the
perspective of whoever would suffer if the software failed to keep it.
Start with [the principles](principles.md).

## Find the line between a breach and a permitted result

Two apps show “Reminder set.” Both deliver the reminder if left to
run. Stop each process abruptly when the message appears. On restart,
one app sends the overdue reminder. The other has lost it. The
difference matters if protection begins at confirmation.

"Reminders are reliable" leaves an agent to decide what may be lost.
"Best effort on low-end phones" leaves the agent to decide which phones
count as well. Put cases to the person that would have different
answers under two readings.

- **When does the promise begin?** A tap, a completed write and a
  message saying the reminder is set are three events. Can the person
  go by the message even if the write has yet to finish?
- **What can happen next?** Try a process killed at that instant, a
  restart of the phone, an update and a full disk on the next write.
  Which of these must the reminder survive?
- **What would be a breach?** Would it be enough to find the reminder
  in the list on restart if it never fires?
- **What lesser result is allowed?** If late delivery is allowed, what
  can the person still count on? Who can settle any deadline?
- **Where does the promise end?** Ask about a completed todo, a person
  clearing the app's data and a failed attempt to set another reminder.
  If saving a second reminder fails, may the first one disappear?

Write one quality per record. Use `intent create assurance "<title>"`
with the quality in the title. Say in the summary what is protected
and from when. In **Holds under**, put the conditions that could
disturb it. In **Limits**, distinguish a breach, a permitted lesser
result and a case outside the promise. Identify the Behaviors the
quality bounds or establish that it holds for the whole product.
[Write the relation once](#which-changes-need-the-check).

If two qualities pull against each other, show the person one case
where both matter. A support message could explain a failed import by
quoting private text. Find out what the message must still tell the
reader and what it may never disclose. Keep an unsettled choice open
with whoever can settle it.

## Choose the observation the quality needs

### Something must stay true

Suppose a person who has yet to accept an invitation must see nothing
of the list. Try opening it while the invitation is pending, accepting,
then opening it again. A successful read after acceptance shows too
little. A reader that refuses everyone also protects the list from
strangers. Use the Behavior to find a person entitled to read it.
Ask whether even a brief preview before acceptance is a breach.

### A right can change while the work is in progress

Follow a todo's text through sharing, removal, an export already under
way and a notification sent to a lock screen. Which readers may still
see which copies? A check of membership when an export starts leaves
open the case of a member removed before the file is ready. Ask when
the right is judged. That tells the test writer where to pause.

### A measure must stay within a limit

"Within five seconds" can mean until the scheduler asks for a
notification or until the person can see it. Say which event starts
the clock and which stops it. Name the clock, unit, load, population,
period and treatment of late, failed and missing cases. If the target
is open, put two different results to the person. Leave the proposed
number out of the Check.

Suppose the agreement requires at least 99 of a particular batch of
100 submitted jobs to finish in time. Count from the submissions.
One timeout and 99 timely finishes meet it. Two timeouts and 98 timely
finishes break it. Count only the returned answers and both programs
score perfectly. A recorder that lost two answers leaves a different
question. [Work a batch by hand](checks.md#measurement) before choosing
the observations.

For a capacity limit, try an otherwise valid edit that reaches the
limit exactly and one that goes just past it. In a drawing that holds
1,200 marks across its layers, put 600 on each of two layers. A limit
mistakenly applied to each layer will let another one through. If a
refusal must leave the drawing intact, compare the marks themselves.
An unchanged count can hide a lost mark replaced by the new one.

### Someone needs to diagnose or recover from a failure

What can a support person tell from the records they are allowed to
read? Give them a reminder that was never set, one lost after it was
set and one sent but never shown. Say which they must tell apart, with
what access and whose help. A long log that looks identical in all
three cases would be useless.

### The same task must remain possible

For accessibility, follow the task through an error and its recovery.
Can someone using a screen reader find the field that failed, correct
it and finish? For compatibility, open a list saved by an earlier
version and look for the field that is easy to lose. Name the users,
versions and conditions covered. Settle which results must be
equivalent and what may differ.

## Derive a Check at the instant the quality can be lost

Read this Reminders record for the first instant of protection.
Separate what its **Limits** exclude from what the Check's **Limits**
leave unexamined.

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

### Review the crash Check

A clean shutdown gives a pending write time to finish. Both programs
at the start of this page can pass that test. The Check needs a way
to separate them at the instant the person sees "set".

1. **Establish the promise.** Set A for a known time. Observe the
   confirmation. A test that sees only the value returned to a screen
   leaves the display itself unexamined. Keep A's identity and time
   outside the process. A test that looks only for reminders the store
   has retained can never notice a missing one.
2. **Reach the interruption.** Where a write can still be pending, hold
   it. If the app confirms while the write waits, interrupt then.
   If confirmation depends on the write, release it and interrupt as
   soon as confirmation comes. Give neither app a graceful exit.
3. **Recover from what survived.** Start afresh on the same storage
   after A falls due. Follow A through recovery to the notification.
   An entry still present but never considered for delivery can be lost
   to the person just as surely as a missing entry.
4. **Challenge the observation.** Could the new reader share a cache
   with the first? Could the write finish between the confirmation and
   the interruption? Ask [another reader](judge.md) what evidence
   would rule each out.

Now try a writer that records A in a journal before confirming and
updates the main file later. It can recover A from the journal. A
Check requiring A to be in the main file at confirmation would reject
that design without a word in the Assurance to justify it.

Delivery of A establishes its survival in this case. A duplicate
raises a separate question about the Behavior that requires one
delivery. A late delivery can keep the promise against loss while
breaking a timing requirement elsewhere.

Silence at an arbitrary timeout cannot distinguish delay from loss.
Look for evidence that A is gone with no way to deliver it. If all you
know is that you stopped watching, say what remains undecided. The
Check cannot supply a deadline the person never chose.

### Change one condition

Try the full disk next. First get confirmation of A. While setting B,
make the disk refuse the write. Reopen and follow **A** through
delivery. A writer that truncates the old document before attempting
the new one can report the error on B correctly and still lose A.

B without confirmation is outside this promise. Its absence alone
cannot refute it. If B was also shown as set, it too is protected.
Whether the caller should have been told about the write error is a
question for the outcome and any applicable [practice](discipline.md).
The crash Check leaves the disk case open even though the Assurance
covers it. That is a reason to consider a separate Check under
**Holds under**. In Reminders, the `failed-write-never-confirms`
Check in the caller's [Description](description.md#what-the-caller-must-learn)
examines the error returned for B and the stored entries. It can hold
even if the scheduler never sends A. For the Assurance, follow A all
the way to delivery.

## Which changes need the Check?

Read the [Behaviors](behavior.md) this Assurance bounds. They tell you
what counts as delivery and when the person has cancelled it. Give
their writers the conditions the outcome must survive.
A [Blueprint](blueprint.md) may explain why writes go through one
queue. Use the [Descriptions](description.md) to locate confirmation,
the write, the restart and the tests. Keep the quality independent
of the storage design.

- For named Behaviors, write `- bounds <behavior id>` in **Relations**
  in the Assurance or `- bounded by <assurance id>` in the Behavior.
  In Reminders the Behaviors name the Assurance, so the Assurance
  needs no line back. Either way, reaching the Behavior by an ordinary
  route brings the Assurance.
- A Description or Blueprint can say `- keeps <assurance id>`. The
  store can protect an accepted reminder without itself delivering a
  notification.
- Use `- bounds the whole product` only when the quality applies to
  everything. Every change then brings the Assurance and its Checks.
  If only the store is missing the Check, look at the store's
  Description before widening the scope.

Try both routes in Reminders, one path at a time.

```sh
intent read assurance:no-reminder-shown-set-ever-lost:kept-through-crash
intent checks --list src/store/store.js
intent checks --list src/scheduler/scheduler.js
```

The store's Description says `keeps`. The scheduler serves a Behavior
that this Assurance bounds. Look for the same Check and the reason
it reached each path. If a [folder rule](description.md#get-a-check-to-a-new-file)
selects just a Behavior's Check for a new file, that rule alone does
not bring the Assurance along. Try the new path too.

### Inspect the interruption and the send

In `tests/store/crash.test.js` a child process records the returned
confirmation and immediately kills itself. The parent opens the same
store, starts the scheduler after the due time and requires at least
one send to the notifier for that confirmed ID.
Try delaying the write until the next microtask or a shutdown handler.
The test should catch both. Opening a second reader after an orderly
shutdown gives either writer time to finish.

For this small app the return stands for what the caller shows. A real
screen, or an independent writer that keeps going when the app dies,
would need its own observation. In particular, killing the process
after a confirmation does not establish that every race with a
concurrent writer was tried.

Keep an [`applies` line](description.md#the-description-of-a-test-file)
only for a test that answers the whole question. If all it shows is
recovery from a completed write, say so in the test file's Description
and leave the missing evidence visible.
