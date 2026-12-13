// Create: a record placed and given its ID, with its layer's skeleton and the craft notes for writing it.
import fs from 'node:fs';
import path from 'node:path';
import { trim, oneLine } from './text.mjs';
import { underIntent, isProjectPath, nameAndCut, nameFromPath, freeName } from './ids.mjs';
import { lstat } from './fsx.mjs';
import { descriptionFile, placementBlocker } from './placement.mjs';
import { openProject, refuse, argsRefusal, answer, resolvePath, command } from './answer.mjs';

const SECTIONS = {
  behavior: ['Outcome', 'Edge cases', 'Relations'],
  assurance: ['Holds under', 'Limits', 'Relations'],
  blueprint: ['Decision', 'Why', 'Rejected', 'Cost accepted', 'Relations'],
  description: ['How it works', 'Why it is shaped this way', 'What callers rely on', 'Relations'],
};

const CHECK = [
  'Place each Check below the section that justifies it. Use one paragraph per field. Only the three fields marked optional may be omitted.',
  '  ### Check <slug>',
  '  **Claim.** State one fact about the software that an observation could refute.',
  '  **Holds when.** (optional) Give the deciding observation and the independent source of the expected result.',
  '  **Fails when.** Describe a plausible failure that would break the decision.',
  '  **Evidence.** (optional) Say what to do, where to look and how long to observe.',
  '  **Limits.** (optional) Name what this observation leaves open.',
  '  **Applied by.** Choose test, judgment or none yet.',
  'Name the claim with a stable slug of lowercase words joined by hyphens. Keep it when you edit the Check.',
  'Find the words that justify the Claim here. Use related records to locate evidence. Try one failure and one permitted case.',
  'For a worked example, run intent guide writing.',
];

const NOTES = {
  behavior: ['Summarize the outcome below the title in one paragraph. Use the words a person would use to ask for it.',
    'In Outcome, name who acts, the trigger, the observable result and any deadline. In Edge cases, give a near miss, forbidden effects and open decisions.',
    'In Relations, use "- bounded by <assurance id>" for each relevant Assurance unless it already names this Behavior.'],
  assurance: ['Summarize the quality and the conditions under which it must hold in one paragraph below the title.',
    'In Holds under, specify the measure or point of interruption and what must hold. In Limits, show a case outside that promise.',
    'In Relations, use "- bounds <behavior id>" unless that Behavior already names this Assurance. For universal scope use "- bounds the whole product".'],
  blueprint: ['Summarize the structural agreement in one paragraph below the title.',
    'In Decision, name who may act and by what route. In Why, explain what that protects. Show a forbidden shortcut under Rejected and the cost people agreed to under Cost accepted. Leave permitted designs open.',
    'In Relations, use "- serves <behavior id>", "- keeps <assurance id>" or "- practice <discipline id>" for a local rule about an adopted practice. Write each link once.'],
  description: ['Title the record with the effect of this code. Summarize how it works in one paragraph below the title.',
    'Trace an entry point through success and failure. Explain why the code has this shape when you know. Say what callers can rely on and where they observe it.',
    'In Relations, write each connection once. Use "- serves <behavior id>", "- follows <blueprint id>", "- keeps <assurance id>" or "- covers <path>" for another file this record explains.',
    'Describe what each test observes and misses. Use - applies <check id>, "<test name>" only for a test that decides the whole Check.',
    'In a folder Description use - selects <check id> for <glob> to select one Check for matching paths, including new files. Name covered files separately.'],
};

/** A record file's skeleton. */
export function skeleton(id, title, layer) {
  return ['---', JSON.stringify({ id }), '---', `# ${title}`, '', ...SECTIONS[layer].flatMap((s, i, all) => (i < all.length - 1 ? [`## ${s}`, ''] : [`## ${s}`]))].join('\n') + '\n';
}

