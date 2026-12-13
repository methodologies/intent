// Checks for a change: the Checks bearing on it, how each is applied, and the report form; or one Check's material for a judge.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { decode, shellWord, linesOf } from './text.mjs';
import { sectionLabel } from './context.mjs';
import { connectionLines, testRoutes } from './connections.mjs';
import { walk } from './walk.mjs';
import { kindOf, testsInForce } from './gaps.mjs';
import { givenChange, gitChange } from './change.mjs';
import { NO_GIT } from './git.mjs';
import { formText, FORM_NAME, pendingEntries, readFormHeader, reportBasis, changeFingerprint, unreadChange } from './form.mjs';
import { recordLine, titleOf, summaryOf, checkFields, pathLimits } from './render.mjs';
import { openProject, refuse, argsRefusal, answer, outOfDate, couldNotRead, closing, withClosing, command, count } from './answer.mjs';
import { readBytes } from './fsx.mjs';

/** Instructions for the independent reader judging a particular change. */
const HOW_TO_JUDGE = [
  'Judge this change independently. Use the Check, its record and the change itself.',
  'Read the Claim and Fails when. Identify the decision that each failure would violate.',
  'Read the whole change, including new files and paths outside the selection. Trace callers and effects beyond changed lines where the claim requires it.',
  'Try a failure and an allowed case. Name the observation that separates them and any missing evidence.',
  'Give one result and identify what you examined.',
  '  held: show how the evidence establishes the claim for the case.',
  '  failed: identify the failure and where you observed it.',
  '  did not decide: name the evidence needed to decide.',
  'Missing evidence alone establishes neither success nor failure.',
  'Apply the Check as written. Report any defect in the Check separately.',
];
/** The indent of the line under a listed Check: under its ID, past the two spaces and the kind's eleven characters. */
const UNDER = ' '.repeat(13);
/** The line naming paths git does not track, which no diff shows, when there are any. */
export const untrackedLine = (paths, label) => (paths.length ? [`${label}${paths.join(', ')}`] : []);
const CHANGE_INSTEAD = 'Name where the change starts with --base REV, or give the changed paths: intent checks PATH...';

/** How the form says to apply a Check. */
function howToApply(M, c) {
  const tests = testsInForce(M, c.id);
  if (tests.length) return tests.map((t) => `run the test named "${t.test}" in ${t.path}.`);
  if (c.appliedBy === 'judgment') return ['judgment, by a judge other than you.'];
  if (c.appliedBy === 'test') return ['a test, but no test is named for it; find one that decides it, or report it as not applied.'];
  return ['nothing applies it yet; report it as not applied.'];
}

/** Selection is per Check. A folder can reach one Check without reaching its siblings. */
function bearing(M, change, walkOfChange) {
  const byCheck = new Map(walkOfChange.checks.map((id) => [id, []]));
  for (const p of change.paths) {
    const step = change.paths.length === 1 ? walkOfChange : walk(M, { paths: [p], change: true });
    for (const id of step.checks) byCheck.get(id)?.push(p);
  }
  return byCheck;
}

/** Missing coverage is a reason to investigate. It never becomes an active edge. */
function lostCoverage(M, paths, selected) {
  const changed = new Set(paths), current = new Set(selected), lines = [];
  for (const r of M.records.values()) {
    if (r.layer !== 'description') continue;
    const missing = r.relations.filter((x) => x.verb === 'covers' && changed.has(x.target) && !r.live.includes(x));
    if (!missing.length) continue;
    const leads = walk(M, { ids: [r.id] }).checks.filter((id) => !current.has(id));
    for (const x of missing) lines.push(`  ${x.target}: COVERS_MISSING at ${r.file}:${x.line} (${r.id})`);
    if (leads.length) lines.push(`    Possible Checks from this Description, outside this selection: ${leads.join(', ')}`);
  }
  return lines.length ? ['', 'Check for lost coverage after a deletion or move:', ...lines] : [];
}

function pendingForms(dir, change) {
  const pending = [];
  for (const e of pendingEntries(dir)) {
    const name = e.name.slice(0, -3);
    if (!FORM_NAME.test(name)) continue;
    const text = decode(readBytes(path.join(dir, e.name)) ?? Buffer.alloc(0));
    if (!text) continue;
    const [start, line, end] = linesOf(text);
    const h = start === '---' && end === '---' && readFormHeader(line, name);
    if (!h || h.given !== change.given) continue;
    if (change.given ? JSON.stringify(h.paths) === JSON.stringify(change.paths) : h.base === change.base) pending.push(name);
  }
  return pending.sort();
}

const randomHex = () => crypto.randomBytes(2).toString('hex');

