---
{"id":"description:src.scheduler.queue-js"}
---
# The queue keeps a reminder's due time and delivery state

`queue.js` stores an entry for each reminder. `pending(now)` returns
the entries due by `now` whose notifications have yet to fire.

## How it works

Each change reads the stored document, edits its entries and writes
the document back. `add` appends an entry. `replace` sets a new due
time and clears the delivery mark in one write. `markFired` records
a send. `remove` drops the entry.

## Why it is shaped this way

A delivered reminder stays in the queue with its mark. After restart,
the scheduler skips it. A snooze can replace it using the same ID.
The queue searches the list by ID.

## What callers rely on

- Use `add` only with a new ID. It appends without checking for duplicates.
- Use `replace` to reschedule. It returns `false` for an absent ID.
  A successful replacement preserves the number of entries.
- Changes reach the store before the call returns. A write error reaches
  the caller.

## Relations

- serves behavior:reminder-fires-time-once-even
- keeps assurance:no-reminder-shown-set-ever-lost
- follows blueprint:only-scheduler-fires-reminders

## Read against

- src/scheduler/queue.js sha256:c1c8efa5e6982fca
- behavior:reminder-fires-time-once-even sha256:586bb83321dc3be1
- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
- blueprint:only-scheduler-fires-reminders sha256:72e64abfec7a238e
