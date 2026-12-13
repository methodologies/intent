// The MCP server's tools: one per command, with schemas built from the options, each call returning exactly what its command prints.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCommand } from '../../apps/cli/src/run.mjs';
import { HELP } from '../../apps/cli/src/help.mjs';
import { REPO, copyFixture, git, repo, readText, write, FIXTURES } from '../support.mjs';
import { server, tinyRepo, textOf } from './client.mjs';

const T = { timeout: 60000 };
const command = (cwd, ...argv) => runCommand(argv, { cwd });
const S = { type: 'string' };
const A = { type: 'array', items: { type: 'string' } };
const A1 = { type: 'array', items: { type: 'string' }, minItems: 1 };
const schema = (properties, required) => ({ type: 'object', properties, additionalProperties: false, ...(required ? { required } : {}) });

// Check each schema independently. Compare the literal descriptions with the published table.
const contract = readText(REPO, 'spec/presentation.md');
const table = contract.split('| Tool | Parameters | Required | Description |')[1].split('\n\n')[0];
const descriptions = Object.fromEntries(table.split('\n').slice(2).map(line => {
  const [, name, , , description] = line.split('|').map(cell => cell.trim());
  return [name.slice(1, -1), description];
}));
const schemas = {
  fetch: schema({ args: A, base: S, more: S }),
  search: schema({ words: A1, more: S }, ['words']),
  read: schema({ ids: A1 }, ['ids']),
  checks: schema({ paths: A, base: S, judge: S, list: { type: 'boolean' } }),
  report: schema({ form: S }),
  start: schema({ codeRoot: A }),
  create: schema({ layer: S, title: S, path: S }, ['layer']),
  validate: schema({}),
  review: schema({ base: S }),
  gaps: schema({}),
  drift: schema({ ids: A }),
  stamp: schema({ ids: A1 }, ['ids']),
  follow: schema({}),
  reports: schema({ check: S, record: S, path: S, since: S }),
  adopt: schema({ dir: S, applies: A }, ['dir']),
  guide: schema({ topic: S }),
};

test('tools/list returns each operation with its documented description, order and input schema', T, async (t) => {
  const rpc = server(t, copyFixture('tiny'));
  const listed = (await rpc.request('tools/list')).result;
  assert.deepEqual(Object.keys(listed), ['tools']);
  const names = Object.keys(HELP).filter((name) => name !== 'mcp' && name !== 'portal');
  assert.deepEqual(listed.tools.map((tool) => tool.name), names);
  assert.deepEqual(Object.keys(schemas), names);
  assert.deepEqual(Object.keys(descriptions), names);
  for (const tool of listed.tools) {
    assert.deepEqual(Object.keys(tool), ['name', 'description', 'inputSchema'], tool.name);
    assert.deepEqual(tool.inputSchema, schemas[tool.name], tool.name);
    assert.deepEqual(Object.keys(tool.inputSchema), ['type', 'properties', 'additionalProperties', ...(tool.inputSchema.required ? ['required'] : [])], tool.name);
    assert.deepEqual(Object.keys(tool.inputSchema.properties), Object.keys(schemas[tool.name].properties), tool.name);
    assert.equal(tool.description, descriptions[tool.name], tool.name);
  }
  assert.equal((await rpc.close()).code, 0);
});

