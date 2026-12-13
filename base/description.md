# Writing a Description

A Description explains how a unit of code works, why it has this
shape and what callers rely on. Give a developer enough to follow a
request through the code and an agent enough to recognize the
consequences of changing it. Start with [the principles](principles.md).

If you wrote the implementation, explain the choices while you still
remember the alternatives. Revisit the finished code first. A retry
you considered and a retry the caller can actually rely on are easy
to confuse. If you inherited the code, start with the same trace and
say where the reason for a choice is unknown.

## Start at a caller

Run `intent fetch <path>` and read the code, its callers and the records
that bear on it. Pick an ordinary call and one that could go wrong.
Identify the entry point, the effects the caller can count on at
return and what another reader can already see.

Suppose `snooze` returns `false`. A faulty implementation could put the
reminder back in the queue and still return `false`. Follow the writes
to find out whether the caller can leave it off the screen.

- A Behavior tells you whose outcome to follow. If the person gets a
  notification, find where it leaves this code and what happens next.
- An Assurance tells you where to interrupt the work. If a reminder
  shown as set must survive a crash, find the write and the first
  moment the caller can show success.
- A Blueprint tells you which routes to look for. If only the scheduler
  may send, follow the callbacks as well as the ordinary calls.
- A Discipline about store errors gives you a reason to follow a failed
  write through the helper to the screen.

For the next reader of those records, give the entry point, the order
of the effects, what persists and what a caller can observe. When the
code sends twice and the Behavior says once, describe the two sends
here. Leave the Behavior intact and show the discrepancy to whoever
can correct it.

### Leave the next change enough context

Imagine someone removing delivered reminders from the queue to save
space. A list of function signatures gives them little reason to
hesitate. This account of the Reminders queue does.

> The queue keeps a delivered entry and marks it as fired. On restart
> the scheduler skips the entry. Snooze can still find it by ID and
> replace it with a new due time. Removing the entry as soon as it
> fires would make Snooze return `false`.

The reader can now follow both callers. A different design could keep
the same outcomes with a separate history. If the project ever chooses
that design, the explanation will need to change.

## Choose the unit and its place

