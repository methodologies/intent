# Using intent

Use the project's intent to understand the software you are changing.
Find the outcomes and agreements at risk. After the edit, apply the
Checks for the actual change and record what you observed. Intent
selects the Checks and verifies the form of your report. You run the
tests and obtain the judgments.

`intent guide using` prints this page. If your task also includes
capturing what you built, finish assessing the change against the
existing records first. Then use [`intent guide`](OPERATING.md) to
write or update the account while the reasoning is fresh.

## Commands for a change

| When | Run | You get |
| --- | --- | --- |
| Before editing | `intent fetch <task words> <paths>` | The records in reach and why each arrived. |
| To inspect the work without starting a form | `intent checks --list` | Changed paths, selected Checks, reasons and methods. Give paths to try a possible change. |
| Ready to apply the Checks | `intent checks` | The same selection and, for a change with paths, a fresh form. |
| With the form filled | `intent report <form>` | A final account or a specific reason it could not be kept. |

For a question about the product, Fetch may be all you need. Through
an MCP host the tools take the same names. For the listing set `list`
to `true` on `checks`. Use `judge` separately.

## Find the intent behind the code

Run Fetch at the root of the project. Give it paths you expect to
touch, words from the task or both.

```text
intent fetch snooze src/reminders/snooze.js
```

Name the files, where you know them. A file may be one that does not exist
yet. For a folder, Fetch starts with the Descriptions placed there
or above it. It also matches folder rules against the code files
below it. Name an individual file when you need its own Description.

The records live in `intent/` as Markdown. The opening lists the
selected records by layer, gives a reason for each and shows their
selected Checks. Start with the case you need to preserve and read
across the layers.

| Layer | What to take into the change |
| --- | --- |
| Descriptions | The paths to trace, the order of effects and the callers that depend on them. Verify these against the code. |
| Behaviors | What people or other systems expect to observe and what must stay unchanged. |
| Assurances | The conditions, limits and exceptions for each quality the software must preserve. |
| Blueprints | Which designs the project has agreed to keep and which shortcuts would violate the agreement. |
| Disciplines | The adopted practices, their scope and the exceptions they allow. |

A Check marked `(named or matched)` in the list is one that your words or an
ID you gave point at, or that a test file you gave is linked to.
The complete text of a record can include other Checks for context.
Use the listing for the actual change to see which ones need results.

Read the end of the answer before you edit.

- `May be out of date:` identifies records to compare with their
  changed sources.
- `Not covered:` can name a file with no explanation. Check folder
  rules, whole-product Assurances and Packs that can still reach it.
- `Not searched:` identifies limits on the search. Fetch matches words
  in titles, summaries and Check Claims. Try `intent search WORDS` for
  details in section prose. Try other terms a maintainer would use.
- If Fetch reaches its size limit, follow the command it prints for
  the remaining records. It names every match in the opening list
  and includes whole-product Assurances in full.

If a requirement conflicts with the task, show the person what each
alternative would do. Leave the disputed part open until they decide.

### Follow the case through the records

Suppose a new sync job imports reminders. It may have no Description
yet. Try `intent checks --list src/reminders/sync.js` from the root
of Reminders. The `selects` line in the folder brings the sender
Check. The Pack brings the rule about lost store errors. A folder
rule can add one Check without every other Check in its record.

Open `intent read blueprint:only-scheduler-fires-reminders:no-second-sender`.
Read **Decision**, then the connections. A screen or sync job can
queue work. Only the scheduler can send for a due entry. Getting one
alert at the right time could still break that agreement. The
Behavior supplies the delivery outcome, the Assurance says when the
promise begins, and the Descriptions tell you where to look for
sends and writes. If the sync job changes who gets alerted, read the
relevant Behavior too. A missing route is worth handing on.

## Keep track of what you learn

- Look up each new path with `intent fetch PATH`. Open a particular
  record or Check with `intent read ID`. Follow the code far enough
  to see what callers can observe, including what survives an error.
- Preserve the agreed structure. A correct alert can still come from
  a sender the Blueprint rules out.
