---
{"id":"description:tests.studio-spec-js"}
---
# Browser tests compare visible pixels with saved and exported work

The 13 tests in `studio.spec.js` drive Pigment through the page in
Chromium. They examine the canvas, saved project, downloads, history,
layout and keyboard controls.

## How it works

Each test starts on a fresh page. Helpers set ink, rename layers and
translate document coordinates into positions for mouse drags. The
tests compare individual pixels, canvas images and saved documents.
They also read downloaded files, decode PNGs and replace storage
methods to simulate failed reads and writes.

Screenshots show desktop and 390 × 844 views for separate inspection.

## Why it is shaped this way

The import test waits for the specific error each file should cause.
The previous file's error could still be showing while the next read
is in flight. The oversized file contains a valid project padded with
whitespace, so a JSON error cannot stand in for the size refusal.

The eyedropper test starts each sample with green ink. A tool that does
nothing could appear to pick blue with blue already selected. The canvas
pixel supplies the expected color. A fresh stroke checks the ink as well
as the fields. Comparing the autosave alone would miss a spurious undo
step, so the test reads the history count and takes the pending undo and
redo across the samples.

Reading the saved copy exposes the full document without using
private page state. Pixel samples can catch a rendering error even
when that document is correct.

## What the tests leave unobserved

- The tests inspect shape outlines. They could miss an unwanted
  fill inside a rectangle or ellipse.
- They leave L, R, O, F, I and Ctrl or Command with Y untried.
  They never watch the tool while typing a hex value or try Undo,
  Redo or zoom keys inside a field.
- No drag loses focus or pointer capture in these tests. Escape,
  pointer cancellation and zoom lack a history comparison. The
  10,000-point boundary is untested here.
- After a refusal the tests undo and redo only the last edit.
- After painting on a lower layer, the test compares the number
  of upper marks. It could miss a changed mark.
- At 390 × 844 the tests change only Layer opacity by keyboard.
- The combined palette, color, shortcuts, erasure and opacity test
  has no separate test link. Other tests establish some results.
  The remaining observations cover only part of a Check.
- Export samples use visible layers at full opacity. Verify the
  shared composition path when judging opacity in a PNG.

## Relations

- applies behavior:brush-eraser-shapes-paint:tools-paint, "initial desktop, tools, pixel output, one edit, zoom alignment and cancellation"
- applies behavior:brush-eraser-shapes-paint:marks-under-pointer, "initial desktop, tools, pixel output, one edit, zoom alignment and cancellation"
- applies behavior:eyedropper-picks-visible-color:eyedropper-no-edit, "eyedropper takes the visible color without editing or losing redo"
- applies blueprint:one-plain-document-model-owns:gesture-one-edit, "initial desktop, tools, pixel output, one edit, zoom alignment and cancellation"
- applies behavior:layers-can-added-selected:layer-operations, "overlapping layers: select lower, opacity, visibility, rename, order, delete and undo"
- applies behavior:edit-changes-only-selected:hidden-layer-refuses, "overlapping layers: select lower, opacity, visibility, rename, order, delete and undo"
- applies behavior:last-saved-drawing-comes-back:reload-restores, "reload and downloaded project restore full model and pixels; export ignores zoom and hidden layers"
- applies behavior:downloaded-project-opens-again:project-roundtrip, "reload and downloaded project restore full model and pixels; export ignores zoom and hidden layers"
- applies behavior:png-export-matches-visible:export-matches-composition, "reload and downloaded project restore full model and pixels; export ignores zoom and hidden layers"
- applies blueprint:every-project-read-one-parser:refusal-leaves-saved-copy, "invalid imports preserve artwork, storage failure remains visible and editing/downloads work"
- applies behavior:undo-redo-restore-whole-edits:new-edit-drops-redo, "shortcuts, controls, cancellation, example, clear, rapid undo/draw and focus"
- applies behavior:new-open-clear-never-lose:canceled-replacement-changes-nothing, "shortcuts, controls, cancellation, example, clear, rapid undo/draw and focus"
- applies behavior:new-open-clear-never-lose:clear-undoable, "shortcuts, controls, cancellation, example, clear, rapid undo/draw and focus"
- applies description:src.index-html:narrow-no-overflow, "390px layout: initial and edited views, reachable tools/layers and no page overflow"
- applies behavior:save-indicator-tells-truth:storage-failure-visible, "unavailable storage at startup and narrow help remain usable"
- applies description:src.index-html:sliders-named, "sliders expose stable accessible names and support keyboard editing through named controls"
- applies assurance:failure-shown-never-hidden:save-failure-never-hidden, "undo/redo feedback matches restored pixels, clears stale errors, and retains current save failures"
- applies behavior:fill-floods-one-exact-color:fill-selected-layer, "fill on an empty upper layer crosses lower-art boundaries; erasing reveals lower ink and paper"
- applies behavior:erasing-reveals-what-lies:erase-reveals, "fill on an empty upper layer crosses lower-art boundaries; erasing reveals lower ink and paper"
- applies behavior:edit-changes-only-selected:edit-one-layer-only, "fill on an empty upper layer crosses lower-art boundaries; erasing reveals lower ink and paper"
- applies behavior:new-open-clear-never-lose:replace-undoable, "New and Open undo/redo restore full documents, pixels and the selected layer"
- applies blueprint:one-plain-document-model-owns:selection-outside-history, "New and Open undo/redo restore full documents, pixels and the selected layer"

