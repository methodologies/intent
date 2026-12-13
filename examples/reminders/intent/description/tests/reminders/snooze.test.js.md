---
{"id":"description:tests.reminders.snooze-test-js"}
---
# Testing the snooze deadline and unaffected reminders

`snooze.test.js` checks the return time, counts notifications by
reminder and completes a todo before the new deadline.

## How it works

Each test sets reminders, runs the scheduler, snoozes one and
advances the clock by calling `tick` with later times. The scheduler records
the time of the tick that sends the notification. A reminder due at nine
minutes would look on time if the clock jumped straight from eight to ten.
`comes back once` taps two minutes after the first alert. It ticks a
millisecond before ten minutes from the tap and again at ten minutes.
It keeps ticking for an hour after that to catch a second return.

`leaves other reminders alone` compares the entries of a reminder that
already fired and one still waiting. It tracks the sends for each through
the waiting reminder's original due time.

A third test completes the todo during the delay. It checks that the
reminder stays silent at the deadline and a later snooze returns `false`.

## What callers rely on

- The queue shows what is scheduled. The notifier's list shows what the
  app sent. Neither establishes when a phone displayed it.
- No test here stops the process or runs two phones.

## Relations

- applies behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes, "comes back once"

## Read against

- tests/reminders/snooze.test.js sha256:df318191742192a1
- behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes sha256:fdcb2c5ad537a3e0
