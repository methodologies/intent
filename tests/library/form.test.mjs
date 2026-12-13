import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formText, readForm, readFormHeader, keptText, changeFingerprint, reportBasis, testAndFile } from '../../library/src/form.mjs';
import { parseRecord } from '../../library/src/record.mjs';
import { FIXTURES, readText, record, tempDir, write } from '../support.mjs';

const checks = [{ id: 'behavior:x:works', record: 'behavior:x', title: 'X', claim: 'It works.', failsWhen: 'It does not.', holdsWhen: '', how: ['judgment, by a judge other than you.'] }];
const basisFor = ({ id, claim }) => ({ id, claim, hash: 'sha256:' + 'c'.repeat(64) });
const change = { given: true, base: null, revision: null, uncommitted: null, paths: ['src/a.js'],
  change: 'sha256:' + 'a'.repeat(64), basis: checks.map(basisFor) };

test('a new form reads back with its header, and every Check unfilled', () => {
  const text = formText('2026-01-02-abcd', '2026-01-02T00:00:00.000Z', change, checks);
  const r = readForm(text, '2026-01-02-abcd', () => true);
  assert.deepEqual(r.header.checks, ['behavior:x:works']);
  assert.deepEqual(r.diagnostics.map((d) => d.code), ['FORM_RESULT', 'FORM_HANDING_ON', 'FORM_HANDING_ON']);
});

test('a filled form has no diagnostic, and its kept text replaces only line 2', () => {
  const text = formText('2026-01-02-abcd', '2026-01-02T00:00:00.000Z', change, checks)
    .replace('**Result.**\n', '**Result.** held\n').replace('**Applied by.**\n', '**Applied by.** judgment\n')
    .replace('**Evidence.**\n', '**Evidence.** A second reader found nothing wrong.\n').replace('**Judged by.**\n', '**Judged by.** a second reader\n')
    .replaceAll('\n- \n', '\n- none\n');
  const r = readForm(text, '2026-01-02-abcd', () => true);
  assert.deepEqual(r.diagnostics, []);
  assert.equal(r.blocks[0].result, 'held');
  const k = keptText(text, r.header, { kept: '2026-01-03T00:00:00.000Z', changeNow: change.change, changedChecks: [] });
  assert.equal(k.codeMoved, false);
  const a = text.split('\n'), b = k.text.split('\n');
  assert.deepEqual(a.filter((_, i) => i !== 1), b.filter((_, i) => i !== 1));
  assert.deepEqual(Object.keys(JSON.parse(b[1])).slice(-3), ['kept', 'codeMoved', 'changedChecks']);
  const moved = keptText(text, r.header, { kept: '2026-01-03T00:00:00.000Z', changeNow: 'sha256:' + 'b'.repeat(64), changedChecks: [] });
  assert.equal(JSON.parse(moved.text.split('\n')[1]).changeWhenKept, 'sha256:' + 'b'.repeat(64));
});

test('the first missing form delimiter is reported at its own line', () => {
  for (const [text, line] of [['', 1], ['---', 3], ['---\n{}\n', 3], ['---\n{}\n---', 2]]) {
    assert.deepEqual(readForm(text, '2026-01-02-abcd', () => true).diagnostics.map(d => [d.code, d.line]), [['FORM_HEADER', line]]);
  }
});

