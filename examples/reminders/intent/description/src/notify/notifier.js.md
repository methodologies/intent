---
{"id":"description:src.notify.notifier-js"}
---
# The notifier records sends in order

`notifier.js` keeps the notifications the scheduler sends. Tests can
inspect each send without a phone.

## How it works

`send` appends the reminder ID, time and late flag to `sent`. Each
notifier starts with an empty list.

## Why it is shaped this way

The tests need to distinguish a second send from a single late one.
Keeping the full sequence lets them check the time and count for each
ID. It cannot show whether a phone displayed the notification.

## What callers rely on

- A second snooze can legitimately produce another send for the same ID.
  The notifier keeps both.
- A phone service could refuse a send. The example makes no decision
  about how to handle a refusal.

## Relations

- serves behavior:reminder-fires-time-once-even
- serves behavior:snoozed-reminder-comes-back-once

## Read against

- src/notify/notifier.js sha256:60d45a62a97c2141
- behavior:reminder-fires-time-once-even sha256:586bb83321dc3be1
- behavior:snoozed-reminder-comes-back-once sha256:41044fdcbb4985ab