export function create({ cwd, layer, title, path: target }) {
  const p = openProject(cwd);
  if (p.refusal) return p.refusal;
  const { root, M } = p;
  if (layer === undefined) return argsRefusal('create takes a layer and a title, or description and a path', 'Run intent create LAYER TITLE..., or intent create description PATH.');
  if (!SECTIONS[layer]) {
    return refuse({ code: 'CREATE_LAYER', message: layer === 'discipline' ? 'Disciplines come from Packs, through Adopt; they are not created in a project'
      : `${layer} is not a layer that can be created: behavior, assurance, blueprint or description` },
    layer === 'discipline' ? 'Adopt a Pack release with intent adopt DIR, or hold the project\'s own Check on a practice in a Blueprint.' : 'Run intent create LAYER TITLE... with one of those layers.');
  }
  const known = (id) => M.records.has(id);
  let id, file, shown, next, cut = null;
  if (layer === 'description') {
    if (title !== undefined || target === undefined) return argsRefusal('create description takes one path and no title', 'Run intent create description PATH.');
    const r = resolvePath(cwd, root, target);
    const s = lstat(r.abs);
    const why = !s ? 'does not exist' : !r.inside ? 'is outside the project' : underIntent(r.rel) ? 'is intent/ or under it'
      : r.rel !== '.' && !isProjectPath(r.rel) ? 'is not a project path: it holds a backslash or a control character such as a tab'
      : r.rel !== '.' && r.rel.split('/').some((c) => c.startsWith('.')) ? 'has a component that begins with .'
        : path.basename(r.rel) === 'README' && !s.isDirectory() ? 'names a file called README, whose Description would sit where its folder\'s does; describe the folder and let it cover the file'
          : !(s.isFile() || s.isDirectory()) ? 'is neither a regular file nor a folder' : null;
    if (why) return refuse({ code: 'CREATE_PATH', message: `${oneLine(target)} ${why}` }, 'Give a file or folder of the project to describe.');
    const placed = [...M.records.values()].find((x) => x.layer === 'description' && x.place === r.rel);
    const folder = s.isDirectory();
    file = descriptionFile(r.rel, folder);
    if (placed) return refuse({ code: 'CREATE_PLACE_TAKEN', message: `${placed.id} is already placed at ${r.rel}, in ${placed.file}` },
      `Edit ${placed.file}, or read it first: intent read ${placed.id}.`);
    const blocked = placementBlocker(root, file);
    if (blocked) return refuse({ code: 'CREATE_PLACE_TAKEN', message: blocked },
      'Resolve the placement conflict before creating the Description.');
    id = `description:${freeName(nameFromPath(r.rel), (n) => known(`description:${n}`))}`;
    shown = r.rel === '.' ? 'the project root' : r.rel;
    next = `Before writing, see what intent already says: ${command('fetch', [r.rel])}`;
  } else {
    if (target !== undefined) return argsRefusal(`create ${layer} takes a title and no path`, `Run intent create ${layer} TITLE...`);
    const t = trim(title ?? '');
    if (!t) return refuse({ code: 'CREATE_TITLE', message: 'the title is blank' }, `Give the title after the layer: intent create ${layer} TITLE...`);
    if (/[\r\n]/.test(t)) return refuse({ code: 'CREATE_TITLE', message: 'the title holds a line break, and a title is one line' }, `Give the title on one line: intent create ${layer} TITLE...`);
    const made = nameAndCut(t);
    cut = made.firstWordCut ? "The ID is the first 32 characters of the title's first word."
      : made.leftOut.length ? `The ID leaves out the title's last words, ${made.leftOut.join(', ')}: a name keeps whole words up to 32 characters.` : null;
    const name = freeName(made.name, (n) => known(`${layer}:${n}`) || !!lstat(path.join(root, 'intent', layer, `${n}.md`)));
    id = `${layer}:${name}`;
    file = `intent/${layer}/${name}.md`;
    shown = t;
    next = `Before writing, see what intent already says: ${command('search', t.split(/[ \t]+/))}`;
  }
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), skeleton(id, shown, layer));
  const notice = cut ? [`${cut} An ID never changes, so if this one misleads, remove ${file} and create the record again under a shorter title.`] : [];
  return answer([`Created ${file} with the ID ${id}.`, ...notice, ...NOTES[layer], ...CHECK, next, `When it is written: intent validate. More: intent guide ${layer}.`]);
}
