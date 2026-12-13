# Intent

Intent connects what people expect from software to the Checks an agent
applies when changing it. A person decides the outcome. An agent records
it, relates it to the code and derives a Check that can expose a plausible
mistake. Another reader challenges the Check. The agent changing the code
applies it and reports what happened.

Each change can teach the next author something. A missed failure can
reveal an incomplete decision, an observation that missed the error or
a Check that never reached the agent who needed it.

## Who decides

People decide what the software should do and whether a record captures
their decision. Agents write the records, derive Checks and apply them.
Intent checks structure, follows written links and compares files.
People and agents judge the meaning of a record and the evidence for a
change.

- Intent follows explicit relations. It checks that each link resolves
  and gives the reasons for selecting each record. It never infers a
  connection from proximity or a guess about meaning.
- A report describes one attempt to apply Checks to a
  change. Intent runs no Checks. It keeps each account separately,
  without combining results into a verdict.
- Intent refers to code. Project code never refers to Intent.
- An answer identifies what Intent left unexamined.

## The record

The project keeps its records as searchable Markdown files under
`intent/` in Git. Choose the layer by identifying who or what can
settle the claim and what would cause it to change.

**Behavior** (`behavior/`) describes one outcome for a person or another
system. State the conditions, what the recipient can observe from
outside the code and what must never accompany the outcome. Separate
decisions from open questions. An agent writes from what a person
says. The person judges the record as the product changes.

**Assurance** (`assurance/`) specifies one quality of the software,
such as performance, reliability, security, privacy, accessibility,
compatibility or compliance. Identify its conditions, limits and scope.
It applies to the related Behaviors or to the whole product. A person
sets the expectation and judges the agent's account of it. Revisit it
when a target, risk or rule changes.

**Blueprint** (`blueprint/`) records one agreement about structure.
An agent identifies the decision people made, what it serves, which
alternatives they rejected and what cost they accepted. Identify any
missing part of the decision. Revisit it when the design changes.

**Description** (`description/`) explains how a unit of code works.
An agent reads the code and describes how inputs become outcomes, what
callers rely on and, where known, why the code has this shape. Update
it when the code changes, even when the implementation conflicts with
an intended outcome.

**Discipline** (`discipline/<pack>/`) states a practice, when it applies,
how to follow it and when to set it aside. Pack authors maintain the
practice independently of the project. The project adopts an exact copy
of a release and updates it by adopting another release.

Every record has an ID, a title that states its point, a summary and prose
sections with headings chosen by the author.
Intent generates the ID at creation from the title or, for a
Description, the code path. The ID stays fixed because relations,
stamps and reports refer to it even after the title changes.

Two sections have a defined form. **Relations** lists connections from the
record. **Read against** identifies the sources as they stood when the
author last compared them with the record.

A Description mirrors the path of the code it explains. A file at
`<path>` has its Description at `intent/description/<path>.md`. A folder
uses `intent/description/<path>/README.md`. Placement connects the
Description to its file. A Description can also name files it covers.
A folder Description explains only those files it covers by name.

Records on the main branch are in force. A branch holds draft work.
Git keeps the history. Records carry no separate status.

Git ignores the derived **index** and the **reports**. Intent builds
the index to speed up reads. Deleting either the index or a report
leaves the meaning of every record intact.

## Checks

A Check makes one claim about the software that an observation can
refute. Write it inside the section that supplies its meaning, in any
layer. Someone changing the decision can then see the Check it warrants.
A Check's ID combines the record ID with a slug chosen by the writer.
A different slug identifies a different Check.

| Part | Meaning | Required by form |
| --- | --- | --- |
| Claim | One statement that is true or false of the software | Yes |
| Holds when | What establishes the claim and where each expected result comes from. Use the record, a calculation by hand or a trusted reference independent of the code under review. | No |
| Fails when | The mistakes the Check must catch | Yes |
| Evidence | What to do, where to observe the result and what to compare | No |
| Limits | What holding leaves unexamined | No |
| Applied by | `test`, `judgment` or `none yet` | Yes |

Every demand in a Check must already follow from its record. Intent
checks the form. Filled fields alone cannot establish the strength of
the Check. Another reader looks for an error that could pass, a permitted
implementation that would fail and the observation that separates them.

