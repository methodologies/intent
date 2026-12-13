# Disciplines and Packs

A Discipline teaches a practice that projects can adopt together
with the Checks that protect it. Give its scope, the mistake it
prevents, the action to take and the conditions that justify an
exception. Start with [the principles](principles.md).

When a store read fails, an app may keep showing yesterday's list.
That can be a reasonable response to a failed background refresh if
the value already on screen is still valid and the next refresh will
retry. If the person has lost access, the same response exposes data
they may no longer see.

The project chooses [where to use a Pack](#adopting-a-pack). The Pack
author [writes the practice](#writing-a-discipline) and its Checks.
Either reader can [try the exception](#review-it-as-a-pack-author)
against a real change.

## Adopting a Pack

Read the Disciplines and their Checks before choosing the paths. A
testing Pack that tells you how to examine assertions may belong on
tests. A practice about errors from the store may need to reach code
that never opens the store itself. Look for the caller that can hide
the error.

`intent adopt <release folder> --applies '<glob>'` copies a local
[release](../spec/packs.md#release) into `intent/discipline/<pack>/`
byte for byte. Intent records its name, version, fingerprint and globs
in `intent/intent.json`. Quote the glob so the shell leaves it for
Intent. A Pack's [globs](../spec/project.md#globs) start at the
project root.

Every matching change brings **every Discipline and Check in the
Pack**. Choose paths that include the work at risk. Try a path near
the edge too. If the Pack seldom concerns the changes that receive
it, reconsider the paths or the choice of Pack.

### Try the Pack on both sides of its scope

Reminders adopts `js-async` for `src/**`. From that project, try the
writer, a possible new helper and a test, one at a time.

```sh
intent read discipline:js-async.errors-never-swallowed:store-errors-surface
intent checks --list src/store/store.js
intent checks --list src/reminders/import.js
intent checks --list tests/store/crash.test.js
```

The first two paths match the Pack, even before the helper exists.
The test path falls outside `src/**`. If the practice reaches it anyway,
read the reason. A written connection can bring a Discipline by
another route. The word "store" in a file name brings nothing by
itself. The listings start no report form.

A path gets the practice to a reader. Only the change can show whether
the practice concerns this work. A change to a label under `src/` may
leave every store operation and handler alone. Write the Check so that
the reader can tell and say why. The report still accounts for it.

### When the project needs a rule of its own

Take the failure the practice names to the people who know the
product. What is at risk here? What would they want to require even
if the Pack changed? Record a project decision about the practice in
a [Blueprint](blueprint.md). Write the project's Check there, with
`- practice <discipline id>` under **Relations**. Leave the adopted
copy exactly as released. A Discipline writes no relations.

For example, a practice about testing malformed input asks whether
a refusal leaves anything half written. Imagine a change in Paint
Studio that overwrites the browser's saved copy before the parser
rejects a bad project. The parser would still be right. The studio's
Blueprint calls for evidence through Open project itself and names
the practice.

```markdown
- practice discipline:test-strategy.malformed-input
```

The project's Check asks about the saved copy and the drawing on
screen. A test of the parser alone could miss both. Look for a test
that opens a bad project, observes the refusal and compares both
with their earlier contents. Try a second bad file immediately after
the first. The old error might still be on screen while the next file
loads. The test in `tests/studio.spec.js` waits for the particular
error each file should produce. Even the oversized file is otherwise
valid JSON. The decision about where to test follows
from what this studio can lose. A command line importer might need a
fresh reader of the destination file instead.

Try `intent checks --list tests/model.test.mjs` in Paint Studio. Its
Pack applies to `tests/**`, so the change brings the Pack and, through
this Discipline, the Blueprint with the project's own Checks. Now try
`intent checks --list src/model.js`. The model's Description follows
the Blueprint, which brings this Discipline even outside the Pack's
paths. That route alone brings no other Discipline in the Pack.

### When a Pack changes

[Adopt the new release](../spec/packs.md#adopt). Omitting `--applies`
keeps the earlier paths. On a first adoption with no paths, nothing
matches through the Pack yet. If you give new globs, give the whole
set you want, repeating `--applies` for each.

Read what changed or disappeared. Revisit the Blueprints Adopt names,
the Checks they hold and any [test ties or folder rules](description.md#relations)
that depend on a changed Check. Run `intent validate` and try the
paths again. A general lesson goes back to the Pack's authors for a
future release. A mistaken description of this project's code can be
corrected here.

## Writing a Discipline

Work in the Pack's release folder, outside any project that has
adopted it. Name one practice in the title. "Errors from the store
are never swallowed" tells the reader what to look for. "Error
handling" gives a topic.

The example Packs use four sections. Use the space to give the
reader a decision they can make for themselves.

- **Practice.** What should someone do, and what goes wrong otherwise?
  A handler that logs and returns a default can make a failed read
  look like a successful read of an empty list. Say what the advice
  rests on. One project where it worked establishes little about
  another.
- **Applicability.** What facts bring the practice into play? Which
  facts would make an exception safe? "Except for cache refreshes"
  leaves out the very fact at issue in the opening example.
- **Guidance.** Take the reader to the place where a mistake is most
  easily missed. Follow a rejection through a helper into the caller
  that treats the result as success. Show how to handle it there.
- **Checks.** Choose the mistakes a reader could actually find in a
  change. Put the Check beside the words that warrant it. If the
  Checks have a section of their own, say there which cases they
  protect. A practice can teach useful judgment without a Check.

### Give the reason someone would change course

| Kind of practice | What another reader needs |
| --- | --- |
| Choosing between alternatives | What each gains and costs. Small changes are easier to review, but changing one end of a protocol alone might leave the two unable to talk. |
| Reviewing a piece of work | What a superficial effort misses. A line-by-line account of a cache may never tell the reader who invalidates it. |
| Investigating a failure | What each step can teach. If the environment that showed a fault is missing, say which part of the proposed fix remains unexamined. |
| Following a sequence | Which steps depend on earlier ones and where to resume after an interruption. A migration stopped after the write may need a read before any retry. |

## Derive a Check from the change

Find the smallest edit that introduces the failure. Then find the
closest edit the practice permits. Try both through a helper whose
body did not change, and again with only the helper changed. A Check
that looks just at new store calls can miss both.

A [judge of a change](judge.md) can inspect the change and the code
around it. They may need to follow a caller outside the matching path.
They cannot reconstruct an unrecorded conversation, the author's
plan or a report yet to be written. Leave advice about those in the
guidance. Where a test can decide a claim, use `test` even before one
exists. For instance, a test can regenerate files with a pinned
generator and compare the bytes with the copies committed alongside
the source. It takes a reader to decide whether a changed handler
still tells the person the truth.

Read this Discipline from `js-async`, the Pack Reminders adopts.
Which changes would you look at if you had only **Practice** and
**Applicability**? Now try to find the same changes from the Check.

```markdown
---
{"id":"discipline:js-async.errors-never-swallowed"}
---
# Errors from the store are never swallowed

A failed read or write of the store reaches the code that can tell the person.
Nothing catches it and carries on as if it had worked.

## Practice

Let the failure travel up to code that can report it, or retry it in view of
the person. A `catch` that logs and returns a default hides a lost write
behind a screen that looks fine.

## Applicability

It applies wherever code reads or writes the store, directly or through a
helper. Set it aside for a background refresh of a cache, when the value
already shown is still right to show: the next refresh tries again.

## Guidance

Look at every `catch` around a store call. One that does anything but report
the failure, retry it in view of the person, or pass it on is the thing to
remove. An empty handler added to quiet a warning is the same thing.

## Checks

### Check store-errors-surface

**Claim.** The change adds no store call whose failure is caught and dropped.

**Fails when.** A new `catch` around a store call logs and continues, or a
store call's rejection is left unhandled.

**Evidence.** The diff, read at every new or changed store call.

**Applied by.** judgment
```

## Review it as a Pack author

| What changed | What would distinguish a failure from a permitted case |
| --- | --- |
| A new caller uses an old helper that turns a failed read into an empty list. | Follow the result to the screen. Can the caller tell an empty list from a failure? |
| An existing helper starts catching a write error and reporting success. The store call is unchanged. | Follow the error from the write through the changed handler. A log line alone leaves the caller believing the write succeeded. |
| A background refresh fails. The value already on screen remains valid and the next refresh retries. | Verify all three conditions. A valid value shown for the first time would fall outside this exception. |
| The same refresh fails just after access to the list was withdrawn. | If the old value may no longer be shown, the exception is lost even though the next refresh will retry. |

Use a project's Behavior or Assurance to find out who may see the
list now. Read the Descriptions to find where the value came from,
where the failure goes and what will retry. If those records cannot
explain why it is safe to keep showing the list, bring the concrete
case to the person. A Discipline cannot grant access or decide when
it ends.

For a Check that mentions only **added calls**, the changed handler
is the case to try. For one that bans **every** caught failure, try
the permitted refresh. A Pack author could express both boundaries
in a revision like this.

```markdown
### Check store-errors-surface

**Claim.** When a change adds a caller of the store, even through a
helper, or alters an operation or its handling of failure, the failure
reaches code that can report it or retry it in view of the person.
A background cache refresh is exempt only if the value already shown
remains valid to show and the next refresh retries.

**Fails when.** A failure is lost, becomes an apparent success or is
treated as an allowed refresh without meeting the exception.

**Evidence.** Follow each affected call through helpers and handlers
up to what the caller is told. For a refresh, establish that it runs
in the background, why the displayed value is still valid and where
the next refresh retries.

**Applied by.** judgment
```

Ask another reader to try the four changes against the proposed words.
Change one more fact. Keep the value valid but remove the retry. Which
words rule that out? If a judge can find the retry but cannot tell
whether the value is still safe to show, the exception remains
undecided. Name the missing evidence.

When reviewing an adopted Check, judge the change against the words
actually released. [Hand on the gap](keeping-true.md#what-the-agents-writing-code-reported)
separately. Only the Pack's authors change the practice.
