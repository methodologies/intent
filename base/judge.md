# Judging a Check or a change

A change can meet every word of a weak Check. Establish which judgment
the author needs before you begin.

| Task | Read | Give back |
| --- | --- | --- |
| Challenge the strength of a Check | The Check and its record | A counterexample or the words and observation that rule it out, with the cases still open |
| Decide a Check against a change | The Check, the meaning it protects and the actual change | A result with the observation that settles it, or the evidence still needed |

The first task can begin before code exists. The second needs the
actual work. Both call for a [reader independent of the author](principles.md#9-seek-an-independent-judgment).
An author's summary leaves out choices the author considered incidental.
One of them can decide the case. If the change itself is missing, say
what you could examine and what you need to see.

## Judging a Check's strength

Find a plausible way to break the decision and still pass the Check.

1. Read the record first. State the decision in your own words, then
   point to the passage that justifies each demand in the Check.
2. Try an implementation that skips a side effect, keeps state only
   in memory or meets a target by doing less. Consider a blanket
   refusal, a constant answer, success without an effect and a shortcut
   around an agreed structure.
3. Find the words that rule out the mistake. Follow the proposed
   observation from start to finish. Identify where the reader could
   actually see the difference and how long they would have to watch.
4. Trace every expectation to a source independent of the code under
   review. Using the scheduler's calculation to predict its own send
   time can reproduce the same mistake in the test.
5. Try a permitted alternative close to the boundary. Find any demand
   that would reject it. Explain what the two implementations do
   differently and whether the record gives that difference any weight.

Use the section shown beside `protects`. If two headings repeat, the
number counts all prose headings in order. Read the connections as
questions to try. A limit mentioned by a neighbor can reveal an
omission. Only words in the owning record can warrant the demand.
If the material does not include an actual test or the selection
for a proposed path, say what still needs a separate inspection.

Report where the two readings part company. A gap can be in what the
Check demands, in what the reader can observe, or in the record itself.
Give the smallest correction that separates the cases and say what
would remain unexamined.

### An example of a strength finding

> The record requires each accepted row to survive closing the importer.
> The Check asks for the right rows after import. A writer that keeps them
> only in memory can return all of them. The proposed read uses that same
> writer. Close it and compare the rows through a fresh reader with the
> accepted input, including IDs and values. This still leaves a crash
> during the import unexamined.

A permitted implementation might save all rows together on close. A
Check demanding a separate write for each row would reject it without
support in this record. If the record never settled survival after close,
bring that question back instead.

Leave the record intact. State any question it leaves for the person
and name the alternatives you tried. A search that finds no counterexample
cannot establish that the Check covers every case.

## Deciding a Check against a change

1. Read **Claim** and **Fails when**. Identify the cases, the permitted
   exceptions and what would establish each one.
2. Read the whole change. Follow the code beyond the changed lines
   wherever the claim requires it. A rule reserving sends for the
   scheduler can turn on an unchanged helper with a new caller.
3. Report one result with the observations that support it.

| Result | Include |
| --- | --- |
| `held` | How the evidence establishes the claim for the cases examined. |
| `failed` | Which failure occurred and where you observed it. |
| `did not decide` | What you tried and which missing observation prevents a decision. |

The paths that brought the Check tell you where to start. Compare
them with **The whole change**. Read new, untracked files directly.
When paths were supplied explicitly, you know only the paths supplied.
If the question depends on an unseen caller, ask for it or leave the
question open. One witnessed violation can still settle the result.

For the [scheduler decision](blueprint.md#trace-the-decision-in-both-directions),
suppose the change adds a call to a helper. The helper's name suggests
it queues a reminder. What it actually does decides the case.

| What you saw | What you can report |
| --- | --- |
| You traced every send, including the helper's path. The helper queues work and only the scheduler sends from due entries. | `held`, naming those paths. |
| The helper sends immediately on behalf of a screen. | `failed`, naming the bypass. One such path is enough. |
| The helper body was missing and the visible paths revealed no violation. | `did not decide`, naming the missing body and the question it must settle. |

If two readers disagree, put the first observation or assumption they
disagree on beside the text of the Check. Ask for the missing evidence
or identify the decision the record leaves open. A vote cannot recover
a missing observation.

Apply the Check as written. If you find it asks more or less than its
record, report that defect separately.

## Give the finding to the author

Intent keeps no account of a strength review. Give the finding to the
Check's writer. For a judgment on a change, the next reader sees what
the author put in the report. In either case, identify the steps and
observations another reader could use to test your conclusion.
