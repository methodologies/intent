import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkContext, readProject } from '../../library/src/index.mjs';
import { REPO, record, tempDir, write } from '../support.mjs';

const id = 'behavior:snoozed-reminder-comes-back-once:once-after-ten-minutes';

test('a consumer gets the protected passage and active ties without changing the project', () => {
  const project = readProject(path.join(REPO, 'examples/reminders'), { index: false });
  const context = checkContext(project, id);
  assert.equal(context.owner.id, context.check.record);
  assert.equal(context.owner.meaningHash, project.records.get(context.owner.id).meaningHash);
  assert.equal(context.section.name, 'Outcome');
  assert.match(context.section.prose, /ten minutes/);
  assert.doesNotMatch(context.section.prose, /### Check/);
  assert.equal(context.method, 'test');
  assert.deepEqual(context.tests.map((x) => x.test), ['comes back once']);
  assert.deepEqual(JSON.parse(JSON.stringify(context)), context);
  assert.ok(!JSON.stringify(context).includes(REPO));
  const copy = structuredClone(context);
  context.check.claim = 'changed';
  context.tests[0].test = 'changed';
  assert.deepEqual(checkContext(project, id), copy);
  assert.equal(checkContext(project, 'behavior:missing:check'), null);
});

test('moving the same Check between repeated headings changes the context independently of its hash', (t) => {
  const root = tempDir();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const check = '### Check once\n\n**Claim.** Only once.\n**Fails when.** Twice.\n**Applied by.** judgment\n';
  const read = (parts) => {
    write(root, {
      'intent/intent.json': JSON.stringify({ name: 'test', code: [], packs: [] }),
      'intent/behavior/alert.md': record('behavior:alert', 'Alert', 'An alert.\n\n' + parts.join('\n')),
    });
    return checkContext(readProject(root, { index: false }), 'behavior:alert:once');
  };
  const a = '## Case\n\nFirst.\n', b = '## Case\n\nSecond.\n';
  const x = read([a, check, b]), y = read([a, b, check]), z = read([check, a, b]);
  assert.equal(x.check.hash, y.check.hash);
  assert.equal(x.section.name, y.section.name);
  assert.equal(x.section.number, 1);
  assert.equal(y.section.number, 2);
  assert.match(y.section.prose, /Second/);
  assert.equal(z.section.number, 0);
  assert.equal(z.section.line, null);
  assert.equal(z.section.name, null);
  assert.equal(z.method, 'judgment');
  assert.deepEqual(z.tests, []);
});
