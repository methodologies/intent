# Pigment, a paint studio with Intent

Pigment is a browser drawing app with editable layers and portable
projects. Its [Intent records](intent/) let you follow an artist's
expectation through the design and code to the tests that examine it.
You can also start with a file and trace the outcomes it affects.

## Follow a Check into the tests

[Install Intent](../../docs/how-to/install.md). From the repository root,
open the studio's eyedropper Check.

```sh
cd examples/paint-studio
intent read behavior:eyedropper-picks-visible-color:eyedropper-no-edit
```

The [Behavior](intent/behavior/eyedropper-picks-visible-color.md) calls
for the visible color without an edit. A broken eyedropper could appear
to pick blue if the artist already had blue selected.

The [browser test](tests/studio.spec.js) starts each sample with green
ink. It samples red and a blend, checks both color fields and uses the
sampled ink in a new stroke. It compares the saved drawing and canvas
and exercises Undo and Redo across the samples. The [test Description](intent/description/tests/studio.spec.js.md)
records what these tests leave open.

## Start with code

```sh
intent fetch src/model.js
intent checks --list src/paste.js
intent checks --list src/app.js
```

Fetch gives the [model's Description](intent/description/src/model.js.md),
its related records and the reasons for selecting them. For a task
without a known path, try `intent fetch undo after clearing a layer`.

The proposed `src/paste.js` has no implementation. A paste handler
could still read a project too early, parse it independently, write
straight to the drawing or bypass the shared renderer. The
[folder Description](intent/description/src/README.md) selects four
Checks for those mistakes. Four more come from whole-product
Assurances. The listing for `src/app.js` has 42 Checks because its
[Description](intent/description/src/app.js.md) links to the outcomes,
qualities and design of the running studio.

Each listing names the test, the judgment needed or the missing test.
Omit `--list` to start a report form for the change. Without explicit
paths Intent reads the change from Git.

## Inspect the limits of the evidence

The project has 14 Behaviors, four Assurances, three Blueprints and
nine Descriptions. The test strategy Pack supplies 15 Disciplines for
`tests/**`. Of the 66 Checks, 31 name a test, 11 call for a test without
naming one and 24 call for judgment.

```sh
intent gaps
intent validate
intent drift
node --test tests/model.test.mjs
```

Gaps lists the 11 Checks and the [test folder](intent/description/tests/README.md),
which covers files but has no connection to another record. No test
looks inside the rectangle and ellipse outlines. An unwanted fill
could escape the tests.

Validation checks the records and links. Drift flags changed sources
for rereading. Both can be clear while the software differs from its
intent. The [cancellation Behavior](intent/behavior/canceled-gesture-leaves-nothing.md)
calls for stopping a stroke when it reaches 10,000 points. The
[adapter](src/app.js) accepts a release at 10,000 and cancels on
a further move that would add a point.

The [model tests](tests/model.test.mjs) run in Node. The browser tests
need Playwright, Chromium and a configuration that starts the studio
server and sets the base URL.

## Run Pigment

From this folder, run `node server.mjs` and open <http://localhost:4380>.
The server listens on all interfaces at `0.0.0.0:4380`. The app uses
no production dependencies or remote assets. Node 24 is the tested
runtime.

With no saved project, the studio starts blank. **Try an example**
loads a drawing after confirmation. The tool rail offers seven tools.
Shapes are outlines. The layer list shows the top layer first. Select
a thumbnail to work on that layer or edit its name in place. Undo can
restore a layer you clear or delete.

The studio saves the latest committed drawing in this browser at this
address. Use one editing tab. A later save from another tab can replace
your work. For a portable backup use **Save project**, which downloads
editable version 1 JSON. Use it if the browser reports a save failure.

**Open project** validates the file before replacement. Open, New and
Try an example keep the previous drawing in Undo. **Export PNG** includes
paper and visible layers at the document's resolution, independent of
zoom. The preview of an unfinished drag stays out of the export.

## Controls

| Keys | Action |
| --- | --- |
| B, E, L, R, O, F, I | Brush, eraser, line, rectangle, ellipse, fill, eyedropper |
| Ctrl or Command + Z | Undo |
| Ctrl or Command + Shift + Z, or Ctrl or Command + Y | Redo |
| Plus, minus, 0 | Zoom in, zoom out, fit |
| Brackets | Change brush size |
| `?`, Escape | Open help, close help or cancel a gesture |

Editing a field suspends drawing shortcuts. Escape can still cancel a
gesture.

## Declared limits and model

A 960 × 640 drawing holds 1–8 layers, up to 1,200 marks and 60,000
points in total, with at most 10,000 points per stroke. Brush size
ranges from 1 to 100 document pixels, mark opacity from 1% to 100%
and layer opacity from 0% to 100%. Projects fit in 2 MiB of UTF-8
JSON. Downloads use compact JSON to stay within that import limit.

The model validates the entire edit before replacing the drawing.
It keeps up to 40 complete Undo snapshots for the session. History
can take much more memory than the saved project. No performance
bound has been established for large drawings.

The renderer replays marks on each layer separately, then combines
visible layers at their chosen opacity over opaque warm paper. Fill
follows neighbors of exactly the same RGBA value on the selected layer.
Transparent pixels can form one region across boundaries visible on
a lower layer. Erasing reveals lower ink or paper. The renderer caches
layers for reuse during previews.

Browser tests cover Chromium. Physical touch and pen input and other
browser engines remain unexamined.
