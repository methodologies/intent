// Report: a filled form checked against its rules and the change as it is now, then kept or refused.
import fs from 'node:fs';
import path from 'node:path';
import { decode, shellWord } from './text.mjs';
import { walk } from './walk.mjs';
import { readForm, keptText, changeFingerprint, reportBasis, pendingEntries, unreadChange } from './form.mjs';
import { gitChange } from './change.mjs';
import { diag, sortDiagnostics, printDiagnostic } from './diagnostics.mjs';
import { openProject, refuse, answer, findings, parts, count } from './answer.mjs';
import { isFile, lstat, readBytes } from './fsx.mjs';

/**
 * Assess a form's text against the project: the form's own rules and whether the Checks for
 * the change now match it. Returns {header, blocks, handingOn, diagnostics, checksNow, added,
 * dropped, changeNow, codeMoved, changedChecks} or {refusal} when git cannot read the change.
 * changedChecks is null when the sets of IDs differ.
 */
export function assessForm(M, text, name) {
  const r = readForm(text, name, (id) => M.checks.has(id));
  if (!r.header) return r;
  const h = r.header;
  let paths = h.paths;
  if (!h.given) {
    const c = gitChange(M, h.base);
    if (c.refusal) return { refusal: c.refusal };
    paths = c.paths;
  }
  const checksNow = walk(M, { paths, change: true }).checks;
  const now = new Set(checksNow), listed = new Set(h.checks);
  const added = checksNow.filter((x) => !listed.has(x)), dropped = h.checks.filter((x) => !now.has(x));
  const D = [...r.diagnostics];
  let changedChecks = null;
  if (added.length || dropped.length) {
    const parts = [...(added.length ? [`the change now brings ${added.join(', ')}`] : []), ...(dropped.length ? [`it no longer brings ${dropped.join(', ')}`] : [])];
    D.push(diag(`intent/.reports/${name}.md`, 2, 'FORM_CHECKS_CHANGED', parts.join('; ')));
  } else {
    // The walk can change order. Compare in the order handed out, independently of the changed paths.
    const current = reportBasis(M, h.checks.map((id) => M.checks.get(id)));
    changedChecks = h.basis.filter((b, i) => b.claim !== current[i].claim || b.hash !== current[i].hash).map((b) => b.id);
  }
  const changeNow = changeFingerprint(M.root, h.given ? null : h.base, paths);
  if (changeNow === null) return { refusal: unreadChange };
  return { ...r, diagnostics: sortDiagnostics(D), checksNow, added, dropped, changedChecks, changeNow, codeMoved: changeNow !== h.change };
}

const unkept = (root) => pendingEntries(path.join(root, 'intent/.reports')).map((e) => e.name.slice(0, -3)).sort();

/** Publish complete bytes from a final reading. Never unlink, rename or write through an open editor file. */
function publish(file, destination, original, text, alreadyKept) {
  const edited = () => refuse({ code: 'FORM_EDITED', message: 'the pending form changed during submission' },
    'Read the latest answers and submit the form again.');
  const same = (f) => isFile(f) && readBytes(f)?.equals(original);
  if (lstat(destination)) return { refusal: alreadyKept() };
  if (!same(file)) return { refusal: edited() };
  let dir, staged;
  try {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    dir = fs.mkdtempSync(path.join(path.dirname(file), '.submit-'));
    staged = path.join(dir, 'report');
    fs.writeFileSync(staged, text, { flag: 'wx' });
    // This final read takes the submission snapshot. The editor can still save after it.
    if (!same(file)) return { refusal: lstat(destination) ? alreadyKept() : edited() };
    // Link the private output, never the source. The first complete report wins.
    fs.linkSync(staged, destination);
  } catch (err) {
    if (err.code === 'EEXIST' && lstat(destination)) return { refusal: alreadyKept() };
    return { refusal: refuse({ code: 'FORM_WRITE', message: 'could not publish a complete kept report' },
      'Check that intent/.reports/ and kept/ are writable, then submit the same form again.') };
  } finally {
    if (staged) fs.rmSync(staged, { force: true });
    if (dir) fs.rmdirSync(dir);
  }
  if (same(file)) return {};
  const source = `intent/.reports/${path.basename(file)}`;
  return { warning: isFile(file)
    ? `The form changed after the submission snapshot. Its later text remains in ${source}. Use a fresh form for a correction.`
    : `Could not reread ${source} after submission. Compare your latest answers with the kept report.` };
}

export function report({ cwd, form, now = () => new Date() }) {
  const p = openProject(cwd);
  if (p.refusal) return p.refusal;
  const { root, M } = p;
  const name = form === undefined ? undefined : path.basename(form).replace(/\.md$/, '');
  const formFile = name === undefined ? null : path.join(root, 'intent/.reports', `${name}.md`);
  const missing = (message) => {
    const forms = unkept(root);
    return refuse({ code: 'FORM_MISSING', message: `${message}${forms.length ? `; the unkept forms are ${forms.join(', ')}` : '; there is no unkept form'}` },
      'Run intent checks to make a form for your change, fill it, then run intent report <form>.');
  };
  if (name === undefined) return missing('no form is named');
  const keptFile = path.join(root, 'intent/.reports/kept', `${name}.md`);
  const alreadyKept = () => refuse({ code: 'FORM_KEPT', message: `intent/.reports/kept/${name}.md is kept, and a kept report is final` },
    'Compare your answers with the kept report. Run intent checks for a fresh form if a correction is needed.');
  if (lstat(keptFile)) return alreadyKept();
  if (!isFile(formFile)) return missing(`intent/.reports/${name}.md does not exist`);
  const bytes = readBytes(formFile) ?? Buffer.alloc(0);
  const text = decode(bytes) ?? '';
  const a = assessForm(M, text, name);
  if (a.refusal) return refuse(a.refusal, a.refusal.code === 'CHANGE_READ' ? 'Restore access to the change and submit the same form again.'
    : 'The form was made from git: report it where git can say what changed since its base.');
  const rel = `intent/.reports/${name}.md`;
  if (a.diagnostics.length) {
    let next = `Fix each, then run: intent report ${shellWord(name)}`;
    if (!a.header) next = 'Run intent checks for a fresh form. Apply the Checks to the change again.';
    else if (a.diagnostics.some((d) => d.code === 'FORM_CHECKS_CHANGED')) {
      next = 'Run intent checks again: it makes a new form, and the results in this one are not carried over.';
    }
    return findings(parts([`Refused: ${count(a.diagnostics.length, 'problem')} in ${rel}. Nothing was kept.`], a.diagnostics.map(printDiagnostic), [next]));
  }
  const kept = keptText(text, a.header, { kept: now().toISOString(), changeNow: a.changeNow, changedChecks: a.changedChecks });
  const result = publish(formFile, keptFile, bytes, kept.text, alreadyKept);
  if (result.refusal) return result.refusal;
  const lines = [`Kept intent/.reports/kept/${name}.md: ${count(a.header.checks.length, 'Check')}, each with a result. A kept report is final.`];
  if (result.warning) lines.push(result.warning);
  if (kept.codeMoved) lines.push('The code moved after the form was made. These results describe the earlier change.');
  for (const id of a.changedChecks) lines.push(`Warning: the basis for ${id} changed between preparation and submission. Read the result against the original claim.`);
  return answer(lines);
}
