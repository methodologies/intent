---
{"id":"description:src.app-js"}
---
# The page turns a drag into one edit and saves it locally

`app.js` connects controls and gestures to the model. It runs recovery,
redraws the canvas, saves edits and handles project files and PNGs.

## How it works

On startup the adapter reads `pigment.project.v1` from local storage.
It sends a saved project through the model's parser. With no saved
project the studio starts blank. A read or parse failure leaves a
blank, editable drawing with a recovery warning.

`change` cancels any preview, asks the model for an edit and, if the
drawing changes, refreshes the page and attempts an autosave. Undo
and Redo name the restored edit. A failed autosave replaces that
message with a warning and leaves the drawing available for download.

### Drawing

The adapter maps the canvas's screen bounds to document pixels.
It holds a preview outside the document until the captured pointer
releases. A pending animation frame draws the latest preview.
Escape, pointer cancellation, loss of capture and window blur discard
it. Changing tools or zoom, fitting, opening help, choosing New,
Try an example or Open project and making another edit cancel it first.

Brush and eraser points must be more than half a document pixel apart
after the first point. The code accepts a stroke with 10,000 points on
release. A further qualifying move cancels it with a message. This
differs from the canceled gesture Behavior, which calls for cancellation
on reaching 10,000 points.

Fill acts on pointer down. The eyedropper samples the composed canvas
and changes the color without an edit. The studio refuses to paint on
a hidden layer.

### Layers and files

Selection sets the active layer directly and attempts an autosave
without an Undo step. Renaming, changing visibility or opacity,
reordering, adding, deleting and clearing layers use model edits.

New and Try an example ask for confirmation. Open project checks the
file against 2 MiB before reading it. The parser validates the whole
document before replacement. Replacements can be undone. Save project
downloads compact JSON. Export PNG composes a fresh document-sized
surface.

## Shortcuts

- B, E, L, R, O, F and I select Brush, Eraser, Line, Rectangle,
  Ellipse, Fill and Eyedropper respectively.
- Ctrl or Command with Z undoes. Add Shift or use Ctrl or Command
  with Y to redo.
- Plus or equals zooms in, minus zooms out and 0 fits the canvas.
  The bracket keys adjust brush size. The question mark opens help.
- Escape cancels a drag. The dialog handles Escape to close help.
  Other drawing shortcuts pause in form fields, editable content
  and the open help dialog.

### Check shortcuts-and-help

**Claim.** Each listed shortcut performs the action in Help.
The question mark opens Help and Escape closes it.

**Holds when.** Each key changes the control or drawing as described.
The dialog opens and closes from the keyboard.

**Fails when.** A shortcut does nothing, invokes another action or
leaves the artist unable to open or close Help.

**Evidence.** Read the list in Help. With focus on the drawing,
exercise every key and inspect the resulting tool, size, view or
history change. Try Undo and Redo with an edit to restore. Open
and close Help with its keys.

**Limits.** A passing subset cannot establish that the remaining
shortcuts work. Field editing has its own Assurance.

**Applied by.** test

## Why it is shaped this way

A single edit path handles redraw and saving. Canceling first keeps
a preview from surviving a change to the drawing underneath it.
Selection must persist without turning navigation into drawing history.
After Undo or Redo, a save error matters more than the edit label.

## What callers rely on

- A rejected project leaves the drawing in place and reports the error.
- A storage failure leaves the artist able to edit and use Save project.
- Two tabs share one key. The last write wins. Clearing browser data
  removes that copy.

## Relations

- serves behavior:brush-eraser-shapes-paint
- serves behavior:fill-floods-one-exact-color
- serves behavior:eyedropper-picks-visible-color
- serves behavior:canceled-gesture-leaves-nothing
- serves behavior:layers-can-added-selected
- serves behavior:edit-changes-only-selected
- serves behavior:undo-redo-restore-whole-edits
- serves behavior:every-visible-control-works
- serves behavior:last-saved-drawing-comes-back
- serves behavior:save-indicator-tells-truth
- serves behavior:downloaded-project-opens-again
- serves behavior:new-open-clear-never-lose
- serves behavior:png-export-matches-visible
- follows blueprint:one-plain-document-model-owns
- follows blueprint:every-way-gesture-ends-early
- follows blueprint:every-project-read-one-parser
- keeps assurance:typing-field-never-acts-drawing
- keeps assurance:failure-shown-never-hidden
- keeps assurance:nothing-replaces-drawing-before

## Read against

- src/app.js sha256:51f560c03176bc60
- behavior:brush-eraser-shapes-paint sha256:5eea3575df139bb8
- behavior:fill-floods-one-exact-color sha256:0836214de1736e00
- behavior:eyedropper-picks-visible-color sha256:32d94adb69e784d7
- behavior:canceled-gesture-leaves-nothing sha256:27d2151e3fcde305
- behavior:layers-can-added-selected sha256:eceaf0cbc25925bc
- behavior:edit-changes-only-selected sha256:145d264bc7832e88
- behavior:undo-redo-restore-whole-edits sha256:19d2202b68abd93a
- behavior:every-visible-control-works sha256:546945a375a136c8
- behavior:last-saved-drawing-comes-back sha256:1c86bece8fdf236a
- behavior:save-indicator-tells-truth sha256:045ee633c05e35e5
- behavior:downloaded-project-opens-again sha256:1b62862318a3e9d3
- behavior:new-open-clear-never-lose sha256:303a90cb2a0951f6
- behavior:png-export-matches-visible sha256:f75bb4afab56b60f
- blueprint:one-plain-document-model-owns sha256:32b08525d16988e7
- blueprint:every-way-gesture-ends-early sha256:a239977291224ff3
- blueprint:every-project-read-one-parser sha256:fb696c5b95ad914e
- assurance:typing-field-never-acts-drawing sha256:6ff44c51b1e65263
- assurance:failure-shown-never-hidden sha256:1d03f0b97dabcdc5
- assurance:nothing-replaces-drawing-before sha256:b6b55e1e99c78a37
