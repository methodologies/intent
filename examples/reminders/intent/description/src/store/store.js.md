---
{"id":"description:src.store.store-js"}
---
# The store replaces the entire reminder list in one rename

`store.js` saves all reminders in one JSON file. A reader opening the
file sees the previous document or its complete replacement.

## How it works

`write` creates the parent folder if needed, writes the new document
to a sibling with the suffix `.next`, then renames it over the store.
`read` reads only the store. If the file is missing it returns an
empty list of entries. Other read errors reach the caller.

## Why it is shaped this way

A process that stops while writing `.next` leaves the original file
intact. On restart the app ignores any partial replacement.

## What callers rely on

- After `write` returns, opening the store reads the new document.
  A write error leaves the previous document in place.
- The app uses one writer. The rename alone gives concurrent writers
  no way to reconcile changes. The store provides no guarantee about
  power loss.

## Relations

- keeps assurance:no-reminder-shown-set-ever-lost

## Read against

- src/store/store.js sha256:87943ff384cfd1ff
- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