test('a basis covers all six fields, the section and the owning prose, independently of siblings and stamps', () => {
  const block = '### Check works\n**Claim.** Once.\n**Holds when.** One arrival.\n**Fails when.** Two.\n'
    + '**Evidence.** Count arrivals.\n**Limits.** Time unknown.\n**Applied by.** test\n\n';
  const sibling = '### Check other\n**Claim.** On time.\n**Fails when.** Late.\n**Applied by.** judgment\n\n';
  const text = record('behavior:x', 'Delivery', 'Each message arrives.\n\n## Outcome\n\nWhen online.\n\n' + block
    + '## Outcome\n\nAfter restart.\n\n' + sibling + '## Relations\n\n- bounded by assurance:x\n');
  const parse = (source) => parseRecord(source, 'intent/behavior/x.md');
  const basis = (rec, applies = []) => reportBasis({ records: new Map([[rec.id, rec]]), applies },
    [{ ...rec.checks[0], record: rec.id }])[0];
  const rec = parse(text), original = basis(rec);
  assert.equal(original.claim, 'Once.');
  for (const term of ['Once.', 'One arrival.', 'Two.', 'Count arrivals.', 'Time unknown.', 'Delivery', 'Each message arrives.', 'After restart.']) {
    assert.notEqual(basis(parse(text.replace(term, 'Different.'))).hash, original.hash, term);
  }
  const judgment = parse(text.replace('**Applied by.** test', '**Applied by.** judgment'));
  assert.equal(judgment.checks[0].hash, rec.checks[0].hash);
  assert.notEqual(basis(judgment).hash, original.hash);
  const moved = parse(text.replace(block, '').replace(sibling, block + sibling));
  assert.equal(moved.meaningText, rec.meaningText);
  assert.notEqual(basis(moved).hash, original.hash, 'two prose sections with the same name');
  const unrelated = text.replace('On time.', 'Before noon.').replace('assurance:x', 'assurance:y')
    + '\n## Read against\n\n- assurance:y sha256:123456789abcdef0\n';
  assert.deepEqual(basis(parse(unrelated)), original);

  const a = { check: original.id, path: 'tests/a.js', test: 'one' }, b = { ...a, test: 'two' }, c = { ...a, path: 'tests/b.js' };
  const tied = basis(rec, [a, b, c]);
  assert.deepEqual(basis(rec, [c, b, a, b, { ...b, check: 'behavior:x:other' }]), tied);
  for (const ties of [[a, b], [a, c], [a, b, { ...c, path: 'tests/c.js' }], [a, c, { ...b, test: 'three' }]]) {
    assert.notEqual(basis(rec, ties).hash, tied.hash);
  }
});

const versioned = '2026-12-12-2a01';
const fixtureText = () => readText(FIXTURES, `forms/${versioned}.md`);

test('each form requires an ordered basis with one original claim and fingerprint per listed Check', () => {
  const text = fixtureText(), line = text.split('\n')[1];
  const h = readFormHeader(line, versioned), [a, b] = h.basis;
  const bad = [
    { version: undefined, basis: undefined }, { version: 1 }, { version: 3 }, { version: '2' }, { version: undefined }, { basis: undefined }, { basis: {} }, { basis: [] },
    { basis: [a] }, { basis: [a, b, a] }, { basis: [b, a] }, { basis: [a, a] }, { basis: [null, b] },
    { basis: [{ claim: a.claim, id: a.id, hash: a.hash }, b] }, { basis: [{ ...a, other: 1 }, b] },
    { basis: [{ ...a, claim: 42 }, b] }, { basis: [{ ...a, claim: 'two\nlines' }, b] },
    { basis: [{ ...a, hash: a.hash.slice(0, -1) }, b] }, { basis: [{ ...a, hash: a.hash.toUpperCase() }, b] },
    { basis: [{ ...a, hash: [a.hash] }, b] }, { checks: ['bad', b.id], basis: [{ ...a, id: 'bad' }, b] },
    { changedChecks: [] },
  ];
  for (const fields of bad) {
    const value = JSON.stringify({ ...h, ...fields });
    const r = readForm(text.replace(line, value), versioned, () => true);
    assert.equal(r.header, null, value);
    assert.deepEqual(r.diagnostics.map((d) => [d.line, d.code]), [[2, 'FORM_HEADER']]);
  }
  assert.equal(readFormHeader(line.replace('"claim":', '"claim":"duplicate","claim":'), versioned), null);
  const empty = formText(versioned, h.made, { ...change, basis: [] }, []);
  assert.deepEqual(readFormHeader(empty.split('\n')[1], versioned).basis, []);
});

test('the writers require the original basis even with no changed Checks', () => {
  const text = fixtureText(), h = readFormHeader(text.split('\n')[1], versioned);
  const at = { kept: '2026-12-12T12:00:00.000Z', changeNow: h.change, changedChecks: [] };
  for (const basis of [undefined, null, []]) {
    assert.throws(() => formText(versioned, h.made, { ...change, basis }, checks), /basis/);
    assert.throws(() => keptText(text, { ...h, basis }, at), /basis/);
  }
  assert.throws(() => formText(versioned, h.made, change, [{ ...checks[0], claim: 'A different claim.' }]), /basis/);
  assert.throws(() => keptText(text, { ...h, version: 1 }, at), /basis/);
});

