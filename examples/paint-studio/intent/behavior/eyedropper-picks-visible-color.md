---
{"id":"behavior:eyedropper-picks-visible-color"}
---
# The eyedropper picks the visible color

A click on the drawing sets the ink to the color the artist sees there.
Sampling leaves the drawing, its history and its saved copy untouched.

## Outcome

Both color fields and the next stroke use the sampled canvas color.
It comes from the visible layers composed over the paper.

- A hidden layer contributes no color.
- A partially transparent layer contributes to the visible blend.

### Check eyedropper-no-edit

**Claim.** Sampling sets both color fields and the ink for the next stroke
to the visible pixel. The drawing, saved copy and undo and redo steps stay
as they were.

**Holds when.** With a blue layer hidden, both fields show the red beneath
it. With the blue at half opacity, both fields and the next stroke match
the visible blend. Sampling preserves the drawing and its history each time.

**Fails when.** Either field or the next stroke differs from the pixel
shown at the sample point. A different drawing or saved copy, an extra
undo step or a lost redo also fails the Check.

**Evidence.** Start with contrasting ink before each sample. Compare both
fields with the canvas pixel. Compare the canvas, autosave and history count
before and after each click. Undo the hide after sampling red. Sample the
blend, redo the hide and verify that each restores the expected drawing.
Use the sampled ink on a clear area of the opaque lower layer.

**Limits.** These two samples exercise visibility, blending and a pending
redo. They leave other opacity settings and a full history unexamined.

**Applied by.** test

## Relations
