---
{"id":"description:tests.scheduler.restart-test-js"}
---
# Testing delivery across three starts

`restart.test.js` counts late sends for two overdue reminders, checks
that a future reminder stays silent and tests an on-time tick separately.

## How it works

Two reminders come due while the app is closed. A third is still ahead.
The test checks for silence before closure, then opens the same store in
three successive child processes. Each returns its sends, including IDs,
times and late marks. Only the first should send the two overdue reminders.
Starting fresh removes any list of sent IDs held only in memory.

The other test calls `tick` at the due time while the app is running.
It expects one send for that ID with `late: false`.

## What callers rely on

- No test kills the process between sending a notification and recording
  that it was sent.

## Relations

- applies behavior:reminder-fires-time-once-even:fires-once-after-restart, "fires once after restart"

## Read against

- tests/scheduler/restart.test.js sha256:8fd2fd50c3a6b57d
- behavior:reminder-fires-time-once-even:fires-once-after-restart sha256:687ab19e89451e0e
