---
{"id":"behavior:fill-floods-one-exact-color"}
---
# Fill floods one exact-color region of the selected layer

One click fills the connected region whose pixels match the clicked
pixel on the selected layer.

## Outcome

Fill uses the selected color and opacity in one edit. Two pixels
connect across a shared side. Red, green, blue and alpha must all
match exactly. Paint from other layers plays no part.

## Edge cases

- Every pixel on an empty upper layer belongs to one transparent
  region. Lines on lower layers cannot stop a fill.
- A closed outline on the selected layer bounds a fill inside it.

### Check fill-selected-layer

**Claim.** A fill on an empty upper layer crosses a line drawn only
on the lower layer.

**Fails when.** The fill stops at the lower line, leaves it visible under
an opaque fill or changes the lower layer.

**Evidence.** Draw a full-height line on the lower layer. Fill an empty
upper layer from the left with an opaque contrasting color. Expect the
fill color on the left, on the line and on the right. Compare the
saved lower layer with its earlier state.

**Applied by.** test

## Relations
