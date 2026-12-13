---
{"id":"description:tests.store.crash-test-js"}
---
# Testing a crash after confirmation and two failed writes

`crash.test.js` checks what survives when a process stops after
confirmation, a store refuses a write or a temporary file is incomplete.

## How it works

One process sets a reminder, records the confirmation and kills itself
without running shutdown handlers. The parent opens that store after
the due time and looks for a send for the confirmed reminder.

A full disk is a store whose `write` throws `ENOSPC`. The test checks
the error at the caller, reopens the real store and compares its earlier
entry with the one it saved. The rejected reminder must be absent.
A separate test leaves a half-written second file beside the first.

## What callers rely on

- The refusal test exercises how the queue and its caller handle a
  failed write. It leaves the real disk's failure modes open.
- No test restarts the phone or updates the app.

## Relations

- applies assurance:no-reminder-shown-set-ever-lost:kept-through-crash, "kept after a crash"
- applies description:src.reminders.reminders-js:failed-write-never-confirms, "a reminder that could not be stored is not shown as set, and the ones set before it stay"

## Read against

- tests/store/crash.test.js sha256:036372c0906122ba
- assurance:no-reminder-shown-set-ever-lost:kept-through-crash sha256:66a39ec9c734e001
- description:src.reminders.reminders-js:failed-write-never-confirms sha256:c19b9e669a4d3400
