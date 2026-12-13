---
{"id":"assurance:typing-field-never-acts-drawing"}
---
# Editing a field leaves drawing shortcuts idle

When a field has focus, the artist can enter text or adjust a value
without triggering a drawing shortcut.

## Holds under

The rule covers inputs, text areas, selects and editable elements,
including document and layer names, color fields and sliders. The help
dialog also suspends drawing shortcuts.

## Limits

Escape still cancels a drag from anywhere. The browser can handle a
key inside a field, for example to undo a text edit. That action must
leave the drawing's history alone.

### Check typing-never-triggers-shortcuts

**Claim.** Keys pressed in a name, hex or numeric field never invoke a
tool, history or zoom shortcut.

**Fails when.** Typing a letter selects a different tool or pressing an
undo, redo or zoom key affects the canvas.

**Evidence.** Start with an edit to undo and a different edit to redo.
Focus each field in turn and try each shortcut. Read the selected
tool, drawing history and zoom after each key. Try the same keys
on the canvas to establish that the shortcuts work there.

**Applied by.** test

## Relations

- bounds behavior:brush-eraser-shapes-paint
- bounds behavior:undo-redo-restore-whole-edits
- bounds behavior:layers-can-added-selected

## Read against

- behavior:brush-eraser-shapes-paint sha256:5eea3575df139bb8
- behavior:undo-redo-restore-whole-edits sha256:19d2202b68abd93a
- behavior:layers-can-added-selected sha256:eceaf0cbc25925bc
