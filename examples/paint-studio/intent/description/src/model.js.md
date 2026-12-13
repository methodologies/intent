---
{"id":"description:src.model-js"}
---
# The model validates a copy before replacing the drawing

`model.js` builds and checks documents, parses project text and keeps
the Undo and Redo histories. It has no page or storage dependency.

## How it works

`validate` checks a 960 × 640 document with 1–8 layers, at most 1,200
marks, at most 60,000 points and at most 2 MiB of serialized UTF-8.
It checks names, IDs, the selected layer, tool settings and coordinates.
Strokes allow up to 10,000 points. Shapes take two and fills take one.

`parseProject` checks the byte length of the original text before
parsing JSON. It gives a fixed message for malformed JSON, validates
the object and returns a copy.

`Studio.edit` changes a copy, validates it and compares the serialized
result with the current drawing. An unchanged result returns `false`.
A change saves the previous document, drops the oldest snapshot beyond
40, installs the candidate and clears Redo. Undo and Redo copy whole
snapshots as they move between the two histories.

`replace` validates its input before using the edit path. `mark` refuses
a hidden layer and copies the mark into the selected visible layer.

## Why it is shaped this way

A refused edit can leave the drawing and both histories intact because
the callback works on a candidate. Full copies cost memory but restore
every layer and the selection together. Node can exercise these rules
without a browser.

## What callers rely on

- `validate` returns the object it received. The `Studio` constructor
  copies a validated input. Its `doc` property exposes the current
  document. Callers must use the edit path for drawing changes.
- A validation error carries a message the caller can show the artist.
- The blank and example drawings have to pass the same checks as an
  imported document.

### Check no-op-no-history

**Claim.** An edit that leaves the document unchanged adds no history
entry.

**Fails when.** A no-op edit takes an Undo step.

**Evidence.** Add one mark. Pass an empty callback to `edit`.
Expect `false` and a history length of one.

**Limits.** The length alone cannot show whether an earlier
entry changed.

**Applied by.** test

### Check mark-input-cloned

**Claim.** Changing a mark after giving it to the model leaves the
stored mark unchanged.

**Fails when.** A caller can edit the drawing by mutating a point in
the original mark.

**Evidence.** Add a mark starting at x = 50. Set the first x value
on the caller's copy to 800. Read the stored point and expect 50.

**Limits.** This mutation probes one nested coordinate.

**Applied by.** test

### Check example-valid

**Claim.** The blank and example drawings pass validation. The example
survives a project JSON round trip.

**Fails when.** Validation rejects either document or the parsed example
differs from the original.

**Evidence.** Validate both documents. Check for one layer in the
blank drawing and two in the example. Serialize the example, pass it
through `parseProject` and compare the whole document.

**Limits.** Only the example goes through the text parser.

**Applied by.** test

## Relations

- serves behavior:layers-can-added-selected
- serves behavior:edit-changes-only-selected
- serves behavior:undo-redo-restore-whole-edits
- serves behavior:downloaded-project-opens-again
- serves behavior:new-open-clear-never-lose
- follows blueprint:one-plain-document-model-owns
- follows blueprint:every-project-read-one-parser
- keeps assurance:document-stays-within-declared
- keeps assurance:nothing-replaces-drawing-before

## Read against

- src/model.js sha256:4815444ef079a030
- behavior:layers-can-added-selected sha256:eceaf0cbc25925bc
- behavior:edit-changes-only-selected sha256:145d264bc7832e88
- behavior:undo-redo-restore-whole-edits sha256:19d2202b68abd93a
- behavior:downloaded-project-opens-again sha256:1b62862318a3e9d3
- behavior:new-open-clear-never-lose sha256:303a90cb2a0951f6
- blueprint:one-plain-document-model-owns sha256:32b08525d16988e7
- blueprint:every-project-read-one-parser sha256:fb696c5b95ad914e
- assurance:document-stays-within-declared sha256:8eaa593912ba6e0e
- assurance:nothing-replaces-drawing-before sha256:b6b55e1e99c78a37
