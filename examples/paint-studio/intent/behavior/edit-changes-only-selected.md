---
{"id":"behavior:edit-changes-only-selected"}
---
# An edit changes only the selected, visible layer

Painting, filling and erasing affect only the selected layer. The studio
refuses paint on a hidden selection and explains why.

## Outcome

Each mark belongs to the selected layer. Other layers keep their marks
and the pixels they would show on their own. If the selected layer is
hidden, the studio names the problem and leaves the document alone.

## Edge cases

Fill reads the selected layer's pixels. Eraser removes paint only
from that layer, even where other layers show through it.

### Check edit-one-layer-only

**Claim.** Filling or erasing on one layer preserves the marks and
individual appearance of every other layer.

**Fails when.** A lower layer gains or loses a mark, or looks different
when shown alone.

**Evidence.** Draw a line on the lower layer. Add an upper layer, fill
it and erase across the line. After each edit compare the lower
layer's saved data with the original. Hide the upper layer and
compare the canvas with the original image.

**Applied by.** test

### Check paint-one-layer-only

**Claim.** A brush stroke or shape leaves every other layer's marks
unchanged.

**Fails when.** Painting on one layer adds, changes or removes a mark on
another layer.

**Evidence.** Give the other layers distinct marks. Paint a stroke and
a shape on the selected layer. After each action compare the other
layers' full lists of marks. A count could hide a replacement.

**Applied by.** test

### Check hidden-layer-refuses

**Claim.** Painting on a hidden selected layer displays a refusal and
leaves the document unchanged.

**Fails when.** The studio accepts an invisible stroke, changes another
layer or gives no reason for refusing.

**Evidence.** Hide the selected layer. Save a copy of the document,
drag the brush and look for the message identifying the hidden layer.
Compare the saved document with the copy.

**Applied by.** test

## Relations
