// The tools: one per command, its input schema built from the command's arguments and options, and the command line a call becomes.

const string = { type: 'string' };
const strings = { type: 'array', items: { type: 'string' } };
const atLeastOne = { type: 'array', items: { type: 'string' }, minItems: 1 };

/**
 * Each tool: its name and description, and its parameters in order, each as
 * [name, schema, where it goes on the command line, required]. Where it goes is
 * `arg` for a positional argument, or the name of the option.
 */
const TABLE = [
  ['fetch', 'Find records and Checks for paths, IDs, words or the current change. Show why each record appears and which paths lack coverage.',
    [['args', strings, 'arg'], ['base', string, 'base'], ['more', string, 'more']]],
  ['search', 'Search titles, summaries, Claims and prose for words. Return ranked excerpts.',
    [['words', atLeastOne, 'arg', true], ['more', string, 'more']]],
  ['read', 'Read complete records or Checks and their direct connections. For a Check, include instructions for reviewing its strength.',
    [['ids', atLeastOne, 'arg', true]]],
  ['checks', "Select Checks for a change and explain how to apply them. Use list=true to inspect without writes, or pass a Check ID in judge for independent review. Otherwise create a fresh report form.",
    [['paths', strings, 'arg'], ['base', string, 'base'], ['judge', string, 'judge'], ['list', { type: 'boolean' }, 'list']]],
  ['report', 'Check a completed form against the current selection. Keep a final report or explain what prevents submission.',
    [['form', string, 'arg']]],
  ['start', 'Create intent/ in this folder and list code that needs a Description.',
    [['codeRoot', strings, 'code-root']]],
  ['create', 'Create a record with its ID and initial sections. Supply a title for a Behavior, Assurance or Blueprint, or a path for a Description.',
    [['layer', string, 'arg', true], ['title', string, 'arg'], ['path', string, 'arg']]],
  ['validate', 'Check record structure, links, placements and Pack copies. Report each finding with its code, file and line.', []],
  ['review', 'Compare records and Checks with a Git base. Show affected records and Checks to reconsider.',
    [['base', string, 'base']]],
  ['gaps', 'Find unexplained code, Behaviors and Assurances without Checks, Checks without a method or named test, and unconnected Descriptions.', []],
  ['drift', 'Compare the stamp on each record with its current sources.',
    [['ids', strings, 'arg']]],
  ['stamp', 'After rereading records against their sources, save the source hashes. Intent cannot verify the reread.',
    [['ids', atLeastOne, 'arg', true]]],
  ['follow', 'Use Git to move Descriptions and update covered paths after code moves.', []],
  ['reports', 'Read kept reports by Check, record, path or date. Each report describes one change.',
    [['check', string, 'check'], ['record', string, 'record'], ['path', string, 'path'], ['since', string, 'since']]],
  ['adopt', 'Copy a local Pack release into the project and set its scope. On updates, show what changed.',
    [['dir', string, 'arg', true], ['applies', strings, 'applies']]],
  ['guide', 'Read the guide to maintaining intent. Choose using for code changes, writing for record prose, or a topic from Base or the specification.',
    [['topic', string, 'arg']]],
];

const PARAMS = new Map(TABLE.map(([name, , params]) => [name, params]));
/** The layers `create` makes from a title. */
const TITLED = ['behavior', 'assurance', 'blueprint'];

/** What `tools/list` returns, in the order of the commands. */
export const TOOLS = TABLE.map(([name, description, params]) => {
  const required = params.filter((p) => p[3]).map((p) => p[0]);
  return {
    name, description,
    inputSchema: { type: 'object', properties: Object.fromEntries(params.map(([p, schema]) => [p, schema])), additionalProperties: false, ...(required.length ? { required } : {}) },
  };
});

export const isTool = (name) => PARAMS.has(name);

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const lines = (list) => list.join('\n') + '\n';

/** The ARGS refusal the command prints, with the line saying what to do instead. */
const refusal = (name, message) => lines([`error ARGS ${message}`, `Run intent ${name} --help for its arguments and options.`]);

/** Why `args` does not fit the tool's input schema, or null. A parameter that is absent is left to the command, which counts its arguments. */
function misfit(name, params, args) {
  if (!isObject(args)) return `${name} takes its parameters as an object`;
  const known = params.map((p) => p[0]);
  for (const key of Object.keys(args)) {
    if (!known.includes(key)) return `unknown parameter ${key}; ${name} takes ${known.length ? known.join(', ') : 'no parameter'}`;
  }
  for (const [key, schema] of params) {
    if (!Object.hasOwn(args, key)) continue;
    const v = args[key];
    if (schema.type === 'array') {
      if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) return `${key} must be an array of strings`;
    } else if (schema.type === 'boolean') {
      if (typeof v !== 'boolean') return `${key} must be a boolean`;
    } else if (typeof v !== 'string') return `${key} must be a string`;
  }
  if (name === 'create' && !Object.hasOwn(args, 'layer') && (Object.hasOwn(args, 'title') || Object.hasOwn(args, 'path'))) {
    return 'create takes layer, with title for behavior, assurance or blueprint and path for description';
  }
  // `title` and `path` are both positional, so a call that gives the one its layer does not take could be read as the other.
  // A layer the command cannot create, or a title it refuses, is left to the command, which says why.
  if (name === 'create' && Object.hasOwn(args, 'layer')) {
    if (args.layer === 'description' && Object.hasOwn(args, 'title')) return 'create with layer description takes path and no title';
    if (TITLED.includes(args.layer) && Object.hasOwn(args, 'path')) return `create with layer ${args.layer} takes title and no path`;
  }
  return null;
}

/**
 * The command line one call of a tool becomes: {argv}, the arguments after
 * `intent`; or {text}, the ARGS refusal when the call's arguments do not fit.
 * Options go as `--name=value`, so a value is never read as an option, and
 * positional arguments go after `--`, so none is read as an option or as
 * `--help`.
 */
export function commandLine(name, args = {}) {
  const params = PARAMS.get(name);
  const why = misfit(name, params, args);
  if (why) return { text: refusal(name, why) };
  const options = [], positional = [];
  for (const [key, schema, to] of params) {
    if (!Object.hasOwn(args, key)) continue;
    if (schema.type === 'boolean') {
      if (args[key]) options.push(`--${to}`);
      continue;
    }
    const values = Array.isArray(args[key]) ? args[key] : [args[key]];
    if (to === 'arg') positional.push(...values);
    else options.push(...values.map((v) => `--${to}=${v}`));
  }
  return { argv: [name, ...options, ...(positional.length ? ['--', ...positional] : [])] };
}
