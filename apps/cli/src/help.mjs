// What `intent` alone, `intent --help` and each command's --help print.

/** The code-work flow, which both `intent` alone and `intent --help` print. */
const FLOW = [
  'While writing code:',
  '  before   intent fetch <task words> <paths you expect to change>',
  '  inspect  intent checks --list    see which Checks apply without writing a form',
  '  after    intent checks           apply each Check and fill in the new form',
  '           intent report <form>',
  '  how      intent guide using',
];

export const BANNER = [
  "Intent helps you understand and shape the software you build with coding agents.",
  ...FLOW,
  'All commands: intent --help',
];
export const NO_PROJECT_LINE = 'No intent/ here or above: intent start creates it.';

// Share refusal wording only among commands that can return those refusals.
const PROJECT = 'no intent/ found', CHANGE = 'an unknown base or an unreadable change', STALE = 'a stale --more token';
const either = (list) => (list.length > 1 ? `${list.slice(0, -1).join(', ')}${list.length > 2 ? ',' : ''} or ${list.at(-1)}` : list[0]);
const exits = (finding, refused) => [
  'Exit codes',
  '  0  Completed.',
  ...(finding ? [`  1  ${finding}`] : []),
  `  2  Refused for ${either(['bad arguments', ...refused])}.`,
];