Use `intent create description <path>`. Intent places the Description at
the [mirror of the code](../spec/records.md#descriptions). Nothing in the
code points back.

| Code | Description | What it explains |
| --- | --- | --- |
| `src/reminders/snooze.js` | `intent/description/src/reminders/snooze.js.md` | That file and any files it covers by name |
| `src/reminders/` | `intent/description/src/reminders/README.md` | Only the files it covers by name |

Keep together what has to be understood together. A function and the
file holding its delay can share an explanation. A queue with several
callers is worth explaining in its own right. Use a folder Description
for what the files do together. It comes with every path below it,
including files nobody has explained yet.

Replace the path Intent put in the title with a sentence about what
the unit does. Name the unit and its job in the summary. Use the
sections Create gives you where they help the next reader.

- **How it works.** Follow the input to the result. Give the order where
  a different order would change what a caller sees.
- **Why it is shaped this way.** Give a known reason, such as a reminder
  lost between a removal and an addition. Distinguish the reason for
  this implementation from any agreement that would bind the next one.
  A [Blueprint](blueprint.md) records that agreement.
- **What callers rely on.** Give the units, the meaning of each return
  or error and what may already have happened when it arrives.

### What a short explanation can miss

| When the unit | Follow the case far enough to tell |
| --- | --- |
| Parses a date | Whether blank means absent or invalid, which time zone a missing offset gets and what becomes of an unreadable time |
| Keeps state | Who shares it, what invalidates it, when a write becomes visible and what a fresh reader finds after restart |
| Directs an import | What remains when row forty fails, what the caller is told and what retrying would do to the first thirty-nine |
| Talks to a service | What crosses the boundary, what gets lost in translation and when a missing reply leaves delivery uncertain |

## From a call to a Check

"Exports a snooze function that updates the queue" leaves an agent free
to replace one operation with a remove and an add. Read the Reminders
Description for the reason that matters, then for what the caller can
count on if there is nothing to snooze.

```markdown
---
{"id":"description:src.reminders.snooze-js"}
---
# How snoozing reschedules a reminder

`snooze.js` replaces the reminder's queue entry with one due ten
minutes after the tap. The scheduler sends the next notification.

## How it works

`snooze(queue, reminderId, now)` asks the queue to replace the entry
in one write. `now` is the time of the tap. `snooze-times.js` supplies
the delay in milliseconds.

## Why it is shaped this way

Removing the old entry before adding the new one lost a reminder when
the process stopped between the two writes. Replacing it in one write
closes that gap. The snooze Behavior sets the ten-minute delay.

## What callers rely on

- A return of `true` means the queue holds one entry for the reminder,
  ready to fire at the new time.
- When the entry is absent, `snooze` returns `false` and leaves the
  queue alone. Completing the todo removes the entry.

## Relations

- serves behavior:snoozed-reminder-comes-back-once
- follows blueprint:only-scheduler-fires-reminders
- keeps assurance:no-reminder-shown-set-ever-lost
- covers src/reminders/snooze-times.js
```

### Test the claim at the return

The two answers under **What callers rely on** give different starting
states. Start once with an entry for A and once with none. Keep B in
the queue both times so that an empty queue cannot stand in for a
missing A.

| Before the call | What to look for at return | A mistake a test of the return value would miss |
| --- | --- | --- |
| A has one entry | `true` and one replacement for A with the new due time | The old entry remains alongside the new one. |
| A has no entry | `false` and still no entry for A | A helper adds A when it cannot find it. |

The second row matters to a caller that has just completed A's todo.
If that mistake is worth catching, put the [Check](checks.md) under
**What callers rely on** in this Description.

```markdown
### Check absent-stays-absent

**Claim.** When the store is readable and has no entry for a reminder,
snoozing that reminder returns `false` and leaves it absent.

**Fails when.** The call returns anything other than `false` or leaves
an entry for that reminder.

**Evidence.** Start with only B in the store. Snooze A and record the
return value. At return read the entries from the store and look for A
by its ID, including entries already marked fired.

**Applied by.** test
```

A test that counts only notifications sent so far misses an entry due
tomorrow. A test that counts calls to `replace` could reject code that
checks for absence first and returns without calling it. The caller
can rely on the result without caring which helper produced it. Ask
[another reader](judge.md) which mistakes the proposed evidence could
still miss.

An observation at return leaves an interruption inside the call
unexamined. One call can make two writes. Read the queue and the store
before saying what survives. Follow a refused write as well. With the
entry present, `replace` can throw on a failed write. A caller may
retry on that error where `false` would tell it to stop.

### What the caller must learn

Try `intent read description:src.reminders.reminders-js:failed-write-never-confirms`.
When the store refuses a write, `setReminder` must raise the error and
leave the earlier reminder intact. These facts matter at the call even
if no notification is due yet. Put the Check under **What callers rely
on**. Use the error at the call and the entries seen on reopening as
evidence. A log line could coexist with an ordinary success return.

The test file's Description names one test that observes both facts.
The store is made to refuse the write, so the test examines what
the queue and the caller do with that refusal. It cannot establish
how a real disk behaves. A change to the queue reaches this Check
by `selects` in the Description of `src/`. A change to the caller
reaches it by placement. Try each path on its own.

## Relations

Write a relation after reading both ends. A Description says `serves`
for a Behavior its code helps deliver, `follows` for a Blueprint it
keeps and `keeps` for an Assurance it upholds. These lines bring the
records and their Checks to the work. A caller's Description does not
inherit the queue's relations merely by calling the queue.

Keep three other questions apart.

| Question | Where to write the line | What it says |
| --- | --- | --- |
| What other file have I explained? | A file or folder Description | `covers` names an existing file by its path from the project root. |
| Where could this Check be broken, even by a new file? | A folder Description | `selects` names a Check and a pattern relative to that folder. |
| Which test can decide this Check? | The Description placed at the test file itself | `applies` names a Check and the test in that file. |

The `covers` line in Reminders brings the snooze Description to a
change in `src/reminders/snooze-times.js`. That file gets the unit's
explanation, its Checks and the route through `serves` to the Behavior.
A Description placed at a folder above the file would come with the
change too. Its presence alone would leave the file unexplained.

### Get a Check to a new file

Suppose a voice command can snooze a reminder. Its first version
could count from the alert instead of the command. If the files that
work out the delay are named `snooze*.js` under `src/reminders/`,
consider this line under **Relations** in the Description of `src/`.

```markdown
- selects behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes for reminders/**/snooze*.js
```

Match the [glob](../spec/project.md#globs) against the whole path
below `src/`. The `**` stands for zero or more folders. The rule can
link before the first file exists. It brings that one Check and its
record for context. By itself it neither brings `others-untouched` nor
follows the Behavior's `bounded by` line. It explains no file and
names no test.

After `intent validate`, try the paths separately from the project
root. [Listing the Checks](../spec/relations.md#checks-for-a-change)
starts no report form.

```sh
intent checks --list src/reminders/voice/snooze.js
intent checks --list src/reminders/voice/dismiss.js
intent checks --list src/reminders/snooze-times.js
```

1. The new `voice/snooze.js` should bring the named Check by this rule.
   A missing explanation is still work to do when the file is added.
2. The rule should give no reason for `voice/dismiss.js`. If the Check
   still appears, read why. Another route may be right.
3. The delay file matches too. Its ordinary route through `covers`
   and `serves` still brings **all** the Behavior's Checks, each once,
   and the Assurance that bounds it.

A folder's own Checks already go to every path beneath it. A selection
adds to what a change brings. It cannot narrow a broad `serves` line or
restrict a folder's own Checks. If the new code serves the Behavior,
say so in the Description that explains it. A rule for the delay alone
would miss a change that delayed B as well.

### When the path changes

Try the old and new paths separately. A deleted path can still match
a folder rule. A `covers` line naming a file that is gone no longer
explains it. Where the listing suggests possible Checks from that
Description, use them to investigate. They are outside the selection
and tell you nothing certain about the earlier code. After a move,
[follow the code](../spec/currency.md#follow) and check the patterns
against the new names.

## The Description of a test file

A test file gets an explanation like any other file. Say what starts
the case, what stands in for the real world, what is observed and what
the test leaves unexamined. Read each proposed tie, including one
[handed on in a report](keeping-true.md#what-the-agents-writing-code-reported),
against the actual test.

```markdown
- applies behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes, "comes back once"
```

This line belongs in the Description of `tests/reminders/snooze.test.js`.
Even a folder that covers that file cannot write it. Open the Check
with `intent read <check id>`. Start with the section it protects.
For the Reminders example, ask four questions.

1. **Did the test reach the case?** Snooze after the first notification.
   If the tap and the notification are simultaneous, a timer started at
   the wrong event looks right.
2. **Where did the answer come from?** The Behavior supplies ten
   minutes. Importing the delay from `snooze-times.js` for the expected
   value lets one edit change both answers.
3. **Which assertion would fail?** The scheduler records the time of
   the tick that sends. A jump from eight minutes to ten can hide a
   nine-minute delay. Look for a tick just before ten, the one when
   due and later observations that would catch another send.
4. **How far does the observation reach?** A list of sends in one
   notifier can tell you what that notifier was asked to send. Can
   it tell you what arrived on a phone? [Check the promise](behavior.md#challenge-the-two-checks)
   before crediting the test with the whole claim.

Write `applies` only if this one test decides the whole Check on its
own. If several tests decide it only together, describe what each
misses and leave the tie out. [Split the claim](checks.md#one-claim-or-several)
only where the parts need independent answers. A Check a test could
decide stays `test` even while no test qualifies. When several tests
are named for one Check, each must decide it alone.

Quote the test's full name. For a [linked tie](../spec/relations.md#model-edges)
to be in force, the Check must declare `test` and the name must occur
in the file. The text can survive in a comment or inside a longer name
after a rename. Verify the full name against the runnable test.
A test named against `judgment` cannot replace the judge. Even an
inactive linked tie can bring the record to a change in the test file.

The listing shows changes under the Description that supplies the
test. Reread the test and its helpers. Both `applies` and `selects`
make the named Check a [source](../spec/currency.md#stamps) of the
Description. A change of method alone leaves the Check's hash intact.
Revisit the tie and the selection when the method or the protected
section changes, even if `intent drift` is quiet. Stamp the
Description only after rereading it against its sources.
