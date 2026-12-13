# Writing a Behavior

A Behavior describes the outcome a person or another system expects.
Name the recipient, the event that starts the work and the result the
recipient can observe. Include the conditions that change the outcome
and the effects that must never accompany it. Start with
[the principles](principles.md).

## Identify the recipient and the outcome

"Let people snooze a reminder" leaves room for a button that dismisses
the notification for good. Even "snoozing delays a reminder" admits a
delay of one second, or a change that delays every reminder in the
list. Ask what the person would see if somebody built it that way.

A reminder appears at 09:00. The person taps Snooze at 09:02. One
program counts ten minutes from the alert and returns the reminder at
09:10. Another counts from the tap and returns it at 09:12. The person
can decide between those two outcomes.

In Reminders the ten minutes start **at the tap**. Only the snoozed
reminder changes. It returns once on that phone and the person can
snooze it again. Completing the todo in the meantime cancels the
return. What a second phone shows is still open.

Try `intent search snooze` in the project. Read any Behavior that
looks close. Firing a reminder at its time and snoozing one can change
independently. Give each outcome its own record. What happens to the
snoozed reminder when the app is closed belongs with snoozing.

Use `intent create behavior "<title>"` once you can state the outcome
in the title. Intent makes the ID from it. The ID stays even when you
edit the title. Write the summary under the title in a sentence the
person would recognise.

- In **Outcome**, say who starts in which situation, what happens to
  whom or to what, and by when. Say what the recipient can observe.
  An entry marked delivered is compatible with a silent phone.
- In **Edge cases**, give the circumstances that change the answer.
  Include what must stay as it was, what must never happen alongside
  the outcome and what is still open.
- In **Relations**, write `- bounded by <assurance id>` for a quality
  that applies here, unless the Assurance already names the Behavior
  with `bounds`. One side is enough.

Keep a reason where it changes how the outcome is read. If a second
alert is what makes people mute the app, a duplicate an hour later
matters too. A date for releasing the feature tells the next agent
nothing about that.

## Find the case that changes the answer

Change one fact at a time. When it changes what the person is entitled
to expect, write both cases. When it changes only how the code does
the work, leave that choice open here.

### One action can affect several things

Deleting a list takes it off the screen. Its reminders might still fire
for todos nobody can see. Ask which todos, reminders and shared copies
go with the list, and what tells the person it happened. Try a double
tap, a refusal halfway through and an undo. Which effects survive each?

For snooze, give the person two reminders. Should the one they left
alone move too? Try two that are due in the same minute.

### Rights change during a sequence

An invitation is sent and accepted. Can both people now see the same
todos? Who could see them before acceptance? Try a withdrawn invitation
and one accepted while signed in to a different account. Name which
participant may do what at each step where their rights change.

### Acknowledgment and completion happen at different times

For an export, "request received" can appear even when there will
never be a file. Ask what the person can count on at that moment. How
do they recognise a ready file, a failure or an expired download?
When is cancellation still possible? What do they get for asking twice?

### The software acts on a schedule

A time arrives and a reminder fires. What counts as the same event
when a clock goes back, or the app starts twice? What if the app was
closed, the todo was completed or the person signed out in between?
A program that handles the first delivery perfectly can be wrong on
every restart.

### A search can leave things out

For a search of "all my todos", ask about shared lists, archived items
and completed work. Does the person get everything that matches, the
best matches or the first fifty? Where order matters, say which fifty.
Keep an empty result, an unreachable source and an unfinished search
apart wherever the person must tell the difference.

### A rule decides what is allowed

"The owner can remove a member" leaves open whether a member can
remove the owner and whether the last owner can leave. Lay out the
roles, the action and the state of the list. Give the same action to
two people on opposite sides of the rule. A program that refuses them
both can pass a test of the excluded person alone.

## What the other records can tell you

Read the record with `intent read <behavior id>`. Follow the written
connections in either direction as far as the case needs.

- An [Assurance](assurance.md) can tell you when a reminder counts as
  accepted and which interruptions it must survive. Give its writer
  the event and the outcome a person would miss. Ten minutes of
  snooze is part of the outcome. How late a delivery may be under load
  is a separate question about the quality of delivery.
