---
{"id":"description:tests.support-js"}
---
# Opening a reminder store for a test

`support.js` gives each test a separate store path. Reopening that
path lets a test see which entries survived.

## How it works

`storeFile` makes a new folder and names a file in it. `openApp` opens the
store, the queue, a notifier and the scheduler on that file. Each call
constructs fresh objects in the calling process. `sentFor` gives the
notifications sent for one reminder.

## Why it is shaped this way

The restart test calls `openApp` in a fresh process for each start to
rule out state kept only in memory. The crash test kills a process that
has just returned a confirmation.

## What callers rely on

- `openApp` builds new objects. Tests that need a process boundary must
  start a separate process as well.

## Relations

## Read against

- tests/support.js sha256:ec594c0b6d4e5323
