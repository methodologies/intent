---
{"id":"description:src"}
---
# Where a new reminder sender could appear

`src/` holds the app. A screen, an import or a sync job anywhere here
could send a reminder without going through the scheduler.

## How it works

Callers put reminders in the queue. The scheduler asks which entries are
due and sends those notifications. A new caller can break that division
without changing the queue or the scheduler.

## Why it is shaped this way

The folder selects the sender Check for every JavaScript file here.
A proposed file can select that Check before it has a Description.
The rule explains why the Check applies. The file still needs its own
explanation.

## What callers rely on

The queue passes a failed write back to the caller setting a reminder.
A change in `scheduler/queue.js` can hide that failure even when the
caller stays the same. Check both ends of the call.

The store must keep the fact of delivery across restarts. Losing a
delivery mark in `store/store.js` could make a reminder fire again.

## Relations

- selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js
- selects description:src.reminders.reminders-js:failed-write-never-confirms for scheduler/queue.js
- selects behavior:reminder-fires-time-once-even:fires-once-after-restart for store/store.js

## Read against

- blueprint:only-scheduler-fires-reminders:no-second-sender sha256:d6032fadbf201c8b
- description:src.reminders.reminders-js:failed-write-never-confirms sha256:c19b9e669a4d3400
- behavior:reminder-fires-time-once-even:fires-once-after-restart sha256:687ab19e89451e0e