- Keep record and Check IDs out of code, comments, tests and filenames.
  Intent links to code through Descriptions.
- Note any mismatch between the code and a Description, including one
  your change introduces. Keep the path, the reason for the change
  and what another caller needs to know for the handoff.

## Select Checks for the actual change

```text
intent checks
```

Intent reads what changed since your branch left the default branch,
including uncommitted work. On the default branch it reads uncommitted
work. Check the base and the list of changed files against the work
you meant to submit. Include new files and both names of a move. If
you supplied paths, they replace Git discovery and `--base` has no
effect. A folder expands to its current code files. Name a deleted
file explicitly when needed. If a directory now occupies the old
file's path, use Git discovery to retain the deletion.

Read the reason and the protected section under each Check. A
`covers` link to a deleted file can disappear from the walk. Look for
`COVERS_MISSING` and any possible Checks outside the selection. Inspect
what went missing and hand on the broken connection. Do not add result
blocks of your own. A link to a test can also bring the other Checks
in the same record. It names a test for its own target alone.

Each run of plain `intent checks` for a change with paths makes a
fresh form, even with zero Checks. It names pending forms for the
same start and leaves their answers alone. Matching starts do not
establish that the files or Checks are unchanged. For another look
use `--list`. To resume, open the intended pending form by name.

## Apply each Check

**Test.** Use the project's runner and note
what the test observed. Read the assertions, especially when the
test's Description may be out of date. Try a plausible mistake in a
disposable copy when you need to know whether the test could see it.
For a ten-minute snooze, jumping straight from minute eight to minute
ten can make a nine-minute timer appear right. A tick just before
minute ten tells the two apart.

An inactive test link leaves the declared method in force. For a Check
that states `test` with none named, find or write one that decides the
whole claim. Take expected results from the record. Report a missing
test as `not applied`. If you found only partial evidence, say exactly
what you attempted and what it leaves open.

If you add a test, include its file when you ask for Checks again.
An explicit list of paths stays fixed in the form. Before reporting
further edits, start a fresh form for the complete change and reassess
the results against that version.

**Judgment.** Use the printed `intent checks --judge
<check id>` command with the same paths or base. Give another reader
the material it prints and the real change. The first set of paths
explains selection. Examine **The whole change** too. Run the diff
commands from the answer, read untracked files directly and trace
callers outside the diff when needed. If you supplied paths, provide
the actual before and after for them yourself. A summary of what you
intended cannot decide what the code does. If no other judge is
available, disclose any self-judgment as the form directs.

**None yet.** A Check marked `none yet` still tells you what to
protect. Record it as `not applied` with `nothing` under **Applied by**.

### Choose the result the evidence supports

| Result | Means |
| --- | --- |
| `held` | You established the claim for the case you examined. |
| `failed` | You observed a failure the Check names. |
| `did not decide` | You tried the Check and lack evidence needed to decide. |
| `not applied` | You skipped the Check or could not start it. Give the reason. |

If a test could not start, report `not applied` and `nothing`. If it
ran but missed the timestamp needed to decide timeliness, report
`did not decide`. If it already captured a forbidden repeat, report
`failed` even without the timestamp. Say what you saw and what is
still unknown.

A shared file can select many Checks. Examine each in turn. If the
change never reached a case, identify that case and give the reason
for skipping it. A single answer copied across all the remaining
Checks would leave the next reader guessing which ones you considered.

### Respond to a failure

If your implementation is wrong, fix it and reassess the complete
change. If the Check asks more or less than its record, apply it as
written and report the discrepancy separately. If the expectation
itself is in doubt, show the person the case that exposed it.

Keep the records and Checks intact during assessment. Changing an
expectation to fit the implementation would hide a finding the project
needs to see.

## Record the evidence

Fill the named form and preserve its header. Give one result for
each Check it lists. The Check's Evidence describes a way to find
out. The report's Evidence says what happened this time.

- **Result.** Use one of the four values above.
- **Applied by.** Give the test as `<test file> "<test name>"`. For a
  judgment, write `judgment`. For `not applied`, write `nothing`.
