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

## Read against

- behavior:reminder-fires-time-once-even sha256:586bb83321dc3be1
- behavior:snoozed-reminder-comes-back-once sha256:41044fdcbb4985ab
