---
{"id":"blueprint:every-way-gesture-ends-early"}
---
# Only the pointer that started a drag can finish it

A drag previews a single mark. If the browser interrupts the gesture
or the artist abandons it, the preview disappears without an edit.

## Decision

Capture one pointer and keep its ID. Ignore a second pointer during
the drag. Releasing the captured pointer commits one edit. Fill and
the eyedropper act on pointer down and have no drag to finish.

Escape, `pointercancel`, `lostpointercapture` and window blur cancel
the gesture. Discard the preview, release any remaining capture and
redraw the canvas from the document.

Cancel first when switching tools, zooming, fitting the view, opening
help, starting New, trying an example, opening a project or making
another edit.

### Check blur-and-lost-capture-discard

**Claim.** Window blur and loss of pointer capture each discard the
drag without changing the canvas, document or history.

**Holds when.** After either interruption the drawing matches the
one before the drag. The same edits remain available to Undo and Redo.

**Fails when.** A preview remains, a mark enters the document or a
history step appears or disappears, including after a late release.

**Evidence.** Begin with an edit available to redo. Save the canvas
image, autosaved document and history position. Start a drag, confirm
the preview, then blur the window. Compare all three after the blur
and after releasing the pointer. Exercise Undo and Redo. Repeat from
the same starting state with loss of pointer capture.

**Limits.** These interruptions leave Escape and pointer cancellation
to the Behavior for canceled gestures.

**Applied by.** test

## Why

A browser can turn a touch into a scroll, a system gesture can take
over and a pen can leave range. The artist can also leave the window
mid-drag. Only the release of the original pointer signals completion.

## Rejected

Waiting indefinitely for release risks leaving a preview on screen.
Committing the partial gesture turns an interruption into an edit.

## Cost accepted

An artist who switches windows mid-drag has to redraw the mark.
The studio accepts one drawing pointer at a time. Physical touch and
pen hardware and engines other than Chromium remain unexamined.

## Relations

- serves behavior:canceled-gesture-leaves-nothing

## Read against

- behavior:canceled-gesture-leaves-nothing sha256:27d2151e3fcde305
