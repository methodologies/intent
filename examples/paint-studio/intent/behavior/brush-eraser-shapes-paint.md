---
{"id":"behavior:brush-eraser-shapes-paint"}
---
# Brush, eraser and shapes paint where the pointer goes

The artist draws on the selected layer with a mouse, trackpad or touch
pointer. The selected color, size and opacity stay visible.

## Outcome

Brush and Eraser make continuous strokes. Line, Rectangle and Ellipse
preview a shape during the drag and commit it on release. Rectangles
and ellipses have outlines with the interior left alone. Fill and the
eyedropper act on a single click.

The artist sees the result at once and can undo each edit. Marks
land under the pointer in the 960 by 640 document, whether the canvas
is zoomed in, zoomed out or fitted to the window.

### Check tools-paint

**Claim.** Brush, Line, Rectangle, Ellipse and Fill paint the selected
color where used. Eraser reveals what lies underneath.

**Fails when.** A tool leaves a target pixel unchanged, paints the wrong
color or fails to expose what was beneath it.

**Evidence.** Use opaque red ink. Sample the middle of a brush stroke,
erase across it and look for paper at the crossing. Sample a line,
the left edge of a rectangle and the top of an ellipse. Change to
blue, fill the rectangle and inspect the clicked pixel.

**Limits.** A sample on each mark leaves its width and the rest of its
shape unexamined.

**Applied by.** test

### Check shapes-are-outlines

**Claim.** Rectangle and Ellipse leave the pixels inside the outline
unchanged.

**Fails when.** Either tool paints the interior.

**Evidence.** Choose ink that contrasts with the canvas. Draw a rectangle
and an ellipse. Check a pixel on each edge for the new ink and compare
an interior pixel with its color before drawing.

**Applied by.** test

### Check marks-under-pointer

**Claim.** A mark lands at the document position under the pointer
at any zoom.

**Fails when.** Zoom offsets a stroke or changes its position in the
document.

**Evidence.** Zoom out once. Draw a green stroke from (600, 450) to
(650, 450) in document coordinates. Read the pixel at (625, 450)
on the canvas.

**Limits.** This observes one point on one stroke at one zoom level.

**Applied by.** test

## Edge cases

- At 50 percent zoom a mark still lands under the pointer.
- Brush size ranges from 1 to 100 document pixels. The bracket keys
  change it by one. Mark opacity ranges from 1 to 100 percent.

## Not part of the studio

The studio excludes selection transforms, text, pressure-sensitive
brushes, raster image import, animation, collaboration and an infinite
canvas.

## Relations