/** Each read tool's call, and the command line it mirrors. */
const READS = [
  ['checks', { paths: ['src/scheduler/queue.js'], list: true }, ['checks', '--list', 'src/scheduler/queue.js']],
  ['checks', { paths: ['--list'], list: true }, ['checks', '--list', '--', '--list']],
  ['checks', { list: false, judge: 'behavior:unknown:test' }, ['checks', '--judge', 'behavior:unknown:test']],
  ['checks', { list: true, judge: 'behavior:unknown:test' }, ['checks', '--list', '--judge', 'behavior:unknown:test']],
  ['fetch', {}, ['fetch']],
  ['fetch', { args: ['src/scheduler/queue.js'] }, ['fetch', 'src/scheduler/queue.js']],
  ['fetch', { args: ['snooze', 'behavior:reminder-fires-time-once-even'] }, ['fetch', 'snooze', 'behavior:reminder-fires-time-once-even']],
  ['fetch', { args: ['lost reminders'] }, ['fetch', 'lost reminders']],
  ['fetch', { base: 'HEAD' }, ['fetch', '--base', 'HEAD']],
  ['fetch', { args: ['--help'] }, ['fetch', '--', '--help']],
  ['fetch', { base: '--x' }, ['fetch', '--base=--x']],
  ['search', { words: ['reminder'] }, ['search', 'reminder']],
  ['search', { words: ['reminder', 'lost'] }, ['search', 'reminder', 'lost']],
  ['read', { ids: ['behavior:reminder-fires-time-once-even', 'assurance:reminder-app-accepted-never-lost:survives-kill'] },
    ['read', 'behavior:reminder-fires-time-once-even', 'assurance:reminder-app-accepted-never-lost:survives-kill']],
  ['read', { ids: ['behavior:nobody'] }, ['read', 'behavior:nobody']],
  ['checks', { judge: 'behavior:reminder-fires-time-once-even:fires-once' }, ['checks', '--judge', 'behavior:reminder-fires-time-once-even:fires-once']],
  ['validate', {}, ['validate']],
  ['review', {}, ['review']],
  ['review', { base: 'HEAD' }, ['review', '--base', 'HEAD']],
  ['gaps', {}, ['gaps']],
  ['drift', {}, ['drift']],
  ['drift', { ids: ['description:tests.queue-test-js'] }, ['drift', 'description:tests.queue-test-js']],
  ['reports', {}, ['reports']],
  ['reports', { since: '2026-01-01', path: 'src', record: 'behavior:reminder-fires-time-once-even' }, ['reports', '--since', '2026-01-01', '--path', 'src', '--record', 'behavior:reminder-fires-time-once-even']],
  ['guide', {}, ['guide']],
  ['guide', { topic: 'checks' }, ['guide', 'checks']],
  ['guide', { topic: 'spec/records' }, ['guide', 'spec/records']],
];

test('each read tool returns exactly what its command prints, isError only where it would exit 2, and writes nothing', T, async (t) => {
  const dir = tinyRepo();
  const rpc = server(t, dir);
  const status = git(dir, 'status', '--porcelain', '--untracked-files=all');
  const exits = new Set();
  for (const [name, args, argv] of READS) {
    const result = await rpc.call(name, args);
    const r = await command(dir, ...argv);
    exits.add(r.exitCode);
    assert.equal(textOf(result), r.text, argv.join(' '));
    assert.equal(result.isError, r.exitCode === 2, argv.join(' '));
    assert.deepEqual(Object.keys(result), ['content', 'isError']);
  }
  assert.deepEqual([...exits].sort(), [0, 2]);
  assert.equal(git(dir, 'status', '--porcelain', '--untracked-files=all'), status);
  const done = await rpc.close();
  assert.deepEqual([done.code, done.stderr, done.unanswered], [0, '', []]);
});

test('an answer with findings, which the command ends with exit 1, is not an error', T, async (t) => {
  const dir = tinyRepo();
  fs.copyFileSync(path.join(dir, 'intent/behavior/snooze.md'), path.join(dir, 'intent/behavior/snooze-again.md'));
  const rpc = server(t, dir);
  const r = await command(dir, 'validate');
  assert.equal(r.exitCode, 1);
  const result = await rpc.call('validate', {});
  assert.deepEqual([textOf(result), result.isError], [r.text, false]);
  assert.match(r.text, /error ID_DUPLICATE /);
  assert.equal((await rpc.close()).code, 0);
});

