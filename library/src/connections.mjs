// One step around a record. Only the walk decides which Checks a change brings.
import { outOfDate } from './answer.mjs';
import { summaryOf } from './render.mjs';
import { LAYER_ORDER } from './ids.mjs';
import { byPath } from './text.mjs';
import { appliesReason } from './walk.mjs';

const QUESTION = {
  behavior: 'What must the person get, when, and what else must stay unchanged?',
  assurance: 'Under which conditions, up to what limit and with which exceptions?',
  blueprint: 'Which route must the code take, even when a shortcut gives the right result?',
  description: 'Where does the case enter the code, and which effects can a caller or test observe?',
  discipline: 'When does the practice apply and what would justify an exception?',
};

function testLink(M, edge) {
  const rec = M.records.get(edge.from);
  const rel = rec.live.find((r) => r.line === edge.line);
  const label = `${rec.place ?? rec.id} "${rel.test}"`;
  if (rel.inForce) return { label };
  const reasons = M.diagnostics.filter((d) => d.file === rec.file &&
    (['RECORD_FOLDER', 'DESCRIPTION_PLACE', 'DESCRIPTION_CODE_MISSING'].includes(d.code) ||
    (d.line === edge.line && ['APPLIES_KIND', 'APPLIES_TEST_MISSING'].includes(d.code))))
    .map((d) => d.code === 'APPLIES_KIND' ? `APPLIES_KIND, ${edge.check} does not declare test` : d.code);
  return { label, reason: reasons.join(', ') || 'no active test' };
}

/** Expand only the test edges present in a walk. A tie to one Check reaches the whole record. */
export function testRoutes(M) {
  const inactive = new Map(), ties = new Map();
  for (const e of M.edges) {
    if (e.verb !== 'applies') continue;
    const { label, reason } = testLink(M, e);
    const key = appliesReason(e);
    if (!ties.has(key)) ties.set(key, { target: e.check, labels: [] });
    const route = `${e.from} names ${e.check} with applies for ${label}` + (reason ? ` (inactive: ${reason})` : '');
    ties.get(key).labels.push(route);
    if (!reason) continue;
    if (!inactive.has(e.check)) inactive.set(e.check, []);
    inactive.get(e.check).push(`inactive: ${label} (${reason})`);
  }
  function explain(item, id) {
    const scoped = item.scoped ?? [];
    const ordinary = item.reasons.slice(0, item.reasons.length - scoped.length);
    const routes = ordinary.flatMap((why) => {
      const tie = ties.get(why);
      if (!tie) return [why];
      return tie.labels.map((label) => tie.target === id ? label : `${label}. Its record also brings this Check.`);
    });
    return [...new Set(routes), ...scoped.filter((m) => m.check === id).map((m) => m.reason)];
  }
  return { inactive, explain };
}

function relation(M, e) {
  const link = `${e.from} ${e.verb} ${e.check ?? e.to}`;
  if (e.verb === 'selects') return `${link} for ${e.glob}`;
  if (e.verb !== 'applies') return link;
  const { label, reason } = testLink(M, e);
  return `${link} with ${label}` + (reason ? ` (inactive: ${reason})` : '');
}

export function connectionLines(M, rec, focus) {
  const connected = new Map();
  for (const e of M.edges) {
    if (rec.id !== e.from && rec.id !== e.to) continue;
    if (focus && rec.id === e.to && e.check && e.check !== focus.id) continue;
    const id = rec.id === e.from ? e.to : e.from;
    if (!connected.has(id)) connected.set(id, new Set());
    connected.get(id).add(relation(M, e));
  }
  if (!connected.size) return [];
  const lines = ['Written connections (context for the Check):'];
  const records = [...connected.keys()].sort(byPath).map((id) => M.records.get(id));
  for (const layer of LAYER_ORDER) {
    const group = records.filter((r) => r.layer === layer);
    if (!group.length) continue;
    lines.push(`  ${layer}: ${QUESTION[layer]}`);
    for (const r of group) {
      for (const link of connected.get(r.id)) lines.push(`    ${link}`);
      lines.push(`      ${summaryOf(r)}`);
      if (r.checks.length) lines.push(`      Checks here: ${r.checks.map((c) => c.id).join(', ')}`);
      for (const warning of outOfDate(M, [r.id])) lines.push(`      May be out of date: ${warning}`);
    }
  }
  return lines;
}
