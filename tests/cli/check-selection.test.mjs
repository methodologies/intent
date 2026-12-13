// Selection and the handoff to a fresh judge use the same paths, both in and outside git.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { changeForCheck, checks, read, readProject, reviewOf } from '../../library/src/index.mjs';
import { runCommand } from '../../apps/cli/src/run.mjs';
import { copyFixture, git, write, readText, record } from '../support.mjs';

const owner = 'blueprint:scheduler', sender = `${owner}:only-sender`, durable = `${owner}:durable`;
const decision = 'intent/blueprint/scheduler.md', folder = 'intent/description/src/README.md';
const run = (cwd, ...argv) => runCommand(argv, { cwd });
const now = () => new Date('2026-12-12T11:00:00Z');

function project(t, files = {}, commit = false) {
  const cwd = copyFixture('selection');
  t.after(() => fs.rmSync(path.dirname(cwd), { recursive: true, force: true }));
  write(cwd, { 'intent/.gitignore': '.index/\n.reports/\n', ...files });
  if (commit) {
    git(cwd, 'init', '-q', '-b', 'main');
    git(cwd, 'add', '-A');
    git(cwd, 'commit', '-q', '-m', 'intent');
  }
  return cwd;
}

test('list, judge and Fetch distinguish the selected Check from the full record supplied as context', async (t) => {
  const cwd = project(t, { 'src/queue.txt': 'a queue', 'src/new/send.js': 'send()\n' });
  const paths = ['src/queue.txt', 'src/new/send.js'];
  fs.appendFileSync(path.join(cwd, folder), `- selects ${durable} for *.txt\n`);
  const result = await run(cwd, 'checks', '--list', ...paths);
  assert.equal(result.exitCode, 0, result.text);
  const [durability, senderText] = result.text.split('\n  judgment');
  assert.match(durability, /paths: src\/queue\.txt\n +why: description:src selects blueprint:scheduler:durable for \*\.txt/);
  assert.doesNotMatch(durability, /selects .*only-sender/);
  assert.match(senderText, /protects: Decision\n +paths: src\/new\/send\.js\n +why: description:src selects blueprint:scheduler:only-sender/);
  assert.doesNotMatch(senderText, /selects .*durable/);
  assert.match(senderText, /No form was written\. To start one: intent checks src\/queue\.txt src\/new\/send\.js/);
  const judge = (await run(cwd, 'checks', ...paths, '--judge', sender)).text;
  assert.match(judge, /The change it bears on:\n  src\/new\/send\.js\n  why: description:src selects/);
  assert.match(judge, /The whole change:\n  src\/new\/send\.js\n  src\/queue\.txt/);
  assert.doesNotMatch(judge, /selects .*durable/);
  for (const args of [['--list', '--judge', sender], ['--list=false'], ['--list='], ['--list', '--list']]) {
    const r = await run(cwd, 'checks', ...args);
    assert.equal(r.exitCode, 2);
    assert.match(r.text, /^error ARGS /);
  }
  for (const dir of ['.reports', '.index']) assert.equal(fs.existsSync(path.join(cwd, 'intent', dir)), false);
  const fetched = (await run(cwd, 'fetch', paths[1])).text;
  assert.match(fetched, /^2 records, 1 Check bear/);
  assert.doesNotMatch(fetched.split('Each record, whole:')[0], /Check durable/);
  assert.match(fetched, /Selected Checks: only-sender\. Other Checks in this record are context\.[\s\S]+### Check durable/);
  const form = (await run(cwd, 'checks', paths[1])).text;
  const name = /intent report (\S+)$/m.exec(form)[1];
  assert.deepEqual(JSON.parse(readText(cwd, `intent/.reports/${name}.md`).split('\n')[1]).checks, [sender]);
});

test('the pending form, a damaged form and a kept report all survive name collisions and listing', () => {
  const cwd = copyFixture('selection');
  const opts = { cwd, paths: ['src/create.js'], now };
  const dir = path.join(cwd, 'intent/.reports');
  try {
    const first = checks({ ...opts, random: () => '0000' });
    assert.equal(first.outcome, 'answer');
    const firstFile = path.join(dir, '2026-12-12-0000.md');
    fs.appendFileSync(firstFile, 'Partial answers to keep.\n');
    const before = fs.readFileSync(firstFile);
    write(dir, { 'kept/2026-12-12-0001.md': 'kept', '2026-12-12-0002.md': 'bad' });
    const candidates = ['0000', '0001', '0002', '0003'];
    const fresh = checks({ ...opts, random: () => candidates.shift() });
    assert.match(fresh.text, /Pending forms for the same start: 2026-12-12-0000\./);
    assert.match(fresh.text, /intent report 2026-12-12-0003/);
    assert.doesNotMatch(readText(dir, '2026-12-12-0003.md'), /Partial answers/);
    assert.match(checks({ ...opts, list: true }).text, /Pending forms for the same start: 2026-12-12-0000, 2026-12-12-0003/);
    assert.doesNotMatch(checks({ ...opts, paths: ['src/other.js'], list: true }).text, /Pending forms/);
    assert.equal(readText(dir, 'kept/2026-12-12-0001.md'), 'kept');
    assert.equal(readText(dir, '2026-12-12-0002.md'), 'bad');
    assert.deepEqual(fs.readFileSync(firstFile), before);
  } finally { fs.rmSync(path.dirname(cwd), { recursive: true, force: true }); }
});

test('a blocked reports folder prevents a write, never a read-only selection', (t) => {
  const cwd = project(t, { 'intent/.reports': 'work to preserve' });
  const opts = { cwd, paths: ['src/create.js'] };
  assert.match(checks(opts).text, /^error FORM_WRITE/);
  assert.equal(checks({ ...opts, list: true }).outcome, 'answer');
  assert.equal(readText(cwd, 'intent/.reports'), 'work to preserve');
});

test('read gives the section, source of the expectation, incoming and outgoing connections and the test drift', async (t) => {
  const cwd = copyFixture('tiny');
  t.after(() => fs.rmSync(path.dirname(cwd), { recursive: true, force: true }));
  const r = await run(cwd, 'read', 'blueprint:one-stored-queue-holds-every:one-firer');
  assert.match(r.text, /protects: Rejected/);
  assert.match(r.text, /independent source of each expectation/);
  assert.match(r.text, /If it escapes, suggest a change to the Check/);
  for (const verb of ['serves', 'keeps', 'practice', 'follows']) assert.ok(r.text.split('Written connections')[1].includes(` ${verb} `), verb);
  const c = await run(cwd, 'checks', '--list', 'src/scheduler/queue.js');
  assert.match(c.text, /tests\/queue\.test\.js "survives a kill at each step"\n +May be out of date: description:tests\.queue-test-js: tests\/queue\.test\.js changed/);
});

test('a conflicting applies cannot replace the author’s chosen judgment', (t) => {
  const cwd = project(t, { 'src/test.js': 'looks good',
    'intent/description/src/test.js.md': record('description:test', 'Test', `A test.\n\n## Relations\n\n- applies ${sender}, "looks good"\n`) });
  const r = checks({ cwd, paths: ['src/create.js'], list: true });
  assert.match(r.text, /judgment +blueprint:scheduler:only-sender/);
  assert.match(r.text, /inactive: src\/test\.js "looks good" \(APPLIES_KIND/);
  assert.match(r.text, /intent checks --judge blueprint:scheduler:only-sender/);
});

test('Review reads each listed file once, distinguishes edited context and section moves, and follows deleted selector targets', async (t) => {
  const cwd = project(t, {}, true);
  const original = readText(cwd, decision);
  const diff = (s) => {
    write(cwd, { [decision]: s });
    const r = reviewOf({ cwd, index: false });
    assert.ok(!r.refusal, r.refusal?.text);
    return r;
  };
  const trace = path.join(path.dirname(cwd), 'trace.txt');
  const old = process.env.GIT_TRACE;
  try {
    process.env.GIT_TRACE = trace;
    const r = diff(original.replace('Writers wait', 'All writers wait'));
    assert.deepEqual(r.changed[0].reconsider, [durable, sender].map((id) => ({ id, was: 'Decision', now: 'Decision' })));
    assert.deepEqual(r.changed[0].changedChecks, []);
    assert.deepEqual(r.judged, [durable, sender]);
    const shown = fs.readFileSync(trace, 'utf8').split('\n').filter((l) => l.includes('git show ')).map((l) => l.split('git show ')[1]);
    assert.equal(shown.length, 3, shown.join('\n'));
    assert.equal(new Set(shown).size, shown.length);
  } finally {
    if (old === undefined) delete process.env.GIT_TRACE;
    else process.env.GIT_TRACE = old;
  }
  assert.deepEqual(diff(original.replace('### Check only-sender', '## Exception\n\n### Check only-sender')).changed[0].reconsider,
    [{ id: sender, was: 'Decision', now: 'Exception' }]);
  assert.deepEqual(diff(original + '\n## Elsewhere\n\nAnother decision.\n').judged, []);
  fs.rmSync(path.join(cwd, decision));
  const removed = reviewOf({ cwd });
  assert.deepEqual(removed.removed[0].relatedFrom, ['description:src']);
  assert.deepEqual(removed.dangling.map((d) => d.code), ['SELECTS_CHECK_MISSING', 'SELECTS_CHECK_MISSING']);
});

test('the literal diff shows the relevant file while the full diff and path list reach a second changed file', (t) => {
  const cwd = project(t, { 'routes/[id]/page.js': 'literal\n', 'routes/i/page.js': 'sibling\n',
    'intent/description/routes/[id]/page.js.md': record('description:route', 'Route', 'This writer follows the decision.\n\n## Relations\n\n- follows blueprint:scheduler\n') }, true);
  write(cwd, { 'routes/[id]/page.js': 'new literal\n', 'routes/i/page.js': 'new sibling\n', 'other.js': 'new outsider\n' });
  const output = checks({ cwd, judge: sender, base: 'HEAD' }).text;
  const [focused, full] = output.split('The whole change:');
  assert.doesNotMatch(focused, /routes\/i\/page|other\.js/);
  assert.match(full, /not tracked by git, so read them as they are: other\.js/);
  const diff = (s) => {
    const command = s.split('\n').find((l) => l.startsWith('  git '));
    assert.ok(command, s);
    const r = spawnSync('sh', ['-c', command], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  const one = diff(focused);
  assert.match(one, /\+new literal/);
  assert.doesNotMatch(one, /sibling/);
  assert.match(diff(full), /\+new sibling/);
});

test('a directory replacing a file cannot hide the deletion from Fetch, Check selection, judgment or the report', async (t) => {
  const cwd = project(t, {}, true);
  fs.unlinkSync(path.join(cwd, 'src/create.js'));
  write(cwd, { 'src/create.js/impl.ts': 'moved writer' });
  for (const staged of [false, true]) {
    if (staged) git(cwd, 'add', '-A');
    const listing = checks({ cwd, list: true });
    assert.match(listing.text, /1 Check bears on your change/);
    assert.match(listing.text, /paths: src\/create\.js\n +why: description:src selects/);
    assert.match((await run(cwd, 'fetch')).text, /Check only-sender/);
    assert.equal(checks({ cwd, judge: sender }).outcome, 'answer');
    assert.match(checks({ cwd }).text, /1 Check bears on your change/);
    assert.match((await run(cwd, 'fetch', 'src/create.js')).text, /0 Checks bear on what you gave/);
  }
});

test('moving Checks between identical section headings and prose prompts reconsideration', (t) => {
  const cwd = project(t);
  const [lead, first, second] = readText(cwd, decision).split('### Check ');
  const pair = (a, b) => `${lead.split('## Decision')[0]}## Conditions\n\nSame text.\n\n### Check ${a}\n## Conditions\n\nSame text.\n\n### Check ${b}`;
  write(cwd, { [decision]: pair(first, second) });
  git(cwd, 'init', '-q', '-b', 'main');
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-q', '-m', 'two sections');
  write(cwd, { [decision]: pair(second, first) });
  const r = reviewOf({ cwd });
  assert.deepEqual(r.changed[0].reconsider, [
    { id: sender, was: 'Conditions (section 2)', now: 'Conditions (section 1)' },
    { id: durable, was: 'Conditions (section 1)', now: 'Conditions (section 2)' },
  ]);
  assert.deepEqual(r.judged, [sender, durable]);
  const paths = ['src/create.js'];
  for (const output of [checks({ cwd, paths, judge: sender }), checks({ cwd, paths, list: true }), read({ cwd, ids: [sender] })]) {
    assert.match(output.text, /protects: Conditions \(section 1\)/);
  }
  assert.match(read({ cwd, ids: [durable] }).text, /protects: Conditions \(section 2\)/);
});

test('an inactive tie identifies its own target beside a sibling with an active test', (t) => {
  const file = 'tests/schedule.js', source = 'test("saved", () => {})';
  const cwd = project(t, { [file]: source, 'intent/description/tests/schedule.js.md':
    record('description:tests.schedule', 'Writes', `The storage test.\n\n## Relations\n\n- applies ${durable}, "saved"\n- applies ${sender}, "saved"\n`) }, true);
  write(cwd, { [file]: source + '\n' });
  const view = changeForCheck(readProject(cwd, { index: false }), durable);
  for (const output of [checks({ cwd, list: true }).text, checks({ cwd, judge: durable }).text, view.reasons.join('\n')]) {
    assert.ok(output.includes(`APPLIES_KIND, ${sender} does not declare test`), output);
    assert.doesNotMatch(output, /this Check does not declare test/);
  }
  assert.match(checks({ cwd, list: true }).text, /\n +tests\/schedule\.js "saved"/);
});

test('a sibling reached through an inactive test explains the actual route in each change view', (t) => {
  const file = 'tests/schedule.js', checkFile = 'intent/description/tests/schedule.js.md';
  const cwd = project(t, { [file]: 'test("saved", () => {})',
    [checkFile]: record('description:tests.schedule', 'Writes', `The storage test.\n\n## Relations\n\n- applies ${durable}, "saved"\n`) }, true);
  fs.unlinkSync(path.join(cwd, file));
  write(cwd, { [file + '/new.js']: 'different' });
  const M = readProject(cwd, { index: false });
  const view = changeForCheck(M, sender);
  for (const output of [checks({ cwd, list: true }).text, checks({ cwd, judge: sender }).text, view.reasons.join('\n')]) {
    assert.match(output, /names blueprint:scheduler:durable with applies .*inactive: DESCRIPTION_PLACE.*record also brings this Check/);
    assert.doesNotMatch(output, /APPLIES_TEST_MISSING/);
  }
  const connection = read({ cwd, ids: [durable] }).text;
  assert.match(connection, /inactive: DESCRIPTION_PLACE/);
  assert.doesNotMatch(connection, /APPLIES_TEST_MISSING/);
});

test('a whole-product reason survives beside a nearer link for only one of several changed paths', (t) => {
  const cwd = project(t, {
    'intent/assurance/whole.md': record('assurance:whole', 'Availability', 'Every write is saved.\n\n## Holds under\n\n### Check save\n\n**Claim.** Saves.\n**Fails when.** Lost.\n**Applied by.** judgment\n\n## Relations\n\n- bounds the whole product\n'),
    'intent/description/src/create.js.md': record('description:create', 'Create', 'A writer.\n\n## Relations\n\n- keeps assurance:whole\n'),
  });
  const result = checks({ cwd, paths: ['src/create.js', 'unrelated.txt'], judge: 'assurance:whole:save' });
  assert.match(result.text, /why: description:create keeps it\n +why: bounds the whole product/);
});

test('a read-only Git listing leaves the index untouched on a timestamp-only change', (t) => {
  const cwd = project(t, {}, true), index = path.join(cwd, '.git/index');
  const bytes = fs.readFileSync(index);
  fs.utimesSync(path.join(cwd, 'src/create.js'), 1000000000, 1000000000);
  assert.match(checks({ cwd, list: true, base: 'HEAD' }).text, /the change touches no paths/);
  assert.deepEqual(fs.readFileSync(index), bytes);
  assert.equal(fs.existsSync(path.join(cwd, 'intent/.index')), false);
});

test('partial failures in Git path, uncommitted or base reads give a refusal and preserve pending answers', async (t) => {
  const cwd = project(t, {}, true);
  write(cwd, { 'src/new.js': 'new', 'intent/.reports/previous.md': 'keep my work' });
  const bin = path.join(path.dirname(cwd), 'bin'), prior = process.env.PATH;
  write(bin, { git: `#!/bin/sh
case " $* " in
  *" $INTENT_FAIL "*) exit 128 ;;
esac
PATH="$INTENT_ORIGINAL_PATH" exec git "$@"
` });
  fs.chmodSync(path.join(bin, 'git'), 0o755);
  try {
    process.env.INTENT_ORIGINAL_PATH = prior;
    process.env.PATH = bin + path.delimiter + prior;
    for (const arg of ['--name-status', 'ls-files -z --others', '--name-only', '--show-prefix', 'ls-tree', 'show']) {
      process.env.INTENT_FAIL = arg;
      const runs = arg.startsWith('--name') || arg.startsWith('ls-files') ? ['checks', 'fetch', 'review'] : ['review'];
      for (const op of runs) {
        const r = await run(cwd, op, '--base', 'HEAD');
        assert.equal(r.exitCode, 2, `${op} ${arg}: ${r.text}`);
        assert.match(r.text, /^error CHANGE_READ/);
      }
    }
  } finally {
    process.env.PATH = prior;
    delete process.env.INTENT_ORIGINAL_PATH;
    delete process.env.INTENT_FAIL;
  }
  assert.deepEqual(fs.readdirSync(path.join(cwd, 'intent/.reports')), ['previous.md']);
  assert.equal(readText(cwd, 'intent/.reports/previous.md'), 'keep my work');
});

test('an index copy cannot hide an equal-size edit with a cached file timestamp', (t) => {
  const cwd = project(t, {}, true), file = path.join(cwd, 'src/create.js'), index = path.join(cwd, '.git/index');
  git(cwd, 'config', 'core.trustctime', 'false');
  const sameSecond = Math.floor(Date.now() / 1000) - 7;
  fs.writeFileSync(file, 'before\n');
  fs.utimesSync(file, sameSecond, sameSecond);
  git(cwd, 'add', 'src/create.js');
  git(cwd, 'commit', '-q', '-m', 'before');
  fs.utimesSync(index, sameSecond, sameSecond);
  fs.writeFileSync(file, 'after!\n');
  fs.utimesSync(file, sameSecond, sameSecond);
  const bytes = fs.readFileSync(index);
  for (let i = 0; i < 2; i++) assert.match(checks({ cwd, list: true }).text, /1 Check bears on your change/);
  assert.deepEqual(fs.readFileSync(index), bytes);
});
