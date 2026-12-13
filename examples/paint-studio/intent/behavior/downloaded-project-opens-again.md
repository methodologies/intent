---
{"id":"behavior:downloaded-project-opens-again"}
---
# A downloaded project opens again exactly

Save project gives the artist an editable copy, including hidden
layers. Opening the file restores the drawing and its settings.

## Outcome

Save project downloads a version 1 JSON file containing layers, marks
and settings. Open project validates that file before replacing the
drawing in one undoable edit. If it rejects the file, it explains the
problem and leaves the current drawing alone.

## Edge cases

- Compact JSON keeps an accepted drawing within the 2 MiB file limit.
- Open project rejects images and other files outside the project format.
- Two named layers, including a hidden one, must return with the same
  settings, editable marks and pixels.

### Check project-roundtrip

**Claim.** Reopening a download restores the dimensions, layer order,
names, visibility, opacity, selected layer and editable marks.

**Fails when.** Opening produces a flat image, loses hidden content or
changes any saved setting or mark.

**Evidence.** Draw on two layers. Rename the upper one, set partial
opacity and hide it. Download, start a new drawing and reopen the
file. Compare the full saved document and canvas with the originals.
Show the hidden layer and inspect a pixel where the two strokes cross.

**Applied by.** test

## Relations
