---
{"id":"description:src.index-html"}
---
# The drawing tools and inspector adapt to the width of the page

`index.html` provides the page and its controls. `style.css` arranges
them around the canvas on a wide screen and stacks them on a phone.

## How it works

The header holds the document name, save status and file actions.
The page also provides the tool rail, options, canvas and zoom controls,
messages, color and layer controls, history, a hidden file input and
the help dialog. The browser code fills the tools, palette and layer rows.

At 1,150 pixels wide and below, the panels narrow and hints disappear.
At 760 pixels and below, the rail becomes a row and the inspector
moves below the canvas. The page scrolls vertically. The stylesheet
gives focus an outline.

## Why it is shaped this way

The page provides a stable structure for the controls that the adapter
creates. All fonts, images and styles are local or supplied by the browser.

## What callers rely on

- The adapter looks up controls by ID. Changing an ID can leave a
  handler without its control.
- Size, Opacity and Layer opacity keep their accessible names as
  their values change.

### Check narrow-no-overflow

**Claim.** At 390 × 844 the page has no horizontal scroll before
or after editing. Tools, layer controls and help stay reachable.

**Fails when.** The page exceeds the viewport width or a fixed panel
hides a control the artist cannot scroll into view.

**Evidence.** Start at 390 × 844 and compare the page's scroll width
with 390. Paint a stroke. Add, rename, hide, show, move and delete
a layer, then undo the deletion. Compare the width again. Open and
close help.

**Limits.** A page can fit the viewport and still have unreadable
labels. Inspect the views separately.

**Applied by.** test

### Check sliders-named

**Claim.** The Size, Opacity and Layer opacity sliders keep exactly
those accessible names as their values change. Each responds to the
keyboard.

**Fails when.** A value becomes part of a name or the keyboard cannot
reach or change a slider.

**Evidence.** Find the three sliders by role and exact name. Focus
each. Press Right on Size, Left on Opacity and Home on Layer opacity.
Read the values, commit the layer change and verify it in the saved
document. Resolve the changed controls by name again.

**Limits.** Reading the browser's accessible names leaves the
experience with a screen reader open.

**Applied by.** test

### Check sliders-work-narrow

**Claim.** At 390 × 844 all three sliders stay reachable by keyboard,
respond to key presses and retain their accessible names.

**Fails when.** A slider is hidden, clipped, unreachable, unchanged
after a valid key press or renamed when its value changes.

**Evidence.** At 390 × 844 reach Size, Opacity and Layer opacity.
Change each with the keyboard and compare its value and accessible
name before and after.

**Limits.** The narrow test changes Layer opacity alone. It
leaves the other two for a separate examination.

**Applied by.** test

### Check controls-readable

**Claim.** At 1440 × 1000 and 390 × 844 the initial and edited views
have legible labels, visible focus and adequate contrast. No control
is clipped.

**Holds when.** A reader other than the change's author can read
the labels, distinguish controls and locate focus in each view.

**Fails when.** Text or a control is cut off, focus is invisible
or low contrast makes a label hard to read.

**Evidence.** Compare initial and edited screenshots at both sizes.
Move focus through the controls and inspect the focused states.
If the screenshots omit a state, examine it in the browser or leave
that part undecided.

**Limits.** This judgment covers the views examined. It leaves
physical touch, assistive devices and a full accessibility audit open.

**Applied by.** judgment

## Relations

- serves behavior:every-visible-control-works
- covers src/style.css

## Read against

- src/index.html sha256:055504d7af3d56c5
- src/style.css sha256:da94722db397ac3e
- behavior:every-visible-control-works sha256:546945a375a136c8
