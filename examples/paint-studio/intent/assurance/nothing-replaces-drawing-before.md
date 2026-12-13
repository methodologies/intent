---
{"id":"assurance:nothing-replaces-drawing-before"}
---
# Validate the whole project before replacing the drawing

A project must pass validation before the studio allocates a canvas
for it or replaces any part of the current document. A refusal leaves
the drawing and its undo history intact.

## Holds under

- Open project can receive any file, including malformed JSON, an
  unsupported format or dimensions far larger than the canvas.
- Startup can find an invalid copy in browser storage.
- New and Try an example must pass the same validation.

## Limits

Validation covers the format version, dimensions, document name and
selected layer. It checks the number of layers and each layer's ID,
name, visibility and opacity. It checks each mark's tool, color,
size, opacity and points, plus the document's capacity limits.

An invalid project must leave the previous drawing alone. A file can
look like a project and still be invalid. This promise assumes the
studio runs its own scripts.

### Check invalid-import-rejected

**Claim.** The studio refuses malformed JSON, unsupported versions,
oversized input and invalid model fields without replacing any part
of the current document.

**Fails when.** An invalid project passes or a refusal changes the drawing.

**Evidence.** Give the model 15 invalid documents, each with one fault.
After each refused replacement compare the whole drawing and both
history branches with their earlier copies. Try malformed JSON.
Pad a valid project with spaces to exactly 2 MiB of UTF-8 and parse
it. Add one space and look for the size error.

**Limits.** A size error alone cannot show whether the parser measured
the input before parsing it. Inspect the order separately.

**Applied by.** test

### Check refusal-keeps-history

**Claim.** A refused project preserves all available undo and redo steps.

**Fails when.** The refusal clears history, adds a step or changes the
edit that Undo or Redo restores.

**Evidence.** Make several distinct edits, undo one and try opening an
invalid file. Compare every remaining step in each direction with
the sequence from before the attempt. Start with a pending Redo
as well as a pending Undo.

**Applied by.** test

## Relations

- bounds behavior:downloaded-project-opens-again
- bounds behavior:last-saved-drawing-comes-back
- bounds behavior:new-open-clear-never-lose

## Read against

- behavior:downloaded-project-opens-again sha256:1b62862318a3e9d3
- behavior:last-saved-drawing-comes-back sha256:1c86bece8fdf236a
- behavior:new-open-clear-never-lose sha256:303a90cb2a0951f6
