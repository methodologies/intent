---
{"id":"behavior:erasing-reveals-what-lies"}
---
# Erasing reveals what lies beneath

Eraser removes paint from the selected layer. Lower layers or the warm
paper show through the erased area.

## Outcome

Erasing a band across a painted layer exposes any marks underneath.
Where no lower layer supplies paint, the artist sees opaque warm paper.

## Edge cases

- Painting the paper color over an erased area would hide lower marks.
- A visible opaque upper layer can conceal an edit to a lower one.
  The artist sees that edit after hiding the upper layer.

### Check erase-reveals

**Claim.** Erasing on the selected layer reveals the lower paint or,
where there is none, the warm paper.

**Fails when.** The erased band covers a lower mark with paper color or
leaves upper paint in place.

**Evidence.** Draw a line below a solid upper layer. Erase a band across
the line on the upper layer. Sample three pixels along the band.
Expect paper on either side and the lower ink at the crossing.

**Applied by.** test

## Relations
