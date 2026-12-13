// Report forms: how Checks for a change writes one, how a filled one is read, and the kept report.
import path from 'node:path';
import { linesOf, trim, trimEnd, lower, collapse, sha256, utf8, byPath, shellWord } from './text.mjs';
import { tryJSON, plain } from './json.mjs';
import { CHECK_ID, FINGERPRINT, isProjectPath } from './ids.mjs';
import { heading, fenceOpen, fenceCloses } from './record.mjs';
import { checkSection, sectionNumber } from './context.mjs';
import fs from 'node:fs';
import { entries } from './fsx.mjs';
import { diag, sortDiagnostics } from './diagnostics.mjs';

// A successful submission leaves the editor's file alone. Only unmatched names are pending.
export function pendingEntries(dir) {
  const kept = new Set(entries(path.join(dir, 'kept')).map((e) => e.name));
  return entries(dir).filter((e) => e.isFile() && e.name.endsWith('.md') && !kept.has(e.name));
}

/** The four results a filled form may give a Check. */
export const RESULTS = ['held', 'failed', 'did not decide', 'not applied'];

const FORM_VERSION = 2;
const FORM_KEYS = ['form', 'made', 'revision', 'base', 'given', 'uncommitted', 'paths', 'change', 'checks', 'version', 'basis'];
export const FORM_NAME = /^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9a-f]{4}$/;
const TESTS = 'Tests that apply Checks', UNCLEAR = 'Intent that looked missing, wrong or unclear';

export const unreadChange = { code: 'CHANGE_READ', message: 'could not read every file needed to fingerprint the change' };

/** The fingerprint of a change, or null when the comparison is unavailable: its base (or `given`), then each path with the hash of its bytes or `deleted`. */
export function changeFingerprint(root, base, paths) {
  const lines = [base ?? 'given'];
  for (const file of paths) {
    const abs = path.join(root, file);
    let stat;
    try { stat = fs.lstatSync(abs, { throwIfNoEntry: false }); }
    catch (error) { if (error.code !== 'ENOTDIR') return null; }
    let digest = 'deleted';
    if (stat?.isFile()) {
      try { digest = sha256(fs.readFileSync(abs)); }
      catch { return null; }
    }
    lines.push(`${file}\t${digest}`);
  }
  return 'sha256:' + sha256(utf8(lines.join('\n')));
}

/** The terms handed out for each Check, in form order. Stamp hashes alone omit the method and section. */
export function reportBasis(M, checks) {
  const active = new Map();
  for (const { check, path, test } of M.applies) {
    if (!active.has(check)) active.set(check, []);
    active.get(check).push([path, test]);
  }
  return checks.map((c) => {
    const rec = M.records.get(c.record);
    const section = [checkSection(rec, c), sectionNumber(rec, c)];
    const tests = (active.get(c.id) ?? []).sort(([a, x], [b, y]) => byPath(a, b) || byPath(x, y))
      .filter(([file, name], i, all) => !i || all[i - 1][0] !== file || all[i - 1][1] !== name);
    const tuple = [c.id, c.claim, c.holdsWhen, c.failsWhen, c.evidence, c.limits, c.appliedBy, section, rec.meaningText, tests];
    return { id: c.id, claim: c.claim, hash: 'sha256:' + sha256(utf8(JSON.stringify(tuple))) };
  });
}

/**
 * A test and its file, written `<test file> "<test name>"`: {file, test}, or null when the text is not one.
 * The name opens at the first `"` with white space just before it and closes at the text's last character,
 * so a name may hold `"`; the file is the text before that white space, a project path that may hold spaces.
 */
export function testAndFile(text) {
  const m = /[ \t]"/.exec(text);
  if (!m || text.length < m.index + 3 || !text.endsWith('"')) return null;
  const file = trimEnd(text.slice(0, m.index)), test = text.slice(m.index + 2, -1);
  return test && isProjectPath(file) ? { file, test } : null;
}

function exactly(value, keys) {
  const names = Object.keys(value);
  return names.length === keys.length && names.every((name, i) => name === keys[i]);
}

