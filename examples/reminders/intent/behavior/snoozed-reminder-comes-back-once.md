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

## Read against

- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
