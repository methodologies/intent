---
{"id":"behavior:every-visible-control-works"}
---
# Every visible control works

Each available control has its stated effect. Reversing a toggle
restores the starting state.

## Outcome

The artist can see the effects of the tools, swatches, color fields,
size and opacity sliders, zoom and layer controls, Undo and Redo,
document actions and help. The selected color, size and opacity remain
visible. Hiding and showing a layer restores its appearance. Taking its
opacity to zero and back also restores it.

## Edge cases

- Controls stay reachable when the panels stack at narrow widths.
- An unavailable action appears disabled. Examples include Delete layer
  with one layer left and Redo with no edit to restore.

### Check no-inert-controls

**Claim.** Every available control has its stated, observable effect.
Each reversible toggle completes a full cycle.

**Holds when.** At desktop and narrow widths, each available action
produces the effect its label promises. Reversing each toggle restores
the earlier state. Disabled controls correspond to unavailable actions.

**Fails when.** An available button does nothing, a toggle cannot be turned
back or the action changes only the button's appearance.

**Evidence.** Use the controls in `src/index.html` and those the adapter
adds at runtime. Follow each action through `src/app.js` to its effect
on the page or document. Try both states of a toggle. Check disabled
controls again once the required state exists.

**Applied by.** judgment

## Relations
