// Where a Description of a code path belongs, shared by Create and Follow.
import fs from 'node:fs';
import path from 'node:path';
import { lstat, relative } from './fsx.mjs';

export function descriptionFile(place, folder) {
  if (!folder) return `intent/description/${place}.md`;
  return place === '.' ? 'intent/description/README.md' : `intent/description/${place}/README.md`;
}

/** Check every existing parent without descending through a link. Only a missing entry is free. */
export function placementBlocker(root, file) {
  const destination = path.join(root, file);
  let parent = root;
  try {
    for (const name of file.split('/')) {
      const next = path.join(parent, name);
      const entry = fs.lstatSync(next, { throwIfNoEntry: false });
      if (!entry) {
        // A missing directory can mask a filename too long for the volume once .md is appended.
        if (next !== destination) fs.lstatSync(path.join(parent, path.basename(file)), { throwIfNoEntry: false });
        return null;
      }
      if (next === destination) return `${file} already exists`;
      if (!entry.isDirectory()) return `${relative(root, next)} blocks the folder needed for ${file}`;
      parent = next;
    }
  } catch (error) {
    return `cannot check ${file} (${error.code})`;
  }
}

/** Compare proposed files as the Description directory will, without changing the spelling of project paths. */
export function placementConflicts(root, destinations) {
  const conflicts = new Map();
  if (destinations.length < 2) return conflicts;
  const layer = lstat(path.join(root, 'intent/description')), alias = lstat(path.join(root, 'intent/DESCRIPTION'));
  const foldsCase = layer && alias && layer.dev === alias.dev && layer.ino === alias.ino;
  const key = file => foldsCase ? file.normalize('NFC').toLowerCase() : file;
  const files = Map.groupBy(destinations, ({ file }) => key(file));
  for (const { file, from } of destinations) {
    if (files.get(key(file)).length > 1) conflicts.set(from, `several moves need the same Description file, ${file}`);
    for (let dir = path.posix.dirname(file); dir !== '.'; dir = path.posix.dirname(dir)) {
      for (const other of files.get(key(dir)) ?? []) {
        const reason = `${dir} would have to be both a Description file and a folder`;
        conflicts.set(from, reason);
        conflicts.set(other.from, reason);
      }
    }
  }
  return conflicts;
}
