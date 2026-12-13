import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setReminder, completeTodo } from '../../src/reminders/reminders.js';
import { snooze } from '../../src/reminders/snooze.js';
import { openApp, storeFile, sentFor, MINUTE, HOUR } from '../support.js';

const NINE = Date.UTC(2026, 0, 5, 9, 0, 0);

test('comes back once', () => {
  const { queue, notifier, scheduler } = openApp(storeFile());
  setReminder(queue, 'call-anna', NINE);
  scheduler.tick(NINE);
  assert.deepEqual(sentFor(notifier, 'call-anna').map((n) => n.at), [NINE]);
  const snoozedAt = NINE + 2 * MINUTE;
  assert.equal(snooze(queue, 'call-anna', snoozedAt), true);
  // Derive the boundary from the Behavior, independently of the production delay.
  const due = snoozedAt + 10 * MINUTE;
  const sent = () => sentFor(notifier, 'call-anna').map((n) => n.at);
  for (const elapsed of [0, 2 * MINUTE, 4 * MINUTE, 6 * MINUTE, 8 * MINUTE, 10 * MINUTE - 1]) {
    scheduler.tick(snoozedAt + elapsed);
    assert.deepEqual(sent(), [NINE]);
  }
  scheduler.tick(due);
  assert.deepEqual(sent(), [NINE, due]);
  for (let elapsed = 0; elapsed <= HOUR; elapsed += 2 * MINUTE) scheduler.tick(due + elapsed);
  assert.deepEqual(sent(), [NINE, due]);
});

test('leaves other reminders alone', () => {
  const { queue, notifier, scheduler } = openApp(storeFile());
  setReminder(queue, 'call-anna', NINE);
  setReminder(queue, 'water-plants', NINE);
  setReminder(queue, 'pay-rent', NINE + 30 * MINUTE);
  scheduler.tick(NINE);
  const before = { fired: queue.entry('water-plants'), waiting: queue.entry('pay-rent') };
  assert.equal(snooze(queue, 'call-anna', NINE + MINUTE), true);
  // The reminder that fired in the same minute, and the one still waiting, are as they were.
  assert.deepEqual(queue.entry('water-plants'), before.fired);
  assert.deepEqual(queue.entry('pay-rent'), before.waiting);
  scheduler.tick(NINE + 11 * MINUTE);
  assert.equal(sentFor(notifier, 'water-plants').length, 1);
  assert.equal(sentFor(notifier, 'pay-rent').length, 0);
  scheduler.tick(NINE + 30 * MINUTE - 1);
  assert.equal(sentFor(notifier, 'pay-rent').length, 0);
  scheduler.tick(NINE + 30 * MINUTE);
  assert.deepEqual(sentFor(notifier, 'water-plants').map((n) => n.at), [NINE]);
  assert.deepEqual(sentFor(notifier, 'pay-rent').map((n) => n.at), [NINE + 30 * MINUTE]);
});

test('a snoozed reminder whose todo is completed does not come back', () => {
  const { queue, notifier, scheduler } = openApp(storeFile());
  setReminder(queue, 'call-anna', NINE);
  scheduler.tick(NINE);
  snooze(queue, 'call-anna', NINE + MINUTE);
  completeTodo(queue, 'call-anna');
  scheduler.tick(NINE + 11 * MINUTE);
  assert.equal(sentFor(notifier, 'call-anna').length, 1);
  assert.equal(snooze(queue, 'call-anna', NINE + 12 * MINUTE), false);
});
