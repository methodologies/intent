import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { setReminder } from '../../src/reminders/reminders.js';
import { openApp, storeFile, sentFor, MINUTE } from '../support.js';

const NINE = Date.UTC(2026, 0, 5, 9, 0, 0);

test('fires once after restart', () => {
  const file = storeFile();
  const first = openApp(file);
  first.scheduler.start(NINE - MINUTE);
  setReminder(first.queue, 'call-anna', NINE);
  setReminder(first.queue, 'feed-cat', NINE + 10 * MINUTE);
  setReminder(first.queue, 'pay-rent', NINE + 60 * MINUTE);
  first.scheduler.tick(NINE - 1);
  assert.deepEqual(first.notifier.sent, []);
  // Each start can use the preceding one's writes, but none of its in-memory delivery state.
  const starts = [20, 25, 30].map((minutes) => {
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import { openApp } from '../support.js';
      const app = openApp(process.argv[1]);
      app.scheduler.start(Number(process.argv[2]));
      console.log(JSON.stringify(app.notifier.sent));
    `, file, String(NINE + minutes * MINUTE)], { cwd: new URL('.', import.meta.url), encoding: 'utf8', timeout: 10000 });
    assert.ifError(child.error);
    assert.equal(child.status, 0, child.stderr);
    return { sent: JSON.parse(child.stdout) };
  });
  for (const id of ['call-anna', 'feed-cat']) {
    assert.deepEqual(starts.map((notifier) => sentFor(notifier, id).length), [1, 0, 0]);
    assert.deepEqual(sentFor(starts[0], id)[0], { reminderId: id, at: NINE + 20 * MINUTE, late: true });
  }
  assert.deepEqual(starts.map((notifier) => sentFor(notifier, 'pay-rent').length), [0, 0, 0]);
});

test('a reminder that falls due while the app runs is not marked late', () => {
  const { queue, notifier, scheduler } = openApp(storeFile());
  setReminder(queue, 'call-anna', NINE);
  scheduler.tick(NINE);
  assert.deepEqual(notifier.sent, [{ reminderId: 'call-anna', at: NINE, late: false }]);
});
