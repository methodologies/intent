# The Portal

The Portal reads the project from disk. A local session includes
change review and report history. A static export contains the
records, Gaps and Help. The [Portal contract](../../spec/portal.md)
defines the pages, addresses and navigation.

## Pages

| Address | Page | Holds | Exported |
| --- | --- | --- | --- |
| `/` | Home | Behaviors, Assurances and Blueprints by title and summary, Descriptions as a tree of the code, then Packs with their Disciplines and where they apply | yes |
| `/<layer>/<name>/` | A record | the record as written, its Checks in place and its relations both ways in the margin | yes |
| `/_/gaps/` | Gaps | what `intent gaps` lists, then Drift and any faults Validate finds | yes |
| `/_/review/` | [Review](#review) | what changed in intent since the base and what it affects | no |
| `/_/review/check/<check id>/` | [Changed paths](#changed-paths) | which paths brought a current Check, why, and what else changed | no |
| `/_/reports/` | [Reports](#reports) | the kept reports, newest first | no |
| `/_/reports/check/<check id>/` | Reports for one Check | reports listing that exact ID, each linked to its matching block | no |
| `/_/reports/<name>/` | A kept report | one agent's account of one change | no |
| `/_/help/` | Help | the words, the marks and how to move around | yes |

The strip across the top holds the project's name, which goes home, then
`Gaps` and, when served, `Review` and `Reports`. The Disciplines stand last
on Home at `/#disciplines`. The served address `/_/disciplines/` goes there.

A record's [address](../../spec/portal.md#addresses) comes from its ID.
`behavior:snoozed-reminder-comes-back-once` is at
`/behavior/snoozed-reminder-comes-back-once/`. A Check there has the
fragment `#check-<slug>`. On a kept report the fragment uses the full ID,
`#check-<check id>`, since two records can use the same slug.

Home lists Behaviors, Assurances and Blueprints under the folders they
sit in, each folder holding its folders then its records. The record's page
and search name the folder beside its kind, as `Behavior · reminders/snooze/`.
Moving a record to another folder leaves its address unchanged.

When served, each Check links to `Changed paths` and `Reports`. Both links
appear even when no path brought the Check and no report names it. Making
the record's page reads neither the change nor reports.

## The words on a page

| On a page | Means |
| --- | --- |
| `Behavior`, `Assurance`, `Blueprint`, `Description`, `Discipline` | a record of that layer |
| a path, such as `src/render.js` or `reminders/snooze/` | a file or a folder, as it is on disk |
| `serves`, `follows`, `keeps`, `bounded by`, `applies`, `practice`, `selects` | a relation from this record |
| `serves it`, `follows it`, `keeps it`, `bounded by it`, `applies it`, `practice it`, `selects it` | the same relation seen from the other record |
| `covers` | a path the Description covers |
| `placed above it` | a folder Description placed above the Description's place |
| `bounds the whole product` | an Assurance that applies to everything |
| `test: <file> "<name>"`, `judgment`, `none yet`, `test: none named yet`, `not stated` | how a Check is applied, as `intent fetch` prints it |
| `may be out of date` | a source changed or a Description was never read against its code |
| `no Check`, `nothing explains it` | a Behavior or Assurance with no Check, or a file no Description explains |
| `Not linked` | an unlinked line, with what Validate says of it |
| `Validate: 1 error, 2 warnings.` | a notice under the strip linking to every fault on Gaps |

Blue in the fixed-width face is what Intent says. Black is what the writer
wrote. Red marks what needs attention and always comes with its words.
When Validate finds an error, the notice adds
`The pages are made from what could be read.`

In the [margin](../../spec/portal.md#margin), `selects` gives the linked
Check slug and the glob relative to the folder. It neither covers a file
nor ties a test. `applies` gives the slug and test name. An inactive tie
shows its fault in red, including `APPLIES_KIND` when the Check does not
declare `test`. Beside a test in force, the [Check](../../spec/portal.md#record)
says when its Description has drifted or was never read against its code.

## Review

[Review](../../spec/portal.md#review) shows changes to the project file,
the records added, removed or changed, what each change affects and any
dangling references. In changed sections a removed line is struck through
and an added one ruled in red. `Before` gives the previous title, summary
or Check field.

`Reconsider` links to a Check whose fields stayed the same while its
record's title, summary or the prose of its own section changed. If the
Check moved, the page names both sections. As in
[`intent review`](commands.md#review), these Checks also go to a judge
of strength, except for those from Packs.

## Changed paths

[Changed paths](../../spec/portal.md#changed-paths) uses the same Git base
as Review. `The change it bears on` names the paths that brought this Check
and why, including matching folder rules. `The whole change` gives every
changed path in the project. Copy the Git command for the whole project
and, when a path brought the Check, the one for just those paths.
`Untracked files` lists what neither diff shows. The page runs neither
command, shows no file contents and starts no form.

An empty change and a change that did not bring the Check get different
answers. A Git refusal establishes neither. See
[Where the change starts](commands.md#where-the-change-starts).

## Reports

[Reports](../../spec/portal.md#reports) lists kept reports, identifies
unreadable ones and counts pending forms separately. From a Check, only
reports and Check warnings for that ID appear. A warning that the code
moved applies to the whole report.

The [report header](files.md#report-forms-and-kept-reports) identifies
the change. Each block gives the result, method and evidence. A judgment
also names the judge. If a listed block is missing, the page keeps its
ID and shows `(not read)` in place of a result.
The page gives the original claim and basis fingerprint beside each
result and warns if that basis changed between making and keeping the
form. Both comparisons end at submission.
`Handing on` follows the blocks.

`Current Check` goes to the record as it is now. If the Check is gone,
the report keeps its ID and says it is unavailable. No result appears
on a record's page and nothing adds results up.

## Moving around

- An underlined name goes to the page of what it names.
- A margin name starts as an underlined link. When `▸` appears, Enter
  opens the record below the one you are reading. Focus moves to its
  linked title unless you moved elsewhere while it loaded. If the panel
  cannot load, the browser follows the original link. Open another record
  from the margin to go deeper. `Close` or Escape returns you to the name that
  opened the panel. Escape closes the innermost panel first. The address
  ends in `#<id>/<id>` for two open panels. Following it restores both.
- On Home, a set of more than 40 items starts with every folder closed.
  Each shows `▸`, its name, how many it holds and each red mark with a count,
  as in `reminders/ 12 Behaviors no Check: 2`. Folders open and close in
  place, with or without the script. With the script a link to a place
  inside a closed folder opens the folders around it. A set of 40 items
  or fewer shows every folder open.
- `Outline` lays Home's sets over the page, the Disciplines last, with the
  folders around the record you are reading open. `?` lays Help over it.
- The search field ranks records by the words typed, as `intent search`
  does. An exact ID or code path puts the record, Check or Description
  first, or says that nothing explains the file. Use the arrow keys to
  choose a result and Enter to follow it. Escape clears the field.
- If search cannot load, the query stays in the field. Press Enter
  there to retry or follow `Browse Outline` to the sets on Home.
  `Nothing matches` means the search ran and found no matching record.
- One click selects an ID whole.

Every page is complete without the script. The script adds panels,
Outline and Help over the page, and search.

## Serving

[`intent portal [DIR] [--port PORT] [--base REV]`](../../spec/portal.md#serving)
listens on `127.0.0.1` only, at `PORT` or a free port, and prints its
address. It answers `GET` and `HEAD` and refuses other methods with 405.
A disallowed host or a request from another site gets 403. The Content
Security Policy allows the portal's own stylesheet, script, modules and
requests to its own origin.

Each request reads the project's files anew, without the index, and
writes nothing. Only Review and Changed paths read the change from Git.

## Exporting

[`intent portal --export OUT [DIR]`](../../spec/portal.md#export) writes
Home, records, Gaps and Help into `OUT` with the assets and a list of
files written, `_/export.json`. It reads neither the change nor reports.
Review, Changed paths, Reports and the links to them are absent. Links
are relative, so the folder works under any path. Serve it over HTTP.

Use a new folder or one with an earlier export's `_/export.json`.
Exporting again replaces the files the earlier export wrote and leaves
other files alone. A file in the way stops the export.

| Refusal | When |
| --- | --- |
| `EXPORT_PLACE` | `OUT` is inside `intent/` or a code root, or holds the project |
| `EXPORT_EXISTS` | `OUT` exists and holds no earlier export |
| `EXPORT_CONFLICT` | a file the earlier export did not write stands where a page would go |
| `ARGS` | `--port` or `--base` given beside `--export` |
