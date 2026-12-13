---
{"id":"behavior:layers-can-added-selected"}
---
# Organizing a drawing in layers

The artist can add, select, rename, reorder, hide, fade and delete
layers. The drawing can have one to eight layers.

## Outcome

The list shows the top layer first. Select a layer by its thumbnail.
Rename it in place, move it up or down, hide or show it, adjust its
opacity from 0 to 100 percent or delete it. Each change takes effect
immediately. Each operation except selection is undoable.

Hiding a blue layer above a red stroke reveals the red. Selecting the
lower layer directs new marks there without reordering either layer.

## Edge cases

- The studio disables deletion of the last layer.
- The artist cannot add a ninth layer.
- Reducing opacity to zero keeps the paint. Raising it to 100 percent
  makes the paint visible again.

### Check layer-operations

**Claim.** Layer controls change the selected layer, its name and the
composition as requested. The last layer cannot be deleted.

**Holds when.** The list reflects both new names. Visibility, order and
opacity explain the color at an overlap. A new stroke lands on the
selected layer. Deletion leaves the other layer and Undo restores both.

**Fails when.** A control changes the wrong layer, a hidden layer still
contributes color, the artist loses paint after restoring a layer or
the last layer can be deleted.

**Evidence.** Rename two layers and draw blue above red. Sample the
overlap at full and half opacity, hide the blue and look for red.
Select the lower layer and paint away from the overlap. Inspect the
stroke and the upper mark count. Show blue, move it below red and back.
Look for red, then the blend. Delete a layer, undo and compare the
whole drawing with the saved copy. Redo and check that Delete layer
is disabled.

**Limits.** The upper mark count alone could hide an edit to a mark.
The selected-layer Behavior covers that separately.

**Applied by.** test

## Relations
