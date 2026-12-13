---
{"id":"description:tests.model-test-mjs"}
---
# The model tests compare entire documents through Undo and Redo

The seven Node tests in `model.test.mjs` exercise drawing limits,
history and validation without a browser.

## How it works

- Validate the blank drawing and example. Serialize the example,
  parse it and compare the whole document.
- Add 40 marks. Undo and redo each edit, comparing the document
  with an independent snapshot at each step. Change a point in the
  current drawing after Redo and look for it in an earlier snapshot.
- Add 45 marks. Check the 40-entry bound, every remaining mark after
  each Undo and the effect of a new edit on a pending Redo.
- Change layer order, name, opacity and visibility together. Compare
  the whole drawing after Undo and Redo.
- Try 15 invalid replacements with both histories populated. After
  every refusal compare the document, past and future. Try malformed
  JSON and valid project text padded to exactly 2 MiB, then add one
  space.
- Try a 1,201st mark, removal of the last layer and painting on a
  hidden layer. Compare the whole drawing after the capacity refusal.
- Mutate a point after passing its mark to the model. Check that an
  empty edit returns `false` and leaves the history length at one.

## Why it is shaped this way

A model can restore the right number of strokes in the wrong order.
Counting them alone misses that failure. A refusal that clears Redo
can also go unnoticed if the test starts with empty history.

## What the tests leave unobserved

The size case distinguishes the accepted limit from one byte over.
It cannot establish that the parser measures the text before parsing
JSON. Inspect the order in the code. The tests observe thrown errors.
Only a browser test can show how the page presents them.

## Relations

- applies description:src.model-js:example-valid, "blank and authored example satisfy the same bounds"
- applies assurance:document-stays-within-declared:forty-edits-undo-redo, "40 complete edits undo and redo without aliasing"
- applies blueprint:one-plain-document-model-owns:snapshots-not-aliased, "40 complete edits undo and redo without aliasing"
- applies assurance:document-stays-within-declared:oldest-edit-dropped, "history bound and redo branch invalidation"
- applies behavior:undo-redo-restore-whole-edits:undo-restores-edits, "layer settings, order and contents restore atomically"
- applies assurance:nothing-replaces-drawing-before:invalid-import-rejected, "invalid projects and edits leave current work and history intact"
- applies assurance:document-stays-within-declared:capacity-rejected-whole, "capacity rejection, hidden refusal and retained last layer"
- applies description:src.model-js:no-op-no-history, "mark input is cloned; no-op does not consume history"
- applies description:src.model-js:mark-input-cloned, "mark input is cloned; no-op does not consume history"

## Read against

- tests/model.test.mjs sha256:db21b6be77e06ffc
- description:src.model-js:example-valid sha256:a7bea021bcb635fe
- assurance:document-stays-within-declared:forty-edits-undo-redo sha256:1baa957a6576e159
- blueprint:one-plain-document-model-owns:snapshots-not-aliased sha256:f267201d185dd2cd
- assurance:document-stays-within-declared:oldest-edit-dropped sha256:e9b9e18fdaf4e021
- behavior:undo-redo-restore-whole-edits:undo-restores-edits sha256:158fa4e5a15b089b
- assurance:nothing-replaces-drawing-before:invalid-import-rejected sha256:988e1afbe0a5e65d
- assurance:document-stays-within-declared:capacity-rejected-whole sha256:9c21fff463a76228
- description:src.model-js:no-op-no-history sha256:eeafa77b9e5fa89a
- description:src.model-js:mark-input-cloned sha256:fbe8a20818e3bc1f