- **Evidence.** Name the case and the command or reasoning. State the
  observation that decided it, the missing observation or the reason
  you skipped the Check. Give enough detail to repeat the work. “The
  store refused the write. On reopening, A remained and B was absent”
  tells the reader which failure the test exercised and what survived.
- **Judged by.** For judgment, name the person or agent who decided.
  If you judged alone, write `the author; no other judge`. Use `-`
  for a test or an unapplied Check.

Fill both lists under **Handing on**. Use one item per line, or
`- none` for an empty list.

- **Tests that apply Checks.** Each test you found or wrote that, alone,
  decides a whole Check, as `<check id>, <test file> "<test name>"`. A test
  that decides part of a Check belongs on the next list, with what
  it leaves out. A whole test can name a current Check outside this
  change without adding it to the results.
- **Intent that looked missing, wrong or unclear.** Name an open
  expectation, an inaccurate Description, code with no explanation
  or a Check that would have let a mistake through. Include any
  missing connection you found. Give one item per finding with the
  record, Check or path it concerns.

Run `intent report <form>`. Correct field errors in the same form. For
`FORM_HEADER` or `FORM_CHECKS_CHANGED`, run `intent checks` again on
the complete change and apply the Checks afresh. Leave the header as
Intent wrote it.

With the same IDs, Intent keeps a complete report and warns separately
about code movement and changes to each [Check's basis](reports.md#basis).
Read the evidence against the original Claim. Both comparisons end at
submission. Later edits require fresh evidence.

The file under `intent/.reports/kept/` is final. Its source stays in
`intent/.reports/` so a save from an open editor cannot disappear.
Only names without a kept counterpart are pending. Let a save finish
before submitting. After a late correction, compare the source and the
kept report. Use a fresh form to record a new examination.

## Leave a useful account of the implementation

The report stays in this checkout. Tell the person what changed,
which expectations you examined and what still needs attention.
Identify any Check you expected to see but missed. Its absence from
the form can hide a missing relation or an omitted path.

If your task includes maintaining intent, use [`intent guide`](OPERATING.md)
and `intent guide writing` now. Reopen the implementation and the
handoff. Update the Description with the path from caller to effect,
the reason for the design and any dependency a later edit must take
into account. Check each named test against the whole claim before
adding a tie. Keep the result of this run in the report.

If the code already existed before the first records, start from the
same path through the code. Say where the reason for a choice is unknown. Give
the person the observable consequences of any choice that still needs
their decision.

## When a command refuses

Read the code and next step in a refusal. Distinguish a failure to
read a change from an empty change.

- If Git cannot find the start, give `intent checks --base <rev>`.
  Outside Git or in an ignored project, use `intent checks <path>...`.
  For `CHANGE_READ`, restore access to the index or files. Explicit
  paths can replace discovery. A form still needs readable changed files.
- For field errors correct the named lines and retry the same form.
  `FORM_CHECKS_CHANGED` needs a fresh selection and fresh answers.
- For `FORM_EDITED`, read the latest saved answers before retrying.
  For `FORM_WRITE`, check space and write access. With `FORM_KEPT`,
  inspect the existing final account. A later edit cannot replace it.

## State the limits

Intent checks that the report accounts for the selection. It cannot
establish whether you read the records, ran the test, chose a test
that decides the whole claim or obtained an independent judgment.
Give the next reader the evidence, the judge's identity and the
limits of the work.

## Where the exact rules are

| For | Read |
| --- | --- |
| what Fetch takes and gives, and how records are reached from a path | [relations.md](relations.md#fetch) |
| how Intent reads your change from Git | [relations.md](relations.md#change) |
| the list of Checks for a change, and what a judge is given | [relations.md](relations.md#checks-for-a-change), [checks.md](checks.md#judge-of-a-change) |
| the report form, how a filled form is read, and the kept report | [reports.md](reports.md#form) |
| every refusal and its code | [project.md](project.md#outcomes) |
| each command's arguments and options | `intent <command> --help` |
