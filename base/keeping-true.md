# Keeping intent true

A gap points to missing information. A changed source calls for a
reread. A report tells you what someone tried on one change. A mistake
that got through gives you a case to follow from the expectation to
the implementation and back.

Find the first place the two accounts diverged. [The principles](principles.md)
explain who can settle each kind of disagreement.

## Read the gaps

`intent gaps` lists four kinds of missing information.

- Code files with no explanation.
- Behaviors and Assurances with no readable Check.
- Checks with no valid method, `none yet` or `test` without an active tie.
- Descriptions with no linked `serves`, `follows`, `keeps`, `selects`
  or `applies` relation. A `covers` line alone leaves this gap open.

Decide with the person which gaps matter first. A false link gives
every later agent a reason to trust the wrong record.

| The gap | The wrong way to close it | The right way |
| --- | --- | --- |
| A Behavior has no Check. | Write a Check that restates the Behavior and cannot fail. | Derive one where a mistake is likely, or leave the gap showing. |
| A Check has no test. | Tie it to the nearest test. | Read the test. Tie it only if that one test decides the whole claim. |
| A Description relates to nothing. | Add a `serves` line to the most plausible Behavior. | Read the code and find what it is for. If nothing fits, ask the person what the code is for. |
| Code has no Description. | Write one from the file name. | Read the code. Write what it does, and say where the reason for its shape is not known. |

Some records need no Check. Another record's Check may already catch
the mistake, or no plausible change would violate the claim. A Behavior
or Assurance with no readable Check stays on the list. Put the reason
in the record so the next reader can reconsider it as the code changes.

## What changed under a record

A stamp records the sources an author last compared with a record.
These include a file a Description explains, its `covers` targets,
the records its relations name and the Checks named by `applies` or
`selects`. `intent drift` compares the stamp with the working tree,
including uncommitted edits.

The comparison depends on what the record names. A link to a Behavior
tracks its prose. A change confined to a Check in that Behavior leaves
the prose unchanged. A test Description that names the Check directly
can show drift even when the record linked to the Behavior shows none.

If code moved, run `intent follow` first. Review the Descriptions it
moved, the `covers` and stamp paths it updated and the moves it left
unresolved. Settle those by inspecting the files and their Git history.

1. Read what changed. For code, read the diff. For a record, find
   the section or Check that changed.
2. Compare the whole record with its current sources. Reconsider each
   Check and the observations needed to apply it.
3. Correct a Description that misstates the code. If a Behavior or an
   Assurance conflicts with the code, show the difference to the
   person who can decide what should change.
4. Run `intent stamp ID` only after the comparison. If you cannot
   verify or correct the record, tell the person and leave the existing
   stamp alone.

Intent writes the stamp. Once it matches, later readers lose the
warning about those sources. Nothing in the stamp establishes that
the reread happened.

## What the agents writing code reported

`intent reports` finds kept reports by Check, record, path or date.
Each is one account of one change. Three earlier reports saying
`held` cannot establish what the code does today.

In the checkout where the agent worked, use `intent reports --since
YYYY-MM-DD`. Read the end of each report first. That is where the
agent handed on what it learned. A Check filter can miss a test the
agent discovered for a Check outside that change.

**A test that applies a Check.** Read the named test. If it decides
the whole claim, use its exact name in an `applies` line in the test
file's Description. If it decides only part, explain what it misses in
that Description and leave the tie out. Several partial tests can
leave each other’s omissions hard to see. Split the Check only where
the parts are claims in their own right.

**Missing, wrong or unclear intent.** Compare each finding with the
code and the record. Correct an inaccurate Description. Strengthen a
Check that would admit a forbidden result and ask another reader to
challenge it. Bring an open product decision to the person with the
case the agent encountered.

**Results.** Read the evidence beside the result. A kept report can
describe a failed attempt. Find out what happened to the change before
concluding that a failure shipped. If the same Check keeps coming back
without a decision, follow the reason. For `not applied`, the agent
may have lacked a runner or found that the change never reached the
case. For `did not decide`, find the observation the attempt lacked.

**The claim at the time.** Read the original claim beside the result.
The code can move while the Check stays put. A Check can also change
its Evidence, section or named test while keeping its ID. Look for
separate warnings about the code and the Check's [basis](../spec/reports.md#basis).
Both comparisons end at submission. Read the current Check before
deciding which observations still apply.

