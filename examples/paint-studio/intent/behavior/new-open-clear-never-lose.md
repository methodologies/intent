---
{"id":"behavior:new-open-clear-never-lose"}
---
# New, Open and Clear preserve a way back

Undo can restore the drawing after a replacement or a cleared layer.
Canceling a replacement leaves the drawing alone.

## Outcome

A fresh studio starts blank. New and Try an example ask before replacing
the drawing. Either replacement, or opening a valid project, takes one
edit. Undo restores the earlier drawing and selected layer. Redo restores
the replacement. Clear layer empties the selected layer in one undoable
edit.

## Edge cases

- Dismissing the New confirmation or closing the Open chooser without
  a file changes nothing.
- A rejected file leaves the drawing intact and the studio explains why.

### Check replace-undoable

**Claim.** Undo after New or Open restores the earlier document, pixels
and selected layer. Redo restores the replacement.

**Fails when.** Undo loses a mark or selects the wrong layer, or Redo
restores a different drawing.

**Evidence.** Make a two-layer project. Download it, select the other
layer and add a mark. Try New, Undo and Redo. Undo again and repeat
with Open using the download. Compare the saved document and canvas
at each step and read the pressed layer button after each Undo.

**Applied by.** test

### Check canceled-replacement-changes-nothing

**Claim.** Dismissing New or closing Open without a file preserves the
document.

**Fails when.** The studio replaces or edits the drawing on either cancellation.

**Evidence.** Start with a painted document. Dismiss New and give the
Open chooser no file. Compare the saved document with the original
after each action.

**Applied by.** test

### Check clear-undoable

**Claim.** A single Undo after Clear layer restores the cleared marks.

**Fails when.** Undo cannot restore the layer or brings back only part
of the work.

**Evidence.** Save a copy of the drawing. Clear the layer and check that
no marks remain on it. Undo once and compare the saved document with
the copy.

**Applied by.** test

## Relations