function validBasis({ basis, checks }) {
  return Array.isArray(basis) && basis.length === checks.length && basis.every((b, i) =>
    b && typeof b === 'object' && exactly(b, ['id', 'claim', 'hash']) && b.id === checks[i] && CHECK_ID.test(b.id)
    && typeof b.claim === 'string' && !b.claim.includes('\n') && typeof b.hash === 'string' && FINGERPRINT.test(b.hash));
}

/** An ordered subset of the unique IDs in the form. */
function validChanges(checks, changed) {
  if (!Array.isArray(changed)) return false;
  let i = 0;
  for (const id of checks) if (id === changed[i]) i++;
  return i === changed.length;
}

/** A kept report extends the form's ordered header with the time and outcome of keeping it. */
export function readFormHeader(line, name, { kept = false } = {}) {
  const h = tryJSON(line);
  if (h?.type !== 'object') return null;
  const v = plain(h);
  return validHeader(v, name, kept) ? v : null;
}

function validHeader(v, name, kept = false) {
  const keys = [...FORM_KEYS];
  if (kept) {
    if (typeof v.kept !== 'string' || typeof v.codeMoved !== 'boolean') return false;
    keys.push('kept', 'codeMoved');
    if (v.codeMoved) {
      if (typeof v.changeWhenKept !== 'string') return false;
      keys.push('changeWhenKept');
    }
    keys.push('changedChecks');
  }
  const strings = (a) => Array.isArray(a) && a.every((x) => typeof x === 'string');
  return exactly(v, keys)
    && typeof v.form === 'string' && v.form === name && typeof v.made === 'string' && (v.revision === null || typeof v.revision === 'string')
    && (v.base === null || typeof v.base === 'string') && typeof v.given === 'boolean'
    && (v.uncommitted === null || typeof v.uncommitted === 'boolean') && strings(v.paths) && typeof v.change === 'string'
    && strings(v.checks) && new Set(v.checks).size === v.checks.length
    && v.version === FORM_VERSION && validBasis(v) && (!kept || validChanges(v.checks, v.changedChecks));
}

/**
 * Read a filled form's text. `checkIsRead(id)` says whether a Check is read in the project now.
 * Returns {header, blocks, handingOn, diagnostics}; header is null after FORM_HEADER.
 */
export function readForm(text, name, checkIsRead) {
  const file = `intent/.reports/${name}.md`;
  const D = [], d = (line, code, detail) => D.push(diag(file, line, code, detail));
  const L = linesOf(text);
  if (L[0] !== '---') { d(1, 'FORM_HEADER'); return { header: null, diagnostics: D }; }
  if (L[2] !== '---') { d(3, 'FORM_HEADER'); return { header: null, diagnostics: D }; }
  const v = readFormHeader(L[1], name);
  if (!v) { d(2, 'FORM_HEADER'); return { header: null, diagnostics: D }; }
  return { header: v, ...readFormBody(L, v.checks, file, checkIsRead, D) };
}

/** Gather every subsection in document order. A repeated section continues the same list. */
function formSections(L) {
  const sections = new Map();
  let fence = null, section = null, part = null;
  for (let i = 3; i < L.length; i++) {
    const l = L[i];
    if (fence) { if (fenceCloses(l, fence)) fence = null; continue; }
    const x = heading(l);
    if (!x) { fence = fenceOpen(l); continue; }
    if (x.level > 3) continue;
    if (part) { part.stop = i; part = null; }
    if (x.level === 2) {
      if (!sections.has(x.text)) sections.set(x.text, { i, parts: [] });
      section = sections.get(x.text);
    } else if (x.level === 3 && section) {
      part = { text: x.text, i, stop: L.length };
      section.parts.push(part);
    }
  }
  return sections;
}

/** Keep the written text for display but interpret a terminal full stop consistently. */
export const fieldValue = (text) => trim(text.replace(/\.$/, ''));