test('arguments that do not fit a schema are the ARGS refusal, values the command refuses are its own refusal, and neither writes', T, async (t) => {
  const dir = tinyRepo();
  const rpc = server(t, dir);
  const status = git(dir, 'status', '--porcelain', '--untracked-files=all');
  const args = (name, text) => new RegExp(`^error ARGS ${text}\nRun intent ${name} --help for its arguments and options\\.\n$`);
  // Where the command line has the same mistake, the text is what the command prints.
  const asCommand = [
    ['search', {}, ['search']], ['search', { words: [] }, ['search']], ['search', { more: 'x' }, ['search', '--more', 'x']],
    ['read', {}, ['read']], ['read', { ids: [] }, ['read']], ['stamp', { ids: [] }, ['stamp']],
    ['adopt', {}, ['adopt']], ['adopt', { applies: ['src/**'] }, ['adopt', '--applies', 'src/**']],
    ['create', {}, ['create']], ['create', { layer: 'description' }, ['create', 'description']],
    ['fetch', { base: '' }, ['fetch', '--base=']], ['reports', { since: '' }, ['reports', '--since=']],
  ];
  for (const [name, a, argv] of asCommand) {
    const result = await rpc.call(name, a);
    const r = await command(dir, ...argv);
    assert.equal(r.exitCode, 2, argv.join(' '));
    assert.match(r.text, /^error ARGS /, argv.join(' '));
    assert.deepEqual([textOf(result), result.isError], [r.text, true], JSON.stringify([name, a]));
  }
  // Where it has none, the text is an ARGS refusal of the same form.
  const misfits = [
    ['checks', { list: 'false' }, 'list must be a boolean'],
    ['gaps', { foo: 1 }, 'unknown parameter foo; gaps takes no parameter'],
    ['fetch', { help: true }, 'unknown parameter help; fetch takes args, base, more'],
    ['start', { 'code-root': ['src'] }, 'unknown parameter code-root; start takes codeRoot'],
    ['search', { words: 'reminder' }, 'words must be an array of strings'],
    ['read', { ids: [1] }, 'ids must be an array of strings'],
    ['fetch', { base: 5 }, 'base must be a string'],
    ['fetch', { more: null }, 'more must be a string'],
    ['create', { layer: 'blueprint', path: 'src' }, 'create with layer blueprint takes title and no path'],
    ['create', { layer: 'assurance', title: 'A title', path: 'src' }, 'create with layer assurance takes title and no path'],
    ['create', { layer: 'description', title: 'A title', path: 'src' }, 'create with layer description takes path and no title'],
    ['create', { layer: 'description', title: 'A title' }, 'create with layer description takes path and no title'],
    ['create', { title: 'A title' }, 'create takes layer, with title for behavior, assurance or blueprint and path for description'],
    ['validate', [], 'validate takes its parameters as an object'],
    ['drift', 'description:src', 'drift takes its parameters as an object'],
    ['follow', null, 'follow takes its parameters as an object'],
  ];
  for (const [name, a, message] of misfits) {
    const result = await rpc.call(name, a);
    assert.equal(result.isError, true, JSON.stringify([name, a]));
    assert.match(textOf(result), args(name, message.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), JSON.stringify([name, a]));
  }
  // A value the command itself refuses is the command's own refusal, word for word: no schema turns it into ARGS.
  const refusedByCommand = [
    ['create', { layer: 'nope', title: 'A title' }, ['create', 'nope', 'A title'], 'CREATE_LAYER'],
    ['create', { layer: 'nope' }, ['create', 'nope'], 'CREATE_LAYER'],
    ['create', { layer: 'discipline', title: 'Rules' }, ['create', 'discipline', 'Rules'], 'CREATE_LAYER'],
    ['create', { layer: 'discipline', path: 'src' }, ['create', 'discipline', 'src'], 'CREATE_LAYER'],
    ['create', { layer: 'behavior' }, ['create', 'behavior'], 'CREATE_TITLE'],
    ['create', { layer: 'behavior', title: '  ' }, ['create', 'behavior', '  '], 'CREATE_TITLE'],
    ['guide', { topic: 'nope' }, ['guide', 'nope'], 'GUIDE_TOPIC'],
  ];
  for (const [name, a, argv, refusal] of refusedByCommand) {
    const result = await rpc.call(name, a);
    const r = await command(dir, ...argv);
    assert.equal(r.exitCode, 2, argv.join(' '));
    assert.match(r.text, new RegExp(`^error ${refusal} `), argv.join(' '));
    assert.deepEqual([textOf(result), result.isError], [r.text, true], JSON.stringify([name, a]));
  }
  // A call with no arguments at all is a call with none.
  const bare = await rpc.request('tools/call', { name: 'gaps' });
  assert.deepEqual([textOf(bare.result), bare.result.isError], [(await command(dir, 'gaps')).text, false]);
  assert.equal(git(dir, 'status', '--porcelain', '--untracked-files=all'), status);
  const done = await rpc.close();
  assert.deepEqual([done.code, done.stderr, done.unanswered], [0, '', []]);
});