| Applied by | Who decides | What the project records |
| --- | --- | --- |
| `test` | The agent changing code runs the project's test. Use this method whenever a test could decide the claim, even before one exists. | An `applies` line in the test file's Description names the Check and a test that decides the whole claim. The tie is in force only while the Check declares `test` and the test name occurs in that file. A conflicting tie leaves judgment in place. |
| `judgment` | A reader other than the author examines the Check, its record and the change. | No test tie applies. Name the judge in the report. Disclose any judgment made by the author alone. |
| `none yet` | No available method decides the claim. | Keep selecting the Check for relevant changes. Report it as `not applied`. |

In a report, each selected Check has one result with evidence or a reason.
The four results are **held**, **failed**, **did not decide** and
**not applied**. Missing evidence cannot establish that a Check held.

## Deriving a Check across layers

Start with one case a change could get wrong. Read the section that
owns the decision and the records linked to it in both directions.
Follow each connection far enough to answer a specific question.

| Layer | Information it contributes |
| --- | --- |
| Behavior | The recipient, event, expected outcome, timing, forbidden side effects and open cases |
| Assurance | The conditions, measure, boundary and exceptions that define the quality required |
| Blueprint | Who may act, by which route and which shortcuts the agreement rules out |
| Description | Where the case enters the code, what persists, what callers can see and which tests expose a failure |
| Discipline | The scope of a practice, the mistake it prevents and the facts that justify an exception |

Suppose the app confirms a reminder and the process dies immediately.
The Behavior supplies the expected delivery. The Assurance says when
protection starts. A Blueprint reserves sending for the scheduler.
Descriptions identify the write and the point where a test can interrupt
the process. A Discipline governs how a write failure reaches a caller.

A send for the confirmed ID on restart after its due time can establish
survival for that case.
The same send could come from a screen that bypassed the scheduler.
Check the sender separately. A failed write also needs a separate case.

Read shows the connections beside the record and identifies the section
a Check protects. A related record can explain an observation or expose
a conflict. Each demand still needs a basis in the Check's own record.
Show disagreements to the person who can resolve them. Reconsider a
Check when its section changes or it moves between sections, even when
every field stays the same.

## Relations

The author who knows a connection writes it once. Intent reads it in
both directions. For example, a new module's Description can name the
Behavior it serves without a second edit to the Behavior.

| Line | Written in | Meaning |
| --- | --- | --- |
| `serves <behavior>` | Description or Blueprint | This code or structure delivers that outcome. |
| `follows <blueprint>` | Description | This code follows the structural agreement. |
| `keeps <assurance>` | Description or Blueprint | This code or structure meets the Assurance. |
| `bounded by <assurance>` | Behavior | That Assurance applies to this Behavior. |
| `bounds <behavior>` | Assurance | The same connection written from the Assurance. Choose one direction. |
| `bounds the whole product` | Assurance | This Assurance applies across the project. |
| `covers <path>` | Description | This file also belongs to the unit the Description explains. |
| `applies <check>, "<test name>"` | Description of a test file | The named test in this file decides the whole Check. |
| `practice <discipline>` | Blueprint | This Blueprint states the project's rule for that practice. |
| `selects <check> for <glob>` | Folder Description | A matching path under the folder selects this Check, even for a new file. |

A **linked** relation has a valid form, a writer in a permitted layer
and, for a line naming a target, an existing target of the right kind.
Intent follows linked relations only.
Validate reports a broken relation with its location. Read and Review
still show the relation as written. A Discipline declares no relations.
The project file specifies where its Pack applies.

## What bears on a change

Fetch and Checks for a change use the same walk. Fetch can start with
paths, IDs and words together. For a change, use the supplied paths or
read the change from Git, including uncommitted work.

| Input | Starting records |
| --- | --- |
| Code path | The Description placed there, Descriptions covering the path, ancestor folder Descriptions and Disciplines from each matching Pack |
| Record file | The record in that file |
| ID | The named record or the record containing the named Check |
| Words | Records matching the words in titles, summaries or Check claims. Matching is lexical. The answer identifies the limits of that search. |