/** Exclusive creation also protects a second writer starting a form at the same time. */
function startForm(dir, time, random, change, checks) {
  fs.mkdirSync(dir, { recursive: true });
  const day = time.toISOString().slice(0, 10);
  for (let tries = 0; tries < 128; tries++) {
    const name = `${day}-${tries < 8 ? random() : randomHex()}`;
    const file = path.join(dir, `${name}.md`), kept = path.join(dir, 'kept', `${name}.md`);
    if (!FORM_NAME.test(name) || fs.existsSync(kept)) continue;
    let fd;
    try { fd = fs.openSync(file, 'wx'); }
    catch (error) { if (error.code === 'EEXIST') continue; throw error; }
    let written = false;
    try {
      // A kept report could have appeared while we opened the new form.
      if (fs.existsSync(kept)) continue;
      fs.writeFileSync(fd, formText(name, time.toISOString(), change, checks));
      written = true;
      return name;
    } finally {
      fs.closeSync(fd);
      if (!written) fs.rmSync(file, { force: true });
    }
  }
  return null;
}

function scope(M, change, id, paths, item) {
  const options = ['GIT_GLOB_PATHSPECS', 'GIT_NOGLOB_PATHSPECS', 'GIT_ICASE_PATHSPECS'];
  const env = options.filter((key) => process.env[key]).map((key) => `${key}=0 `).join('');
  const git = `-C ${shellWord(M.root)} diff --relative ${change.base}`;
  return { base: change.base, paths, allPaths: change.paths, untracked: change.untracked ?? [],
    reasons: paths.length ? testRoutes(M).explain(item, id) : [],
    focused: !change.given && paths.length ? `${env}git --literal-pathspecs ${git} -- ${paths.map(shellWord).join(' ')}` : null,
    whole: change.given ? null : `git ${git}` };
}

/** The same evidence as the judge gets, including a useful view for a Check the change did not bring. */
export function changeForCheck(M, id, { base } = {}) {
  const c = M.checks.get(id);
  if (!c) return { refusal: refuse({ code: 'ID_UNKNOWN', message: `${id} is not a Check that is read` }, 'Choose a current Check.') };
  const change = gitChange(M, base);
  if (change.refusal) return { refusal: refuse(change.refusal, 'Run intent checks --list with explicit changed paths instead.') };
  const w = walk(M, { paths: change.paths, change: true });
  const item = w.records.find((r) => r.id === c.record);
  const paths = item?.selected.includes(id) ? bearing(M, change, w).get(id) : [];
  return scope(M, change, id, paths, item);
}

function judgePacket(M, change, c, on, item) {
  const rec = M.records.get(c.record), view = scope(M, change, c.id, on, item);
  return answer([`For a judge of ${c.id}, other than the author of the change. Give the judge everything below, and the change, and nothing else.`, '',
    'How to judge:', ...HOW_TO_JUDGE.map((l) => `  ${l}`), '',
    'The Check:', `  ${c.id}`, ...checkFields(M, c, '    '), '',
    'What it protects:', `  ${recordLine(rec)}`, `  ${summaryOf(rec)}`, ...rec.meaningText.split('\n').map((l) => (l ? `    ${l}` : '')),
    `  protects: ${sectionLabel(rec, c)}`, ...connectionLines(M, rec, c), '',
    'The change it bears on:', ...on.map((x) => `  ${x}`), ...view.reasons.map((s) => `  why: ${s}`),
    ...(view.focused ? [`  ${view.focused}`] : []), '',
    'The whole change:', ...change.paths.map((x) => `  ${x}`),
    `  ${view.whole ?? 'the paths were given; read them as they are now'}`,
    ...untrackedLine(change.untracked ?? [], '  not tracked by git, so read them as they are: '), '',
    'The author records your decision and your name in the report.']);
}

