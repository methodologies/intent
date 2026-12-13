// Follow: Descriptions moved after code moves, from git; covered paths and stamp lines rewritten.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sortPaths, trimEnd } from './text.mjs';
import { isProjectPath, underIntent } from './ids.mjs';
import { parseRelationLine } from './record.mjs';
import { descriptionFile, placementBlocker, placementConflicts } from './placement.mjs';
import { git, gitRefusal, nameStatus, untracked, revParse, changeReadError } from './git.mjs';
import { isFile, isDir, entries } from './fsx.mjs';
import { openProject, refuse, argsRefusal, answer, findings, parts, count } from './answer.mjs';

const exists = (M, p) => isFile(path.join(M.root, p));
const lastCommit = (root, p) => { const r = git(root, ['--literal-pathspecs', 'log', '-1', '--format=%H', '--', p]); return r.code === 0 && r.out.trim() ? r.out.trim() : null; };
const filesUnder = (root, rev, folder) =>
  git(root, ['--literal-pathspecs', 'ls-tree', '-r', '-z', '--name-only', rev, '--', `${folder}/`]).out.split('\0').filter(Boolean);
const atHead = (root, p) => revParse(root, `HEAD:./${p}`);

/** The paths git reports `p` renamed or copied to, by the three rules in order. */
function movesOf(M, p, ctx) {
  const root = M.root;
  const fromDiff = (list) => (list ?? []).filter((e) => /^[RC]/.test(e.status) && e.paths[0] === p).map((e) => e.paths[1]);
  const r1 = fromDiff(ctx.headDiff);
  if (r1.length) return r1;
  const blob = atHead(root, p);
  if (blob) {
    const hits = ctx.untracked.filter((u) => ctx.hash(u) === blob);
    return hits;
  }
  let cur = p;
  for (let hop = 0; hop < 10; hop++) {
    const c = lastCommit(root, cur);
    if (!c) return [];
    const to = fromDiff2(root, c, cur);
    if (to.length !== 1 || exists(M, to[0])) return to;
    cur = to[0];
  }
  return [cur];
}
function fromDiff2(root, c, p) {
  const list = nameStatus(root, ['-M', '--relative', `${c}^`, c]);
  return (list ?? []).filter((e) => /^[RC]/.test(e.status) && e.paths[0] === p).map((e) => e.paths[1]);
}

/** Hash untracked files once, as git hash-object does. */
function hasher(root) {
  const cache = new Map();
  return (rel) => {
    if (!cache.has(rel)) {
      const r = spawnSync('git', ['-C', root, 'hash-object', '--', rel], { encoding: 'utf8' });
      cache.set(rel, r.status === 0 ? r.stdout.trim() : null);
    }
    return cache.get(rel);
  };
}

/** Decide once per missing path, before moving any file or rewriting its references. */
function resolveMoves(root, found, { missingFiles, missingFolders, coveredPaths, descriptions }) {
  const placed = new Map(descriptions.map(r => [r.place, r]));
  const targets = new Map();
  for (const [from, to] of found) if (to.length === 1) targets.set(to[0], [...(targets.get(to[0]) ?? []), from]);
  const blocked = new Map(), destinations = [];
  for (const [from, paths] of found) {
    const folder = missingFolders.has(from), to = paths[0];
    const existsAs = folder ? isDir : isFile;
    if (folder && missingFiles.has(from)) blocked.set(from, 'the same path is described as a file and a folder');
    else if (!paths.length) blocked.set(from, 'no rename found');
    else if (paths.length > 1) blocked.set(from, 'split or copied into several paths');
    else if (targets.get(to).length > 1) blocked.set(from, `merged: ${targets.get(to).join(' and ')} move to ${to}`);
    else if (!(folder && to === '.') && !isProjectPath(to)) blocked.set(from, 'the new name is not a project path');
    else if (underIntent(to) || !existsAs(path.join(root, to))) blocked.set(from, 'no rename found');
    else if (placed.has(to)) blocked.set(from, `the new place already holds a Description, ${placed.get(to).id}`);
    else if (coveredPaths.has(from) && parseRelationLine(trimEnd(`- covers ${to}`)).target !== to) {
      blocked.set(from, 'a covers line cannot preserve this path exactly');
    } else if (placed.has(from)) {
      const file = descriptionFile(to, folder);
      if (!folder && path.basename(to) === 'README') blocked.set(from, 'a file named README cannot have its own Description');
      else if (file.split('/').some(name => name.startsWith('.'))) blocked.set(from, `${file} would be hidden from the project reader`);
      else {
        const obstacle = placementBlocker(root, file);
        if (obstacle) blocked.set(from, obstacle);
        else destinations.push({ file, from });
      }
    }
  }
  for (const [from, reason] of placementConflicts(root, destinations)) blocked.set(from, reason);
  const resolved = new Map(), unresolved = [];
  for (const from of sortPaths(found.keys())) {
    if (blocked.has(from)) unresolved.push(`${from}: ${blocked.get(from)}`);
    else resolved.set(from, found.get(from)[0]);
  }
  return { resolved, unresolved };
}

