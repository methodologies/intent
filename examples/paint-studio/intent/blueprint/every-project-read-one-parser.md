---
{"id":"blueprint:every-project-read-one-parser"}
---
# One parser checks project size and content

Open project and startup recovery use the same parser. It checks
the size before parsing and the entire document before use.

## Decision

1. Open project checks the file's size before reading it. Refuse
   anything over 2 MiB.
2. For either source, measure the text in UTF-8 bytes. Refuse more
   than 2 MiB before parsing JSON.
3. Parse and validate the whole document. Report a refusal with a
   fixed message that names the rule. Keep project contents and the
   JSON parser's own error text out of the message.
4. Hand the studio a clone of the validated document. Open project
   makes the replacement one undoable edit. Recovery starts a new
   session with empty history.

New and Try an example build documents in the model. Both pass the
same validation.

### Check one-parser

**Claim.** Every route from project text to the studio uses the model's
parser. No part of the studio uses the document before validation.

**Holds when.** Each read leads to the same parser, which validates
the entire document before returning it. The model can build a new
or example document directly and validate it before use.

**Fails when.** A paste handler parses a project itself, a restore
path trusts a saved object, or a preview uses dimensions to size a
canvas before validation.

**Evidence.** Trace project text from files, storage and any other
input through helpers to the parser. Then trace each use of project
data, including previews, back to validation.

**Limits.** A single parser can still check size too late. Examine
that order separately.

**Applied by.** judgment

### Check size-before-parse

**Claim.** The studio refuses files over 2 MiB before reading their
text and refuses text over 2 MiB in UTF-8 before parsing JSON.

**Holds when.** The size check precedes each read and each parse.
Exactly 2 MiB passes the size check.

**Fails when.** The studio reads or parses first, counts characters
instead of UTF-8 bytes or refuses exactly 2 MiB on size alone.

**Evidence.** Trace the order of calls for every input and fallback.
Compare a valid project padded to exactly 2 MiB with one extra
space. Include text that fits in characters but exceeds the limit in
bytes. The same error after parsing would come too late.

**Limits.** Allowed size says nothing about the validity of the
document.

**Applied by.** judgment

## Held more strictly than the practice

The adopted practice calls for tests of each kind of malformed input
and for checking what survives refusal. Here, every edit can overwrite
the browser's saved copy. A refusal must leave both the visible drawing
and the saved copy intact. Exercise Open project in the browser to
reach both.

### Check refusal-leaves-saved-copy

**Claim.** Refusing an import leaves the saved copy and the drawing
on screen unchanged.

**Holds when.** For each invalid file, Open project reports the
expected error and both copies still match the originals.

**Fails when.** A refusal replaces any part of the saved drawing or
changes the canvas.

**Evidence.** Make a stroke and keep the saved document and canvas
image. Try malformed JSON, an unsupported version, an oversized file,
wrong dimensions and an out-of-bounds point. For size, pad valid
project JSON to 2 MiB plus one byte. Wait for each file's own error
before comparing both copies. The previous message can stay visible
during the next read.

**Limits.** Comparisons after refusal leave temporary changes
during the read and the contents of Undo unexamined.

**Applied by.** test

## Why

One parser gives opening and recovery the same rules. Early size
checks bound the text the JSON parser has to process. Fixed messages
explain the refusal without echoing project data.

## Rejected

Separate readers could accept different projects. Trusting the saved
copy would let corruption or an older file format bypass validation.

## Cost accepted

The studio reads an accepted file in full and encodes the text again
to count its bytes. If recovery fails, the studio opens a blank
drawing with an error. The next successful save, even after a layer
selection, overwrites the damaged copy.

## Relations

- practice discipline:test-strategy.malformed-input
- keeps assurance:nothing-replaces-drawing-before
- serves behavior:downloaded-project-opens-again
- serves behavior:last-saved-drawing-comes-back

## Read against

- discipline:test-strategy.malformed-input sha256:ad230ba6fbcb4d7a
- assurance:nothing-replaces-drawing-before sha256:b6b55e1e99c78a37
- behavior:downloaded-project-opens-again sha256:1b62862318a3e9d3
- behavior:last-saved-drawing-comes-back sha256:1c86bece8fdf236a
