---
{"id":"behavior:canceled-gesture-leaves-nothing"}
---
# A canceled gesture leaves nothing behind

Canceling a stroke or shape before release removes the preview and
leaves the drawing and history unchanged.

## Outcome

During a drag the artist sees a preview. Escape or a pointer cancellation
discards the preview. Undo and Redo still lead to the same edits as
before the drag.

## Edge cases

- Switching windows cancels the drag.
- Choosing another tool, zooming, opening help, choosing New, Try an
  example or Open project, or changing a layer cancels the drag first.
- At 10,000 points the studio cancels the stroke and asks the artist
  to try a shorter one.

### Check canceled-shape-leaves-nothing

**Claim.** After Escape or a pointer cancellation during a drag, the
canvas, document and history match their state before the drag.

**Fails when.** A preview pixel or new mark remains, or the action changes
where Undo or Redo leads. Committing the drag and then undoing it can
leave the canvas looking right and still replace a pending Redo.

**Evidence.** Start with a pending Redo. Drag a rectangle, watch its
preview and press Escape. Repeat with a line and `pointercancel`.
Compare the canvas, saved document, history count and available
history steps before and after each attempt.

**Applied by.** test

## Relations
