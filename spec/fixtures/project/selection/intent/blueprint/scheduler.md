---
{"id":"blueprint:scheduler"}
---
# The scheduler owns delivery

Only the scheduler sends reminders. It takes them from a durable queue.

## Decision

Writers wait for the queue to commit before confirming a reminder. They
leave every call to the notifier to the scheduler.

### Check durable

**Claim.** The writer confirms a reminder only after the queue commits.
**Fails when.** A failed commit leaves the writer reporting success.
**Applied by.** test

### Check only-sender

**Claim.** Only the scheduler calls the notifier to send a reminder.
**Fails when.** A new writer sends directly as well as queuing a reminder.
**Applied by.** judgment
