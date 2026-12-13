// Check the examples as changes to code would reach them. Leave examples and their local reports alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checks, readProject, testsInForce, walk, driftOf, fetch } from '../../library/src/index.mjs';
import { REPO, readText, tempDir, write } from '../support.mjs';

function example(t, name) {
  const cwd = tempDir('intent-example-');
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.cpSync(path.join(REPO, 'examples', name), cwd, { recursive: true,
    filter: (f) => !['.index', '.reports', '.git', 'node_modules'].includes(path.basename(f)) });
  const M = readProject(cwd, { index: false });
  assert.deepEqual(M.diagnostics, []);
  for (const r of M.records.values()) assert.ok(['unchanged', 'nothing'].includes(driftOf(M, r).state), r.id);
  return cwd;
}

function prepare(cwd, file) {
  const options = { cwd, paths: [file] };
  const list = checks({ ...options, list: true });
  assert.match(list.text, /no Description explains this file/);
  assert.equal(fs.existsSync(path.join(cwd, 'intent/.reports')), false);
  const result = checks(options);
  assert.equal(result.outcome, 'answer', result.text);
  const name = /intent report (\S+)$/m.exec(result.text)[1];
  const header = JSON.parse(readText(cwd, `intent/.reports/${name}.md`).split('\n')[1]);
  assert.deepEqual(header.basis.map((b) => b.id), header.checks);
  for (const id of header.checks) assert.ok(list.text.includes(id), id);
  return header.checks;
}

test('Reminders reaches a new sender, a store losing delivery marks and a queue hiding failed writes', (t) => {
  const cwd = example(t, 'reminders'), file = 'src/reminders/sync.js';
  const sender = 'blueprint:only-scheduler-fires-reminders:no-second-sender';
  const failed = 'description:src.reminders.reminders-js:failed-write-never-confirms';
  const practice = 'discipline:js-async.errors-never-swallowed:store-errors-surface';
  // The guide tries two proposed paths first. Only one matches the folder's **/*.js rule.
  const proposed = (p) => checks({ cwd, paths: [p], list: true }).text;
  const javascript = proposed(file), json = proposed('src/reminders/labels.json');
  assert.ok(javascript.includes(sender) && javascript.includes(practice), javascript);
  assert.ok(!json.includes(sender) && json.includes(practice), json);
  write(cwd, { [file]: 'export const sync = (notifier, item) => notifier.send(item);\n' });
  assert.deepEqual(prepare(cwd, file), [sender, practice]);
  assert.ok(fetch({ cwd, args: [file] }).text.includes('no-second-sender'));
  const judge = checks({ cwd, paths: [file], judge: sender });
  assert.equal(judge.outcome, 'answer');
  assert.ok(judge.text.includes(`description:src selects ${sender} for **/*.js (matches ${file})`));
  const M = readProject(cwd);
  const selected = (p) => walk(M, { paths: [p], change: true }).checks;
  for (const p of ['src/reminders/reminders.js', 'src/scheduler/queue.js', 'tests/store/crash.test.js']) {
    assert.ok(selected(p).includes(failed), p);
  }
  assert.equal(testsInForce(M, failed)[0].path, 'tests/store/crash.test.js');
  assert.ok(selected('src/store/store.js').includes('behavior:reminder-fires-time-once-even:fires-once-after-restart'));
  assert.ok(selected('src/notify/notifier.js').includes('behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes'));
  assert.equal(selected('src/reminders/snooze.js').length, 6);
  assert.equal(selected('src/reminders/snooze.js').includes(failed), false);
});

test('Paint Studio brings the decisions a new input can bypass without every editing or import Check', (t) => {
  const cwd = example(t, 'paint-studio'), file = 'src/paste.js';
  write(cwd, { [file]: 'export const paste = (text) => JSON.parse(text);\n' });
  const proposed = prepare(cwd, file);
  const M = readProject(cwd);
  const selected = (p) => walk(M, { paths: [p], change: true }).checks;
  const structural = ['blueprint:every-project-read-one-parser:one-parser', 'blueprint:every-project-read-one-parser:size-before-parse',
    'blueprint:one-plain-document-model-owns:edits-through-model', 'blueprint:one-plain-document-model-owns:one-composition-path'];
  const whole = [...M.records.values()].filter((r) => r.wholeProduct).flatMap((r) => r.checks.map((c) => c.id));
  assert.equal(proposed.length, 8);
  assert.deepEqual(proposed.toSorted(), [...structural, ...whole].sort());
  for (const id of structural) {
    assert.ok(selected('src/index.html').includes(id), id);
    assert.ok(!selected('src/style.css').includes(id), id);
  }
  for (const p of ['src/model.js', 'src/app.js']) {
    assert.ok(selected(p).includes('blueprint:every-project-read-one-parser:refusal-leaves-saved-copy'));
    assert.ok(selected(p).includes('blueprint:one-plain-document-model-owns:gesture-one-edit'));
  }
});
