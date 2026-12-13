---
{"id":"description:src"}
---
# The studio separates drawing, rendering and browser controls

The studio runs in the browser. The model and renderer have separate
jobs, and the page adapter connects both to the controls.

## How it works

- `index.html` and `style.css` provide the page and its layout.
- `app.js` handles gestures, controls, autosave and files.
- `render.js` paints marks and combines layers for display,
  sampling and export.
- `model.js` validates documents and manages edits and history.

## Why it is shaped this way

The model runs in Node without the page. The shared renderer keeps
visibility, opacity and paper consistent across outputs. The studio
requires no external assets, services or production dependencies.

A new script or an inline handler in the page could read pasted
projects without touching either of today's readers. Check which parser
it uses and whether it checks size before reading or parsing. A caller
can use the right parser and still read a file too soon. Where a file
actually implements project reading, its own Description should explain
how and follow the parser Blueprint.

The same handler could write straight into the current drawing or
compose a preview in place of the shared rendering path. Inspect the
write and any path used by the view, sampler or export. Leave the full
model decision, including which gestures affect history, to the files
whose Descriptions follow it.

## What callers rely on

The server maps five files explicitly. Add a route before relying on
another file here. The adapter loads the model and renderer as ES
modules by relative path.

## Relations

- selects blueprint:one-plain-document-model-owns:edits-through-model for **/*.js
- selects blueprint:one-plain-document-model-owns:one-composition-path for **/*.js
- selects blueprint:every-project-read-one-parser:one-parser for **/*.js
- selects blueprint:every-project-read-one-parser:size-before-parse for **/*.js
- selects blueprint:one-plain-document-model-owns:edits-through-model for **/*.html
- selects blueprint:one-plain-document-model-owns:one-composition-path for **/*.html
- selects blueprint:every-project-read-one-parser:one-parser for **/*.html
- selects blueprint:every-project-read-one-parser:size-before-parse for **/*.html

## Read against

- blueprint:one-plain-document-model-owns:edits-through-model sha256:cfeb536604101165
- blueprint:one-plain-document-model-owns:one-composition-path sha256:a9235e93d1284038
- blueprint:every-project-read-one-parser:one-parser sha256:5f1e22e90ee3450a
- blueprint:every-project-read-one-parser:size-before-parse sha256:3115f562fb8d9041