/** The body of a form or kept report: its blocks and handing-on items, with diagnostics added to D. */
export function readFormBody(L, listed, file, checkIsRead, D = []) {
  const d = (line, code, detail) => D.push(diag(file, line, code, detail));
  const sections = formSections(L);
  const checksH = sections.get('Checks'), handH = sections.get('Handing on');
  if (!checksH) d(2, 'FORM_SECTION', '## Checks');
  if (!handH) d(2, 'FORM_SECTION', '## Handing on');
  const blocks = [];
  if (checksH) {
    for (const b of checksH.parts) {
      const fields = {};
      let cur = null;
      for (let i = b.i + 1; i < b.stop; i++) {
        const m = /^\*\*(Result|Applied by|Evidence|Judged by)\.\*\*(.*)$/s.exec(L[i]);
        if (m) {
          if (fields[m[1]]) { d(i + 1, 'FORM_FIELD_REPEATED', m[1]); cur = null; continue; }
          cur = fields[m[1]] = { value: trim(m[2]), line: i + 1 };
          continue;
        }
        if (cur && trim(L[i]) !== '') cur.value = trim(cur.value + ' ' + trim(L[i]));
      }
      blocks.push({ key: b.text, line: b.i + 1, fields });
    }
    const seen = new Set(), expected = new Set(listed);
    for (const b of blocks) {
      if (seen.has(b.key)) { d(b.line, 'FORM_BLOCK_REPEATED', b.key); b.skip = true; continue; }
      seen.add(b.key);
      if (!expected.has(b.key)) { d(b.line, 'FORM_BLOCK_UNLISTED', b.key); b.skip = true; }
    }
    for (const c of listed) if (!seen.has(c)) d(checksH.i + 1, 'FORM_BLOCK_MISSING', c);
    for (const b of blocks) {
      if (b.skip) continue;
      const val = (k) => fieldValue(b.fields[k]?.value ?? '');
      const at = (k) => b.fields[k]?.line ?? b.line;
      const result = collapse(lower(val('Result')));
      if (!RESULTS.includes(result)) { d(at('Result'), 'FORM_RESULT', b.key); continue; }
      b.result = result;
      const ab = val('Applied by'), abl = lower(ab);
      if (result === 'not applied') { if (abl !== 'nothing') d(at('Applied by'), 'FORM_APPLIED_BY', b.key); }
      else if (abl !== 'judgment' && !testAndFile(ab)) d(at('Applied by'), 'FORM_APPLIED_BY', b.key);
      if (result !== 'not applied' && abl === 'judgment') { const j = val('Judged by'); if (!j || j === '-') d(at('Judged by'), 'FORM_JUDGED_BY', b.key); }
      const ev = val('Evidence');
      if (!ev || ev === '-') d(at('Evidence'), 'FORM_EVIDENCE', b.key);
    }
  }
  const handingOn = {};
  if (handH) {
    for (const sub of [TESTS, UNCLEAR]) {
      const parts = handH.parts.filter((x) => x.text === sub);
      if (!parts.length) { d(handH.i + 1, 'FORM_SECTION', `### ${sub}`); continue; }
      const items = [];
      for (const s of parts) {
        for (let i = s.i + 1; i < s.stop; i++) {
          const l = L[i];
          if (l === '-' || l.startsWith('- ')) { const t = trim(l.slice(1)); if (t) items.push({ text: t, line: i + 1 }); }
        }
      }
      if (!items.length) d(parts[0].i + 1, 'FORM_HANDING_ON', sub);
      if (sub === TESTS) {
        for (const it of items) {
          if (/^none\.?$/i.test(it.text)) continue;
          const m = /^([^ \t,]+), +(.*)$/s.exec(it.text);
          if (!m || !CHECK_ID.test(m[1]) || !checkIsRead(m[1]) || !testAndFile(m[2])) d(it.line, 'FORM_HANDING_ON', it.text);
        }
      }
      handingOn[sub] = items.map((x) => x.text);
    }
  }
  return {
    blocks: blocks.filter((b) => !b.skip).map((b) => ({ check: b.key, result: b.result ?? null,
      appliedBy: b.fields['Applied by']?.value ?? '', evidence: b.fields.Evidence?.value ?? '', judgedBy: b.fields['Judged by']?.value ?? '' })),
    handingOn, diagnostics: sortDiagnostics(D),
  };
}
/** The kept report's text: line 2 replaced, every other line kept as it was. */
export function keptText(text, header, { kept, changeNow, changedChecks }) {
  const parts = text.split('\n');
  const codeMoved = changeNow !== header.change;
  if (!validHeader(header, header.form)) throw new TypeError('A report requires a complete form header with its Check basis.');
  if (!validChanges(header.checks, changedChecks)) throw new TypeError('A report requires changedChecks in form order.');
  const value = { ...header, kept, codeMoved };
  if (codeMoved) value.changeWhenKept = changeNow;
  value.changedChecks = changedChecks;
  parts[1] = JSON.stringify(value) + (parts[1].endsWith('\r') ? '\r' : '');
  return { text: parts.join('\n'), codeMoved };
}

