# Checks that expose a mistake

Two reminders fall due while the app is closed. On restart the app
sends two notifications. It might have sent the same reminder twice.
Even if each arrived once, another start could repeat both.

A **Check** states a claim about the software that evidence could
refute. The [Reminders app](../../examples/reminders/README.md) needs
an observation that distinguishes those failures from correct delivery.
Count sends **for each reminder, across starts**.

## Records that can be broken

A record is worth what it rules out. Try reading it as someone who has
only the words in front of them.

| The sentence | What it leaves open |
| --- | --- |
| "Users can set a reminder." | A button shows "Reminder set" and saves nothing. |
| "Reminders survive a restart." | They stay in the list. The app skips every one that fell due while it was closed. |
| "Snoozing delays a reminder." | The delay lasts a second. Snoozing one reminder delays the others too. |

The [delivery Behavior](../../examples/reminders/intent/behavior/reminder-fires-time-once-even.md)
says that a missed reminder arrives once, on the next start, marked
late. The person has yet to settle what should happen if the app stops
between sending the notification and recording the send.

Keep a decision, an observation about today's code, a proposal and an
open question distinct. If the code sends twice on an ordinary restart,
fix the code. If the person wants a different outcome, change the record
and reconsider its Checks. If the case is open, give the person the two
outcomes they would see and ask them to choose. An agent that guesses
has made a decision every later agent will treat as settled.

## One case across five layers

