---
{"id":"behavior:save-indicator-tells-truth"}
---
# The save indicator tells the truth

The header tells the artist whether the browser saved the drawing.
After a failure the artist can keep working and download a project.

## Outcome

A successful save shows that the browser has the drawing. If the
browser refuses storage, the indicator reports the failure and points
to Save project. Editing continues. Save project downloads the current
drawing.

## Edge cases

If storage is unavailable from startup, the first message reports a
recovery failure. After the next edit the indicator reports an
autosave failure.

### Check storage-failure-visible

**Claim.** A storage error at startup or on save stays visible. The
artist can still edit and download the current drawing.

**Fails when.** The indicator reports success after an error, editing
stops or a download loses the new work.

**Evidence.** Before the page loads, make storage reads and writes throw.
Check the recovery message. Draw a stroke, read its pixel and check
for the autosave failure. Download the project and find the stroke in
its marks.

**Applied by.** test

## Relations