/** Each command: its group, one line on what it does, its synopsis, its arguments and options, and its exits. */
export const HELP = {
  fetch: { group: 'reading', line: 'find records and Checks for paths, IDs, words or the current change',
    synopsis: 'intent fetch [ARG]... [--base REV] [--more TOKEN]',
    args: ['ARG: mix paths, IDs and words. Omit all arguments to use the Git change.', '--base REV: compare against REV. Ignored when you supply an ARG.',
      '--more TOKEN: continue a bounded answer from the token it printed.'], exits: exits(false, [PROJECT, STALE, CHANGE]) },
  search: { group: 'reading', line: 'rank matching records and Checks by word and show excerpts',
    synopsis: 'intent search WORDS... [--more TOKEN]', args: ['WORDS: one or more words.', '--more TOKEN: continue a bounded answer.'], exits: exits(false, [PROJECT, STALE]) },
  read: { group: 'reading', line: 'show complete records or Checks with their direct connections',
    synopsis: 'intent read ID...', args: ['ID: one or more record or Check IDs.'], exits: exits(false, [PROJECT]) },
  checks: { group: 'code work', line: 'select Checks for your change and prepare a report form by default',
    synopsis: 'intent checks [PATH]... [--base REV] [--list | --judge CHECK-ID]',
    args: ['PATH: give all changed paths, or omit them to use the Git change.', '--base REV: compare against REV. Ignored when you supply a PATH.',
      '--list: show selected Checks and gaps without writing files. Omit both flags for a fresh form.',
      '--judge CHECK-ID: prepare one Check and the full change for a separate judge. Write no form.'],
    exits: exits(false, [PROJECT, 'a form that cannot be created', 'an unknown or unselected --judge Check', CHANGE]) },
  report: { group: 'code work', line: 'validate a completed form against the current selection and keep a final report',
    synopsis: 'intent report [FORM]', args: ["FORM: supply the name or path from intent checks. Omit it to see pending forms in the refusal. The source stays in place."],
    exits: exits('The form has errors or the selection changed. No report was kept.', [PROJECT, 'a missing name or form', 'a form already kept or edited during submission', 'a report that cannot be written', CHANGE]) },
  start: { group: 'intent work', line: 'create intent/ here and list code that needs a Description',
    synopsis: 'intent start [--code-root PATH]...', args: ['--code-root PATH: repeat for each code file or folder. Omit to include the whole project.'],
    exits: exits(false, ['intent/intent.json already in this folder', 'a code root that is missing, outside this folder, in intent/ or not a project path']) },
  create: { group: 'intent work', line: 'start a record with an ID, a title and sections for its layer',
    synopsis: 'intent create LAYER TITLE... | intent create description PATH',
    args: ['LAYER: behavior, assurance or blueprint. Remaining words form the title.', 'description PATH: the file or folder the Description explains.'],
    exits: exits(false, [PROJECT, 'a layer, title or path it cannot create a record for', 'a Description already placed there']) },
  validate: { group: 'intent work', line: 'check structure, links, placement and Pack copies and list faults by file and line',
    synopsis: 'intent validate', args: ['No arguments.'], exits: exits('Validation found errors.', [PROJECT]) },
  review: { group: 'intent work', line: 'compare records and Checks with a Git base and show what needs reconsideration',
    synopsis: 'intent review [--base REV]', args: ['--base REV: compare with this revision. By default, use the base of the change.'], exits: exits(false, [PROJECT, CHANGE]) },
  gaps: { group: 'intent work', line: 'find unexplained code, missing Checks, missing tests and unconnected Descriptions',
    synopsis: 'intent gaps', args: ['No arguments.'], exits: exits(false, [PROJECT]) },
  drift: { group: 'intent work', line: 'compare record stamps with current sources',
    synopsis: 'intent drift [ID]...', args: ['ID: omit IDs to compare all records.'], exits: exits(false, [PROJECT]) },
  stamp: { group: 'intent work', line: 'save current source hashes after rereading the records',
    synopsis: 'intent stamp ID...', args: ['ID: one or more record IDs. Intent cannot verify the reread.'],
    exits: exits(false, [PROJECT, 'an ID it cannot stamp: a Check, an unknown record, a Discipline, or a record with no sources, a missing source or a Read against section it cannot rewrite']) },
  follow: { group: 'intent work', line: 'use Git to move Descriptions and update covered paths after code moves',
    synopsis: 'intent follow', args: ['No arguments.'], exits: exits('Some moves remain unresolved. Other moves may have succeeded.', [PROJECT, 'a project outside Git or a failed listing of moves']) },
  reports: { group: 'intent work', line: 'read kept reports by Check, record, path or date',
    synopsis: 'intent reports [--check ID] [--record ID] [--path PATH] [--since DATE]',
    args: ['--check ID: match the original selection. A handoff alone does not count.', '--record ID: reports that list a Check of this record.',
      '--path PATH: match this path and its descendants.', '--since DATE: reports kept on this UTC day, YYYY-MM-DD, or later.'],
    exits: exits(false, [PROJECT]) },
  adopt: { group: 'intent work', line: 'copy a local Pack release into the project and set its scope',
    synopsis: 'intent adopt DIR [--applies GLOB]...', args: ['DIR: a Pack release folder on this machine.', '--applies GLOB: repeat for each pattern. Supplied patterns replace the previous scope.'],
    exits: exits(false, [PROJECT, 'a folder that is not a valid Pack release', 'errors in the project file Adopt would rewrite']) },
  guide: { group: 'intent work', line: 'read the instructions for your task, the model or a contract',
    synopsis: 'intent guide [TOPIC]',
    args: ['Omit TOPIC to learn how to write and maintain records. Use "using" when changing code.',
      'Use "writing" to turn a decision into a record and a Check. Use "base" for the full reading list.',
      'Base topics: principles, writing, behavior, assurance, blueprint, description, discipline, checks, judge, keeping-true.',
      'Use "spec" for the model. Contracts: spec/project, spec/records, spec/checks, spec/relations, spec/reports,',
      '  spec/currency, spec/packs, spec/presentation, spec/portal.'],
    exits: exits(false, ['an unknown topic']) },
  mcp: { group: 'server', line: 'run the MCP server over standard input and output',
    synopsis: 'intent mcp [DIR]', args: ['DIR: start the server here. Defaults to the working directory.'],
    exits: ['Exit codes', '  0  Input ended.', '  2  DIR is not a folder.'] },
  portal: { group: 'server', line: 'read records and review changes locally, or export the project pages',
    synopsis: 'intent portal [DIR] [--port PORT] [--base REV] | intent portal --export OUT [DIR]',
    args: ['DIR: look for the project from this folder. Defaults to the working directory.', '--port PORT: serve on 127.0.0.1. Omit PORT or use 0 for a free port.',
      '--base REV: the starting point for Review and Changed paths. Defaults to where the change starts.', '--export OUT: write static pages in OUT without Review, Changed paths or Reports. Serve nothing.'],
    exits: ['Exit codes', '  0  Server stopped or export written.', `  2  Refused for ${either(['bad arguments', PROJECT, 'a port in use', 'an unsafe export folder'])}.`] },
};

/** One command's help. */
export function commandHelp(name) {
  const h = HELP[name];
  return [`Usage: ${h.synopsis}`, '', `${h.line[0].toUpperCase()}${h.line.slice(1)}.`, '', ...h.args, '', ...h.exits, '  3  Program error. Read standard error for details.'];
}

/** The code-work flow, then every command, grouped. */
export function overallHelp() {
  const out = ['Usage: intent <command> [ARGUMENT]... [OPTION]...', '', ...FLOW, ''];
  for (const [group, title] of [['reading', 'Reading, for both kinds of work:'], ['code work', 'Code work:'], ['intent work', 'Intent work:'], ['server', 'The servers:']]) {
    out.push(title, ...Object.entries(HELP).filter(([, h]) => h.group === group).map(([name, h]) => `  ${name.padEnd(10)}${h.line}`), '');
  }
  out.push('Run intent <command> --help for details. To maintain records, run intent guide.');
  return out;
}
