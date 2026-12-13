import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { openStore } from '../../src/store/store.js';
import { openQueue } from '../../src/scheduler/queue.js';
import { setReminder } from '../../src/reminders/reminders.js';
import { openApp, storeFile, sentFor } from '../support.js';

const NINE = Date.UTC(2026, 0, 5, 9, 0, 0);

test('kept after a crash', () => {
  const file = storeFile();
  // Record the confirmation synchronously. Do not let queued writes or shutdown handlers run.
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import fs from 'node:fs';
    import { openApp } from '../support.js';
    import { setReminder } from '../../src/reminders/reminders.js';
    const shown = setReminder(openApp(process.argv[1]).queue, 'call-anna', Number(process.argv[2]));
    fs.writeSync(1, JSON.stringify(shown));
    process.kill(process.pid, 'SIGKILL');
  `, file, String(NINE)], { cwd: new URL('.', import.meta.url), encoding: 'utf8', timeout: 10000 });
  assert.ifError(child.error);
  assert.equal(child.signal, 'SIGKILL', child.stderr);
  assert.deepEqual(JSON.parse(child.stdout), { shownAsSet: true, reminderId: 'call-anna' });
  const restarted = openApp(file);
  restarted.scheduler.start(NINE + 1);
  assert.ok(sentFor(restarted.notifier, 'call-anna').length >= 1);
});

test('a reminder that could not be stored is not shown as set, and the ones set before it stay', () => {
  const file = storeFile();
  setReminder(openApp(file).queue, 'call-anna', NINE);
  const saved = openApp(file).queue.entry('call-anna');
  assert.ok(saved);
  // The disk is full: every write fails. What was stored before stays readable.
  const store = openStore(file);
  const full = { read: store.read, write() { throw Object.assign(new Error('no space left on device'), { code: 'ENOSPC' }); } };
  assert.throws(() => setReminder(openQueue(full), 'pay-rent', NINE), { code: 'ENOSPC' });
  const restarted = openApp(file);
  assert.equal(restarted.queue.entry('pay-rent'), undefined);
  assert.deepEqual(restarted.queue.entry('call-anna'), saved);
});

test('a write that stops halfway leaves the document that was there', () => {
  const file = storeFile();
  const store = openStore(file);
  store.write({ entries: [{ reminderId: 'call-anna', due: NINE, fired: false }] });
  // The next document was being written beside the old one when the process died.
  fs.writeFileSync(`${file}.next`, '{"entries":[{"reminderId":"call-');
  assert.deepEqual(openStore(file).read(), { entries: [{ reminderId: 'call-anna', due: NINE, fired: false }] });
});
