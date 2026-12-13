---
{"id":"behavior:undo-redo-restore-whole-edits"}
---
# Undo and Redo restore whole edits

One Undo reverses one edit, including a layer change. Redo restores
the edit unless a new one has replaced it.

## Outcome

An edit can paint a stroke, shape or fill, clear a layer or change
a layer's name, order, visibility, opacity or existence. Undo and Redo
restore whole edits and the message line names the edit. A new edit
after Undo discards the redo branch.

Zooming, fitting the canvas, selecting a layer and sampling a color
leave the history alone.

## Edge cases

- Undoing a hide makes the upper layer visible again.
- Drawing immediately after Undo leaves nothing to redo.
- History lasts for this session. Reloading starts with nothing to undo.

### Check undo-restores-edits

**Claim.** Undo and Redo restore the whole document across a layer
change, including layer order, names, visibility, opacity and marks.

**Fails when.** A layer returns with the right marks but the wrong
position or settings, or any other saved detail differs.

**Evidence.** Copy the drawing. In one model edit reverse the layers and
change a name, opacity and visibility. Copy the result. Compare the
whole document after Undo with the first copy and after Redo with
the second.

**Applied by.** test

### Check new-edit-drops-redo

**Claim.** A new edit immediately after Undo discards the redo branch.

**Fails when.** Redo remains available or restores the discarded edit.

**Evidence.** Undo a stroke from the keyboard and draw another at once.
Check that the Redo button is disabled.

**Applied by.** test

## Relations
