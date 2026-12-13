---
{"id":"assurance:document-stays-within-declared"}
---
# The document stays within its declared limits

The studio refuses an edit that would put the drawing over a limit.
It explains the refusal and keeps the previous document intact.

## Holds under

- Drawing strokes, shapes and fills, or changing layers up to a limit.
- Opening a project or restoring the saved copy at startup.
- Undoing and redoing edits in a session with more than 40 changes.

### Check capacity-rejected-whole

**Claim.** The studio rejects an edit that exceeds capacity, gives a reason
and preserves the previous document.

**Fails when.** The studio silently drops or truncates the edit, accepts it
over the limit or changes the document on refusal.

**Evidence.** Put 1,200 marks on a single layer. Save a copy of the
document and add one more mark. Expect a capacity error and compare
the entire document with the copy.

**Limits.** This case reaches the document's mark limit on one layer.
It leaves the other limits and the visible error message unexamined.

**Applied by.** test

## Limits

The document measures 960 by 640 pixels. The totals below apply across
all layers, including hidden ones.

| Quantity | Allowed range |
| --- | --- |
| Layers | 1 to 8 |
| Marks | Up to 1,200 in the drawing |
| Points | Up to 60,000 in the drawing and 10,000 in one stroke |
| Project | Up to 2 MiB of UTF-8 JSON |
| Brush size | 1 to 100 document pixels |
| Mark opacity | 1 to 100 percent |
| Layer opacity | 0 to 100 percent |

History keeps the 40 most recent edits in this session. Neither
autosave nor export keeps history. Forty snapshots can take much more
memory than the project file. These limits give no latency or memory
guarantee.

### Check forty-edits-undo-redo

**Claim.** Undo and Redo restore each of the last 40 edits in turn.

**Holds when.** Each step restores the complete document from that
point in the editing session, including the selected layer.

**Fails when.** The studio stops early or restores a drawing that has the
right number of marks but different content.

**Evidence.** Start blank. Add 40 distinct marks, copying the document
before the first and after every mark. Undo 40 times and compare each
document with its copy. Check that a further Undo fails. Redo all 40,
comparing each step again.

**Limits.** This case exercises marks on one layer. Layer changes have
their own restoration Check.

**Applied by.** test

### Check oldest-edit-dropped

**Claim.** After edit 40 each new edit drops the oldest undo step.
History keeps the 40 most recent edits.

**Fails when.** History grows beyond 40 steps or drops a more recent step
while retaining an older one.

**Evidence.** Add 45 distinct marks and inspect the length of history.
Undo 40 times, comparing the remaining marks in order after every
step. The last document must contain exactly the first five marks.
A further Undo must fail.

**Applied by.** test

## Relations

- bounds the whole product
