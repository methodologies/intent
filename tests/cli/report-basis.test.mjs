import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assessForm, checks, keptReports, readProject, report } from '../../library/src/index.mjs';
import { FIXTURES, intent, readText, tempDir, write } from '../support.mjs';

const owner = 'intent/assurance/no-lost-reminders.md', tests = 'tests/queue.test.js';
const survives = 'assurance:reminder-app-accepted-never-lost:survives-kill';
const saved = 'assurance:reminder-app-accepted-never-lost:set-means-saved';
const versioned = '2026-12-12-2a01';
const pending = (name) => `intent/.reports/${name}.md`;
const final = (name) => `intent/.reports/kept/${name}.md`;
const fixture = (name) => readText(FIXTURES, `forms/${name}.md`);
const header = (text) => JSON.parse(text.split('\n')[1]);

function project(t) {
  const cwd = tempDir('intent-report-');
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.cpSync(path.join(FIXTURES, 'project/tiny'), cwd, { recursive: true });
  return cwd;
}

function run(cwd, ...args) {
  const { code, out, err } = intent(cwd, ...args);
  assert.equal(code, 0, out + err);
  return out;
}

test('a result stays with the original claim even when the walk and the blocks use a different order', (t) => {
  const cwd = project(t), text = fixture(versioned), h = header(text);
  h.checks.reverse();
  h.basis.reverse();
  const filled = text.replace(text.split('\n')[1], JSON.stringify(h));
  write(cwd, { [pending(versioned)]: filled });
  const answer = run(cwd, 'report', versioned);
  assert.ok(answer.includes(`the basis for ${saved} changed between preparation and submission`), answer);
  assert.doesNotMatch(answer, /survives-kill|code moved|unknown/);
  const kept = keptReports(cwd).kept[0];
  assert.deepEqual(kept.h.basis, h.basis);
  assert.deepEqual(kept.h.changedChecks, [saved]);
  assert.equal(kept.h.codeMoved, false);
  assert.deepEqual(kept.body.blocks.map((b) => [b.check, b.result]), [[survives, 'did not decide'], [saved, 'held']]);
  const before = readText(cwd, final(versioned));
  write(cwd, { [owner]: 'The record is no longer readable.\n' });
  const changed = run(cwd, 'reports', '--check', saved);
  assert.ok(changed.includes(`  ${saved}\n    original claim: ${h.basis[0].claim}\n    Warning:`), changed);
  assert.match(changed, /changed between preparation and submission\.\n    result: held/);
  assert.doesNotMatch(changed, /survives-kill|durable storage/);
  const unchanged = run(cwd, 'reports', '--check', survives);
  assert.ok(unchanged.includes(`    original claim: ${h.basis[1].claim}\n    result: did not decide`), unchanged);
  assert.doesNotMatch(unchanged, /Warning:|set-means-saved|unknown/);
  assert.equal(readText(cwd, final(versioned)), before);
});

test('a missing kept block leaves the original claim and warning visible under its ID', (t) => {
  const cwd = project(t), form = fixture(versioned).replace('**Applied by.** judgment', '**Applied by.** JuDgMeNt .');
  write(cwd, { [pending(versioned)]: form });
  run(cwd, 'report', versioned);
  assert.match(run(cwd, 'reports', '--check', saved), /judged by: a second reader/);
  const kept = readText(cwd, final(versioned));
  const damaged = kept.slice(0, kept.indexOf(`### ${saved}`)) + kept.slice(kept.indexOf('## Handing on'));
  write(cwd, { [final(versioned)]: damaged });
  const one = run(cwd, 'reports', '--check', saved);
  assert.ok(one.includes(`  ${saved}\n    original claim: ${header(form).basis.find((b) => b.id === saved).claim}\n    Warning:`), one);
  assert.match(one, /basis changed.*\n    result: \(not read\)\n  Tests that apply Checks:/);
  assert.doesNotMatch(one, /applied by:|judged by:|survives-kill/);
  const both = run(cwd, 'reports');
  assert.ok(both.indexOf('result: did not decide') < both.indexOf('result: (not read)'));
  assert.equal(readText(cwd, final(versioned)), damaged);
});

