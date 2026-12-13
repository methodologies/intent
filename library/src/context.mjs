// Checks belong to the nearest preceding prose section, even when two headings have the same name.
export function sectionOf(record, check) {
  return record.sections.findLast((s) => s.kind === 'prose' && s.line < check.line);
}

export function sectionNumber(record, check) {
  return record.sections.filter((s) => s.kind === 'prose' && s.line !== null && s.line < check.line).length;
}

export function checkSection(record, check) {
  return sectionOf(record, check)?.name ?? '(before the first section)';
}

/** Display only. Report hashes keep the raw heading and number as separate values. */
export function sectionLabel(record, check) {
  const name = checkSection(record, check);
  const repeated = record.sections.filter((s) => s.kind === 'prose' && s.line !== null && s.name === name).length > 1;
  return repeated ? `${name} (section ${sectionNumber(record, check)})` : name;
}
