import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCommand } from '../../apps/cli/src/run.mjs';
import { readChange } from '../../library/src/git.mjs';
import { repo, write, readText } from '../support.mjs';

function project(t) {
  const root = repo({
    'app/intent/intent.json': '{"name":"app","code":["src"],"packs":[]}\n',
    'app/src/tracked.js': 'before\n',
  });
  t.after(() => fs.rmSync(path.dirname(root), { recursive: true, force: true }));
  return path.join(root, 'app');
}

test('a temporary index inside a clean project leaves the change empty', (t) => {
  const cwd = project(t), temp = path.join(cwd, 'src');
  t.mock.method(os, 'tmpdir', () => temp);
  const change = readChange(cwd);
  assert.deepEqual(change.paths, []);
  assert.deepEqual(change.untracked, []);
  assert.equal(change.uncommitted, false);
  assert.deepEqual(fs.readdirSync(temp), ['tracked.js']);
});

test('a symlink to a nested project uses its actual parent repository index', (t) => {
  const cwd = project(t), alias = path.join(path.dirname(path.dirname(cwd)), 'alias');
  fs.symlinkSync(cwd, alias, 'junction');
  assert.deepEqual(readChange(alias).paths, []);
  write(cwd, { 'src/tracked.js': 'edited\n', 'src/new.js': 'added\n' });
  const change = readChange(alias);
  assert.deepEqual(change.paths, ['src/new.js', 'src/tracked.js']);
  assert.deepEqual(change.untracked, ['src/new.js']);
  assert.deepEqual(change, readChange(cwd));
});

test('a symlinked temporary folder keeps real changes visible and the report fingerprint stable', async (t) => {
  const cwd = project(t), link = path.join(path.dirname(cwd), 'tmp-link');
  fs.symlinkSync(path.join(cwd, 'src'), link, 'junction');
  t.mock.method(os, 'tmpdir', () => link);
  write(cwd, { 'src/tracked.js': 'after\n', 'src/new.js': 'new\n', 'src/intent-comparison-abcdef/index': 'mine\n' });
  const result = await runCommand(['checks'], { cwd });
  const name = /intent report (\S+)$/m.exec(result.text)?.[1];
  assert.ok(name, result.text);
  const file = `intent/.reports/${name}.md`, form = readText(cwd, file);
  const header = JSON.parse(form.split('\n')[1]);
  assert.deepEqual(header.paths, ['src/intent-comparison-abcdef/index', 'src/new.js', 'src/tracked.js']);
  assert.equal(header.uncommitted, true);
  assert.match(form, /Not tracked by git, so read them as they are: src\/intent-comparison-abcdef\/index, src\/new\.js\.\n/);
  write(cwd, { [file]: form.replaceAll('\n- \n', '\n- none\n') });
  const kept = await runCommand(['report', name], { cwd });
  assert.equal(kept.exitCode, 0, kept.text);
  assert.equal(JSON.parse(readText(cwd, `intent/.reports/kept/${name}.md`).split('\n')[1]).codeMoved, false);
  assert.equal(readText(cwd, 'src/intent-comparison-abcdef/index'), 'mine\n');
});
