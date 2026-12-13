---
{"id":"behavior:png-export-matches-visible"}
---
# PNG export matches the visible composition

Export PNG gives the artist a document-size image at any zoom.

## Outcome

The 960 by 640 image shows visible layers in order at their chosen
opacity over opaque warm paper. It leaves out hidden layers, editor
controls and any drag still in progress.

## Edge cases

Zooming out changes the view. The downloaded PNG keeps the same
dimensions and image, even at 50 percent zoom.

### Check export-matches-composition

**Claim.** PNG export keeps the 960 by 640 image at any zoom, with warm
paper under the visible marks and hidden layers omitted.

**Holds when.** Both exports have the same image. The overlap shows the
visible stroke's color. Unpainted paper is opaque and warm.

**Fails when.** Zoom changes the output, the hidden layer contributes to
the overlap or paper is transparent or missing.

**Evidence.** Hide blue paint above a red stroke. Export, zoom out and
export again. Compare the files and decode one to check dimensions,
the overlap and an unpainted pixel.

**Limits.** The test compares the two files byte for byte and samples
two pixels. It leaves export of a partially transparent visible layer
unexamined.

**Applied by.** test

## Relations