Suppose the original test watched through the first return. Today's
Check asks for an hour of further observation. Keep the earlier account
intact and obtain evidence for the extra hour. A late correction saved
in the source form remains there. To put a correction on record, examine
the change again and submit a fresh form.

## An error that got through

Reconstruct the smallest case that went wrong. Put beside it a similar
case the person wants to keep working. Follow both through the record,
the Checks the agent received and the evidence it reported.

| Where the mistake survived | What to repair |
| --- | --- |
| The record leaves the two cases open. | Take the pair to the person. A Check cannot make the decision. |
| The record settles them, but no Check would catch the mistake. | Derive a [Check](checks.md) in the section that settles it. If an existing Check meant to cover it admits both cases, strengthen that Check. |
| A good Check never reached the change. | Compare the actual change with the base or paths supplied. Try `intent checks --list` on each path alone. Inspect Descriptions, `selects` patterns, deleted `covers` targets and the Pack's file patterns. Correct a missing input or fact. If the selection still disagrees with the rules, report the inputs and Check ID. |
| The Check reached the change but nobody applied it. | Read the reason. Did the change reach the case after all? If so, find what would let someone apply it and try it on the correction. |
| The Check rules out the mistake but the evidence cannot distinguish the cases. | Repair the observation. Reconsider any `applies` line that credits the old test with the whole claim. |
| The report already shows the failure. | Bring the evidence to whoever can correct the code or settle a dispute about the requirement. Another Check would report the same thing. |

### A test that could not see an early return

Suppose a reminder snoozed for ten minutes comes back after nine.
The Check already says ten. The test advances the clock from minute
eight to minute ten. The scheduler sends on the first tick at or after
the due time and reports the tick time. Both the nine-minute program
and the ten-minute program report ten. Counting more runs of this test
will never tell them apart.

Give the scheduler a tick just before ten minutes, then one at ten.
The early program sends on the first tick. The permitted program waits.
Keep the later observations for a missing or repeated return. Put the
lesson in **Evidence** so the next test writer knows why an observation
before the boundary matters. Leave the choice of ticks to the test.
This observes the scheduler's send. When the promise is about arrival
on the phone, say what remains to be seen there.

Try the correction against both cases. Give a changed Check and its
record to [another reader](judge.md#judging-a-checks-strength). Look
for other Checks that rely on the same observation.

### Where to keep the lesson

The person decides how far it reaches. A rule peculiar to this product
belongs in its records. A general practice goes to the Pack author and
reaches the project when it adopts a new release. If the project needs
the practice now, record the local decision in a Blueprint, name the
Discipline with `practice` and derive the project's Check there. Leave
the adopted copy intact.

## Keeping the records in shape

A record that has been edited many times collects problems of its own.

| What you see | What to do |
| --- | --- |
| Two records say the same thing in different words. | Keep it in the one that owns it, and relate the other to it. Two copies drift apart. |
| One outcome is spread over several thin records. | Bring it into one record. A reader should not have to assemble a Behavior. |
| One record holds several outcomes. | Split it. An agent that needs one is handed all of them. |
| A record holds options, notes from a meeting, or a design nobody agreed. | Take them out. Left in, each is read as settled. |
| An ID no longer describes its record. | Leave the ID. It never changes, and other records point at it. Change the title. |

When you move meaning from one record to another, move its Checks with it, and
run `intent validate` to find the relations left pointing at nothing.

## Putting a change before the person

Lead with any expectation or Check the change weakens. Show the
person what the new wording permits that the old wording ruled out.

1. Run `intent validate` and fix the errors.
2. Run `intent review` against the base for the work. Compare the
   records section by section. Inspect added, removed and changed
   Checks, the Checks whose context changed and any dangling references.
3. Show the old and new meaning of each changed Behavior or Assurance.
   Name each Check added, removed, strengthened or weakened. Identify
   who challenged the new and changed Checks and which still lack an
   independent review.
4. Give the person each unresolved choice in terms of the outcome.
   “A reminder falls due while the app is closed. Its task has been
   deleted. On restart, the app can send it or stay silent.” Make
   clear which choice the proposed change would make.

A validation result cannot establish that a relation is true, that a
named test decides the whole Check or that the person accepts a
change in meaning. Show the source, observation or competing outcomes
that let the person decide.