- A [Blueprint](blueprint.md) may reserve sending to one scheduler.
  The count that matters to the person explains why the team was
  concerned about two senders. A different route that delivers once
  can still break the agreement.
- A [Description](description.md) can show where the time is taken,
  what a notification contains and where a test stops watching. Make
  the starting event clear enough that the reader can find it in the
  code. If the code counts from the first alert, keep the decision
  about the tap and show the discrepancy.

A relation can expose a missing decision. It cannot make one. What
the product will never do, what the person has yet to decide and what
the code has yet to deliver are three different things. Say which it
is. An incomplete implementation leaves the Behavior intact.

## From the outcome to its Checks

Cover the Checks in this Reminders record. Find the starting event,
the count and what happens to other reminders in the prose alone.
Compare those passages with the demands in each Check.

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

## Challenge the two Checks

Take the same reminder A on the same phone. The app stays open, the
todo stays unfinished and there is one tap at 09:02 unless the row
says otherwise. Compare what a person receives with what **Outcome**
and **Edge cases** say.

| What happens after the tap | What the Check must distinguish |
| --- | --- |
| A returns at 09:12, once. | The ten minutes start with the tap. |
| A returns at 09:10, once. | Counting from the 09:00 alert could do this. A test that taps at 09:00 would miss the mistake. |
| A returns at 09:12 and 09:22 with no further tap. | The first return was right. The second breaks "once". |
| A returns at 09:12, is snoozed again immediately and returns at 09:22. | Both returns are due. Counting two without recording the second tap would fail a permitted program. |
| The person completes the todo at 09:11 and A returns at 09:12. | Completing the todo rules out even the first return here. |

**Count by reminder and by snooze.** Record the first alert, the tap
and every subsequent delivery. In Reminders, the scheduler gets a
tick at 09:11:59.999, then one at 09:12. If the clock jumps from eight to
ten, a scheduler that sends on the next tick can hide a nine-minute
delay. Record times and identities as notifications arrive. A later
look at the screen can miss one the person already dismissed.

**Give each number a source.** The person chose ten minutes. The test
observes sends to the notifier on the app's clock. Measuring the delay
until the phone displays the alert would require another observation.
The test watches for an hour after the return to catch repeats. A
repeat after that hour would still violate the Behavior.

**Read the failures for hidden decisions.** Calling delivery on every
phone a failure settles the question about the second phone just as
surely as demanding silence there. Confine the Check to the phone on
which the person tapped. Leave what other phones do open until the
person decides.

### What must stay put

Snooze A with B due alongside it and C due later. A returns on time.
Did B fire again? Was C moved to A's new time? Keep the original times
and deliveries for comparison. Observe through C's original due time.
The right total could be A twice and C never.

The sentence about other reminders in **Edge cases** supplies the
answer. Put the Check there. It can fail while the one under
**Outcome** holds, and each needs evidence the other can do without.
That is a reason to [give them separate Checks](checks.md#one-claim-or-several).
Write `test` for each because a test could decide it, even before one
exists.

## Check the paths that select each claim

In Reminders, try the file holding the delay and the code that sends
the notification separately.

```sh
intent read behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes
intent checks --list src/reminders/snooze-times.js
intent checks --list src/scheduler/scheduler.js
intent checks --list src/notify/notifier.js
```

Give the answer from Read to [another reader](judge.md). Have them
start with the section the Check protects and try both 09:22 cases.

Look at the reasons in the listings. The snooze Description covers
the delay file and serves this Behavior. The scheduler and the
notifier serve it too. A notifier that remembers every ID it has seen
could suppress the legitimate return. A Blueprint can also say
`serves`. The Behavior writes none of those lines back.

Follow the named test to its assertions. In `comes back once`, look
for the two minutes between the alert and the tap, then for the
observation at the notifier. Only a test that decides the whole
claim earns an [`applies` line](description.md#the-description-of-a-test-file).

If a new caller could get the delay wrong, try its path alone.
If the code serves the Behavior, say so in its Description. Where
that risk reaches even files yet to be written, a folder can
[select the Check](description.md#get-a-check-to-a-new-file).
A rule for `once-after-ten-minutes` alone leaves out `others-untouched`.
Look for that Check too where the caller could affect B and C.
