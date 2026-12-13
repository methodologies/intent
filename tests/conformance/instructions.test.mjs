// Read and Checks use different instructions for a Check's strength and for one change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { REPO, copyFixture, readText, tempDir, write } from '../support.mjs';
import { runCommand } from '../../apps/cli/src/run.mjs';

function instructions(anchor) {
  const contract = readText(REPO, 'spec/checks.md');
  const section = contract.split(`<a id="${anchor}"></a>`)[1].split('<a id=')[0];
  const block = /\n   ```text\n([\s\S]*?)\n   ```/.exec(section);
  assert.ok(block, anchor);
  return block[1].split('\n').map(line => line.slice(3));
}

test('Read and Checks deliver the published instructions to the right judge', async t => {
  const cwd = copyFixture('selection');
  t.after(() => fs.rmSync(path.dirname(cwd), { recursive: true, force: true }));
  const id = 'blueprint:scheduler:only-sender';
  const review = await runCommand(['read', id], { cwd });
  const change = await runCommand(['checks', '--judge', id, 'src/create.js'], { cwd });
  assert.equal(review.exitCode, 0, review.text);
  assert.equal(change.exitCode, 0, change.text);
  const strength = instructions('judge-of-strength').join('\n  ');
  const judge = instructions('judge-of-a-change').join('\n  ');
  assert.ok(review.text.includes(`\n${strength}\n`), review.text);
  assert.ok(change.text.includes(`\nHow to judge:\n  ${judge}\n\nThe Check:\n`), change.text);
  assert.equal(fs.existsSync(path.join(cwd, 'intent/.reports')), false);
});

test('the writing guide produces one Check and selects it for a new reader only within scope', async t => {
  const cwd = tempDir();
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const run = async (...args) => {
    const answer = await runCommand(args, { cwd });
    assert.equal(answer.exitCode, 0, answer.text);
    return answer.text;
  };
  const guide = await run('guide', 'writing');
  assert.equal(guide, readText(REPO, 'base/writing.md'));
  const record = /```markdown\n([\s\S]*?)```/.exec(guide)[1];
  const id = 'behavior:rejected-member-imports:valid-row-before-error';
  const file = 'intent/behavior/rejected-member-imports.md';
  await run('start');
  await run('create', 'behavior', 'Rejected', 'member', 'imports');
  assert.equal(record.split('\n\n')[0], readText(cwd, file).split('\n\n')[0]);
  write(cwd, { [file]: record });
  assert.match(await run('validate'), /^1 record, 1 Check; 0 errors, 0 warnings\./);
  assert.match(await run('fetch', 'member', 'import'), /Check valid-row-before-error  test: none named yet/);
  assert.ok((await run('checks', '--list', file)).includes(id));
  assert.match(await run('read', id), /protects: Outcome\n/);

  // Exercise the literal relation in the guide independently of any ordinary route.
  const rule = /`(- selects [^`\n]+)`/.exec(guide)[1];
  write(cwd, { 'src/readers/first.js': '' });
  await run('create', 'description', 'src');
  const folder = 'intent/description/src/README.md';
  const text = readText(cwd, folder).replace('## How it works', 'Reads member imports.\n\n## How it works');
  write(cwd, { [folder]: text + rule + '\n' });
  for (const candidate of ['src/readers/first.js', 'src/readers/new.js', 'src/readers/sub/next.js']) {
    const answer = await run('checks', '--list', candidate);
    assert.ok(answer.includes(id), answer);
    assert.ok(answer.includes(rule.slice(2)), answer);
  }
  for (const other of ['src/new.js', 'src/readers/help.md']) {
    assert.ok(!(await run('checks', '--list', other)).includes(id), other);
  }
  assert.equal(fs.existsSync(path.join(cwd, 'intent/.reports')), false);
});
