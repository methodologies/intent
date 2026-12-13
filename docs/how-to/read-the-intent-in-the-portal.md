# Read the intent in the portal

The Portal lets you inspect what the software should do and how it
works. You can follow a claim to the code it concerns or start with
a file an agent just changed. Serving the pages leaves the project
untouched.

This walkthrough uses [Reminders](../../examples/reminders/README.md).

## Start it

Run `intent portal` in the project, or give the project's folder.

```text
$ intent portal examples/reminders
The portal of reminders is at http://127.0.0.1:52341/
It reads the files at each request and writes nothing. Stop it with Ctrl-C.
```

Open the address it prints. It answers this machine only. Each page
reads the files when you open it, so reload to see an edit. Give
`--port PORT` to choose the port.

## Find a record

Start with a file to understand an implementation. Follow the
Descriptions tree on Home to the path. The file shows a Description
title or `nothing explains it`. Open the title and read what callers
rely on, including what happens on failure. Follow the margin links
to the intent behind it.

To start from an expectation, look under Behaviors for an outcome,
Assurances for a quality or Blueprints for a design choice. Home also
lists adopted Packs, their scope and their Disciplines.

When a set holds more than 40 items, its folders start closed. Each says
how many items it holds and what inside needs attention, as in
`no Check: 2`. `Outline` lays the same lists over any page.

Try `snooze` in the search field. For an exact match, type a record ID,
a Check ID or a code path such as `src/reminders/snooze.js`. Press Enter
to go to the first result. If you see **Search unavailable**, press
Enter to retry or use **Browse Outline**. Without scripting, follow
the underlined record names on Home and in the margin.

## Read a record

Read the section around a Check first. It says what the Check protects.
The Check says what would break it and how to tell. On the page of
*A snoozed reminder comes back once, ten minutes later*, the Check
`once-after-ten-minutes` says `test: tests/reminders/snooze.test.js "comes
back once"`, and `others-untouched` says `test: none named yet`, in red,
since no test file's Description applies it yet.

The margin shows the relations both ways. Under `bounded by`, open the
Assurance that limits the snooze Behavior. Under `serves it`, find the
Blueprint and the code that deliver it. Open `src/reminders/snooze.js`.
With panels enabled, focus moves to the linked title. In the panel's
margin, open the Blueprint under `follows`. Choose
`Close` or press Escape to get back to the name you chose. A panel's
title goes to its page. Copy the address to reopen the same panels.

Look at the verb beside a Check. `selects it` tells you which folder
rule brings it for a matching path. `applies it` names a test. If the
tie is marked in red, read why. A test tied to a judgment Check can
supply evidence, but someone still has to judge the change. If a named
test may be out of date, follow its file to the Description and see
what changed under it.

## Ask an agent for a change

Click a record or Check ID to select it. Give the agent the ID and
the change you want. For this walkthrough, suppose you decide that
unlocking the phone should end a snooze early. Ask the agent to revise
`behavior:snoozed-reminder-comes-back-once` and reload the page after
the edit.

## Judge a change

Open `Review` in the strip. It shows what changed in the intent and
what each change affects. A removed line is struck through and an added
one ruled in red. Open `Before` to compare the old and new wording of a
title, summary or Check field.

`Reconsider` means the words around a Check changed or the Check moved,
even though its fields stayed the same. Follow the link and reread the
section named, or both sections for a move. If unlocking after two
minutes now ends the snooze, an unchanged Check requiring ten minutes
would reject a permitted result. Point out the conflict for revision.

## See which paths brought a Check

From the Check on its record's page, open `Changed paths`. Under
`The change it bears on`, look for the paths that brought it and why.
Then look at `The whole change`, even when no path brought this Check.
For example, a new file might send a second notification. The page
distinguishes a change that missed the Check from no change at all.

Copy the Git command for the paths that brought the Check, when there
are any, and the one for the whole change. Ask the agent to examine both
diffs and read the files under `Untracked files`. Neither diff shows them.

If Git cannot find a starting commit, give one to both pages with
`intent portal --base REV`. For example, `intent portal --base HEAD`
shows uncommitted work. If the comparison failed, ask the agent to
restore access or inspect known paths with
[`intent checks --list PATH...`](../reference/commands.md#checks).

## Read what an agent found

Choose `Reports` beside the Check to see just the kept reports naming
its ID. Open a report to go straight to that Check's result. Read
`Original claim` alongside what the agent observed and who judged.
`Current Check` goes to the record as it reads now, if the Check still
exists.

A code movement warning means the change differed between preparation
and submission. Check which version the evidence covers. A warning
about the Check's basis means its words, its record's
meaning, its section, its method or the tests tied to it changed between
making and keeping the form. Both comparisons end at submission.
If the list marks a file `could not read`, its results are unavailable.
The other reports remain readable.

Read `Handing on` for a test to tie to a Check or something the agent
found missing, wrong or unclear. `Reports` in the strip lists all kept
reports. Each is one agent's account. Nothing adds them up.

## See the work nobody has done

`Gaps` lists unexplained files, Behaviors and Assurances with no
Checks, Checks awaiting methods or named tests, and unconnected
Descriptions. Under `Drift`, look for records with changed sources
and those nobody has stamped.

A red notice such as `Validate: 1 error, 0 warnings.` under the strip
goes to the faults on Gaps. Ask an agent to fix the broken lines. Until
then, a page may show only the parts Intent could read.

## Publish it

```sh
intent portal --export ../reminders-site examples/reminders
```

Serve the folder over HTTP. Review, Changed paths and Reports stay on
your machine. Export again to the same folder to replace the pages. If
a file is in the way, choose a fresh folder outside the code roots and
`intent/`.

See [The portal](../reference/portal.md) for what each page holds, and
[portal.md](../../spec/portal.md) for the rules.
