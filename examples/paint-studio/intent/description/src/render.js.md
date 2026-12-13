---
{"id":"description:src.render-js"}
---
# The renderer paints each layer separately before combining them

`render.js` builds the view, the pixels the eyedropper samples and
the exported image from the same visible layers on opaque paper.

## How it works

`compose` sizes its target to the document and paints the paper.
For each visible layer, it looks up the layer ID and compares the
serialized marks. It replays the marks on a new surface when the entry
is missing or differs. Then it draws the surface at the layer's opacity.

A preview goes onto a copy of the active surface. The cache retains
only committed marks. Hidden layers skip painting until visible again.
At the end of composition the renderer removes deleted layers from the
cache and returns the target.

`paint` draws brush strokes and erasures as round strokes, single
points as dots and rectangles and ellipses as outlines. The eraser
uses `destination-out` on this layer. Fill starts from a pixel on
this layer and follows horizontal and vertical neighbors of exactly
the same RGBA value. It blends the fill at the mark's opacity and
skips a result that would change nothing.

## Why it is shaped this way

Separate surfaces let erasing reveal lower layers and keep lower
marks out of the fill boundary. Reusing committed surfaces lets a
preview change without replaying every earlier mark.

## What callers rely on

The returned canvas has the document's dimensions and opaque paper.
A layer keeps its ID. Opening another document can reuse that ID
with different marks.

### Check layer-cache-follows-marks

**Claim.** When a visible layer's marks change, composition uses the
new marks. It discards cache entries for deleted layers.

**Holds when.** The renderer checks both ID and marks before reuse.
A hidden layer can wait until it becomes visible. Deleted IDs leave
the cache by the end of composition.

**Fails when.** An old surface survives deletion, a preview enters the
cache or an ID reused with new marks shows the previous drawing.

**Evidence.** Trace cache lookup, preview and eviction through edit,
Undo, Redo, deletion and Open. Include an opened project that reuses
an ID and a layer changed while hidden. Inspect the cache as well
as the visible result.

**Limits.** A correct cache can still replay a mark incorrectly.
The relevant drawing Behavior specifies its visible effect.

**Applied by.** judgment

## Relations

- serves behavior:brush-eraser-shapes-paint
- serves behavior:fill-floods-one-exact-color
- serves behavior:erasing-reveals-what-lies
- serves behavior:eyedropper-picks-visible-color
- serves behavior:layers-can-added-selected
- serves behavior:edit-changes-only-selected
- serves behavior:png-export-matches-visible
- follows blueprint:one-plain-document-model-owns

## Read against

- src/render.js sha256:bb5c4d13293e9b3e
- behavior:brush-eraser-shapes-paint sha256:5eea3575df139bb8
- behavior:fill-floods-one-exact-color sha256:0836214de1736e00
- behavior:erasing-reveals-what-lies sha256:ef928c3167667e74
- behavior:eyedropper-picks-visible-color sha256:32d94adb69e784d7
- behavior:layers-can-added-selected sha256:eceaf0cbc25925bc
- behavior:edit-changes-only-selected sha256:145d264bc7832e88
- behavior:png-export-matches-visible sha256:f75bb4afab56b60f
- blueprint:one-plain-document-model-owns sha256:32b08525d16988e7
