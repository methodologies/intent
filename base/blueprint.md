# Writing a Blueprint

A Blueprint records an agreement about how the software is built.
State the choice, what it protects, which alternatives the team
rejected and what cost it accepted. Start with
[the principles](principles.md).

A screen and the scheduler both send the same notification. The phone
discards the duplicate. The person sees exactly one alert. If the team
reserved sending for the scheduler, the screen still broke the
agreement. No count on the phone will show it.

## Find the choice that was made

"We use a queue for reminders" describes a system that could also
send directly from every screen. Ask whether a screen may send if
it consults the queue first. May it ask a helper to send? What if the
screen is the only part of the app running?

Look for a decision people made. Read the Behaviors and Assurances
that made the choice matter. Read Descriptions to find the places
where an agent could take a different route. Finding every send in
one folder tells you where sends happen today. It cannot tell you
whether the team agreed to keep them there.

If the choice is open, give the team two paths with the same visible
outcome and ask which they would accept. Where nobody agreed on a
structure, keep the observed arrangement in a [Description](description.md).
A decision can also precede the code that will keep it.

## Write what a later change must keep

Use `intent create blueprint "<title>"`. State the choice in the title,
as in "Only the scheduler fires reminders". In the summary give the
permitted route and the shortcut the decision rules out.

- **Decision.** Name the effect, who may cause it, what must happen
  first and which callers the rule covers. Include the exception that
  would otherwise look like a breach. Leave room for different ways
  of keeping the agreement.
- **Why.** Name the failure that made the choice matter. Two senders
  would each need to know what the other had already sent.
- **Rejected.** Give the alternative that was actually weighed and
  what went against it. The next agent to find the design awkward
  will think of it too.
- **Cost accepted.** What can get worse while the agreement is being
  kept? A slow scheduler makes every reminder late together. This
  gives the team a reason to reopen the decision if the cost grows.

Where a reason, an alternative or a cost is missing, ask who knows it.
If it cannot be recovered, say so where it belongs. "No rejected design
is recorded" keeps a later reader free to ask. A plausible history you
made up tells them a choice has already been weighed and refused.

### Show the part of the design that settles the question

A diagram of a queue between two boxes still leaves open who may
send. Choose the explanation by the question a reader must answer.

| What two implementations could disagree on | What to show |
| --- | --- |
| Who owns an effect | Who may call whom, who acts and which route would bypass the owner |
| What a caller can rely on | Each return and failure, including whether the effect may already have happened when the call fails |
| What a value means | Units, identity, which copy is authoritative and how other copies are rebuilt |
| Which operations are legal now | The state before the event, the permitted transition and what happens to a refused event |
| What happens when two calls overlap | Two orders that would give different answers and the step at which each outcome is decided |
| What survives a failure halfway | At each interruption, what persists, what the caller sees and what the caller can safely retry |
| What a message promises | What it acknowledges, how to recognise a repeat and which ordering the receiver can count on |
| Where permission is checked | How identity is established, who checks the right and what happens when it ends |
| How the parts share a budget | The calculation from the agreed limit, including costs paid twice or at the same time |
| How a change of version works | Which versions coexist, which copy each reads and the last point at which going back is safe |

Keep different views of one choice together. Give an independent
decision its own record when its reach, reasons or occasion to change
differ. If several algorithms would keep the agreement, leave the
algorithm to the implementer.

## Relations

In **Relations**, write the connections that explain the decision.

- `- serves <behavior id>` tells a reader which outcome this structure
  delivers. Take "once" from the [Behavior](behavior.md). Give back
  the one place responsible for deciding to send. Leave the count
  the person actually receives to the Behavior's Check.
- `- keeps <assurance id>` names a quality the structure upholds.
  Take the start of protection from the [Assurance](assurance.md).
  If the team chose a particular order for writing and confirming,
  spell it out here. The need to survive a crash alone does not
  dictate one storage design.
- `- practice <discipline id>` names an adopted [Discipline](discipline.md)
  when this Blueprint holds the project's own rule and Check about
  that practice. Give the project decision its own words. The
  adopted copy stays as released.

A Description of code that keeps the agreement writes
`- follows <blueprint id>`. Read those incoming connections to find
the callers and effects you will need to examine. There is no need to
copy the list of files into the Blueprint.

## Derive a Check from two ways to get the right answer

In Reminders, read **Decision** first. Which steps must every send
pass through? Which choices did the agreement leave open?

