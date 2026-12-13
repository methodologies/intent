---
{"id":"assurance:no-reminder-shown-set-ever-lost"}
---
# No reminder shown as set is ever lost

When the app confirms a reminder, stopping, restarting or updating the
app must not lose it. The reminder still fires if it remains set.

## Holds under

- The app is killed at any moment after the reminder is shown as set.
- The phone restarts, or the app is updated to a new version.
- The disk is full when a later reminder is being saved.

### Check kept-through-crash

**Claim.** If the app is killed immediately after confirming a reminder,
that reminder fires when the app restarts after its due time.

**Holds when.** The caller saw the reminder confirmed. After restart,
the notifier receives at least one send for that same reminder. The
confirmation is what commits the app to delivery.

**Fails when.** The caller saw success but a pending write died with the
process, or startup ignores the overdue reminder.

**Evidence.** Set an identified reminder in a separate process. At
confirmation stop it without running shutdown handlers or waiting for
more writes. Open the same store after the due time in a different
process and observe sends for the confirmed ID.

**Limits.** This interruption leaves duplicates, phone restarts, loss of
power, updates and a later full disk unexamined.

**Applied by.** test

## Limits

- A late notification establishes survival. The Behaviors set the timing
  and count.
- This promise starts at confirmation and covers reminders that remain
  set. Completing the todo cancels the reminder.
- Clearing the app's data or removing the app ends the promise.
