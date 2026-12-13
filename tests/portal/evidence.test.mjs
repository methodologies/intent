// Exercise the service's pages and redirects in process, without opening a listener.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { git, record, repo, tempDir, write } from '../support.mjs';
import { changeForCheck, readProject, stamp } from '../../library/src/index.mjs';
import { answerAt } from '../../apps/portal/src/site.mjs';
import { exportPortal } from '../../apps/portal/src/export.mjs';

const now = () => new Date('2026-12-12T17:30:00Z');
const config = { 'intent/intent.json': '{"name":"app","code":["src"],"packs":[]}\n', 'src/a.js': 'a\n' };
function project(t, files) {
  const dir = tempDir('intent-portal-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'app');
  write(root, { ...config, ...files });
  return root;
}
function page(root, rel, served = true) {
  const response = answerAt(root, rel, { served, now, base: 'HEAD' });
  assert.equal(response.status, 200, rel);
  return response.body;
}
const margin = (html) => html.split('<aside class="margin"')[1].split('</aside>')[0];
const check = (slug, method = 'test') => `### Check ${slug}\n\n**Claim.** Send once.\n**Fails when.** Two arrive.\n**Applied by.** ${method}\n`;
const behavior = record('behavior:send', 'Send once', `One notification.\n\n## Outcome\n\n${check('once')}\n${check('alone', 'judgment')}`);

const first = 'behavior:send:once', second = 'behavior:send:alone';
const changedPaths = (id) => `_/review/check/${id}/`;
const textOf = (s) => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
const commands = (html) => [...html.matchAll(/<p class="command"><code class="select">([^<]*)<\/code>/g)].map((m) => textOf(m[1]));

test('Changed paths gives each Check its own reasons and literal command, plus the entire change and every untracked file', (t) => {
  const tracked = "src/R&D/<send>  [id]'s.js", added = 'src/R&D/new.js', other = 'notes/<private>.txt';
  const root = repo({ ...config, [tracked]: 'before\n', 'intent/behavior/send.md': behavior,
    'intent/description/src/README.md': record('description:src', 'Writers', 'Queue notifications.\n\n## Relations\n\n'
      + `- selects ${first} for R&D/*.js\n- selects ${first} for R&D/n*.js\n- selects ${second} for *.js\n`),
  }, { name: 'app & "mail"' });
  t.after(() => fs.rmSync(path.dirname(root), { recursive: true, force: true }));
  const base = git(root, 'rev-parse', 'HEAD').trim();
  const recordPage = page(root, 'behavior/send/');
  for (const id of [first, second]) assert.ok(recordPage.includes(`href="../../${changedPaths(id)}" aria-label="Changed paths for ${id}"`));
  write(root, { [tracked]: 'private code\n', [added]: 'private addition\n', [other]: 'private notes\n', 'src/a.js': 'private sibling\n' });
  assert.equal(page(root, 'behavior/send/'), recordPage);
  const html = page(root, changedPaths(first));
  assert.ok(html.includes('href="../../../../behavior/send/#check-once">Current Check'));
  assert.ok(html.includes('href="../../../../_/review/"'));
  assert.ok(html.includes(`href="../../../../_/reports/check/${first}/"`));
  assert.ok(html.includes('src/R&amp;D/&lt;send&gt;  [id]&#39;s.js'));
  assert.doesNotMatch(html, /<send>|<private>|private (code|addition|notes|sibling)|behavior:send:alone/);
  const [, focus, whole, untracked] = html.split('<section class="set">');
  const items = (part) => [...part.split('</ul>')[0].matchAll(/<li>([^<]*)<\/li>/g)].map((m) => textOf(m[1]));
  assert.deepEqual(items(focus), [tracked, added]);
  assert.ok(textOf(focus).includes(`description:src selects ${first} for R&D/*.js (matches ${tracked})`));
  assert.ok(textOf(focus).includes(`description:src selects ${first} for R&D/n*.js (matches ${added})`));
  assert.doesNotMatch(focus, /src\/a\.js|notes\/|<a /);
  assert.deepEqual(items(whole), [other, tracked, added, 'src/a.js']);
  assert.deepEqual(items(untracked), [other, added]);
  assert.match(untracked, /Read these files as they are/);
  // Compare the copyable text with the Library, including any overrides for Git pathspec settings.
  const M = readProject(root, { index: false });
  const expected = (id) => {
    const { focused, whole } = changeForCheck(M, id, { base: 'HEAD' });
    return [focused, whole];
  };
  assert.deepEqual(commands(html), expected(first));
  assert.ok(commands(html)[0].includes(`git --literal-pathspecs -C '${root}' diff --relative ${base} -- `));
  assert.equal(commands(html)[1], `git -C '${root}' diff --relative ${base}`);
  const sibling = page(root, changedPaths(second));
  assert.deepEqual(commands(sibling), expected(second));
  assert.ok(commands(sibling)[0].endsWith(' -- src/a.js'));
  assert.doesNotMatch(sibling, /selects behavior:send:once/);
  write(root, { 'src/a.js': config['src/a.js'] });
  const unselected = page(root, changedPaths(second));
  assert.match(unselected, /No changed path brings this Check/);
  assert.doesNotMatch(unselected, /selects behavior:send:once|--literal-pathspecs/);
  for (const dir of ['.index', '.reports']) assert.equal(fs.existsSync(path.join(root, 'intent', dir)), false);
});

test('Changed paths distinguishes a clean tree, an unselected Check and an unreadable comparison', (t) => {
  const root = repo({ ...config, 'intent/behavior/send.md': behavior });
  t.after(() => fs.rmSync(path.dirname(root), { recursive: true, force: true }));
  const route = changedPaths(first);
  const empty = answerAt(root, route, { served: true, now }).body;
  assert.match(empty, /No paths changed since this base/);
  assert.equal(commands(empty).length, 1);
  write(root, { 'notes.txt': 'outside the selection\n' });
  const unmatched = page(root, route);
  assert.match(unmatched, /No changed path brings this Check/);
  assert.match(unmatched, /The whole change.*notes\.txt/);
  assert.match(unmatched, /Untracked files.*notes\.txt/);
  assert.deepEqual(commands(unmatched), commands(empty));
  assert.doesNotMatch(empty + unmatched, /--literal-pathspecs|>Why<|>null</);
  const refused = answerAt(root, route, { served: true, now, base: '<unknown>&' });
  assert.equal(refused.status, 200);
  assert.match(refused.body, /CHANGE_REV_UNKNOWN .*&lt;unknown&gt;&amp;/);
  assert.match(refused.body, /intent checks --list/);
  assert.match(refused.body, /#check-once">Current Check/);
  assert.doesNotMatch(refused.body, /<unknown>|No (changed path|paths changed)|The whole change|notes\.txt|diff --relative/);
  assert.match(page(project(t, { 'intent/behavior/send.md': behavior }), route), /CHANGE_NO_GIT/);
});

test('record pages, redirects and exports leave change comparisons to the served Changed paths page', (t) => {
  const root = repo({ ...config, 'intent/behavior/send.md': behavior });
  const dir = path.dirname(root), out = path.join(dir, 'site'), trace = path.join(dir, 'git.log');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const base = git(root, 'rev-parse', 'HEAD').trim();
  write(root, { 'notes/private-change.txt': 'local notes\n' });
  const route = changedPaths(first);
  const previous = process.env.GIT_TRACE;
  try {
    process.env.GIT_TRACE = trace;
    const redirect = answerAt(root, route.slice(0, -1), { served: true, now });
    assert.equal(redirect.status, 308);
    assert.equal(new URL(redirect.location, 'http://localhost/' + route.slice(0, -1)).href, 'http://localhost/' + route);
    for (const rel of [changedPaths('behavior:send'), changedPaths('behavior:send:missing'), route + 'extra/']) {
      assert.equal(answerAt(root, rel, { served: true, now }).status, 404);
    }
    for (const rel of [route, route.slice(0, -1)]) assert.equal(answerAt(root, rel, { served: false, now }).status, 404);
    const recordPage = page(root, 'behavior/send/');
    assert.ok(recordPage.includes(route));
    assert.match(page(root, '_/help/'), /<dt>Changed paths<\/dt>/);
    const exported = exportPortal(root, out, { now });
    for (const file of [...exported.files, '_/export.json']) {
      const text = fs.readFileSync(path.join(out, file), 'utf8');
      assert.doesNotMatch(text, /_\/review\/check\/|Changed paths|Untracked files|diff --relative|private-change\.txt/, file);
      assert.ok(!text.includes(root) && !text.includes(base), file);
    }
    assert.doesNotMatch(recordPage, /private-change\.txt|diff --relative|Untracked files/);
    assert.ok(!recordPage.includes(root) && !recordPage.includes(base));
    // Normal project reads ask git which files exist. Only the explicit page request compares them.
    assert.doesNotMatch(fs.readFileSync(trace, 'utf8'), /git diff |git rev-parse --verify/);
    assert.match(page(root, route), /private-change\.txt/);
    const calls = fs.readFileSync(trace, 'utf8');
    assert.match(calls, /git diff .*--name-status/);
    assert.doesNotMatch(calls, /git diff --relative/);
  } finally {
    if (previous === undefined) delete process.env.GIT_TRACE;
    else process.env.GIT_TRACE = previous;
  }
});

const fingerprint = (digit) => 'sha256:' + digit.repeat(64);
function kept(form, checks, { moved = false, changed = [] } = {}) {
  const h = { form, made: '2026-12-12T10:00:00.000Z', revision: 'a'.repeat(40), base: 'b'.repeat(40), given: false,
    uncommitted: true, paths: ['src/<private>.js'], change: fingerprint('c'), checks };
  h.version = 2;
  h.basis = checks.map((id, i) => ({ id, claim: `Original <claim> for ${id}.`, hash: fingerprint(String(i)) }));
  h.kept = '2026-12-12T11:00:00.000Z';
  h.codeMoved = moved;
  if (moved) h.changeWhenKept = fingerprint('d');
  h.changedChecks = changed;
  // Body order and editable Claim lines cannot stand in for the basis in the header.
  const blocks = [...checks].reverse().map((id) => `### ${id}
Claim: Edited in the body.
**Result.** held
**Applied by.** judgment
**Evidence.** Private evidence for ${id}.
**Judged by.** Another reader
`);
  return `---\n${JSON.stringify(h)}\n---\n## Checks\n\n${blocks.join('\n')}
## Handing on
### Tests that apply Checks
- none
### Intent that looked missing, wrong or unclear
- Private handoff.
`;
}

test('a kept account names a judge only for an actual judgment and preserves missing claims', (t) => {
  const form = '2026-12-12-aa07';
  const gone = 'blueprint:guard:once';
  const file = `intent/.reports/kept/${form}.md`;
  const text = kept(form, [gone, first, second], { changed: [gone] })
    .replace('**Result.** held\n**Applied by.** judgment', '**Result.** not applied\n**Applied by.** nothing')
    .replace('**Judged by.** Another reader', '**Judged by.** Previous reviewer')
    .replace('**Applied by.** judgment', '**Applied by.** JuDgMeNt .');
  const root = project(t, { [file]: text.slice(0, text.indexOf(`### ${gone}`)) + text.slice(text.indexOf('## Handing on')) });
  const detail = page(root, `_/reports/${form}/`);
  const block = (id) => detail.split(`id="check-${id}"`)[1].split('</section>')[0];
  assert.match(block(second), /not applied/);
  assert.doesNotMatch(block(second), /Judged by|Previous reviewer/);
  assert.match(block(first), /Judged by<\/dt><dd>Another reader/);
  assert.match(block(gone), /basis changed[\s\S]*Original &lt;claim&gt;[\s\S]*\(not read\)/);
  assert.ok(detail.indexOf(`id="check-${gone}"`) > detail.indexOf(`id="check-${first}"`));
});

test('a served Check opens only matching reports, with the original claim and independent warnings at submission', (t) => {
  const root = project(t, { 'intent/behavior/send.md': behavior });
  const route = `_/reports/check/${first}/`;
  const before = page(root, 'behavior/send/');
  assert.ok(before.includes(`href="../../${route}"`));
  assert.match(page(root, route), /No kept report matches this Check/);
  const incomplete = kept('2026-12-12-aa05', [first]).split('\n');
  const header = JSON.parse(incomplete[1]);
  delete header.version;
  delete header.basis;
  delete header.changedChecks;
  incomplete[1] = JSON.stringify(header);
  write(root, {
    'intent/.reports/kept/2026-12-12-aa01.md': kept('2026-12-12-aa01', [first, second, 'blueprint:guard:once'], { moved: true, changed: [second] }),
    'intent/.reports/kept/2026-12-12-aa02.md': kept('2026-12-12-aa02', [first], { changed: [first] }),
    'intent/.reports/kept/2026-12-12-aa03.md': kept('2026-12-12-aa03', [second], { moved: true }),
    'intent/.reports/kept/2026-12-12-aa04.md': kept('2026-12-12-aa04', ['behavior:send:once-more']).replace(/### behavior:[\s\S]+?## Handing on/, '## Handing on'),
    'intent/.reports/kept/2026-12-12-aa05.md': incomplete.join('\n'),
    'intent/.reports/kept/2026-12-12-aa06.md': 'broken header\n',
    'intent/.reports/2026-12-12-aa07.md': 'Private unkept notes.\n',
  });
  assert.equal(page(root, 'behavior/send/'), before, 'history has no effect on a record');
  const list = page(root, route);
  assert.deepEqual([...list.matchAll(/class="name" href="([^"]+)"/g)].map((m) => m[1]),
    ['aa01', 'aa02'].map((name) => `../../../../_/reports/2026-12-12-${name}/#check-${first}`));
  assert.match(list, /href="..\/..\/..\/..\/behavior\/send\/#check-once">Current Check/);
  assert.match(list, /The code moved after the form was made/);
  assert.match(list, /basis for behavior:send:once changed between preparation and submission/);
  assert.match(list, /could not read.*aa05/);
  assert.match(list, /could not read.*aa06/);
  assert.match(list, /1 unkept form/);
  assert.doesNotMatch(list, /aa03|aa04|aa07|behavior:send:alone|Private|held/);
  const redirect = answerAt(root, route.slice(0, -1), { served: true, now });
  assert.equal(redirect.status, 308);
  assert.equal(new URL(redirect.location, 'http://localhost/' + route.slice(0, -1)).href, 'http://localhost/' + route);
  assert.equal(answerAt(root, '_/reports/check/behavior:send/', { served: true, now }).status, 404);

  const detail = (suffix) => page(root, `_/reports/2026-12-12-${suffix}/`);
  const both = detail('aa01');
  for (const part of ['2026-12-12T10:00:00.000Z', '2026-12-12T11:00:00.000Z', 'a'.repeat(40), 'b'.repeat(40),
    'src/&lt;private&gt;.js', 'Uncommitted work</dt><dd>yes', fingerprint('c'), fingerprint('d'), 'Private handoff.']) assert.ok(both.includes(part), part);
  assert.match(both, /class="red".*The code moved after the form was made/);
  assert.match(both, /id="check-blueprint:guard:once"/);
  assert.match(both, /id="report"/);
  assert.ok(both.indexOf(`id="check-${second}"`) < both.indexOf(`id="check-${first}"`), 'keeps the order of the written blocks');
  assert.doesNotMatch(both, /Edited in the body|Send once\.|<claim>|<private>/);
  for (const [i, id] of [first, second].entries()) {
    const block = both.split(`id="check-${id}"`)[1].split('</section>')[0];
    assert.ok(block.includes(`href="../../../behavior/send/#check-${id.split(':').at(-1)}">Current Check`));
    assert.ok(block.includes(`Original &lt;claim&gt; for ${id}.`));
    assert.ok(block.includes(fingerprint(String(i))));
    assert.ok(block.includes(`Private evidence for ${id}.`));
    assert.match(block, /class="red report-note"><a href="#report">The code moved/);
    assert.equal(block.includes("this Check's basis changed"), id === second);
  }
  assert.doesNotMatch(detail('aa02'), /The code moved/);
  assert.doesNotMatch(detail('aa03'), /basis changed/);
  const missing = detail('aa04');
  assert.match(missing, /behavior:send:once-more.*Current Check unavailable/);
  assert.match(missing, /Original &lt;claim&gt; for behavior:send:once-more/);
  assert.match(missing, /<dt>Result<\/dt><dd>\(not read\)<\/dd>/);
  assert.equal(answerAt(root, '_/reports/2026-12-12-aa05/', { served: true, now }).status, 404);
  assert.match(both, /Form format<\/dt><dd>2<\/dd>/);

  const destination = path.join(path.dirname(root), 'site');
  const exported = exportPortal(root, destination, { now });
  for (const file of exported.files) {
    const text = fs.readFileSync(path.join(destination, file), 'utf8');
    assert.doesNotMatch(text, /_\/reports\/|_\/review\/|2026-12-12-aa|Private|Original claim|Current Check|<dt>Reports<|sha256:/, file);
  }
  for (const rel of [route, '_/reports/', '_/reports/2026-12-12-aa01/']) assert.equal(answerAt(root, rel, { served: false, now }).status, 404);
  assert.equal(fs.existsSync(path.join(root, 'intent/.index')), false);
});

test('a test tie links to the Check from either side and names drift at the test that needs rereading', (t) => {
  const root = project(t, {
    'intent/behavior/send.md': behavior,
    'src/test.js': 'sends <once>\n',
    'intent/description/src/test.js.md': record('description:tests', 'Sending tests',
      'Observe a notification.\n\n## Relations\n\n- applies behavior:send:once, "sends <once>"\n- applies behavior:send:alone, "sends <once>"\n'),
  });
  const target = () => page(root, 'behavior/send/');
  const source = () => page(root, 'description/tests/');
  assert.match(target(), /May be out of date: never read against its code/);
  assert.equal(stamp({ cwd: root, ids: ['description:tests'] }).outcome, 'answer');
  assert.doesNotMatch(target(), /May be out of date/);
  write(root, { 'src/test.js': 'sends <once> with a different assertion\n' });
  assert.match(target(), /href="..\/..\/description\/tests\/">src\/test.js<\/a> "sends &lt;once&gt;" <span class="red">May be out of date: src\/test.js changed/);
  assert.match(target(), /<dt>Applied by<\/dt><dd><span class="says">judgment<\/span>/);
  for (const html of [source(), target()]) {
    const side = margin(html);
    assert.match(side, /href="..\/..\/behavior\/send\/#check-once"><span class="slug">once<\/span><\/a> "sends &lt;once&gt;"/);
    assert.equal(side.match(/not in force/g)?.length, 1);
    assert.match(side, /APPLIES_KIND .*behavior:send:alone/);
    assert.doesNotMatch(side, /APPLIES_TEST_MISSING/);
  }
  write(root, { 'src/test.js': 'the test was renamed\n' });
  assert.match(margin(source()), /APPLIES_TEST_MISSING/);
  fs.unlinkSync(path.join(root, 'src/test.js'));
  for (const html of [source(), target()]) {
    assert.match(margin(html), /not in force.*DESCRIPTION_CODE_MISSING .*src\/test.js/);
    assert.doesNotMatch(margin(html), /APPLIES_TEST_MISSING/);
  }
  assert.match(target(), /test: none named yet/);
  fs.mkdirSync(path.join(root, 'src/test.js'));
  assert.match(margin(source()), /not in force.*DESCRIPTION_PLACE/);
  fs.renameSync(path.join(root, 'intent/description/src/test.js.md'), path.join(root, 'intent/behavior/misplaced.md'));
  assert.match(margin(target()), /not in force.*RECORD_FOLDER/);
});

test('selects shows the particular Check and every relative glob both ways without claiming coverage or a test', (t) => {
  const root = project(t, {
    'intent/behavior/send.md': behavior,
    'intent/discipline/mail/retry.md': record('discipline:mail.retry', 'Retry once', `On error.\n\n${check('again')}`),
    'intent/description/src/README.md': record('description:src', 'Writers', `Queue notifications.\n\n${check('own')}\n## Relations\n\n`
      + '- selects behavior:send:once for **/*.js\n- selects behavior:send:once for R&D/*.js\n'
      + '- selects discipline:mail.retry:again for app.js\n- selects description:src:own for *.ts\n- selects behavior:send:gone for *.txt\n'),
  });
  for (const served of [true, false]) {
    const from = margin(page(root, 'description/src/', served));
    const to = margin(page(root, 'behavior/send/', served));
    assert.match(from, />selects<\/p>.*data-open="behavior:send"/);
    assert.match(to, />selects it<\/p>.*data-open="description:src"/);
    for (const side of [from, to]) {
      assert.equal(side.match(/href="..\/..\/behavior\/send\/#check-once"/g)?.length, 2);
      assert.match(side, /for <code>\*\*\/\*\.js<\/code>.*for <code>R&amp;D\/\*\.js<\/code>/);
      assert.doesNotMatch(side, /check-alone|>covers<|>applies|class="ties"/);
    }
    assert.match(from, /Not linked.*- selects behavior:send:gone for \*\.txt.*SELECTS_CHECK_MISSING/);
    assert.match(from, /href="..\/..\/description\/src\/#check-own"/);
    assert.doesNotMatch(from, /data-open="description:src"/);
    assert.match(margin(page(root, 'discipline/mail.retry/', served)), /selects it.*src\/.*#check-again.*for <code>app.js/);
    assert.match(page(root, '', served), /a.js<\/span> <span class="red">nothing explains it/);
    assert.match(page(root, 'behavior/send/', served), /test: none named yet/);
  }
});

test('Review distinguishes changed prose and a section move from changes to the Check itself', (t) => {
  const file = 'intent/behavior/send.md';
  const root = repo({ ...config, [file]: behavior + '\n## Timing & order\n\nAfter confirmation.\n' });
  t.after(() => fs.rmSync(path.dirname(root), { recursive: true, force: true }));
  write(root, { [file]: record('behavior:send', 'Send once', `One notification.\n\n## Outcome\n\nShow it after saving.\n\n${check('once')}`
    + `\n## Timing & order\n\nAfter confirmation.\n\n${check('alone', 'judgment')}`) });
  const review = page(root, '_/review/');
  assert.match(review, /Reconsider<\/span> <a href="..\/..\/behavior\/send\/#check-once">behavior:send:once<\/a> · context changed for "Outcome"/);
  assert.match(review, /Reconsider<\/span> <a href="..\/..\/behavior\/send\/#check-alone">behavior:send:alone<\/a> · moved from section "Outcome" to "Timing &amp; order"/);
  assert.equal(review.match(/The Check's fields are unchanged/g)?.length, 2);
  assert.doesNotMatch(review, /Check <a [^>]+>[^<]+<\/a> <span class="red">changed/);
  for (const id of [first, second]) assert.ok(review.includes(`intent read ${id}</code>`));
  assert.doesNotMatch(page(root, 'behavior/send/', false), /Reconsider|fields are unchanged/);
  assert.equal(fs.existsSync(path.join(root, 'intent/.index')), false);
});