The app confirms reminder A. It can stop immediately or stay open
long enough to try saving B when the disk is full. A change to the
queue could lose a write, forget a delivery or hide a failure from
the caller. Follow the [written connections](what-a-project-keeps.md#how-the-records-connect)
as each question arises.

| Question | Where the answer comes from | What would expose a mistake |
| --- | --- | --- |
| What should arrive on restart? | The Behavior requires one late notification per missed reminder. | Keep each reminder's ID and late mark and watch subsequent starts for repeats. |
| When is the app committed to delivery? | The Assurance starts when the app shows the reminder as set. | Stop the process immediately after confirmation. Reopen the same store after the due time and look for a send for that ID. |
| Who may send it? | The Blueprint gives the scheduler sole responsibility for sending from its queue. | Trace each send to the caller that decided to send and the due entry it took. A sync job could send the right reminder by a forbidden route. |
| What if the next write fails? | The [Description of `setReminder`](../../examples/reminders/intent/description/src/reminders/reminders.js.md) says the error reaches the caller and the earlier entries survive. | Refuse the write of B. Observe the error at the caller and reopen the store to find A unchanged and B absent. |
| Could a helper hide the failure? | The Discipline on store errors says when a failure must reach code that can tell the person. | Read the changed store calls, including helpers. A write that sets a reminder cannot use the exception for refreshing an already valid cache. |

Each answer belongs to the record that supplies it. The Assurance's
[crash Check](../../examples/reminders/intent/assurance/no-reminder-shown-set-ever-lost.md)
looks for **at least one** send. Two sends would show that the reminder
survived and that the Behavior was broken. Even a perfect count leaves
open who decided to send it. The Blueprint has its own Check for that.

Separate claims that can get different answers. Keep failures like a
missed reminder and a duplicate together when the same observation
can expose either. Add a Check where a plausible mistake would
otherwise escape.

## What a Check says

Each Check sits in the section that supplies its meaning. The delivery
Behavior puts this one under **Outcome**.

```markdown
### Check fires-once-after-restart

**Claim.** Each reminder missed while the app was closed sends one
notification marked late on the next start. Later starts do not repeat it.

**Holds when.** A and B, due at 09:00 and 09:10, each send one late
notification on starting at 09:20 and none on two more starts. C, due
at 10:00, remains silent. Outcome supplies the timing, count and mark.

**Fails when.** Startup handles only the first missed reminder, sends
one twice, omits the late mark or sends a reminder that is still early.

**Evidence.** Record each ID as the app notifies. Start before any is
due. Close the app and advance the clock past A and B. Start three new
processes in turn on the same store, keeping each start's writes. Compare
the sends by ID before closing and on each start, including C.

**Limits.** The example has no background sender. This leaves a crash
between sending and recording delivery open.

**Applied by.** test
```

The [form](../../spec/checks.md#check-block) requires three fields.
**Claim** states what must be true, **Fails when** names the mistakes
and **Applied by** says how to decide. The other three fields are
optional. Here each changes how a reader would interpret the result.

- **Holds when** gives the expected result and its source. The Behavior
  supplies the count, timing and late mark. Its edge cases say why C
  must stay silent. Three starts give the test a chance to catch a
  repeat. A repeat on the fourth start would still break the promise.
- **Evidence** says how to reach the case and what to observe. The
  [test](../../examples/reminders/tests/scheduler/restart.test.js)
  opens the same store in fresh processes at 09:20, 09:25 and 09:30.
  A list of sent IDs held only in memory disappears between starts.
  Reusing one process could hide that mistake.
- **Limits** says how far the observation reaches. The example records
  calls to a notifier. It has no phone. A send on the first start gives
  no measurement of when a device displays anything.

The Check's ID combines its record's ID and the slug
`fires-once-after-restart`. Changing the slug makes another Check.
Moving it between sections keeps the ID and can change what the words
mean. `intent review` calls for another look when the Check moves or
the promise around it changes.

## Challenge the proposed Check

Give the answer from `intent read CHECK-ID` to a reader other than the
Check's writer. It puts the Check beside its record and identifies the
section it protects. Ask which words justify each demand and try an
allowed case too. A test that insists on A before B could reject a
scheduler that sends both on startup in the opposite order. The
Behavior requires one of each and leaves their order open.

Then try to fool the proposed evidence.

| A plausible mistake | What makes it visible |
| --- | --- |
| The app refuses every date. | Pair the rejected date with a valid one and observe what gets scheduled. |
| It always returns the expected example value. | Vary the inputs and calculate each answer independently. |
| It confirms a write that never lands. | Look for the effect after the writing process is gone. |
| It meets a time target by dropping work. | Count the entire load at the point where the outcome is promised. |
| It gets the right result by bypassing an agreed structure. | Trace the decision through wrappers, callbacks and recovery paths. |

For example, a reminder rings at 09:00 and the person taps Snooze at
09:02. The [snooze Behavior](../../examples/reminders/intent/behavior/snoozed-reminder-comes-back-once.md)
gives 09:12 by simple addition. Importing the app's own delay into the
test would make a nine-minute mistake on both sides of the comparison.
Jumping the clock straight to 09:12 could hide the same mistake because
the scheduler records the time of the tick that sends the alert. The
[test](../../examples/reminders/tests/reminders/snooze.test.js) ticks
one millisecond before 09:12 and again at 09:12. It keeps looking for
a repeat for another hour.

For a test that matters, try the named mistake in a disposable copy.
Watch the assertion fail for that reason and check that the permitted
implementation succeeds. In the example, the test caught a return
[one millisecond late](../../examples/reminders/README.md#what-the-example-covers).
An hour of observation leaves a later repeat unexamined. It grants no
extra time for the first return.

## How a Check is decided

A strong Check can still miss a change. Try `intent checks --list` on
the paths where the mistake could occur, including a possible new
caller. The read-only list gives the reasons for selection and shows
how each Check can be applied. A [folder rule](what-a-project-keeps.md#selecting-a-check-for-a-new-file)
can bring the sender Check to a file nobody has described yet.
Deciding it still takes a reader.

- **Test.** Declare `test` whenever a test could decide the claim, even
  before one exists. The coding agent runs the project's own test.
  A test file's Description can tie a named test to a Check when that
  test alone decides the whole claim. Read the assertions, especially
  when the listing warns that the Description may be out of date.
  If no test is named, look for one that decides the claim or write it.
- **Judgment.** Give the answer from `intent checks --judge CHECK-ID`
  and the change itself to someone other than its author. Look beyond
  the paths that brought the Check to the whole change, including
  untracked files. A test can help a judge trace a send. A conflicting
  test tie leaves the judgment to the reader. Record who judged,
  including when the author had to judge alone.
- **None yet.** The observation might require a device the project
  lacks. The Check still reaches the agent, who reports `not applied`
  with the reason. A conflicting test tie leaves this method in force.

The Check describes evidence to seek. The [report](../../spec/reports.md#results)
records what someone saw on this change. Consider four possible accounts
of the restart test.

| Result | What happened |
| --- | --- |
| `held` | The notifier was silent before closing. At 09:20 it recorded one late send each for A and B. The next two starts were silent. C never appeared. |
| `failed` | The notifier recorded A on the first and second starts. Even a missing observation for B leaves that duplicate conclusive. |
| `did not decide` | The test ran and the counts were right, but the recorder lost the late marks. |
| `not applied` | The test runner could not start. |

A failure calls for a fix or a report. If the claim itself looks wrong,
hand that on separately. The [account of this attempt](how-intent-works.md#why-the-dates-matter)
keeps the original claim with its result. The next change needs evidence
of its own.
