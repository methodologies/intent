---
{"id":"description:src.reminders.snooze-js"}
---
# How snoozing reschedules a reminder

`snooze.js` replaces the reminder's queue entry with one due ten
minutes after the tap. The scheduler sends the next notification.

## How it works

`snooze(queue, reminderId, now)` asks the queue to replace the entry
in one write. `now` is the time of the tap. `snooze-times.js` supplies
the delay in milliseconds.

## Why it is shaped this way

Removing the old entry before adding the new one lost a reminder when
the process stopped between the two writes. Replacing it in one write
closes that gap. The snooze Behavior sets the ten-minute delay.

## What callers rely on

- A return of `true` means the queue holds one entry for the reminder,
  ready to fire at the new time.
- When the entry is absent, `snooze` returns `false` and leaves the
  queue alone. Completing the todo removes the entry.

## Relations

- serves behavior:snoozed-reminder-comes-back-once
- follows blueprint:only-scheduler-fires-reminders
- keeps assurance:no-reminder-shown-set-ever-lost
- covers src/reminders/snooze-times.js

## Read against

- src/reminders/snooze.js sha256:e8974df7b4d8933c
- src/reminders/snooze-times.js sha256:0119034f29536155
- behavior:snoozed-reminder-comes-back-once sha256:41044fdcbb4985ab
- blueprint:only-scheduler-fires-reminders sha256:72e64abfec7a238e
- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
