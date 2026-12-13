---
{"id":"behavior:reminder-fires-time-once-even"}
---
# A reminder fires at its time, once, even if the app was closed

A reminder on an open todo fires once at the chosen time. If the app is
closed, it fires on the next start with a late mark.

## Outcome

At the chosen time the person gets one notification for each reminder
still due. A reminder that falls due while the app is closed waits for
the next start. Its notification says it is late.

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

## Edge cases

- A reminder that is not yet due stays silent, whatever stops and starts in
  between.
- A reminder whose todo is completed before its time does not fire.
- The team has yet to decide what the person should see if the app
  stops between sending a notification and recording the send.

## Relations

- bounded by assurance:no-reminder-shown-set-ever-lost

## Read against

- assurance:no-reminder-shown-set-ever-lost sha256:caa71d4ad70a959e