test('keeping a report preserves the basis and every byte outside line 2, and requires changed IDs in form order', () => {
  const text = '\uFEFF' + fixtureText().trimEnd().replaceAll('\n', '\r\n');
  const h = readForm(text, versioned, () => true).header, [a, b] = h.checks;
  const at = { kept: '2026-12-12T12:00:00.000Z', changeNow: change.change };
  assert.throws(() => keptText(text, h, at), /changedChecks/);
  const read = (v) => readFormHeader(JSON.stringify(v), versioned, { kept: true });
  for (const changedChecks of [[], [a], [b], [a, b]]) {
    const kept = keptText(text, h, { ...at, changedChecks });
    assert.equal(kept.codeMoved, true);
    const lines = kept.text.split('\r\n'), original = text.split('\r\n');
    const header = JSON.parse(lines[1]);
    assert.deepEqual(read(header), { ...h, kept: at.kept, codeMoved: true, changeWhenKept: change.change, changedChecks });
    lines[1] = original[1];
    assert.equal(lines.join('\r\n'), text);
    for (const invalid of [undefined, null, a, [b, a], [a, a], [a, 'behavior:x:other'], [42]]) {
      assert.equal(read({ ...header, changedChecks: invalid }), null);
    }
    assert.equal(read({ ...header, codeMoved: false }), null);
  }
});

test('the fingerprint of a change names deleted paths', () => {
  const dir = tempDir();
  write(dir, { 'a.js': 'a' });
  assert.notEqual(changeFingerprint(dir, null, ['a.js']), changeFingerprint(dir, null, ['b.js']));
  assert.notEqual(changeFingerprint(dir, null, ['a.js']), changeFingerprint(dir, 'f'.repeat(40), ['a.js']));
});

test('a test and its file: the name opens at the first double quote after white space, and the file before it is any project path', () => {
  assert.deepEqual(testAndFile('tests/my file.js "loads it"'), { file: 'tests/my file.js', test: 'loads it' });
  assert.deepEqual(testAndFile('tests/q.js "says "hi""'), { file: 'tests/q.js', test: 'says "hi"' });
  assert.deepEqual(testAndFile('tests/a "b".js "n"'), { file: 'tests/a', test: 'b".js "n' });
  assert.deepEqual(testAndFile('"q.js \t "n"'), { file: '"q.js', test: 'n' });
  assert.deepEqual(testAndFile('tests/run "n"'), { file: 'tests/run', test: 'n' });
  for (const bad of ['tests/a.js ""', 'tests/a.js "', 'tests/a.js"n"', 'tests/a.js "n" passed', ' "n"', 'tests/a\\b.js "n"', 'tests/a\tb.js\t"n"x', '/abs.js "n"', 'a/../b.js "n"']) {
    assert.equal(testAndFile(bad), null, bad);
  }
});

test('Applied by and a handing-on item may name a test file with spaces and a test name with double quotes', () => {
  const filled = (appliedBy, item) => formText('2026-01-02-abcd', '2026-01-02T00:00:00.000Z', change, [{ ...checks[0], how: ['run the test.'] }])
    .replace('**Result.**\n', '**Result.** held\n').replace('**Applied by.**\n', `**Applied by.** ${appliedBy}\n`)
    .replace('**Evidence.**\n', '**Evidence.** It passed.\n').replace('**Judged by.**\n', '**Judged by.** -\n')
    .replace('\n- \n', `\n- ${item}\n`).replace('\n- \n', '\n- none\n');
  const codes = (text) => readForm(text, '2026-01-02-abcd', () => true).diagnostics.map((d) => d.code);
  assert.deepEqual(codes(filled('tests/my tests/x.test.js "it "works""', 'behavior:x:works, tests/my tests/x.test.js "it works"')), []);
  assert.deepEqual(codes(filled('tests/x.test.js "it works" and more', 'behavior:x:works, tests/x.test.js it works')), ['FORM_APPLIED_BY', 'FORM_HANDING_ON']);
});