Follow linked relations from a Description to the Behaviors it serves,
Blueprints it follows, Assurances it keeps and records whose Checks it
names with `applies`. From a Blueprint, follow its Behaviors, Assurances
and named practices. From a Behavior, follow its Assurances.
From records named or matched directly and Disciplines reached through
Packs, take the single reverse step defined in the [walk](relations.md#walk).
Include every whole-product Assurance whenever the walk receives a
path, ID or word.

Give each record's reasons for inclusion. Sharing a folder
establishes no relation between two files.

Fetch names the selected records, reasons and Checks before giving
records in full. Readers can see what remains even when the first answer
reaches its bound. Give whole-product Assurances in full and order the
other records by how directly they relate to the request.
Identify records that may be stale, paths with no explanation and
limits of the search.

## Where a Check must reach

New code can break an existing agreement. A folder Description can
select a single Check for a matching path. Include the record needed
to interpret that Check. This route stops there. It neither selects
sibling Checks nor follows other links from that record. It establishes
neither file coverage nor a test tie. An ordinary route to the same
record still selects all its Checks. List each Check once.

Show missing coverage and unresolved references where they affect the
change. Distinguish possible former coverage from a current link.
Refuse an unreadable change. An empty change requires a successful read.
Let an agent inspect selection without creating a form. Identify changes
affecting Descriptions of the named tests. Give a judge the whole change
alongside the paths that selected the Check.

## The work, and the operations that serve it

**Changing code.** Before editing, the agent retrieves the decisions
and context for the task. Afterward it finds the Checks for the actual
change, runs tests and obtains judgment from another reader. It reports
each result, including inconclusive and skipped applications, and hands
findings to the person or agent maintaining the records. The author
leaves the records intact so the change faces the original demands.

**Working on intent.** The agent turns people's decisions into records
and Checks and keeps them accurate as the project evolves. Intent
generates IDs, places records, validates files, lists gaps, detects
changed sources and follows moved code. The agent writes the meaning.
The person who decides the outcome reviews the exact changes.

| Operation | Answer | Writes | Used for |
| --- | --- | --- | --- |
| Fetch | Selected records, reasons and Checks for paths, IDs, words or a change, then full records and limits | Nothing | Both |
| Search | Ranked records and Checks matching words, with IDs and excerpts | Nothing | Both |
| Read | Full records or Checks, incoming and outgoing relations and material for reviewing Check strength | Nothing | Both |
| Checks for a change | Selected Checks, reasons, application methods and evidence gaps. A judge gets the relevant paths and the full change. | A fresh form unless listing or preparing a judgment | Code |
| Report | Whether a filled form accounts for the exact selection on this change, with reasons for any refusal | A final report on acceptance | Code |
| Start | The project folder and unexplained code | `intent/` and project settings | Intent |
| Create | The new record's ID, location and initial sections | The record file | Intent |
| Validate | Detected faults with codes, paths and line numbers | Nothing | Intent |
| Review | Changes since a base by record and section, their effects and the material for judging new and revised Checks | Nothing | Intent |
| Gaps | Unexplained files, Behaviors and Assurances without Checks, Checks awaiting application methods or tests, and unconnected Descriptions | Nothing | Intent |
| Drift | Records with changed sources and what changed since the last reading | Nothing | Intent |
| Stamp | Sources recorded for each reread | Current source stamps in the record | Intent |
| Follow | Resolved and unresolved moves after code moves | Moved Descriptions and updated paths | Intent |
| Reports | Individual accounts matching a Check, record, path or date | Nothing | Intent |
| Adopt | The Pack and its scope, changes on update and project records naming changed Disciplines | The exact copy and project settings | Intent |
| Guide | An agent guide, a Base page, the model or a contract | Nothing | Both |

The table lists writes to project data. Operations can also refresh
the derived index. Each operation has a command and a corresponding
MCP tool. The two interfaces accept the same inputs and return the
same answer.

Each answer explains its contents, the next action and the limits of
the examination. A broken record leaves the rest of the project readable.
Intent builds the answer from what it could read and names what it missed.

## The portal

The portal serves a project on the reader's machine. A reader can also
export static pages for publication. Each record appears as written,
with its Checks in place and its relations in both directions.
Home lists adopted Packs and Disciplines. Gaps identifies missing work.
The served portal also shows Review against a base, Changed paths for
each Check and Reports. Each kept report is one agent's account.

The portal leaves the project intact. A person asks an agent to change
the records and reads the result in the portal. Pages assign no verdict.
Each page names what it leaves unchecked. A separate command serves
or exports the pages. The portal has no corresponding MCP tool.

## Reports

A report describes how one agent applied the Checks to one change.
A fresh form identifies the change and the selected Checks. Preparing
it preserves earlier work. For each Check, record the result, method,
evidence and who judged. Under **Handing on**, identify each test that
decides an entire Check and any missing, inaccurate or unclear intent.
This gives the next author evidence to follow back to the records.

Report requires exactly the Check IDs selected for the change at
submission. A different set requires a fresh form. With the same IDs,
distinguish code movement from changes to the Checks since preparation.
Intent cannot establish whether a test ran or who judged. A kept report
is final and Git ignores it. Keep results out of answers about records.
Agents maintaining intent read the reports and examine each handoff
before changing a record or connecting a test.

## What a report can establish

Each form identifies the original Claim and basis of every Check.
Compare the Check's terms, section, owning record's meaning and active
tests at submission with those at preparation. Show differences when
keeping and reading the report. Reject a form or report that lacks this
basis. A result describes the attempt. It gives no standing to the
current Check, its test or the product.

## What a record was read against

A stamp identifies the sources at the last reading. These include
the code a record explains, records its relations name and, for
Descriptions with `applies` or `selects`, the named Checks. A record's
own meaning excludes its Checks and relations. A Check has its own
hash. Keeping the two separate distinguishes a changed Check from
changed prose in the record.

Drift compares the stamps with current files, including uncommitted work.
Stamp records the author's declaration of a reread. Both answers say
that Intent cannot verify the reread. When sources change, Fetch, Read,
Checks for a change and Review mark the record as potentially out of
date until its author rereads and stamps it.

When code moves, Follow uses Git to move Descriptions and update paths
for moves it can resolve.

## Packs

A Pack is a named, versioned set of Disciplines released independently
of a project. Adopt copies the release byte for byte to
`intent/discipline/<pack>/`. The project file records
the Pack name, version, fingerprint of the release files and
the paths where it applies. Every matching change selects the
Pack's Disciplines and their Checks.

Preserve the adopted copy. Validate reports differences from the release.
Write a project's own rule in a Blueprint, name the Discipline there
with `practice` and put the project's Check in that Blueprint. The
project can then adopt another release without losing its own decision.

## The folder

```text
intent/
  intent.json                 project name, code roots, adopted Packs and where each applies
  behavior/                   Behaviors
  assurance/                  Assurances
  blueprint/                  Blueprints
  description/<code mirror>/  Descriptions at paths matching the code
  discipline/<pack>/          each Pack's Disciplines as released
  .index/                     derived from the files above and ignored by Git
  .reports/                   report forms and kept reports, ignored by Git
```

Intent stores project records and settings as Markdown and JSON in the
repository. It uses local files and Git for comparisons.

## What Intent cannot know

People judge whether a record captures the intended outcome. A reader
examines whether a relation is true, a Check exposes a mistake or a test
still decides the entire claim. Only the participants can attest to a
report, the judge's identity and a declared reread. Intent's answers
identify where those judgments remain.

## What Intent does not do

Intent runs no project code or tests, applies no Checks and retrieves
nothing over the network. It creates no verdict or record status and
writes no record's meaning. Project code contains no Intent references.

## Contracts

The contracts specify exact behavior. In a contract, `M<n>` refers to
line `n` of this model. Each contract identifies the rules it adds.

| Contract | Scope |
| --- | --- |
| [Project](project.md) | Project layout, settings, code roots, paths, text, shared outcomes and diagnostics |
| [Records](records.md) | File structure, IDs, placement, creation and coverage |
| [Checks](checks.md) | Fields, identity, hashes, test ties and judgment |
| [Relations](relations.md) | Authored links, the change, selection order, reasons, word matching, Fetch, Search, Read and Checks for a change |
| [Reports](reports.md) | Forms, results, submission and reading kept accounts |
| [Currency](currency.md) | Source stamps, Drift, Stamp, Follow, Gaps and Review |
| [Packs](packs.md) | Releases, adoption, scope and project rules |
| [Presentation](presentation.md) | Commands, exit codes, answer structure and limits, Guide and MCP |
| [Portal](portal.md) | Pages, navigation, labels, addresses, serving and export |