test('a fresh form compares methods, active tests and record meaning separately from code movement', (t) => {
  const cwd = project(t), answer = run(cwd, 'checks', 'README.md');
  const name = /intent report (\S+)$/m.exec(answer)[1], file = pending(name);
  const text = readText(cwd, file), h = header(text);
  assert.equal(h.version, 2);
  assert.deepEqual(h.basis.map((b) => b.id), [survives, saved]);
  assert.deepEqual(h.basis[0], header(fixture(versioned)).basis[0]);
  const filled = text.replaceAll('**Result.**\n', '**Result.** not applied\n')
    .replaceAll('**Applied by.**\n', '**Applied by.** nothing\n')
    .replaceAll('**Evidence.**\n', '**Evidence.** The device was unavailable.\n')
    .replaceAll('**Judged by.**\n', '**Judged by.** -\n').replaceAll('\n- \n', '\n- none\n');
  write(cwd, { [file]: filled });
  const rec = readText(cwd, owner), suite = readText(cwd, tests);
  const assess = () => assessForm(readProject(cwd), filled, name);
  assert.deepEqual(assess().changedChecks, []);
  write(cwd, { [owner]: rec.replace('**Applied by.** judgment', '**Applied by.** none yet') });
  assert.deepEqual(assess().changedChecks, [saved]);
  write(cwd, { [owner]: rec, [tests]: suite.replace('survives a kill at each step', 'another test') });
  assert.deepEqual(assess().changedChecks, [survives]);
  write(cwd, { [tests]: suite + '\n', 'README.md': 'The changed path moved.\n' });
  const moved = assess();
  assert.equal(moved.codeMoved, true);
  assert.deepEqual(moved.changedChecks, []);
  write(cwd, { [owner]: rec.replace('any moment', 'startup') });
  const kept = run(cwd, 'report', name);
  assert.match(kept, /The code moved after the form was made/);
  const result = header(readText(cwd, final(name)));
  assert.equal(result.codeMoved, true);
  assert.equal(result.changeWhenKept, moved.changeNow);
  assert.deepEqual(result.changedChecks, [survives, saved]);
  const list = run(cwd, 'reports');
  assert.match(list, /the code moved after its form was made/);
  for (const output of [kept, list]) assert.equal(output.match(/Warning:/g)?.length, 2, output);
});

test('a form with complete answers but no Check basis stays intact and cannot become a report', (t) => {
  const cwd = project(t), name = '2026-12-13-3a01';
  write(cwd, { [pending(name)]: fixture(name) });
  const { code, out } = intent(cwd, 'report', name);
  assert.equal(code, 1, out);
  assert.match(out, /:2: error FORM_HEADER[\s\S]+Run intent checks for a fresh form/);
  assert.equal(readText(cwd, pending(name)), fixture(name));
  assert.equal(fs.existsSync(path.join(cwd, final(name))), false);
  assert.match(run(cwd, 'reports'), /^0 kept reports match\.[\s\S]+1 unkept form/);
});

test('a malformed basis or different set of Check IDs still refuses the form intact', (t) => {
  const cwd = project(t), bad = '2026-12-12-2a02';
  write(cwd, { [owner]: readText(cwd, owner).replace('Check survives-kill', 'Check renamed') });
  for (const [name, diagnostic] of [[bad, 'FORM_HEADER'], [versioned, 'FORM_CHECKS_CHANGED']]) {
    write(cwd, { [pending(name)]: fixture(name) });
    const { code, out } = intent(cwd, 'report', name);
    assert.equal(code, 1, out);
    assert.ok(out.includes(diagnostic), out);
    assert.equal(readText(cwd, pending(name)), fixture(name));
    assert.equal(fs.existsSync(path.join(cwd, final(name))), false);
  }
});

test('a competing submission after the initial existence check cannot overwrite a final report', (t) => {
  const cwd = project(t), text = fixture(versioned);
  write(cwd, { [pending(versioned)]: text });
  const result = report({ cwd, form: versioned, now() {
    write(cwd, { [final(versioned)]: 'Kept by another writer.\n' });
    return new Date();
  } });
  assert.match(result.text, /^error FORM_KEPT /);
  assert.equal(readText(cwd, final(versioned)), 'Kept by another writer.\n');
  assert.equal(readText(cwd, pending(versioned)), text);
});

test('a failed write leaves the filled form available for another submission', (t) => {
  const cwd = project(t), text = fixture(versioned), writeFile = fs.writeFileSync;
  write(cwd, { [pending(versioned)]: text });
  function now() {
    // Fail the report write after the project and its index have already been read.
    t.mock.method(fs, 'writeFileSync', (file, data, options) => {
      writeFile(file, data.slice(0, 20), options);
      throw Object.assign(new Error('disk full'), { code: 'ENOSPC' });
    }, { times: 1 });
    return new Date();
  }
  assert.match(report({ cwd, form: versioned, now }).text, /^error FORM_WRITE /);
  assert.equal(readText(cwd, pending(versioned)), text);
  assert.equal(fs.existsSync(path.join(cwd, final(versioned))), false);
  assert.match(run(cwd, 'report', versioned), /^Kept /);
});

for (const how of ['in place', 'by rename']) {
  test(`Report preserves corrections saved ${how} while the earlier answers are being assessed`, (t) => {
    const cwd = project(t), text = fixture(versioned), rel = pending(versioned);
    const corrected = text.replace('**Evidence.**', '**Evidence.** Revised.');
    assert.notEqual(text, corrected);
    write(cwd, { [rel]: text });
    const result = report({ cwd, form: versioned, now() {
      if (how === 'in place') write(cwd, { [rel]: corrected });
      else {
        write(cwd, { 'revision.md': corrected });
        fs.renameSync(path.join(cwd, 'revision.md'), path.join(cwd, rel));
      }
      return new Date();
    } });
    assert.match(result.text, /^error FORM_EDITED /);
    assert.equal(readText(cwd, rel), corrected);
    assert.equal(fs.existsSync(path.join(cwd, final(versioned))), false);
    assert.match(run(cwd, 'report', versioned), /^Kept /);
    assert.match(readText(cwd, final(versioned)), /Revised\./);
  });
}

