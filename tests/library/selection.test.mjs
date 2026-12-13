// A folder can select a Check for a path without explaining the file or expanding the Check's owner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { driftOf, kindOf, listGaps, parseRelationLine, readProject, stamp, testsInForce, walk } from '../../library/src/index.mjs';
import { FIXTURES, readText, record, tempDir, write } from '../support.mjs';

const owner = 'blueprint:scheduler', durable = `${owner}:durable`, sender = `${owner}:only-sender`;
const blueprint = 'intent/blueprint/scheduler.md', folder = 'intent/description/src/README.md';
const find = (w, id = owner) => w.records.find((r) => r.id === id);
const selects = (check, glob) => `- selects ${check} for ${glob}`;
const description = (id, ...lines) => record(id, 'Writers', `How reminders are queued.\n\n## Relations\n\n${lines.join('\n')}\n`);

function project(t, files = {}) {
  const root = tempDir('intent-selection-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(FIXTURES, 'project/selection'), root, { recursive: true });
  write(root, files);
  return root;
}

test('selects requires one Check ID, the literal separator and a project glob, including any interior spaces', () => {
  const glob = 'dir for two/**/a ?.js';
  assert.deepEqual(parseRelationLine(selects(sender, glob)), { verb: 'selects', target: sender, glob });
  for (const line of [selects(owner, '*.js'), selects('x:y:z', '*.js'), `- selects ${sender}`, `- selects ${sender}  for *`,
    `- selects ${sender} for  *`, `- selects ${sender} FOR *`, `- selects  ${sender} for *`,
    ...['', '../*', './x', '/a.js', 'a/', 'a//b', '***', 'a**', '**x', 'a\\b', 'a\tb'].map((g) => selects(sender, g))]) {
    assert.deepEqual(parseRelationLine(line), { code: 'RELATION_LINE' }, line);
  }
});

test('only well-formed lines from the right layer name a source, and only linked lines can select', (t) => {
  const missing = `${owner}:missing`;
  const root = project(t, {
    'intent/behavior/delivery.md': record('behavior:delivery', 'Delivery', `Delivery.\n\n## Relations\n\n${selects(sender, '*')}\n${selects(owner, '*')}\n`),
    [folder]: description('description:src', selects(missing, '*.js'), selects(sender, 'a**.js')),
    'intent/description/src/create.js.md': description('description:create', selects(sender, '*.js'), selects(missing, '*')),
  });
  const M = readProject(root);
  assert.deepEqual(M.diagnostics.map((d) => [d.line, d.code]), [
    [10, 'RELATION_LAYER'], [11, 'RELATION_LINE'], [10, 'SELECTS_CHECK_MISSING'], [11, 'RELATION_LINE'],
    [10, 'SELECTS_FOLDER'], [11, 'SELECTS_FOLDER'],
  ]);
  assert.deepEqual(M.records.get('behavior:delivery').sources, []);
  assert.deepEqual(M.records.get('description:src').sources, [{ source: missing, kind: 'check' }]);
  assert.deepEqual(M.records.get('description:create').sources, [
    { source: 'src/create.js', kind: 'code' }, { source: sender, kind: 'check' }, { source: missing, kind: 'check' },
  ]);
  assert.deepEqual(M.edges, []);
  assert.deepEqual(walk(M, { paths: ['src/create.js'] }).checks, []);
  assert.deepEqual(listGaps(M).descriptionsThatRelateToNothing, ['description:create', 'description:src']);
});

test('new and deleted files select only the named Check, including outside the code roots, never inside intent/', (t) => {
  const root = project(t, {
    'intent/description/README.md': description('description:root', selects(durable, '**/*.cfg')),
    'src/old.js': 'old\n', 'extra/config.cfg': 'value\n',
  });
  fs.unlinkSync(path.join(root, 'src/old.js'));
  for (const index of [true, true, false]) {
    const M = readProject(root, { index });
    for (const p of ['src/create.js', 'src/old.js', 'src/new/a.js', 'src/even/deeper/b.js']) {
      assert.deepEqual(walk(M, { paths: [p], change: true }).checks, [sender], p);
      assert.equal(M.explained.has(p), false);
    }
    for (const p of ['extra/config.cfg', 'extra/gone.cfg', 'new.cfg']) {
      assert.deepEqual(walk(M, { paths: [p] }).checks, [durable], p);
    }
    for (const p of ['srcx/a.js', 'src/x.ts', 'elsewhere/src/x.js', 'intent/file.cfg', 'intent/.index/a.cfg']) {
      assert.deepEqual(walk(M, { paths: [p] }).checks, [], p);
    }
    assert.deepEqual(M.applies, []);
    const gaps = listGaps(M);
    assert.deepEqual(gaps.codeNobodyExplains, ['src/create.js']);
    assert.deepEqual(gaps.checksNothingApplies.map((x) => x.id), [durable]);
    assert.deepEqual(gaps.descriptionsThatRelateToNothing, []);
  }
});

test('overlapping matches keep every distinct reason on its Check, by input, nearest folder and line', (t) => {
  const root = project(t, {
    'src/new/p.js': 'p\n',
    'intent/description/src/new/README.md': description('description:new', selects(sender, '?.js'), selects(sender, '?.js')),
    'intent/description/README.md': description('description:root', selects(durable, 'src/new/*.js')),
  });
  const M = readProject(root);
  assert.deepEqual(M.diagnostics.map((d) => [d.line, d.code]), [[11, 'RELATION_REPEATED']]);
  const w = walk(M, { paths: ['src/new/p.js', 'src/create.js', 'src/new/p.js', 'src'] });
  const expected = [
    ['description:new', sender, '?.js', 'src/new/p.js'],
    ['description:src', sender, '**/*.js', 'src/new/p.js'],
    ['description:src', sender, 'new/*.js', 'src/new/p.js'],
    ['description:root', durable, 'src/new/*.js', 'src/new/p.js'],
    ['description:src', sender, '**/*.js', 'src/create.js'],
  ].map(([id, check, glob, p]) => ({ check, reason: `${id} selects ${check} for ${glob} (matches ${p})` }));
  const rec = find(w);
  assert.deepEqual(rec.scoped, expected);
  assert.deepEqual(rec.reasons, expected.map((x) => x.reason));
  assert.deepEqual(rec.marked, []);
  assert.deepEqual(rec.selected, [durable, sender]);
  assert.deepEqual(w.checks, [durable, sender]);
});

test('folders use code descendants only for matching, without seeding their records or matching the folder name', (t) => {
  const root = project(t, {
    'src/a/deep.js': 'module\n', 'src/.hidden.js': 'hidden\n', 'src/binary.js': '\0', 'outside/also.js': 'outside\n',
    'src/empty.js/note.txt': 'text\n',
    'intent/description/src/a/deep.js.md': description('description:deep', `- follows ${owner}`),
  });
  const M = readProject(root);
  const w = walk(M, { paths: ['.'] });
  assert.deepEqual(w.records.map((r) => r.id), [owner]);
  assert.deepEqual(w.checks, [sender]);
  assert.deepEqual(find(w).reasons, ['src/a/deep.js', 'src/create.js'].map((p) =>
    `description:src selects ${sender} for **/*.js (matches ${p})`));
  assert.deepEqual(walk(M, { paths: ['src/empty.js'] }).checks, []);
  assert.deepEqual(walk(M, { paths: ['src/a/deep.js'] }).checks, [durable, sender]);
});

test('a selector never walks up or down, and an ordinary route still brings the full owner and its links', (t) => {
  const root = project(t, { 'intent/behavior/delivery.md': record('behavior:delivery', 'Delivery', 'Delivery.\n') });
  write(root, { [blueprint]: readText(root, blueprint) + '\n## Relations\n\n- serves behavior:delivery\n' });
  const M = readProject(root);
  for (const seeds of [{ ids: ['description:src'] }, { paths: [folder] }, { words: ['enqueue'] }]) {
    assert.deepEqual(walk(M, seeds).records.map((r) => r.id), ['description:src']);
  }
  assert.deepEqual(walk(M, { ids: [owner] }).records.map((r) => r.id), [owner, 'behavior:delivery']);
  const p = 'src/create.js';
  const scoped = walk(M, { paths: [p] });
  assert.equal(find(scoped, 'behavior:delivery'), undefined);
  assert.deepEqual(scoped.checks, [sender]);
  for (const seeds of [{ ids: [owner] }, { ids: [sender] }, { words: ['scheduler'] }, { paths: [blueprint] }]) {
    const w = walk(M, { ...seeds, paths: [p, ...(seeds.paths ?? [])] });
    assert.deepEqual(w.checks, [durable, sender]);
    assert.deepEqual(find(w).selected, w.checks);
    assert.equal(find(w).distance, 0);
    assert.ok(find(w, 'behavior:delivery'));
    assert.deepEqual(find(w).scoped, find(scoped).scoped);
    assert.ok(find(w).reasons.includes(find(scoped).reasons[0]));
  }
});

test('a matching selector preserves the ordinary distance and all Checks of a whole-product Assurance', (t) => {
  const id = 'assurance:delivery';
  const root = project(t, { [folder]: description('description:src', selects(`${id}:only-sender`, '*.js')) });
  write(root, { 'intent/assurance/delivery.md': readText(root, blueprint).replace(owner, id)
    + '\n## Relations\n\n- bounds the whole product\n' });
  const w = walk(readProject(root), { paths: ['src/create.js'] });
  const rec = find(w, id);
  assert.deepEqual([rec.tier, rec.distance, rec.late], [4, 2, true]);
  assert.deepEqual(rec.reasons, ['bounds the whole product',
    'description:src selects assurance:delivery:only-sender for *.js (matches src/create.js)']);
  assert.deepEqual(w.checks, ['assurance:delivery:durable', 'assurance:delivery:only-sender']);
});

test('a valid covers line still seeds a misplaced Description, which cannot select without a folder', (t) => {
  const root = project(t, {
    'intent/behavior/misplaced.md': description('description:misplaced', '- covers src/create.js',
      selects(durable, '*'), `- follows ${owner}`),
  });
  const M = readProject(root);
  assert.deepEqual(M.diagnostics.map((d) => d.code), ['RECORD_FOLDER', 'SELECTS_FOLDER']);
  assert.deepEqual(M.explained.get('src/create.js'), ['description:misplaced']);
  const w = walk(M, { paths: ['src/create.js'] });
  assert.deepEqual(w.records[0].reasons, ['covers src/create.js']);
  assert.deepEqual(find(w).reasons, ['description:misplaced follows it',
    `description:src selects ${sender} for **/*.js (matches src/create.js)`]);
  assert.deepEqual(w.checks, [durable, sender]);
});

test('a folder stamps only the named Check, once across globs, and detects a change to that Check', (t) => {
  const root = project(t);
  assert.equal(stamp({ cwd: root, ids: ['description:src'] }).outcome, 'answer');
  const before = readProject(root);
  const rec = before.records.get('description:src');
  assert.deepEqual(rec.sources, [{ source: sender, kind: 'check' }]);
  assert.deepEqual(rec.readAgainst.map(({ source, hash }) => [source, hash]), [[sender, before.checks.get(sender).hash]]);
  const edits = readText(root, blueprint).replace('The scheduler owns delivery', 'Delivery rules').replace('The writer confirms', 'A writer confirms');
  write(root, { [blueprint]: edits, 'src/extra.js': 'new\n' });
  const after = readProject(root);
  assert.equal(driftOf(after, after.records.get(rec.id)).state, 'unchanged');
  write(root, { [blueprint]: edits.replace('Only the scheduler calls', 'Only one scheduler calls') });
  const changed = readProject(root);
  assert.deepEqual(driftOf(changed, changed.records.get(rec.id)).changes,
    [{ source: sender, kind: 'check', change: 'the Check changed' }]);
});

test('a conflicting test stays linked without changing the declared method, even with its name in the file', (t) => {
  const root = project(t, {
    'tests/send.js': 'named test\n',
    'intent/description/tests/send.js.md': description('description:tests', `- applies ${sender}, "named test"`, `- applies ${durable}, "named test"`),
  });
  const initial = readText(root, blueprint);
  for (const kind of ['judgment', 'none yet', 'test', 'judgment']) {
    write(root, { [blueprint]: initial.replace('**Applied by.** judgment', `**Applied by.** ${kind}`) });
    const M = readProject(root);
    const c = M.checks.get(sender);
    assert.deepEqual(M.diagnostics.map((d) => d.code), kind === 'test' ? [] : ['APPLIES_KIND']);
    assert.deepEqual(M.records.get('description:tests').live.map((r) => r.inForce), [kind === 'test', true]);
    assert.deepEqual(M.edges.filter((e) => e.verb === 'applies').map((e) => e.check), [sender, durable]);
    assert.equal(kindOf(M, c), kind);
    assert.equal(testsInForce(M, sender).length, kind === 'test' ? 1 : 0);
    assert.deepEqual(listGaps(M).checksNothingApplies.map((x) => x.id), kind === 'none yet' ? [sender] : []);
    const rec = find(walk(M, { paths: ['tests/send.js'] }));
    assert.deepEqual(rec.selected, [durable, sender]);
    assert.deepEqual(rec.marked, [durable, sender]);
  }
});
