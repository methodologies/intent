# Deriving Checks

A Check gives the next person changing the software a way to catch a
mistake. Start with a sentence in the record that a plausible change
could violate. Identify the closest permitted change and the observation
that would tell the two apart.

Read [principles.md](principles.md) first. This page works through
[one example](#from-a-promise-to-a-check), then covers
[how much one Check can decide](#one-claim-or-several),
[how to choose evidence](#choose-the-evidence) and
[how to challenge the result](#before-a-check-goes-to-a-judge).
The [contract](../spec/checks.md#check-block) gives the exact form.

## From a promise to a Check

Consider the [example Behavior](../spec/records.md#record-file). When a
reminder falls due while the app is closed, it must wait until restart.
One notification marked late must arrive by the first list display.
Later starts must never repeat it.

### Find the decision the Check protects

Suppose the first draft says "Reminders still work after restart." A
scheduler that sends every missed reminder again on every start can pass.
Even "one notification on startup" admits it. The unit to count is **one
delivery of this reminder across starts**. Counting each start separately
and accepting one each time would reward the mistake.

The Behavior supplies the deadline, the count and the late mark. It leaves
the mechanism open. A scan of saved reminders and a restored timer may
both be right. A Check that demands a particular timer would reject a
permitted design. Ask whose decision each demand records.

### Put the closest cases side by side

Set reminder A for 09:00. Close the app at 08:55 and start it at 09:20.
Close and start again at 09:25 and 09:30, retaining each start's writes.
Observe what the user receives from 08:55 through 09:35, even while the
app is closed. These times make the case reproducible. They set no product
deadline. Assume silence before restart in the table.

| Notifications for A on the three starts | What the reader can conclude |
| --- | --- |
| 1, 0, 0, marked late and delivered by the first display | The required delivery was observed in this sequence. |
| 1, 1, 0 | The first start looked right. Delivery was repeated. |
| 0, 1, 0 | The total is right. The first start missed the deadline. |
| 1, 0, 0, with no late mark | The count and time can both be right while the notification is wrong. |
| 1, 0, 0, marked late, with no record of when the list appeared | The reader cannot tell whether it arrived in time. |

A test that checks only the total confuses the first and third rows. Even a
perfect count at each start leaves the last two rows unresolved. Record
identity, time relative to the display and the mark as well. Record arrivals
as they happen, since a person might dismiss the notification before the
list appears.

Now try to defeat the stronger Check. A scheduler that sends only the
first missed reminder passes every case with A alone. Add B due at 09:10.
Expect the first row for each. Two notifications in total could still be
A twice and B never. A capture gap that could hide a repeat leaves the
case open unless some other observation already establishes failure.

### Write just what makes the difference

Put the Check in the section that supplies the promise. Choose a short slug
for the distinction a future reader will look for. The record ID and slug
together identify it. Changing the slug makes a different Check.

```markdown
### Check fires-once

**Claim.** A missed reminder waits for restart, appears once with the late
mark by the first list display and stays silent on later starts.

**Holds when.** For each missed reminder the user sees one late notification
from restart through the first list display and none outside that interval,
as Outcome requires.

**Fails when.** A reminder arrives before restart, has not arrived by that
display, lacks the late mark or appears more than once.

**Evidence.** Set A for 09:00 and B for 09:10. Close the app at 08:55.
Start it at 09:20, 09:25 and 09:30, closing it between starts and retaining
all writes. From 08:55 through 09:35 record each notification outside the
app, its reminder, time and late mark, and the order of arrivals relative
to each start and first list display.

**Limits.** This sequence examines two missed reminders and two further
starts. It leaves later repeats and delivery during continuous use unexamined.

**Applied by.** test
```

Three starts are enough to expose a scheduler that forgets every delivery.
They give no assurance about the hundredth start. If the same notification
appears on the hundredth start, the program still breaks the Behavior.
**Limits** bounds what the evidence establishes. It cannot excuse a
failure or change the record.

### Decide what the result means

Suppose the recorder loses the time of the first display. If it captured
two deliveries of A, report `failed`. If it captured one late delivery
of each and the rest of the trace looks right, report `did not decide` and name
the missing observation. If the test could not start, report `not applied`.
In this test, `held` needs a complete trace matching the first row
for each reminder.

The Check describes evidence someone could obtain again. The
[report](../spec/reports.md#results) gives what actually happened on this
change. A run's timestamps and verdict belong there.

## The six parts

| Field | Ask as you write | A warning sign |
| --- | --- | --- |
| **Claim** | In which situation must what be true of which thing? | Two readers can count different things. |
| **Holds when** | What would establish it? Who settled the expected answer? | The expected value comes from the same calculation under review. |
| **Fails when** | Which plausible wrong implementations must the evidence expose? | "It does not work" leaves the reader to imagine the failure. |
| **Evidence** | How will the reader reach the situation and distinguish those cases? | The proposed observation is identical on the right and wrong programs. |
| **Limits** | What might the next reader wrongly infer from `held`? | A sampled sequence is presented as proof for every sequence. |
| **Applied by** | Can a test decide it, must someone read the change, or is neither possible yet? | The choice depends only on which tests happen to exist. |

The form requires Claim, Fails when and Applied by. Include each other
field whose absence could change the result a reader gives or what someone
takes it to mean. A single repeatable observation can take a sentence.
Where setup or a table needs space, put the explanation in the record's
prose before the Check and keep each field to one paragraph. A reader
handed the Check alone should still know which mistake to look for.

## One claim or several

A Check earns its place when a plausible change could break the record and
nothing else would catch the mistake first. That judgment comes before
filling in fields. An open product question belongs with the person who can
settle it. A fact no plausible edit puts at risk can stay in prose.

**Keep cases together when they decide one question.** No delivery, a
duplicate and a delivery after the deadline are different ways the same
missed reminder can be mishandled. One test can exercise the case, observe
all three and give one answer. A single observed violation settles it.

**Split claims that need independent answers.** Whether snoozing A changes
the due time of B is worth knowing even if A itself never returns. The test
needs a second reminder and a before-and-after comparison. Separately,
whether the sender bypasses the queue needs a reader of the sending paths.
A product failure and a broken design agreement can occur independently.

**Try the cost of the split.** If two proposed Checks have the same
situation, evidence and reason to change, try one with several failures.
If the test can decide half the claim and a person must judge the rest,
split it. Keep a real gap visible when a piece cannot yet be decided.

## What each layer gives you

One change to snoozing can raise five different questions. Follow each
back to its source. Derive only the Checks the records warrant.

| Record | What could go wrong | What would distinguish it |
| --- | --- | --- |
| [Behavior](behavior.md) | The reminder returns early. | Observe the same reminder just before it is due as well as when due. |
| [Assurance](assurance.md) | A confirmed reminder disappears on abrupt shutdown. | Interrupt at confirmation. Restart after the due time and observe a send for the confirmed ID. |
| [Blueprint](blueprint.md) | A screen sends through a helper. | Establish that the scheduler itself sends and trace each send to the matching due entry. |
| [Description](description.md) | A successful snooze leaves the old entry alongside the new one. | Inspect the entries for that reminder when the call returns. |
| [Discipline](discipline.md) | An edited helper hides a failed write. | Follow the failure to what the caller is told and check whether an exception applies. |

A successful notification alone settles none of the last four questions.
Likewise, seeing one entry in a queue cannot establish that the person
received it.

### Follow one failed write

Suppose a person has already set A. The app tries to save B on a
full disk. The screen says B is set. After a restart neither reminder
fires. Writing "handles a full disk correctly" leaves the next author
to decide which of several failures to investigate.

Start where the questionable success reaches a caller. In Reminders,
run these commands from the project root.

```sh
intent read description:src.reminders.reminders-js:failed-write-never-confirms
intent read assurance:no-reminder-shown-set-ever-lost:kept-through-crash
intent checks --list src/scheduler/queue.js
```

**Read outwards from the section.** The first answer names **What
callers rely on**. It promises that a refused write reaches the caller
and leaves earlier reminders intact. The connected records give leads
in both directions. Follow `keeps` to find when the app committed to A.
Follow the incoming `applies` to find the proposed observation. Read
the test itself. An ID, a summary or a green test run cannot settle
what the test actually observed.

**Change one fact at a time.** Suppose the disk refuses the write
before it changes anything. Keep the earlier entry for A to compare.

| After trying to set B | What you can conclude |
| --- | --- |
| The caller sees success. A is intact and B is absent. | The caller Check fails. Trace where the write failure was lost, including any helper covered by the Discipline. |
| The caller sees the error. A is gone. | The same Check fails for a different reason. The app still owes delivery of A under the Assurance. |
| The caller sees the error. A is intact and B is absent. On restart A never fires. | The caller Check can hold. Follow the Behavior and Assurance to the missed delivery. A stored entry alone cannot establish survival through delivery. |
| A screen sends A directly to compensate. The person sees one alert. | Trace the sender against the Blueprint. A right count can conceal a forbidden route. |

**Keep the question small enough to decide.** The test for
`failed-write-never-confirms` can inject the refusal, catch the error
and compare the stored entries. That is the whole question at this
call. Inspecting the order in which a real disk fails would require
another experiment. The separate `kept-through-crash` test kills a
process just after confirmation. It leaves a later full disk open.
If that risk needs a Check of its own, put it under **Holds under**
and observe A through delivery after the failed write of B.

**Read back towards the change.** The queue can start swallowing errors
without changing the caller. Its path should bring the caller Check.
Read the `selects` reason in the third answer. Now try
`intent checks --list src/reminders/sync.js`. A new sync job could send
directly, so it gets the sender judgment. It has no known role in
setting B. Adding the caller Check to every file would ask many
authors to investigate the wrong case.

### Challenge the route as well as the words

Write down one edit that could break the Check with the owning record
untouched. Try its path alone, then together with a familiar path.
If the Check appears only in the pair, find which connection is missing.

- When the code implements a decision, explain it in its Description
  and [connect the records](description.md#relations). A change then
  brings the decision's other Checks too.
- When the risk is a new entry anywhere in a folder, try a rule
  selecting just the affected Check. A selector contributes no
  explanation, test or further obligations by itself.
- When several routes meet, read each reason. A test file can bring
  every Check in the record through the one it applies. It earns credit
  for that one alone. A whole-product Assurance can add the same Check
  to changes that have no other route.

In Paint Studio, compare `src/paste.js` with `src/app.js` and
`src/style.css`. A new paste action could parse unvalidated text,
read a large file before checking size or edit the live document
directly. A style change reaches none of those decisions by the
script rules. The adapter already implements those decisions, so its
Description follows the full Blueprints. Check each result against
the proposed edit before changing any rule.

## Choose the evidence

Ask what a plausible wrong program could do **while producing exactly
the observation you plan to collect**. Change the observation until the
answers differ. These are ways to reason about evidence, and can be used
together.

### Examples and boundaries

Choose a case on each side of a decision and change one relevant fact at
a time. For a list that accepts its owner and refuses a visitor, use the
same list and action. A test of the visitor alone accepts a program that
refuses everyone. Where refusal must leave state untouched, read the list
afterwards. A correct error message can accompany a changed list.

For time, a clock that jumps straight from eight minutes to ten can hide a
nine-minute snooze. If the scheduler reports the time of the tick, both
implementations report ten. Observe just before ten and again at ten.
Get ten from the Behavior. Importing the scheduler's delay constant into
the expectation lets the same edit change both sides.

### State and sequences

When the record says "always" or "never", name the starting state, allowed
actions and the property that must survive them. Mark when to observe it.
Checking only the final state misses a forbidden intermediate effect.

Suppose a rejected import must leave every saved row untouched. Give it
one valid row followed by a bad row. Compare the saved rows with the
originals, including their identities and values, through a fresh reader.
An unchanged count can hide a replacement. If other readers must never
see partial work, pause after the valid row and before rejecting the bad
one. Try to read from another session. Seeing the new row refutes that
promise. A read that waits for rollback may be legitimate. A read that
started only after rollback tells you nothing about the overlap. This
extra demand needs its own basis in the record.

For generated sequences, keep a failing sequence short enough to replay.
Record the inputs or seed in the report. Say which orders, interruptions
and lengths were tried. A model that calls the implementation to compute
the next expected state can preserve the same mistake.

### Measurement

Take the quantity, conditions and tolerance from the Assurance. Identify
the start and end events, clock, workload, population and treatment of
failures. Calculate at least one expected result independently.

Suppose the Assurance says that at least 99 of every 100 submitted jobs
finish within two seconds under the stated load. In a batch with 98 timely
finishes and two timeouts, a calculation over completed jobs gives 98 of
98. The answer the Assurance asks for is 98 of 100, a failure. A recorder
that lost two completion events would leave a different question. If their
times cannot be recovered, the batch could fall on either side of 99.

### Structure and judgment

A claim about who may send a notification needs the call paths. Follow
indirect calls, callbacks and recovery paths. A list of changed files can
miss an existing helper now reachable from a new caller. Name the path
that would break the decision even while producing the right result.

For a judgment about a message, state who reads it, after which event,
what they need to distinguish and what they may safely do next. After a
partial import, "Try again" leaves the reader guessing whether a retry
will duplicate saved rows. A judge can inspect whether the message says
which rows were saved. Whether a first-time user actually recovers unaided
takes observation of such a user. Keep those claims apart.

## Test, judgment, or none yet

- **`test`** when a test could decide the claim, even before one exists.
  A missing test is work to do. Tie one only when it decides the whole
  claim on its own ([Description of a test file](description.md#the-description-of-a-test-file)).
- **`judgment`** when a reader must examine the change against stated
  criteria. Give the [judge](judge.md) the Check, its record and the
  change itself. An unwritten test alone is no reason to choose judgment.
- **`none yet`** when neither can decide it today. Say what would make it
  possible, such as access to the people whose recovery you need to observe.
  Keep the Check visible. A test that exists but could not run on one machine
  still belongs under `test`. That run reports `not applied`.

When you change the method, revisit every test tied to the Check.
If **Applied by** changes to `judgment`, the old [`applies`
line](../spec/checks.md#how-applied) goes inactive. Validation reports
[`APPLIES_KIND`](../spec/relations.md#relations-section). The link can
still bring the record to the change. A judge is still needed.
Read the test again. If it decides the whole claim, keep `test`.
If judgment is needed, remove the tie and say what the test leaves out.

## Before a Check goes to a judge

Try answering these without the conversation that produced the Check.

1. Which words of the record justify each demand? Mark any number that
   came only from the implementation or a guess.
2. Which plausible wrong program could still pass this version? Name the exact
   observation that exposes it. If the claim says "once" and the test
   stops after the first delivery, the test still admits duplicates.
3. Which permitted program comes closest to failing? A notification the
   person dismissed before the list appeared still arrived on time.
4. What would leave the case undecided? Say what observation is missing
   and what an observed failure would settle even without it.
5. If the mistake happened again, would the agent have enough information
   to reproduce it and tell whether the repair worked?

Give every new or changed Check and its record to a judge other than its
writer. Report which cases the judge tried and what remains open. If no
one else judged, say so. For a mistake that already got through, first
[find where it escaped](keeping-true.md#an-error-that-got-through).

## What validation leaves open

Intent reads the fields. Only a reader can say whether the record warrants
the claim, whether the evidence separates the cases, or whether a test
still makes the observations it once made.