test('a save just after publication survives, with its location reported', (t) => {
  const cwd = project(t), text = fixture(versioned), rel = pending(versioned), link = fs.linkSync;
  write(cwd, { [rel]: text });
  t.mock.method(fs, 'linkSync', (source, destination) => {
    link(source, destination);
    if (destination === path.join(cwd, final(versioned))) write(cwd, { [rel]: 'newer answers' });
  });
  const result = report({ cwd, form: versioned });
  assert.match(result.text, /^Kept [\s\S]+later text remains in intent\/\.reports\//);
  assert.equal(readText(cwd, rel), 'newer answers');
  assert.doesNotMatch(readText(cwd, final(versioned)), /newer answers/);
});

test('a save by rename during publication leaves a final snapshot and the later correction', (t) => {
  const cwd = project(t), text = fixture(versioned), rel = pending(versioned), link = fs.linkSync;
  const correction = text.replace('**Evidence.**', '**Evidence.** Late correction.');
  write(cwd, { [rel]: text, 'revision.md': correction });
  t.mock.method(fs, 'linkSync', (source, destination) => {
    if (destination === path.join(cwd, final(versioned))) {
      fs.renameSync(path.join(cwd, 'revision.md'), path.join(cwd, rel));
    }
    link(source, destination);
  });
  const result = report({ cwd, form: versioned });
  assert.match(result.text, /^Kept [\s\S]+later text remains in intent\/\.reports\/[\s\S]+fresh form/);
  assert.equal(readText(cwd, rel), correction);
  assert.doesNotMatch(readText(cwd, final(versioned)), /Late correction/);
  assert.match(report({ cwd, form: versioned }).text, /FORM_KEPT[\s\S]+fresh form/);
});

test('an editor can still finish a save on the original descriptor without altering the kept account', (t) => {
  const cwd = project(t), rel = pending(versioned), text = fixture(versioned);
  write(cwd, { [rel]: text });
  const fd = fs.openSync(path.join(cwd, rel), 'r+');
  try {
    assert.match(report({ cwd, form: versioned }).text, /^Kept /);
    const changed = text.replace('**Evidence.**', '**Evidence.** Finished saving.');
    fs.ftruncateSync(fd, 0);
    fs.writeFileSync(fd, changed);
    assert.equal(readText(cwd, rel), changed);
  } finally { fs.closeSync(fd); }
  assert.doesNotMatch(readText(cwd, final(versioned)), /Finished saving/);
  assert.equal(keptReports(cwd).forms, 0);
  assert.doesNotMatch(checks({ cwd, paths: ['README.md'], list: true }).text, /Pending forms/);
  assert.match(report({ cwd }).text, /no unkept form/);
  write(cwd, { [final(versioned)]: 'damaged' });
  assert.equal(keptReports(cwd).forms, 0);
  assert.equal(keptReports(cwd).unreadable.length, 1);
});

test('a correction made while staging the report prevents submission', (t) => {
  const cwd = project(t), text = fixture(versioned), rel = pending(versioned), writeFile = fs.writeFileSync;
  const revised = text.replace('**Evidence.**', '**Evidence.** Saved while staging.');
  write(cwd, { [rel]: text });
  t.mock.method(fs, 'writeFileSync', (file, ...args) => {
    writeFile(file, ...args);
    if (path.basename(file) === 'report') writeFile(path.join(cwd, rel), revised);
  });
  assert.match(report({ cwd, form: versioned }).text, /^error FORM_EDITED /);
  assert.equal(readText(cwd, rel), revised);
  assert.equal(fs.existsSync(path.join(cwd, final(versioned))), false);
});

test('unreadable code cannot be mistaken for an empty file when starting or submitting a form', (t) => {
  const cwd = project(t), text = fixture(versioned), readFile = fs.readFileSync;
  write(cwd, { [pending(versioned)]: text, 'README.md': 'new bytes' });
  t.mock.method(fs, 'readFileSync', (file, ...args) => {
    if (file === path.join(cwd, 'README.md')) throw Object.assign(new Error('not readable'), { code: 'EACCES' });
    return readFile(file, ...args);
  });
  assert.match(checks({ cwd, paths: ['README.md'] }).text, /^error CHANGE_READ /);
  assert.match(report({ cwd, form: versioned }).text, /^error CHANGE_READ /);
  assert.deepEqual(fs.readdirSync(path.join(cwd, 'intent/.reports')), [`${versioned}.md`]);
  assert.equal(readText(cwd, pending(versioned)), text);
});
