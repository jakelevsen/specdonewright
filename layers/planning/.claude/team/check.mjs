// The drift check for the specdonewright core installed in this project. No dependencies.
// Run it as `npm run team:check` (or `node .claude/team/check.mjs`). It reads .claude/team/manifest.json and fails when
// an installed core file is missing or edited, or when a file sits in a core folder without being in the manifest.
// Line endings do not count: files are hashed as LF text.
import console from 'node:console';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MANIFEST = '.claude/team/manifest.json';

const sha256 = (buffer) =>
  createHash('sha256').update(buffer.toString('utf8').replace(/\r\n/g, '\n')).digest('hex');

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const rel = (full) => full.slice(root.length + 1).split(sep).join('/');

function coreFiles() {
  const found = [];
  found.push(...walk(join(root, '.claude', 'team')));
  const skills = join(root, '.claude', 'skills');
  if (existsSync(skills)) {
    for (const name of readdirSync(skills)) if (name.startsWith('team-')) found.push(...walk(join(skills, name)));
  }
  const agents = join(root, '.claude', 'agents');
  if (existsSync(agents)) {
    for (const name of readdirSync(agents)) if (/^team-.*\.md$/.test(name)) found.push(join(agents, name));
  }
  found.push(...walk(join(root, 'openspec', 'schemas', 'team-driven')));
  return found.map(rel).filter((p) => p !== MANIFEST);
}

if (!existsSync(join(root, MANIFEST))) {
  console.error(`team:check failed: ${MANIFEST} is missing. Install the specdonewright core with its install command.`);
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync(join(root, MANIFEST), 'utf8'));
} catch (error) {
  console.error(`team:check failed: ${MANIFEST} is not valid JSON (${error.message}).`);
  process.exit(1);
}

const listed = manifest.files ?? {};
const problems = [];
for (const [path, hash] of Object.entries(listed)) {
  const full = join(root, path);
  if (!existsSync(full)) problems.push(`missing:   ${path}`);
  else if (sha256(readFileSync(full)) !== hash) problems.push(`edited:    ${path}`);
}
for (const path of coreFiles()) {
  if (!(path in listed)) problems.push(`not in the manifest: ${path}`);
}

// The specdonewright blocks in AGENTS.md and CLAUDE.md. The marker rule is the one in scripts/install.mjs (findBlock): a begin
// line starts `<!-- specdonewright:begin`, an end line is the end marker; one of each, begin first, is a block.
function blockText(name) {
  let lines;
  try { lines = readFileSync(join(root, name), 'utf8').replace(/\r\n/g, '\n').split('\n'); } catch { return null; }
  const begins = lines.flatMap((l, i) => (l.startsWith('<!-- specdonewright:begin') ? [i] : []));
  const ends = lines.flatMap((l, i) => (l.trimEnd() === '<!-- specdonewright:end -->' ? [i] : []));
  if (begins.length !== 1 || ends.length !== 1 || ends[0] < begins[0]) return null;
  return `${lines.slice(begins[0] + 1, ends[0]).join('\n')}\n`;
}
for (const [name, hash] of Object.entries(manifest.blocks ?? {})) {
  if (!/^[\w.-]+\.md$/.test(name)) continue;
  const text = blockText(name);
  if (text === null) problems.push(`missing:   ${name} (specdonewright block)`);
  else if (sha256(Buffer.from(text)) !== hash) problems.push(`edited:    ${name} (specdonewright block)`);
}

if (problems.length > 0) {
  console.error(`team:check failed: the installed specdonewright core (version ${manifest.version}) has drifted.\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error(`
These files belong to the specdonewright core and are never edited in this project. The edit belongs in the team
profile (a rule for this project) or in a finding for specdonewright (a lesson for the core; docs/findings/ there). To restore
the files, run the install again for the manifest's version with --force.
`);
  process.exit(1);
}

console.log(
  `team:check passed: ${Object.keys(listed).length} files match the manifest (specdonewright ${manifest.version}).`
);