export function checks({ cwd, paths = [], base, judge, list = false, now = () => new Date(), random = randomHex }) {
  if (list && judge !== undefined) return argsRefusal('--list and --judge cannot be combined', 'Use --list to inspect the selection, or --judge CHECK-ID for one Check.');
  const p = openProject(cwd, { index: !list && judge === undefined });
  if (p.refusal) return p.refusal;
  const { root, M } = p;
  if (judge !== undefined && !M.checks.has(judge)) {
    return refuse({ code: 'ID_UNKNOWN', message: `${judge} is not a Check that is read` }, 'Give --judge the ID of a Check this change brings, as intent checks --list lists it.');
  }
  const change = paths.length ? givenChange(M, cwd, paths) : gitChange(M, base);
  if (change.outside) return argsRefusal(`${change.outside.join(', ')} ${change.outside.length > 1 ? 'are' : 'is'} outside the project`, 'Give the changed paths inside the project.');
  if (change.refusal) return refuse(change.refusal, NO_GIT.has(change.refusal.code) || change.refusal.code === 'CHANGE_READ'
    ? 'Give the changed paths: intent checks PATH...' : CHANGE_INSTEAD);

  const w = walk(M, { paths: change.paths, change: true });
  const items = new Map(w.records.map((r) => [r.id, r]));
  if (judge !== undefined && !w.checks.includes(judge)) {
    return refuse({ code: 'JUDGE_NOT_IN_CHANGE', message: `the change does not bring ${judge}` }, 'Run intent checks --list for the same change and give --judge one of those Checks.');
  }
  if (!change.paths.length) {
    return answer([`No Checks: the change touches no paths ${change.how}. No form was written. Give the changed paths (intent checks PATH...), or name another start with --base REV.`]);
  }
  const on = bearing(M, change, w);
  if (judge !== undefined) {
    const c = M.checks.get(judge);
    return judgePacket(M, change, c, on.get(judge), items.get(c.record));
  }
  const selected = w.checks.map((id) => M.checks.get(id));
  const reports = path.join(root, 'intent/.reports');
  const pending = pendingForms(reports, change);
  const how = change.given ? `${count(change.paths.length, 'path')} given on the command line, not read from git` : `${count(change.paths.length, 'path')} changed ${change.how}`;
  const lines = [`${count(selected.length, 'Check')} ${selected.length === 1 ? 'bears' : 'bear'} on your change: ${how}.${paths.length && base !== undefined ? ' --base was ignored, since paths were given.' : ''}`];
  if (pending.length) lines.push(`Pending forms for the same start: ${pending.join(', ')}. Earlier answers stay in those files.`);
  const lim = pathLimits(M, change.paths, { change: true });
  const coverage = new Set(lim.notCovered);
  lines.push('', 'Changed paths:');
  for (const file of change.paths) {
    const warning = coverage.has(`nothing explains ${file}`) ? ' (no Description explains this file)'
      : coverage.has(`${file} is missing from the working tree`) ? ' (missing from the working tree)' : '';
    lines.push(`  ${file}${warning}`);
  }
  const after = base !== undefined ? ['--base', base] : [];
  const { inactive, explain } = testRoutes(M);
  if (selected.length) lines.push('', 'Checks:');
  for (const c of selected) {
    const kind = kindOf(M, c), responsible = on.get(c.id), rec = M.records.get(c.record);
    lines.push(`  ${kind.padEnd(11)}${c.id}`, `${UNDER}${c.claim}`, `${UNDER}protects: ${sectionLabel(rec, c)}`,
      `${UNDER}paths: ${responsible.length === change.paths.length ? 'all changed paths' : responsible.join(', ')}`);
    for (const r of explain(items.get(c.record), c.id)) lines.push(`${UNDER}why: ${r}`);
    for (const warning of inactive.get(c.id) ?? []) lines.push(UNDER + warning);
    if (kind === 'test') {
      const tests = testsInForce(M, c.id);
      for (const a of tests) {
        lines.push(`${UNDER}${a.path} "${a.test}"`);
        for (const warning of outOfDate(M, [a.by])) lines.push(`${UNDER}May be out of date: ${warning}`);
      }
      if (!tests.length) lines.push(`${UNDER}no test is named for it: find one that decides it, or write one`);
    } else if (kind === 'judgment') lines.push(`${UNDER}for a judge other than you: ${command('checks', paths, { before: ['--judge', c.id], after })}`);
    else lines.push(`${UNDER}${kind === 'none yet' ? 'nothing can apply it yet' : 'it states no way to apply it'}: report it as not applied`);
  }
  const edits = change.paths.flatMap((x) => (M.explained.get(x) ?? []).map((id) => `${x}, which ${id} explains: if your change alters how that code works, say so in the form.`));
  if (edits.length) lines.push('', 'Code your change edits:', ...edits.map((x) => `  ${x}`));
  lines.push(...lostCoverage(M, change.paths, w.checks));
  if (list) {
    lines.push('', `No form was written. To start one: ${command('checks', paths, { after })}`);
  } else {
    const fp = changeFingerprint(root, change.base, change.paths);
    if (fp === null) return refuse(unreadChange, 'Restore access to the changed files. Use intent checks --list to inspect the selection.');
    const header = { ...change, change: fp, root, basis: reportBasis(M, selected) };
    const fields = selected.map((c) => ({ ...c, title: titleOf(M.records.get(c.record)), how: howToApply(M, c) }));
    let name;
    try { name = startForm(reports, now(), random, header, fields); }
    catch (error) { if (!error.code) throw error; }
    if (!name) return refuse({ code: 'FORM_WRITE', message: 'could not create a fresh form in intent/.reports/' },
      'Check that the folder is writable and has room for a new form. Use intent checks --list to inspect the selection.');
    lines.push('', 'Apply each Check: run the tests named, and give each judgment Check to a judge other than you.',
      `Then fill intent/.reports/${name}.md, and run: intent report ${name}`);
  }
  return answer(withClosing(lines, closing({ outOfDate: outOfDate(M, [...items.keys()]), notCovered: lim.notCovered,
    outsideRoots: lim.outsideRoots, couldNotRead: couldNotRead(M, w.records.map((r) => M.records.get(r.id).file)) })));
}