test('the writing tools take their parameters as their commands take arguments and options', T, async (t) => {
  // Each pair of twins: one changed by the tool, one by the command; the texts and the files written agree.
  const files = { 'src/a.js': 'a\n', 'tests/a.test.js': 't\n', 'docs/readme.md': 'd\n' };
  const [byTool, byCommand] = [repo(files), repo(files)];
  const rpc = server(t, byTool);
  const pairs = [
    ['start', { codeRoot: ['src', 'tests'] }, ['start', '--code-root', 'src', '--code-root', 'tests']],
    ['create', { layer: 'behavior', title: 'Adding one  gives the next number' }, ['create', 'behavior', 'Adding', 'one', '', 'gives', 'the', 'next', 'number']],
    ['create', { layer: 'description', path: 'src/a.js' }, ['create', 'description', 'src/a.js']],
    ['stamp', { ids: ['description:src.a-js'] }, ['stamp', 'description:src.a-js']],
    ['validate', {}, ['validate']],
  ];
  for (const [name, args, argv] of pairs) {
    const result = await rpc.call(name, args);
    const r = await command(byCommand, ...argv);
    assert.deepEqual([textOf(result), result.isError], [r.text, r.exitCode === 2], argv.join(' '));
  }
  for (const rel of ['intent/intent.json', 'intent/behavior/adding-one-gives-next-number.md', 'intent/description/src/a.js.md']) {
    assert.equal(readText(byTool, rel), readText(byCommand, rel), rel);
  }
  assert.equal(git(byTool, 'status', '--porcelain', '--untracked-files=all'), git(byCommand, 'status', '--porcelain', '--untracked-files=all'));
  const done = await rpc.close();
  assert.deepEqual([done.code, done.stderr, done.unanswered], [0, '', []]);
});

test('relative paths in a call resolve against the server folder, as a command resolves them against its working directory', T, async (t) => {
  const dir = tinyRepo();
  const src = path.join(dir, 'src');
  const rpc = server(t, src);
  const result = await rpc.call('fetch', { args: ['scheduler/queue.js'] });
  const r = await command(src, 'fetch', 'scheduler/queue.js');
  assert.equal(textOf(result), r.text);
  assert.match(r.text, /\nTook scheduler\/queue\.js as the path src\/scheduler\/queue\.js\.\n/);
  assert.equal((await rpc.close()).code, 0);
});

test('Report returns the same header finding over MCP and CLI and leaves the incomplete form alone', T, async (t) => {
  const dir = tinyRepo(), form = '2026-12-13-3a01', file = `intent/.reports/${form}.md`;
  const text = readText(FIXTURES, `forms/${form}.md`);
  write(dir, { [file]: text });
  const rpc = server(t, dir);
  const result = await rpc.call('report', { form });
  const cli = await command(dir, 'report', form);
  assert.equal(cli.exitCode, 1);
  assert.match(cli.text, /:2: error FORM_HEADER/);
  assert.deepEqual([textOf(result), result.isError], [cli.text, false]);
  assert.equal(readText(dir, file), text);
  assert.equal(fs.existsSync(path.join(dir, 'intent/.reports/kept', `${form}.md`)), false);
  assert.equal((await rpc.close()).code, 0);
});

test('a failed Git listing is never a successful empty change over CLI or MCP', T, async (t) => {
  const dir = tinyRepo(), old = process.env.GIT_INDEX_FILE;
  const broken = path.join(path.dirname(dir), 'damaged-index');
  fs.writeFileSync(broken, 'broken\n');
  try {
    process.env.GIT_INDEX_FILE = broken;
    const rpc = server(t, dir);
    for (const name of ['checks', 'fetch', 'review']) {
      const result = await rpc.call(name, { base: 'HEAD' });
      const cli = await command(dir, name, '--base', 'HEAD');
      assert.equal(cli.exitCode, 2, cli.text);
      assert.match(cli.text, /^error CHANGE_READ/);
      assert.deepEqual([textOf(result), result.isError], [cli.text, true]);
    }
    const listed = await rpc.call('checks', { paths: ['src/scheduler/queue.js'], list: true });
    assert.equal(listed.isError, false);
    assert.match(textOf(listed), /Checks bear/);
    assert.equal(fs.existsSync(path.join(dir, 'intent/.reports')), false);
    assert.equal((await rpc.close()).code, 0);
  } finally {
    if (old === undefined) delete process.env.GIT_INDEX_FILE;
    else process.env.GIT_INDEX_FILE = old;
  }
});