```markdown
---
{"id":"blueprint:only-scheduler-fires-reminders"}
---
# Only the scheduler fires reminders

Only the scheduler sends reminder notifications. Every send starts
with a due entry in the same queue.

## Decision

Screens, sync jobs and imports request a reminder by adding it to the
queue. The scheduler alone takes due entries and sends notifications.
Snooze replaces the queue entry and leaves delivery to the scheduler.

### Check no-second-sender

**Claim.** Only the scheduler sends reminder notifications, each for
the due entry it takes from the one queue.

**Holds when.** Every send is the scheduler acting on that reminder's
due entry, as Decision requires.

**Fails when.** A path bypasses the queue, sends for a different entry
or lets a screen send, even on a scheduler callback. A helper placed
next to the scheduler could still let an import send immediately.

**Evidence.** Trace every send through its callers, wrappers, callbacks
and recovery paths to the decision to send. Match the reminder sent to
the entry taken. Trace new callers forward too. A new import may reach an
old helper in a way it was never used before.

**Limits.** A single sender can still send twice or too late. The
Behavior Checks examine delivery.

**Applied by.** judgment

## Why

With one sender the scheduler can prevent repeats by keeping one record
of delivery. Two senders would need to agree on what each had sent.

## Rejected

Letting each open screen send its own reminders allowed the list screen
to send one and the scheduler to send it again after restart.

## Cost accepted

Every reminder waits on one scheduler. When it is slow, all reminders are late
together.

## Relations

- serves behavior:reminder-fires-time-once-even
- serves behavior:snoozed-reminder-comes-back-once
```

### Hold the visible result fixed

In each case below the person gets one alert on time. Try deciding
each from the words of the agreement, then from the words of the
Check. Where would a reader have to guess?

| Route to the same notification | What Decision allows |
| --- | --- |
| A screen queues a reminder. The scheduler takes the due entry and sends. | The screen asks for delivery and the scheduler decides to send. |
| The same scheduler moves to another folder. Its callers and work are unchanged. | The agreement still holds. No folder was prescribed. |
| The screen calls a helper inside the scheduler folder that sends immediately without taking a due entry. | The screen has found a way round the queue. |
| The scheduler takes the due entry and calls back into a screen that sends. | The queue was consulted, but the screen still sends. |

"No code outside `src/scheduler/` sends" admits the helper and rejects
the move. Listing calls to `send` by file can give exactly the wrong
answer in both directions. Keep the paths and function names in the
evidence where they help a reader find the work.

## Trace the decision in both directions

Start from the send in `src/scheduler/scheduler.js`. Each pass through
`fire` takes one entry from `queue.pending(now)` and sends for that
entry's ID. Follow `tick` and `start` back to the events that call
them. Finding a queue read somewhere earlier in a request would be
too weak. A sender could take A from the queue and send B from a
screen's current selection, even though B is due tomorrow.

Now start at the new caller. Follow a snooze through `queue.replace`.
The caller changes what will come due. The scheduler still decides
when to send and performs the send. An import that calls a shared
helper deserves the same trace, even if the import contains no
call named `send` and no line in the scheduler changed.

A caller could mark a reminder fired without sending anything. Verify
whether the agreement also reserves that state change for the scheduler.
The mark alone cannot establish that the caller sent a notification.

A test of delivery counts would admit every route in the table.
A dependency test can decide a narrower rule about imports if that
rule was agreed and the test can see every way to import. Here a
reader must establish who decides and acts on each path. Use
`judgment`. A test that shows which paths ran can help the reader
without deciding the whole claim.

One forbidden route is enough to refute it. When the available paths
all look right but a helper cannot be inspected, name what is missing.
A system that sends nothing at all can keep this prohibition. The
Behavior's Check still has to establish delivery.

## Try a new caller on its own

Try the familiar path and a possible new one separately. A listing for
both may include the Check even if the new caller alone would miss it.

```sh
intent read blueprint:only-scheduler-fires-reminders:no-second-sender
intent checks --list src/reminders/snooze.js
intent checks --list src/import/calendar.js
```

Look for `follows` from the snooze Description. An importer might
send reminders directly before anyone has described its code.
That is why the Description of `src/` in Reminders carries this
line in **Relations**.

```markdown
- selects blueprint:only-scheduler-fires-reminders:no-second-sender for **/*.js
```

Look for the matching rule beside the importer. Try
`src/import/calendar.json` too. This rule should give no reason for
that path. If another kind of file can also introduce a sender,
reconsider the pattern. A [folder selection](description.md#get-a-check-to-a-new-file)
brings this Check with the Blueprint for context. It neither
explains the importer nor brings the Checks of every Behavior the
Blueprint serves.

Give the answer from Read to [a second reader](judge.md) to challenge
the Check against the move and the shortcut. For a judgment on a
change, the matching paths tell the judge where to start. The judge
needs the whole change. The helper that settles who sent may be
outside the folder altogether.
