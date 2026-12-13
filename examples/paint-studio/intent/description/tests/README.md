---
{"id":"description:tests"}
---
# Tests compare the drawing in memory, in storage and on screen

Node exercises the document model. Playwright drives Pigment in
Chromium and examines what the browser displays, saves and exports.

## How it works

`model.test.mjs` uses Node's test runner to compare documents and
inspect the Undo and Redo histories. `studio.spec.js` gives each
browser test a fresh context. It drives controls and drags, reads
browser storage and canvas pixels, decodes exports, tests failures
and saves screenshots for review.

## Why it is shaped this way

Document equality catches changes to layers that the artist cannot
see. The browser tests can catch misplaced pixels, broken focus or
a failure to save an otherwise correct document.

## What callers rely on

Run the model tests with Node. The browser tests need Playwright,
Chromium and a configuration that starts the server and sets the
base URL. This folder contains no such configuration.

The tests leave native file dialogs, physical touch, assistive
technology, other engines and worst-case performance unexamined.

## Relations

- covers tests/model.test.mjs
- covers tests/studio.spec.js

## Read against

- tests/model.test.mjs sha256:db21b6be77e06ffc
- tests/studio.spec.js sha256:a6bb8aa854969bef