## Read against

- tests/studio.spec.js sha256:a6bb8aa854969bef
- behavior:brush-eraser-shapes-paint:tools-paint sha256:10ba877658c08a8f
- behavior:brush-eraser-shapes-paint:marks-under-pointer sha256:82c9316a9728e5ce
- behavior:eyedropper-picks-visible-color:eyedropper-no-edit sha256:3ee533b85ad089bf
- blueprint:one-plain-document-model-owns:gesture-one-edit sha256:880b1f57f135ea8a
- behavior:layers-can-added-selected:layer-operations sha256:ac21a64841beea4e
- behavior:edit-changes-only-selected:hidden-layer-refuses sha256:8cd7a47d5dc500fd
- behavior:last-saved-drawing-comes-back:reload-restores sha256:2276839a96b15e1e
- behavior:downloaded-project-opens-again:project-roundtrip sha256:7bb75170fa91ad0d
- behavior:png-export-matches-visible:export-matches-composition sha256:ab2fa131af7ee862
- blueprint:every-project-read-one-parser:refusal-leaves-saved-copy sha256:093e821141fdc386
- behavior:undo-redo-restore-whole-edits:new-edit-drops-redo sha256:2b06d26c3fdd1906
- behavior:new-open-clear-never-lose:canceled-replacement-changes-nothing sha256:555f1656956aa909
- behavior:new-open-clear-never-lose:clear-undoable sha256:98dc231445f8f505
- description:src.index-html:narrow-no-overflow sha256:740e321e28fce4ae
- behavior:save-indicator-tells-truth:storage-failure-visible sha256:7b5035f95a94a318
- description:src.index-html:sliders-named sha256:83e304dbad560158
- assurance:failure-shown-never-hidden:save-failure-never-hidden sha256:7e28beb4faae4c11
- behavior:fill-floods-one-exact-color:fill-selected-layer sha256:79f84e48f051f9be
- behavior:erasing-reveals-what-lies:erase-reveals sha256:29cef37055f244f1
- behavior:edit-changes-only-selected:edit-one-layer-only sha256:2cf62a88dd21f018
- behavior:new-open-clear-never-lose:replace-undoable sha256:e36e372f58d79d42
- blueprint:one-plain-document-model-owns:selection-outside-history sha256:3ae228d9709207cb
