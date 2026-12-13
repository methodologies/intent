# Reminders

Tap Snooze two minutes after an alert. Should the reminder return ten
minutes after the alert or ten minutes after the tap? This project keeps
the answer beside a Check that catches the two-minute difference.

[Install Intent](../../docs/how-to/install.md). Run the commands below
from `examples/reminders`. The app uses a JSON file, a simulated clock
and a notifier that records sends. The tests run in Node without a phone.

## Trace a decision to its test

```sh
npm test
intent validate
intent fetch snooze src/reminders/
intent read behavior:snoozed-reminder-comes-back-once
intent gaps
```

The [Behavior](intent/behavior/snoozed-reminder-comes-back-once.md)
counts from the tap. For a 09:00 alert and a 09:02 tap, the
[test](tests/reminders/snooze.test.js) expects silence through
09:11:59.999, one return at 09:12 and no further return in the next hour.
It records when the app sends. A phone could display the alert later.

Gaps also lists `others-untouched`. The test `leaves other reminders
alone` checks an alert that already fired and one still waiting. Its
[Description](intent/description/tests/reminders/snooze.test.js.md)
explains the test but leaves the tie for an agent to hand on in a
[report](../../docs/how-to/write-code-with-intent.md). The Description
of `tests/support.js` stands alone. Opening a store for a test has no
separate product outcome.

## Compare a new caller with the queue

```sh
intent checks --list src/reminders/sync.js
intent checks --list src/scheduler/queue.js
intent read description:src.reminders.reminders-js:failed-write-never-confirms
```

The proposed sync file selects two Checks before it exists. The
[folder Description](intent/description/src/README.md) asks whether
the scheduler remains the only sender. The [adopted Pack](../packs/README.md)
asks whether the code hides a store error. Neither rule explains the
new file. Inspect the caller and every path it can use to send.

The queue selects all seven Checks. One asks whether a failed write
reaches the caller without confirming a new reminder or losing an
earlier one. The test injects a refusal, checks the error at the
caller and opens the store again.

After editing `src/reminders/snooze.js`, run `intent checks --list` to
inspect the Git change and `intent drift` to see which records need a
reread. Use `intent checks` when ready to start a form.

## What the example covers

The project has two Behaviors, one Assurance, one Blueprint, eleven
Descriptions and one Discipline from `js-async` 1.0.0. The Pack applies
to `src/**`. Four Checks name tests, one declares `test` without a tie
and two require judgment.

In disposable copies, the timing test caught a nine-minute delay and
a one-millisecond delay past the deadline. The other-reminders test
caught rescheduling every reminder. Fresh processes exposed delivery
marks kept only in memory. Killing the process at confirmation exposed
a write deferred until shutdown. The full-disk test caught a helper
that swallowed the failure.

Two questions remain open. What should appear on a second phone?
What should happen if the process dies between sending an alert and
recording delivery? The tests settle neither question.
