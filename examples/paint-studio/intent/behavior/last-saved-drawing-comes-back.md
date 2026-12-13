---
{"id":"behavior:last-saved-drawing-comes-back"}
---
# The last saved drawing comes back on reload

Reloading restores the last drawing saved in this browser. The artist
starts a fresh undo history.

## Outcome

After an edit or layer selection, the studio saves the document in
this browser. It includes the dimensions, layer order, names, visibility,
opacity, marks and selected layer. On reload the studio opens that
document with nothing to undo.

## Edge cases

- Recovery assumes one editing tab, one browser profile and the same
  address. Two tabs can overwrite each other. The last write wins.
- If the studio cannot read or validate a saved copy, it opens a blank
  drawing and reports the recovery failure.
- Clearing browser data loses the saved copy. Download a project to
  keep a portable copy. The studio offers no cloud storage or device sync.

### Check reload-restores

**Claim.** Reload restores the drawing's pixels and entire saved
document, including layer order, names, visibility, opacity and marks.

**Holds when.** After a fresh page load, the canvas matches the earlier
image. The saved document and a new download both match the original
document, including its hidden content.

**Fails when.** The page opens blank, changes any saved field or renders
different pixels. Reading the previous storage value alone could miss
a failure to restore it.

**Evidence.** Paint two layers. Rename one, change its opacity and hide
it. Record the document and canvas. Reload the page, read the saved
copy, capture the canvas and download the project for comparison.

**Applied by.** test

### Check reload-starts-new-history

**Claim.** Reloading a saved drawing starts with an empty history.

**Fails when.** Undo is available immediately after reload or reaches
an edit from the earlier session.

**Evidence.** Trace startup from the saved copy through construction of
the model to the enabled state of Undo. Look for a path that restores
the drawing by editing an existing document.

**Applied by.** judgment

## Relations
