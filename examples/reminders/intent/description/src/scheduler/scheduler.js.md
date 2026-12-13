---
{"id":"description:src.scheduler.scheduler-js"}
---
# The scheduler sends due reminders and records delivery

`scheduler.js` sends the notifications for due queue entries and marks
each entry after sending. Both startup and regular ticks use this path.

## How it works

`tick(now)` and `start(now)` ask the queue for pending entries. For
each entry the scheduler calls `notifier.send` with its ID and `now`,
then `queue.markFired` with the same ID. Only `start` marks a send as
late, and only when the due time precedes `now`.

## Why it is shaped this way

Marking the entry first could lose a reminder if the send failed.
Sending first leaves a different risk. If the process stops between
the send and the mark, the next start can send the reminder again.
The Behavior leaves the desired outcome for this case open.

## What callers rely on

- After the mark is saved, later ticks and starts skip the entry
  until a snooze reschedules it.
- The scheduler leaves future entries alone.

## Relations

- serves behavior:reminder-fires-time-once-even
- serves behavior:snoozed-reminder-comes-back-once
- follows blueprint:only-scheduler-fires-reminders

## Read against

- src/scheduler/scheduler.js sha256:82bdc8af94af0ad3
- behavior:reminder-fires-time-once-even sha256:586bb83321dc3be1
- behavior:snoozed-reminder-comes-back-once sha256:41044fdcbb4985ab
- blueprint:only-scheduler-fires-reminders sha256:72e64abfec7a238e
