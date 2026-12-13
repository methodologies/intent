# The portal

The portal presents records, Checks and their connections as read-only
pages. [`intent portal`](presentation.md#commands) serves them locally
or exports static files. Local pages also show changes and reports.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="reader"></a>

## The reader

From the model: M271–276, M278–281.

A person reading a project can find a record by word, file or layer,
follow a relation and return to the original passage. The page gives
the exact record or Check ID to pass to an agent. Gaps shows missing
work. Review shows the decisions a person needs to reconsider.

Use the facts and terms the Library supplies. The reader decides what
a change means. Keep report results on the reports that record them.

<a id="addresses"></a>

## Addresses

From the model: M219–224, M246, M256, M271–276.

| Address | Page | Served | Exported |
| --- | --- | --- | --- |
| `/` | [Home](#home) | yes | yes |
| `/<layer>/<name>/` | the [page](#record) of the record whose ID is `<layer>:<name>` | yes | yes |
| `/_/gaps/` | [Gaps](#gaps) | yes | yes |
| `/_/review/` | [Review](#review) | yes | no |
| `/_/review/check/<check id>/` | [Changed paths](#changed-paths) for one current Check | yes | no |
| `/_/reports/` | [Reports](#reports) | yes | no |
| `/_/reports/check/<check id>/` | [Reports](#reports) for one Check | yes | no |
| `/_/reports/<name>/` | one kept report | yes | no |
| `/_/help/` | [Help](#help) | yes | yes |
| `/_/sheet.css`, `/_/portal.js` | the stylesheet and the script | yes | yes |
| `/_/rank.mjs`, `/_/plain.mjs`, `/_/search.json` | the Library's ranking of words, the text rules it needs, and what [search](#search) ranks | yes | yes |
| `/_/export.json` | the marker of an export | no | yes |

- End page addresses with `/`. The server adds a missing slash with a
  308 redirect. An export writes `index.html` in each page's folder.
- Split a [record ID](records.md#ids) at its colon. The layer and name
  form its address, independently of the code's location. Their
  characters need no escaping. No layer starts with `_`, so `/_/`
  remains available for other pages and assets.
- Link to `#check-<slug>` on a record page. On a kept report use
  `#check-<check id>` because two records can share a slug.
- Link to Disciplines at `/#disciplines`. Redirect `/_/disciplines/`
  with or without the last slash to that fragment with 308. Export
  no page at the redirect address.
- Use relative links for all portal pages and assets so an export works
  under any path.
- For an unknown address return 404 with an explanation and a link home.
  If the project disappears, tell the reader and give `intent start`.

<a id="sheet"></a>

## The sheet

Not in the model: the contract adds this.

Distinguish project text from the Library's labels and observations.
State findings in words so the reader can understand them without color.

Underline names that lead to a page. Use `▸` only when the name can open
in place. A margin link starts underlined and gains the marker when
the [panel](#opening) is available. On Home, [folded folders](#home)
open below their names with or without the script.

Use names, facts and short labels on each page. Explain the marks and
navigation once in [Help](#help).

<a id="words"></a>

## Words

From the model: M32–86, M154–176, M241–258.

Use the model's names for the layers, records, Checks and their parts.
Use the actual paths of files and folders. Show relations as written
and use Read's terms for the other direction (`serves it`). Describe
how to apply a Check in the words of Fetch and Checks.

Use each operation's own terms for its findings. Name the pages `Gaps`,
`Review` and `Reports` and the relevant sections `Drift` and `Validate`.
Use the layer descriptions in the Home table. Keep navigation labels
short, including `Help`, `Outline`, `Close`, `?`, `none` and `Before`.

<a id="every-page"></a>

## Every page

From the model: M265–267, M280.

**Top strip.** Start with the project `name` from `intent/intent.json`
linked to Home. Add `Gaps` and, when served, `Review` and `Reports`.
Mark the current page. Follow with `Outline`, search and `?`. Put
Disciplines last on [Home](#home), outside the strip.

**Notice.** If Validate reports any faults, show a red link below the
strip to [Gaps](#gaps) with the counts, for example `Validate: 2 errors,
1 warning.` If there are errors, add `The pages are made from what
could be read.` Omit the notice when there are no faults.

**Footer.** On every page except Help print `Read from the files at
<YYYY-MM-DD HH:MM> UTC.` Under `Not checked:` give the limits specified
for that page.

<a id="home"></a>

## Home

From the model: M32–86, M271–274.

Show the project name, then the five sets below, each with its count,
description and items. The last set comes from adopted Packs.

| Set | Says | Each item |
| --- | --- | --- |
| Behaviors | what the software does | title, going to its page, and summary |
| Assurances | how well and how safely it must do it | title and summary; `bounds the whole product` when it does |
| Blueprints | the design that was agreed | title and summary |
| Descriptions | how the code actually works | each folder and file under a code root, as a tree in path order |
| Disciplines | how to build well, adopted from Packs | each adopted Pack, where it applies, and its Disciplines, as [Disciplines](#disciplines) says |

**Behavior, Assurance and Blueprint.** Preserve the directory hierarchy
at every depth. Show each folder's name with its slash. Within each
folder show subfolders in path order, then records in ID order. Put
records directly under the layer and [misplaced
records](records.md#placement) after the top-level folders, without an
extra group. Folder names toggle folded folders and never navigate.

Show `no Check` in red below a Behavior or Assurance without one. Mark
records with [changed sources](currency.md#drift) in red as `may be out
of date`.

**Descriptions.** Place the root Description above the tree. Link
each described folder to its Description. For a file explained by
placement or `covers`, link the Description's title to its page.
Otherwise show `nothing explains it` in red. Retain the red
`may be out of date` mark for changed sources.

**Folding.** Count records per set, except for Descriptions where the
count is code files under code roots. At 40 or fewer items, show every
folder open without `▸`. Above 40, start all folders closed at every
depth. Fold Packs the same way.

Show `▸`, the name, the count with its unit (`12 Behaviors`, `412 files`
or `15 Disciplines`) and each applicable red mark with its count
(`no Check: 2`, `may be out of date: 1`, `nothing explains it: 32` or
`faults: 2`). Keep any folder Description beside the folder name.
Support opening and closing without a script. With the script, open
the enclosing folders when following a link to an item inside.

<a id="record"></a>

## A record's page

From the model: M32–118, M154–176, M222–224, M246, M256, M271–276, M311–325.

Give each known record a page. Put relations in the [margin](#margin)
and the record in the main column in this order.

1. **The kind**: `Behavior`, `Assurance` or `Blueprint`, with the folder it
   sits in under its layer's folder when it sits in one
   (`Behavior · reminders/snooze/`); `Description` with its place
   (`Description · src/render.js`, `Description · src/` for a folder,
   `Description · the project root`); or `Discipline` with its Pack and
   version (`Discipline · test-strategy 0.3.0`).
2. **The title**, or `(no title)`.
3. **The ID**, in the fixed-width face, selected whole by one click so that it
   can be handed to an agent.
4. **What may be out of date**: under `May be out of date:`, in red, each
   change Drift finds under the record, as `<source> <change>`, and for a
   Description never read against its code, `never read against its code`
   ([currency.md](currency.md#drift)).
5. **Faults**: under `Faults:`, each diagnostic of the record's file, as
   Validate prints it ([project.md](project.md#outcomes)).
6. **The summary.**
7. **The text**: the rest of the record as written, drawn from its
   [Markdown](#markdown), without the Relations and Read against sections,
   which the margin draws.

**Checks.** Keep each Check in its section. Show `Check <slug>`, its
ID and the fields the Library read in this order. Use Claim, Holds when,
Fails when, Evidence, Limits and Applied by. Set labels in fixed width
and preserve authored values.

For [Applied by](checks.md#how-applied) show each active tie as
`test: <test file> "<test name>"`. Link the file to its Description.
Show any drift beside it in red, including a missing first reading.
With no active tie, use `judgment`, `none yet` or, in red,
`test: none named yet` or `not stated`.

On served pages link each Check to its [Changed paths](#changed-paths)
and [Reports](#reports), even when the current change or kept reports
omit it. Rendering a record page reads neither changes nor reports.

Preserve unread Check headings and unread lines of a Check block
verbatim. Show them under the corresponding validation finding in red.

<a id="margin"></a>

## The margin

From the model: M112–114, M154–176, M191–201, M212–217, M271–273.

Keep the record's linked relations visible beside the text. Let the
margin scroll independently when it exceeds the window height.

For each of the four project layers always show **Behaviors**,
**Assurances**, **Blueprints** and **Descriptions**, in that order.
Write `none` in an empty group. Add **Disciplines** for a Blueprint
with a `practice` line or a Description naming a Discipline's Check.
Use the following labels for both [directions](relations.md#read).

| Relation | On the page of the record it runs from | On the page of the record it runs to |
| --- | --- | --- |
| `serves` | `serves` | `serves it` |
| `follows` | `follows` | `follows it` |
| `keeps` | `keeps` | `keeps it` |
| `bounded by`, or `bounds` written in the Assurance | `bounded by` | `bounded by it` |
| `applies` | `applies` | `applies it` |
| `practice` | `practice` | `practice it` |
| `selects` | `selects` | `selects it` |

Within each layer show outgoing relations before incoming ones. Use
table order within each direction and ID order within each label.
Show a Description's place in fixed width (`src/` for a folder or
`the project root` for `.`). Use titles for other records.

- **The whole product.** Every Assurance that bounds the whole product stands
  in the Assurances group of every page of the first four layers, under
  `bounds the whole product`; on such an Assurance's own page, its Behaviors
  group says `bounds the whole product`.
- **Descriptions.** A Description's group also lists, under `covers`, each
  path it covers, and under `placed above it`, each folder Description placed
  above its place, nearest first, in the words of the walk
  ([relations.md](relations.md#walk)).
- **Checks.** On both sides of `applies`, the record's name is followed
  by the Check's slug, going to its place, and the test name. For a tie
  out of force, show in red the faults Validate gives for a missing or
  misplaced file, a missing test name or a Check that does not declare
  `test` (`APPLIES_KIND`). On both sides of `selects`, give the linked
  slug and `for <glob>` as written, relative to the folder. This names
  only the Check selected. It neither covers a file nor ties a test.
  Show a line naming the record's own Check once, under its written verb.
- **Not linked.** Each line of the Relations section that is not linked
  stands last, under `Not linked`, as written, with what Validate says of it,
  in red ([SPEC.md](SPEC.md#relations)).

For a Discipline show **Pack** with its name and version linked to
[Disciplines](#disciplines) on Home. Follow with **Where it applies**
(the Pack's globs or `nowhere`), then **The project's own rule**
(Blueprints naming the Discipline with `practice`, or `none`). Add
**Descriptions** when one names a Check of the Discipline.

Each other record's name links to its page and can [open here](#opening).
An underlined Check slug goes straight to its place.

<a id="opening"></a>

## Opening

Not in the model: the contract adds this.

With the script, choosing a `▸` name opens an inset panel below
the record that named it. If loading fails, follow the original link.
On success, scroll the panel into view and focus its linked title
unless the reader moved focus elsewhere during loading. Include the
record's kind, `Close`, ID, drift, summary, text, Checks and margin.
Its margin can open further panels.

Allow one open record per margin and mark its name. Choosing another
replaces it. Choosing the same name closes it. `Close` closes that
panel and its descendants. Escape closes the innermost panel. Restore
focus to the name that opened the closed panel and scroll it into view.

Store the open record IDs in the address fragment, outermost first,
separated by `/`. Restore those panels on load. Leave `#check-<slug>`
to the browser. Without the script, follow the link to the record page.

<a id="disciplines"></a>

## Disciplines

From the model: M274, M329–339.

At `/#disciplines` show the total count and each Pack in project file
order. Give the Pack name and version at `/#pack-<name>`. Follow
`applies to` with the globs or `nowhere`. List the Disciplines in ID
order with linked titles and summaries. Pack names behave like folder
names, including folding.

Show validation findings for a copy in red under its Pack. List any
folder under `intent/discipline/` without an adoption last, by name,
with its validation findings. When there are no adoptions, show
`No Pack is adopted.`

<a id="gaps"></a>

## Gaps

From the model: M250, M252–253, M274.

Show [Gaps](currency.md#gaps) in command order. Give a count for each
group and `none` for an empty one. Link records to their pages.

1. **Code nobody explains** includes the command to start each item.
2. **Behaviors and Assurances with no Check** lists those records.
3. **Checks nothing applies** links to each Check and gives its reason
   (`none yet`, `not stated` or `test, but no test Description applies it`).
4. **Descriptions that relate to nothing** lists unconnected Descriptions.

Follow with [Drift](currency.md#drift), using the same conventions.
Under **Sources changed** list affected records and their changes.
Under **Never stamped** list records with sources and no stamp.

When Validate finds faults, add **Validate** and its **Faults** list at
`#faults`. Use the [notice](#every-page) counts. Show each diagnostic
as printed and link findings in record files to their records.

The footer identifies what remains unchecked, including record meaning,
Check strength and whether a declared reread took place.

<a id="review"></a>

## Review

From the model: M145–150, M251, M275–276.

Serve Review only on the local portal. Compare from `--base` when
given or the default change base otherwise. Use [Review's
order](currency.md#review).

1. Show Review's first line verbatim.
2. **Project file.** Show each change to the project file.
3. **Added.** Mark each record `added` in red. Show the kind, linked
   title, ID, Check slugs and relations as written.
4. **Removed.** Mark each record `removed` in red. Strike through the
   former title and show the ID and file at the base. Under `related
   from` show the current records that would relate to it.
5. **Changed.** Mark each record `changed` in red. Link its title and
   show its ID. Include all applicable changes.
   - Show moves and both versions of a changed title or summary.
   - Show added, removed and changed sections. For changed sections use
     Review's line diff. Strike through removed lines in red and mark
     added lines with a red rule.
   - Show Checks added, removed or changed. For each changed field,
     show the current value and place the earlier one behind `Before`.
   - When the context of an unchanged Check needs reconsideration, link
     the Check and name the affected section. For a move, give both
     sections. Keep the Check's unchanged fields out of the field diff.
   - Show added and removed relations as written. Mark `stamp rewritten`
     in blue. Link records under `read against it`, `related from` and
     `applied by`.
6. **Dangling references.** Print validation findings for lost targets.
7. **For a judge of each new or changed Check's strength.** Link every
   Check Review identifies, including those to reconsider, and give
   the command to prepare its review.

When Review refuses, the page gives its refusal as it prints it, and the
command that starts the portal with a base, `intent portal --base REV`.

Not judged: what each change means, and whether it is right: that is the
reader's to judge. Nothing records who judged.

<a id="changed-paths"></a>

## Changed paths

From the model: M212–224, M246, M271–281.

Served only, for a Check the project holds now. Give its ID, a link to
its place labelled `Current Check`, a link to [Review](#review) and one
to [Reports](#reports) for that ID. Read [the change](relations.md#change)
with the portal's base, as for Review. If Git cannot read it, give the
Library's refusal and what to do next. A refusal says nothing about which
paths changed.

Give the base and the two views a [judge](checks.md#judge-of-a-change)
gets, using the paths and reasons from
[Checks for a change](relations.md#checks-for-a-change).

1. **The change it bears on** lists only the paths that brought this Check,
   with why, including any matching folder rules. Give the focused Git
   command only when a path brought the Check. Distinguish an empty change
   from one that did not bring this Check.
2. **The whole change** lists all changed paths, even those outside the
   selection, and gives the Git command for the whole project.
3. **Untracked files** lists every untracked path in the change separately.
   Say to read these files as they are, since neither diff shows them.

Show each command as text that can be selected whole, keeping the quoting,
spacing and full base commit. The portal runs neither command, shows no file
contents and starts no report form.

Not checked: whether the change satisfies this Check.

<a id="reports"></a>

## Reports

From the model: M256, M275–276, M285–298, M302–307.

Serve Reports only on the local portal. Begin with
`Each report is one agent's account of its change, and nothing adds them up.`
Use the [Reports order](reports.md#reports). Link each kept name to its
report and include the time kept, path count, base or explicit scope
and revision. List unreadable reports with reasons in red. Count
unkept forms separately.

For a Check, restrict the list and Check warnings to that exact ID as
`intent reports --check` does. Link the ID to the current Check when
it still exists. Link each report name to its matching block. Say when
nothing matches.

A report's page opens with
`One agent's account of one change. Nothing here says that a Check passes.`
Give the [kept header](reports.md#kept-report) with the form's name and
version, when made and kept, revision, base or paths given, whether the
change read from Git held uncommitted work, paths, the change fingerprint
when made and, if different, when kept. Show the listed Check IDs and their
basis with the blocks.

On the list and the report's page, warn in red when the code moved after
the form was made. Separately, name the Checks whose basis changed between
making and keeping the form. These comparisons end at submission.
Repeat the code movement warning at each block, linking it to the
header so that readers arriving at a block see the warning.

Give the Check blocks in the order the agent wrote them. Match each to
the header by ID. For each Check give its ID, original claim and
basis fingerprint along with the agent's result, how
it was applied and the evidence. Show who judged only for a result
applied by judgment, as in [Reports](reports.md#reports). A listed Check whose block
is missing follows with `(not read)`. Label the separate link to the Check's
place `Current Check`. If it no longer exists, keep the ID and say so.
Give each list under Handing on after the blocks.

Keep results off record pages. Give no total across reports.

<a id="help"></a>

## Help

Not in the model: the contract adds this.

Explain the model's terms, each navigation link and the meaning of
each mark. In an export omit Review, Changed paths, Reports and the
marks specific to Review. Provide a standalone Help page. With the
script, `?` opens it over the current page.

<a id="outline"></a>

## Outline

Not in the model: the contract adds this.

With the script, `Outline` opens Home's sets over the page, with
Disciplines last. Mark the current record and open the folders that
contain it. Close on Escape, `Close` or a click outside. Without the
script, follow the link to Home.

<a id="search"></a>

## Search

From the model: M244.

With the script, rank the query using the Library's
[Search](relations.md#search) over titles, summaries, section prose
and Check Claims. Serve the ranking code at `/_/rank.mjs`.

List up to 12 records with kind, linked title, excerpt and the Checks
whose Claims match. When more match, end with `12 of <n> shown`. For an
exact ID put the record or Check first. For an exact code path put its
Description first or show `nothing explains <path>`. Enter follows the
first result or the one selected with the arrow keys. Escape clears
the field. Clicking outside the list leaves the query available on refocus.

If search cannot load, keep the query, say `Search unavailable.` and
offer `Browse Outline` to reach the sets on Home. Retry on the next edit.
Only a completed search can report that nothing matches.

<a id="markdown"></a>

## Markdown

Not in the model: the contract adds this.

Render headings, paragraphs, nested ordered and unordered lists, fenced
code, block quotes, tables and rules. Within a line render code, emphasis,
strong emphasis, links and autolinks.

Show raw HTML as text. Name images without loading them. Link HTTP and
HTTPS addresses directly. Resolve relative links to record files as
links to their pages. Show other links as text. Link known record and
Check IDs to their pages. Preserve unrecognized lines as written.

<a id="serving"></a>

## Serving

From the model: M271–272, M278–281.

`intent portal [DIR] [--port PORT] [--base REV]` finds the project from `DIR`,
or from the working directory, serves its portal on `127.0.0.1` at `PORT`,
or at a free port when `PORT` is absent or `0`, and prints:

```text
The portal of <name> is at http://127.0.0.1:<port>/
It reads the files at each request and writes nothing. Stop it with Ctrl-C.
```

Exit 0 when stopped. Refuse without writing or serving if there is no
project (`NO_PROJECT`), `DIR` is not a folder, `PORT` is not an integer
from 0 to 65535 (`ARGS`) or the port is in use (`PORT_IN_USE`).

- **It only reads.** Each request reads the project's files at that moment,
  without the index, so nothing under `intent/` is written. Only requests for
  Review and Changed paths read the change from Git. It answers `GET` and
  `HEAD`, and refuses every other method with 405.
- **It answers this machine only.** It listens on `127.0.0.1` alone and
  refuses with 403 a request whose `Host` is not `127.0.0.1`, `localhost` or
  `[::1]` with its port, or whose `Origin` is another site's.
- **Nothing runs but its own script.** Every answer carries a Content
  Security Policy that allows the portal's own stylesheet, script and modules,
  and requests to its own origin, and nothing else, with
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` and
  `Cache-Control: no-store`.

<a id="export"></a>

## Exporting

From the model: M271–272, M278–281.

`intent portal --export OUT [DIR]` writes the [exported pages](#addresses),
assets and a marker listing every exported file (`_/export.json`).
Print `Wrote the portal of <name> to <OUT>: <n> pages.` Exclude Review,
Changed paths, Reports, links to those pages and report contents. Read
neither the change nor reports. Write only inside `OUT`.

Use a new destination or one with a marker from a previous export.
For another export there, remove the files named in the marker before
writing the new files. Preserve every unrelated file. Check the
following refusals before writing.

| Code | Condition |
| --- | --- |
| `ARGS` | `--export` supplied with `--port` or `--base` |
| `EXPORT_PLACE` | `OUT` lies within `intent/` or a code root, or contains the project |
| `EXPORT_EXISTS` | The destination exists without an export marker |
| `EXPORT_CONFLICT` | An unrelated file would be overwritten |

<a id="limits"></a>

## What the portal does not do

From the model: M278–281, M360–364, M368–370.

The portal reads project data without changing it. It invokes Git
locally, runs no project code and fetches no external content. It
creates no records, relations or test ties. Readers see those after
someone writes them. Reports remain local. A report describes one
attempt and confers no standing on a Check.
