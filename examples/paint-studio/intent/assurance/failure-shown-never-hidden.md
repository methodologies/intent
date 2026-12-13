---
{"id":"assurance:failure-shown-never-hidden"}
---
# A failure stays visible while it matters

The studio tells the artist when a save, import or edit fails.
The drawing stays usable.

## Holds under

- If the browser blocks storage at startup or on save, keep the work
  in memory and direct the artist to Save project. Showing a successful
  save would mislead them.
- If Open project rejects a file, identify the problem.
- If an edit would exceed capacity, report the capacity refusal.
- After Undo or Redo, identify the completed action and clear obsolete
  errors. A current save failure takes priority over the action message.

### Check save-failure-never-hidden

**Claim.** Undo and Redo replace a resolved error with the action taken.
A failed save after the action remains visible.

**Fails when.** The message still reports a resolved error or an action
message hides the new save failure.

**Evidence.** Clear a painted layer. Undo and redo the clear, comparing
both the messages and pixels. Open invalid JSON, then undo and check
that the import error disappears. Redo, make storage refuse writes
and undo once more. The paint must return and the page must report
that local saving failed.

**Limits.** This sequence exercises a storage failure after Undo. It
leaves the same failure after Redo unexamined.

**Applied by.** test

## Limits

Clearing browser data removes the saved copy. The studio displays
failures on the page. It sends no failure report elsewhere.

## Relations

- bounds the whole product