test('a form missing both its sections is FORM_SECTION once for each, at line 2', () => {
  const text = formText('2026-01-02-abcd', '2026-01-02T00:00:00.000Z', change, checks);
  const both = text.slice(0, text.indexOf('## Checks\n'));
  assert.deepEqual(readForm(both, '2026-01-02-abcd', () => true).diagnostics.map((d) => [d.code, d.line]), [['FORM_SECTION', 2], ['FORM_SECTION', 2]]);
  const one = text.slice(0, text.indexOf('## Handing on\n'));
  assert.deepEqual(readForm(one, '2026-01-02-abcd', () => true).diagnostics.filter((d) => d.code === 'FORM_SECTION').map((d) => d.line), [2]);
});

test('all Checks sections contribute blocks in order, with one list of IDs for the form', () => {
  const name = '2026-01-02-abcd', first = checks[0].id, second = 'behavior:x:saves';
  const both = [...checks, { ...checks[0], id: second }];
  const filled = formText(name, '2026-01-02T00:00:00.000Z', { ...change, basis: both.map(basisFor) }, both)
    .replace('**Result.**\n', '**Result.** held\n').replace('**Result.**\n', '**Result.** failed\n')
    .replaceAll('**Applied by.**\n', '**Applied by.** tests/x.js "save"\n')
    .replaceAll('**Evidence.**\n', '**Evidence.** Read the test output.\n').replaceAll('\n- \n', '\n- none\n')
    .replace(`### ${second}`, `## Notes\n### unrelated\n~~~\n## Checks\n### ${first}\n~~~\n## Checks\n### ${second}`);
  const read = (text) => readForm(text, name, () => true);
  const accepted = read(filled);
  assert.deepEqual(accepted.diagnostics, []);
  assert.deepEqual(accepted.blocks.map((b) => [b.check, b.result]), [[first, 'held'], [second, 'failed']]);
  const extra = filled + '\n## Checks\n### behavior:x:other\n';
  assert.deepEqual(read(extra).diagnostics.map((d) => [d.code, d.line]), [['FORM_BLOCK_UNLISTED', extra.split('\n').length - 1]]);
});

test('Handing on keeps items from repeated headings and diagnoses later items at their own lines', () => {
  const name = '2026-01-02-abcd', tests = 'Tests that apply Checks', unclear = 'Intent that looked missing, wrong or unclear';
  const a = 'behavior:x:works, tests/x.js "works"', b = 'behavior:x:works, tests/y.js "also works"';
  const text = formText(name, '2026-01-02T00:00:00.000Z', { ...change, basis: [] }, [])
    .replace('\n- \n', `\n- ${a}\n### ${tests}\n- ${b}\n`).replace('\n- \n', '\n- Clarify x.\n')
    + `\n## Notes\n### ${tests}\n- unrelated\n## Handing on\n### ${unclear}\n- Clarify y.\n### ${tests}\n- no test name\n`;
  const r = readForm(text, name, () => true);
  assert.deepEqual(r.handingOn, { [tests]: [a, b, 'no test name'], [unclear]: ['Clarify x.', 'Clarify y.'] });
  assert.deepEqual(r.diagnostics.map((d) => [d.code, d.line]), [['FORM_HANDING_ON', text.split('\n').length - 1]]);
});

test('U+2028, U+2029 and a CR not before an LF are ordinary characters in a form\'s field values and handed-on test names', () => {
  for (const ch of [' ', ' ', '\r']) {
    const text = formText('2026-01-02-abcd', '2026-01-02T00:00:00.000Z', change, checks)
      .replace('**Result.**\n', '**Result.** held\n').replace('**Applied by.**\n', '**Applied by.** judgment\n')
      .replace('**Evidence.**\n', `**Evidence.** A second${ch}reader found nothing.\n`).replace('**Judged by.**\n', '**Judged by.** a second reader\n')
      .replace('\n- \n', `\n- behavior:x:works, tests/x.test.js "it${ch}works"\n`).replace('\n- \n', '\n- none\n');
    const r = readForm(text, '2026-01-02-abcd', () => true);
    assert.deepEqual(r.diagnostics, [], JSON.stringify(ch));
    assert.equal(r.blocks[0].evidence, `A second${ch}reader found nothing.`, JSON.stringify(ch));
  }
});
