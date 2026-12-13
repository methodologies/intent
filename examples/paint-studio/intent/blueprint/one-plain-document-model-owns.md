---
{"id":"blueprint:one-plain-document-model-owns"}
---
# One model owns the drawing and its history

The studio saves the drawing as data. The model validates edits and
keeps the history. The browser handles gestures, controls, rendering,
storage and downloads.

## Decision

- Keep ordered marks on each layer, including fills and erasures.
  Save, download and restore this data. Keep pixels and live browser
  objects out of the document.
- Keep the model independent of the DOM, canvas, storage and other
  browser APIs. The local server supplies only the studio files.
  The studio sends it no artwork.
- Work on a copy. Only a complete, valid edit replaces the drawing.
  Keep full snapshots, including the selected layer, for this session.
- Allow one direct change. Selecting a layer sets the active ID and
  triggers an autosave without taking an Undo step.
- Commit one edit per completed drag. Keep previews out of the
  document, saved copy and history. Zoom changes only the view.
- Compose visible layers on the same paper for the screen,
  eyedropper and PNG. The sampler can read the composed view.

### Check edits-through-model

**Claim.** Browser actions change the drawing only through the model.
Selecting a layer may set the active ID directly, with an autosave and
no history entry.

**Holds when.** Every edit changes a candidate that the model validates
before making it current. Undo and Redo restore model snapshots. A
direct selection changes only the active ID and follows the exception
in Decision.

**Fails when.** A paste handler pushes a mark into the live layer before
validation, even if the preview looks right. A selection handler also
renames the layer without making a model edit.

**Evidence.** From each action trace writes through helpers and callbacks
to the object they change. Distinguish a candidate layer from an alias of
the live one. Trace writes to the current drawing back to the model or
the selection exception. Check the save and history paths for selection.

**Limits.** An edit through the model could still change the wrong layer.
The Behavior for edits on the selected layer covers that outcome.

**Applied by.** judgment

### Check model-free-of-dom

**Claim.** The document model runs in Node without browser APIs.

**Holds when.** The model and its dependencies use only facilities
available without a browser.

**Fails when.** A model operation needs a DOM node, a canvas, browser
storage or an environment that stands in for the browser.

**Evidence.** Follow imports and global references from `src/model.js`.
Check startup, recovery and edit paths, including error handling.
Run the model tests in Node without browser shims.

**Limits.** Tests alone can miss a browser dependency on an
untested path.

**Applied by.** judgment

### Check one-composition-path

**Claim.** The screen, eyedropper and PNG export all use the result
of the same layer composition function.

**Holds when.** Trace all three images to one function. Reading
the already composed view and composing onto another surface with
that function both qualify.

**Fails when.** Export or sampling composes layers independently, even
when a particular drawing looks identical.

**Evidence.** Follow each output back through helpers and fallback
paths to the code that combined the paper and visible layers. For
a pixel read, identify who filled that surface.

**Limits.** A shared composition path can still give the sampler
the wrong coordinates. The eyedropper Behavior covers the result.

**Applied by.** judgment

### Check gesture-one-edit

**Claim.** One completed drag adds one history entry.

**Holds when.** Starting with a blank drawing, a single brush drag
with several moves leaves one mark and one Undo step.

**Fails when.** The preview enters history or the completed drag adds
several entries or none.

**Evidence.** Drag the brush across a blank canvas. Inspect the mark
in the saved layer and read the history counter after release.

**Limits.** This case examines one brush stroke. It leaves shapes,
fills and erasures unexamined.

**Applied by.** test

### Check snapshots-not-aliased

**Claim.** No history snapshot shares mutable objects with the
current document, including after Undo or Redo.

**Holds when.** Each step restores the earlier document in full.
A change to a point in the current drawing leaves the saved point
in history intact.

**Fails when.** Editing a mark or layer changes what Undo or Redo
later restores.

**Evidence.** Save an independent copy after each of 40 strokes.
Compare the whole document at every Undo and Redo. Then change a
coordinate of the first stroke in the current document, undo the
last stroke and compare that coordinate with its original value.

**Limits.** The deliberate change probes one point after Redo.
It leaves sharing with the future branch unexamined.

**Applied by.** test

### Check view-outside-history

**Claim.** Zoom and Fit leave the document and history intact.

**Holds when.** The current and saved documents and the available
Undo and Redo steps stay the same after each view change.

**Fails when.** A view change edits the document, changes the saved
copy or consumes a history step.

**Evidence.** Make two edits and undo one. Keep the saved copy
and history position. Zoom out, zoom in and fit to the window.
After each action compare the copy, position and available history.
Follow Redo and Undo back through the same edits.

**Limits.** This checks the state behind the view. A pointer can
still land at the wrong document coordinates after zooming.

**Applied by.** test

### Check selection-outside-history

**Claim.** Selecting a layer takes no Undo step. Both autosave
and the downloaded project keep the selection.

**Holds when.** The history count stays put and both copies hold
the selected layer's ID.

**Fails when.** Selection adds an edit or either copy still names
the previous layer.

**Evidence.** Give two layers distinct names and marks. Select the
lower layer and compare the history counter before and after.
Read the active ID in the autosaved document and in a downloaded
project. Compare both with the lower layer's ID.

**Limits.** An unchanged count alone cannot show that every
earlier history entry is intact.

**Applied by.** test

## Why

Changing a copy lets the model refuse an invalid edit without
damaging the drawing. Node can exercise validation and history
independently of the page. Keeping the marks lets an opened project
replay each layer. A shared composition function keeps opacity,
visibility and paper consistent across outputs.

## Rejected

Saving only pixels per layer would lose the sequence of marks.
Keeping only a flattened image would also lose the layers. A log
of changes could save memory, but undoing each kind of change
would require its own reversal logic.

## Cost accepted

The studio supports a 960 × 640 drawing within its project limits.
Forty snapshots can use far more memory than a saved file. We
have no performance comparison with a change log. Revisit full
snapshots if those limits grow. Autosave assumes one editing tab
and cannot reconcile two tabs writing to the same key.

## Relations

- serves behavior:brush-eraser-shapes-paint
- serves behavior:eyedropper-picks-visible-color
- serves behavior:canceled-gesture-leaves-nothing
- serves behavior:undo-redo-restore-whole-edits
- serves behavior:last-saved-drawing-comes-back
- serves behavior:downloaded-project-opens-again
- serves behavior:new-open-clear-never-lose
- serves behavior:png-export-matches-visible
- keeps assurance:document-stays-within-declared
- keeps assurance:nothing-replaces-drawing-before

## Read against

- behavior:brush-eraser-shapes-paint sha256:5eea3575df139bb8
- behavior:eyedropper-picks-visible-color sha256:32d94adb69e784d7
- behavior:canceled-gesture-leaves-nothing sha256:27d2151e3fcde305
- behavior:undo-redo-restore-whole-edits sha256:19d2202b68abd93a
- behavior:last-saved-drawing-comes-back sha256:1c86bece8fdf236a
- behavior:downloaded-project-opens-again sha256:1b62862318a3e9d3
- behavior:new-open-clear-never-lose sha256:303a90cb2a0951f6
- behavior:png-export-matches-visible sha256:f75bb4afab56b60f
- assurance:document-stays-within-declared sha256:8eaa593912ba6e0e
- assurance:nothing-replaces-drawing-before sha256:b6b55e1e99c78a37
