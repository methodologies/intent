# Principles for writing intent

The next developer or agent should be able to tell what the software
should do, why it works as it does and which changes would break a
promise. Write the account they would otherwise have to reconstruct
from code and conversations.

| Work | Principles |
| --- | --- |
| Establish what belongs in the record | 1–5 |
| Derive a Check and challenge its evidence | 6–9 |
| Learn from a change and keep the account useful | 10–12 |

## 1. Give each statement a source

People decide what they want. The code shows what someone built.
Standards, vendor documentation and adopted Packs can supply rules or
facts the project relies on. Let a reader trace a consequential claim
to the person, code or reference that warrants it.

When you wrote the implementation, you can explain the alternatives
you considered and the tradeoff you made. You also know which choices
you made just to get something working. That distinction can save the
next developer a long search for a constraint that never existed.

Keep a decision, an observation, a proposal and an open question
distinct. An example can make a choice vivid while leaving it unsettled.
A timeout of five seconds in the code establishes the current setting.
Only someone responsible for the requirement can say how long people
should have to wait.

If two readings lead to different outcomes, show the person a case
that separates them. Name what remains open and who can settle it.
Carry on with the work common to both readings.

## 2. Say what would contradict the record

Read each sentence as someone implementing it for the first time.
Find the simplest program that satisfies the words and still lets
someone down.

| The sentence | A program the words leave room for |
| --- | --- |
| “Users can set a reminder.” | The button shows “Reminder set” and stores nothing. |
| “The user gets a notification.” | It arrives on another device a day late. |
| “Reminders are reliable.” | The app loses a confirmed reminder after a crash. |
| “Snoozing delays a reminder.” | It comes back one second later, or snoozing it delays every reminder. |
| “Reminders survive a restart.” | The app lists reminders that fell due while it was closed and never sends them. |

Two agents can follow the same words and build products a person would
tell apart. When the difference matters, establish which outcome the
person wants. The nearby mistake gives you a candidate for a
[Check](checks.md). Preserve room for differences the person accepts.

## 3. Describe outcomes from the receiving end

“Add a snooze endpoint” gives the implementer a task. “The reminder
returns once, ten minutes after the person taps Snooze” gives the
recipient a way to tell whether the feature works. A successful request
can still leave someone waiting for an alert that never comes.

In a [Behavior](behavior.md), name the recipient, the situation and
what they can observe. In an [Assurance](assurance.md), name the quality
they rely on, the conditions, the breach and any lesser outcome they
accept. Say where that protection ends. Put any agreement about *how*
the code delivers the outcome in a [Blueprint](blueprint.md).

## 4. Put each fact where it can change independently

A [Description](description.md) can explain why startup sends the same
reminder twice while the Behavior still promises one return. Changing
the Description to reflect the code makes the defect visible. Changing
the Behavior to match the defect would hide it.

Give each fact one home and link to it. An agreed restriction on who
may send belongs in the Blueprint. The code path that does send belongs
in the Description. A practice adopted across projects belongs in the
[Discipline](discipline.md) supplied by its Pack.