/**
 * A new form's text. `checks` are {id, record, title, claim, holdsWhen, failsWhen, evidence, limits, how: [lines]}.
 * `change.basis` comes from reportBasis in the same order as `checks`.
 */
export function formText(name, made, change, checks) {
  const header = { form: name, made, revision: change.revision, base: change.base, given: change.given,
    uncommitted: change.uncommitted, paths: change.paths, change: change.change, checks: checks.map((c) => c.id),
    version: FORM_VERSION, basis: change.basis };
  if (!validHeader(header, name) || checks.some((c, i) => c.claim !== header.basis[i].claim)) {
    throw new TypeError('A form requires a complete header with one matching basis per Check in form order.');
  }
  const L = ['---', JSON.stringify(header), '---', `# Report form ${name}`, '',
    `This change selects ${checks.length === 1 ? '1 Check' : `${checks.length} Checks`}. Apply each one and record what you observed. `
    + `Complete both handoff lists, then run intent report ${name}.`, '', '## The change', ''];
  if (change.given) L.push(`- The changed paths were given on the command line, not read from git: ${change.paths.join(', ')}.`,
    '- Show the change by reading those paths as they are now.', '');
  else L.push(`- The change runs ${change.how}: base ${change.base.slice(0, 7)}, revision ${change.revision ? change.revision.slice(0, 7) : 'none'}.`,
    `- The changed paths: ${change.paths.join(', ')}.`, `- Show the change with: git -C ${shellWord(change.root)} diff --relative ${change.base}`,
    ...(change.untracked?.length ? [`- Not tracked by git, so read them as they are: ${change.untracked.join(', ')}.`] : []), '');
  L.push('## How to fill this form', '',
    '- **Result.** Choose held, failed, did not decide or not applied. If you tried but lack the observation needed to decide, use did not decide. If you skipped the Check or the test never started, use not applied.',
    '- **Applied by.** For a test, write <test file> "<test name>". For a review, write judgment. For not applied, enter the literal value nothing.',
    '- **Evidence.** Name the case, what you examined and the observed result. Give the command or the reasoning of the judge. Explain any missing observation or why you skipped the Check.',
    '- **Judged by.** For judgment, name the person or agent who decided. If you judged your own change, write "the author; no other judge". For a test or an unapplied Check, enter a single hyphen.',
    '- Under Handing on, give one item per line. Write - none for an empty list.', '', '## Checks', '');
  for (const c of checks) {
    L.push(`### ${c.id}`, `Protects: ${c.record}, "${c.title}"`, `Claim: ${c.claim}`, ...(c.holdsWhen ? [`Holds when: ${c.holdsWhen}`] : []),
      `Fails when: ${c.failsWhen}`, ...(c.evidence ? [`Evidence: ${c.evidence}`] : []), ...(c.limits ? [`Limits: ${c.limits}`] : []),
      ...c.how.map((h) => `How to apply it: ${h}`),
      '**Result.**', '**Applied by.**', '**Evidence.**', '**Judged by.**', '');
  }
  L.push('## Handing on', '', `### ${TESTS}`, '',
    'For each newly discovered test that decides a whole Check, write - <check id>, <test file> "<test name>". If there are none, write - none', '', '- ', '',
    `### ${UNCLEAR}`, '',
    'Name the record ID, Check ID or path. Describe the gap, conflict or open question and what you saw. If there are none, write - none', '', '- ', '');
  return L.join('\n');
}
