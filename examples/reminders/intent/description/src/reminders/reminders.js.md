---
{"id":"description:src.reminders.reminders-js"}
---
# Confirm a reminder after saving it

`setReminder` returns a confirmation only after the queue has saved
the entry. `completeTodo` removes that entry, including a snoozed one.

## How it works

The caller passes an unused reminder ID and a due time. `setReminder`
calls `queue.add` and returns `shownAsSet: true` with the same ID.
If the write throws, the error reaches the caller before that return.

## Why it is shaped this way

Showing success before saving would let a crash lose a reminder the
person had every reason to expect.

## What callers rely on

On success the store holds the reminder. On a failed write the caller
gets the error, the new entry is absent and the saved entries survive.
The screen must leave the reminder unconfirmed.

### Check failed-write-never-confirms

**Claim.** If the store refuses the next write for lack of space,
`setReminder` raises that failure and leaves the saved reminders intact.

**Holds when.** The caller sees the write error. Reopening the store
finds the same earlier entries and no new reminder.

**Fails when.** A helper catches the failure and returns normally,
an earlier entry disappears, or the rejected reminder appears.

**Evidence.** Save A, record its entry, then try setting B with a
store that refuses writes. Catch the error at the caller. Read both
IDs from the original store in a new app instance.

**Limits.** This injects a failed write. It leaves recovery from an
interrupted write and the screen's error message unexamined.

**Applied by.** test

## Relations

- serves behavior:reminder-fires-time-once-even
- keeps assurance:no-reminder-shown-set-ever-lost
- follows blueprint:only-scheduler-fires-reminders

## Read against

- src/reminders/reminders.js sha256:1b105d95885aedd6
- behavior:reminder-fires-time-once-even sha256:586bb83321dc3be1
- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
- blueprint:only-scheduler-fires-reminders sha256:72e64abfec7a238e
