import { sectionOf, sectionNumber } from './context.mjs';
import { kindOf, testsInForce } from './gaps.mjs';
import { byPath } from './text.mjs';

/** A portable reading of one Check. Project identity stays with the caller. */
export function checkContext(project, id) {
  const check = project.checks.get(id);
  if (!check) return null;
  const owner = project.records.get(check.record);
  const { file, title, summary, meaningHash } = owner;
  const section = sectionOf(owner, check);
  return {
    check: { ...check },
    owner: { id: owner.id, file, title, summary, meaningHash },
    section: {
      name: section?.name ?? null,
      number: sectionNumber(owner, check),
      line: section?.line ?? null,
      prose: section?.lines.map(({ text }) => text).join('\n') ?? '',
    },
    method: kindOf(project, check),
    tests: testsInForce(project, id).map((tie) => ({ ...tie }))
      .sort((a, b) => byPath(a.path, b.path) || byPath(a.test, b.test) || byPath(a.by, b.by)),
  };
}