export function follow({ cwd, args = [] }) {
  const p = openProject(cwd);
  if (p.refusal) return p.refusal;
  if (args.length) return argsRefusal('follow takes no argument', 'Run intent follow alone.');
  const { root, M } = p;
  const pre = gitRefusal(root);
  if (pre) return refuse(pre, 'Follow reads moves from git: run it in a git working tree that tracks the project.');
  const descriptions = [...M.records.values()].filter((r) => r.layer === 'description' && r.place !== undefined && !underIntent(r.place));
  const missingFiles = new Set(), missingFolders = new Set(), coveredPaths = new Set();
  for (const r of descriptions) {
    if (r.folder === false && !exists(M, r.place)) missingFiles.add(r.place);
    if (r.folder && !isDir(path.join(root, r.place))) missingFolders.add(r.place);
    for (const x of r.relations) if (x.verb === 'covers' && !exists(M, x.target)) {
      missingFiles.add(x.target);
      coveredPaths.add(x.target);
    }
  }
  if (!missingFiles.size && !missingFolders.size) return answer(["Nothing to follow: every Description's code is where it is placed."]);
  const headDiff = nameStatus(root, ['-M', '--relative', 'HEAD']), others = untracked(root);
  if (others === null || (headDiff === null && revParse(root, 'HEAD'))) {
    return refuse(changeReadError('the paths needed to follow moves'), 'Restore the git comparison and run intent follow again.');
  }
  const ctx = { headDiff, untracked: others, hash: hasher(root) };
  const found = new Map();
  for (const f of sortPaths(missingFiles)) if (!missingFolders.has(f)) found.set(f, movesOf(M, f, ctx));
  for (const F of sortPaths(missingFolders)) {
    if (missingFiles.has(F)) { found.set(F, []); continue; }
    let files = filesUnder(root, 'HEAD', F);
    if (!files.length) {
      const c = lastCommit(root, `${F}/`);
      files = c ? filesUnder(root, `${c}^`, F) : [];
    }
    const gs = new Set();
    let ok = files.length > 0;
    for (const f of files) {
      const to = exists(M, f) ? [] : movesOf(M, f, ctx);
      const rest = f.slice(F.length + 1);
      if (to.length !== 1 || !(to[0] === rest || to[0].endsWith('/' + rest))) { ok = false; break; }
      gs.add(to[0] === rest ? '.' : to[0].slice(0, -(rest.length + 1)));
    }
    found.set(F, ok && gs.size === 1 ? [...gs] : []);
  }
  const { resolved, unresolved } = resolveMoves(root, found, { missingFiles, missingFolders, coveredPaths, descriptions });
  const moved = [], covered = [];
  const fileOf = new Map(descriptions.map((r) => [r.id, r.file]));
  for (const r of descriptions) {
    const q = resolved.get(r.place);
    if (q === undefined || (r.folder ? !missingFolders.has(r.place) : !missingFiles.has(r.place))) continue;
    const to = descriptionFile(q, r.folder);
    fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
    fs.renameSync(path.join(root, r.file), path.join(root, to));
    removeEmpty(root, path.dirname(r.file));
    fileOf.set(r.id, to);
    moved.push(`${r.id}: ${r.file} -> ${to}`);
  }
  for (const r of descriptions) {
    const abs = path.join(root, fileOf.get(r.id));
    const parts = fs.readFileSync(abs, 'utf8').split('\n');
    let changed = false;
    for (const x of r.relations) {
      const q = x.verb === 'covers' ? resolved.get(x.target) : undefined;
      if (q === undefined || !missingFiles.has(x.target)) continue;
      parts[x.line - 1] = parts[x.line - 1].replace(`covers ${x.target}`, () => `covers ${q}`);
      covered.push(`${fileOf.get(r.id)}:${x.line}: covers ${x.target} -> covers ${q}`);
      changed = true;
    }
    for (const s of r.readAgainst) {
      const q = resolved.get(s.source);
      if (q === undefined || !missingFiles.has(s.source)) continue;
      parts[s.line - 1] = parts[s.line - 1].replace(`- ${s.source} `, () => `- ${q} `);
      changed = true;
    }
    if (changed) fs.writeFileSync(abs, parts.join('\n'));
  }
  const items = [];
  if (moved.length) items.push('Moved:', ...moved.map((x) => `  ${x}`));
  if (covered.length) items.push('Covered paths updated:', ...covered.map((x) => `  ${x}`));
  if (unresolved.length) items.push('Could not resolve:', ...unresolved.map((x) => `  ${x}`));
  const lines = parts(
    [`${count(moved.length, 'Description')} moved, ${count(covered.length, 'covered path')} updated, ${count(unresolved.length, 'move')} could not be resolved.`], items,
    [...(unresolved.length ? ['Read the new code and decide which Description explains which file: move the text that still holds, '
      + 'create Descriptions with intent create description <path>, and delete a Description whose code is gone.'] : []),
    'Each record keeps its ID, so every relation that names it still holds. Code that moves is often edited too: run intent drift next.']);
  return unresolved.length ? findings(lines) : answer(lines);
}

/** Remove folders under intent/description/ that a move left empty. */
function removeEmpty(root, rel) {
  while (rel.startsWith('intent/description/')) {
    const abs = path.join(root, rel);
    if (entries(abs).length) return;
    fs.rmdirSync(abs);
    rel = path.dirname(rel);
  }
}