Put the Check in the section that warrants its demands. Cover the Check
and read the section alone. A reader should still be able to tell which
result would be wrong. [Follow one failed write](checks.md#follow-one-failed-write)
to see how related records help you find a failure and distinguish it
from a permitted outcome.

## 5. Preserve a disagreement until someone resolves it

When code and intent diverge, show both accounts to the person who can
act. A missing implementation can be planned work. A disagreement can
also expose an old assumption everyone took for granted.

| What you establish | What follows |
| --- | --- |
| The record still expresses what the person wants. | Report the difference to whoever changes the code. |
| The person wants something different. | Show the proposed change in meaning and revise the affected Checks with it. |
| The record leaves this case open. | Show the alternatives. Keep the case open until the person decides. |
| The Description is out of date. | Reread the code and correct the account of how it works. |

When applying Checks to a change, keep the original records intact.
[Report what happened](../spec/USING.md) against those expectations.
The same agent can maintain the records afterward. A weaker Check that
makes the change pass would erase the very finding worth keeping.

## 6. Test the strength of a Check with a plausible mistake

“Reminders still work after a restart” can look true if every overdue
reminder fires twice, fires on every later start or fires alongside a
reminder that is still an hour away.

Name the relevant mistakes under **Fails when**. Try a program that
refuses everything, reports success without doing the work, stores
everything in memory, skips a side effect, meets a target by doing less
or takes a shortcut around an agreed structure.

Then try the evidence. A Check may forbid a second notification while
its test stops listening after the first. Repair the observation.
**Limits** describes what remains unexamined. It cannot excuse a
failure the record already rules out.

## 7. Test both sides of the boundary

A demanding Check can reject a permitted implementation. A weak one
can let a defect through without a warning. Use two cases close to the
boundary. One tap followed by two returns violates “once per tap.”
A second tap after the first return can justify the second return.
Counting notifications by reminder ID alone loses the distinction.

Take the expected result from the record, a calculation by hand or a
trusted reference independent of the code under review. A test that
asks the scheduler to calculate its own expected delivery time can
repeat the scheduler’s mistake. Write down the starting event and
calculate the time independently.

## 8. Establish what the evidence shows

Before reporting `held`, try to explain the observation with a broken
program. Identify what rules that explanation out.

| Possible explanation | Evidence to look for |
| --- | --- |
| The app stayed open throughout a restart test. | The process ended and a fresh one opened the saved state. |
| The assertion would accept any result. | A faulty implementation failed at the expected assertion. |
| The server accepted the request but the phone stayed silent. | The recipient’s device recorded the notification. |
| A test ran against yesterday’s build. | The tested build contains the change under review. |
| A judge saw only the author’s summary. | The judge examined the Check, its record and the actual change. |

Where practical, introduce the suspected mistake in a disposable copy.
Watch the assertion fail for the expected reason, restore the correct
implementation and repeat the observation.

Use `not applied` when nobody tried the Check. Use `did not decide`
when the attempt left the answer open. A single recorded duplicate can
establish `failed` even if a gap elsewhere in the trace would prevent
a finding of `held`.

## 9. Seek an independent judgment

An author knows what they meant to write. A [second reader](judge.md)
can show what the words or code actually allow.

- Give a person or a second model the Check and its record to challenge
  the Check’s strength. Ask for a mistake that could pass and a permitted
  implementation that could fail.
- For a Check applied by judgment, give a reader other than the author
  the Check, its record and the change. Name the judge in the report.
  If the author judged alone, disclose that plainly.
- Show a person exactly how a Behavior or Assurance changed so they
  can judge the meaning.

Intent keeps no account of strength reviews. A report records who the
author says judged a change. A name alone cannot establish independence.

## 10. Keep results with the change

A record carries the expectation and the Check. A report carries one
agent’s account of applying it to one change. Three earlier reports
saying `held` cannot establish what the code does today.

Keep “passes,” “verified” and “done” out of the record. Hand on what a
later author can use, such as the name of a test that decides a Check,
a case the Behavior leaves open or a caller missing from a Description.
[Review the handoff](keeping-true.md) and carry the lasting lesson into
the record that owns it. Reports stay local to the checkout.

## 11. Spend attention where a mistake is plausible

A Check asks something of each agent whose change selects it. Choose
claims that distinguish a mistake worth catching from a permitted
change. If another Check already does that work, improve its evidence
or its reach where needed.

Try a change that could break the rule without touching any file named
today. A [folder rule](description.md#get-a-check-to-a-new-file) can
bring one Check to a new path. Try a nearby harmless change too.
Inspect the other Checks its author would have to apply.

When an error gets through, [find where it escaped](keeping-true.md#an-error-that-got-through).
A missing Check, an incomplete claim, a missing observation and a Check
that never reached the agent call for different repairs.

## 12. Say what remains unexamined

A useful account lets the next reader tell how far they can rely on it.

- Keep unsettled choices visible in the record.
- Under **Limits**, name the cases holding would leave unexamined.
- In a report, distinguish a skipped Check from an inconclusive attempt.
  Name the missing observation or the reason for skipping it.
- Stamp a record only after comparing it with its sources. Intent can
  compare files later. It cannot establish that you read them.

## When two principles pull apart

- **Precision and authority.** Give the person the two cases a missing
  threshold would separate. Record the part that already holds either
  way. Leave the threshold open.
- **Coverage and usefulness.** A Behavior with no Check appears in
  `intent gaps`. If no plausible mistake justifies a Check, explain why
  in the record and leave the gap visible.
- **Risk and permission.** Warn the reader about a risk the record
  leaves open. Calling a permitted choice a failure would turn your
  concern into a requirement.
- **Brevity and completeness.** Keep the sentence that changes a
  reader’s conclusion, even when it names an uncommon exception.
  Cut the repetition around it.
