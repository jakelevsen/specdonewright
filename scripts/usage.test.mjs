// Tests for the team-usage script on a fixture records folder (scripts/fixtures/usage/).
// The fixture's PROJECT folder is copied under the name the script derives from the working folder, which has a
// dot, a space and an underscore, so the folder rule is not a plain slash swap.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { REAL_ROOT, makeProject, tmp } from './helpers.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = resolve(HERE, '..', 'layers/delivery/.claude/skills/team-usage/usage.mjs');
const FIXTURE = join(HERE, 'fixtures/usage/projects');
const A = 'aaaa1111', B = 'bbbb2222', C = 'cccc3333', D = 'dddd4444', E = 'eeee5555', F = 'ffff6666';

function world() {
  const top = realpathSync(tmp('usage'));
  const work = join(top, 'proj_a.b c');
  mkdirSync(work);
  const cfg = join(top, 'cfg');
  const projects = join(cfg, 'projects');
  cpSync(FIXTURE, projects, { recursive: true });
  renameSync(join(projects, 'PROJECT'), join(projects, realpathSync(work).replace(/[^A-Za-z0-9]/g, '-')));
  return { top, work, cfg, projects };
}
const run = (w, args = [], env = { CLAUDE_CONFIG_DIR: w.cfg }) =>
  spawnSync(process.execPath, [SCRIPT, ...args], { cwd: w.work, env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });
const ok = (r) => { assert.equal(r.status, 0, r.stderr); return r.stdout; };
const hashAll = (dir) => {
  const out = {};
  const walk = (d) => { for (const n of readdirSync(d).sort()) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : (out[p] = createHash('sha256').update(readFileSync(p)).digest('hex')); } };
  walk(dir);
  return out;
};
const section = (out, title) => out.split('\n\n').find((s) => s.startsWith(title)) ?? assert.fail(`no section ${title}`);

test('main apart from two agents, each agent with role, model, time and tokens per model; no prompt', () => {
  const out = ok(run(world(), [A]));
  assert.match(out, /main session: 3 messages/);
  assert.match(out, /model-opus: in 300, out 70, cache read 3000, cache write 500, messages 2/);
  assert.match(out, /agent a1 \(team-engineer, sonnet, .*30\.0 min first to last record\)/);
  assert.match(out, /agent b2 \(team-security, haiku, /);
  assert.match(out, /model-sonnet: in 11, out 22, cache read 33, cache write 44, messages 1/);
  assert.match(out, /model-haiku: in 1, out 2, cache read 3, cache write 4, messages 1/);
  assert.doesNotMatch(out, /PROMPT_MARKER/);
});

test('the label is cut to about 60 characters', () => {
  const out = ok(run(world(), [A]));
  assert.ok(out.includes('"Engineer builds the usage script and its tests with a label ",'), 'first 60 characters');
  assert.ok(!out.includes('sixty characters'), 'the rest is cut');
});

test('a message streamed three times counts once, with its last record (the stated rule)', () => {
  const out = ok(run(world(), [A]));
  // m1 repeats with output 10, 20, 30: the last, 30, counts; plus m2's 40 gives 70 in 2 messages.
  assert.match(out, /model-opus: in 300, out 70,.*messages 2/);
});

test('a resumed agent appears once with its whole usage and nothing subtracted', () => {
  const out = ok(run(world(), [B]));
  assert.equal(out.match(/agent r1/g).length, 1);
  assert.match(out, /agent r1 \(team-engineer, sonnet, "Resumed review of group one", 171\.0 min first to last record\)/);
  assert.match(out, /model-sonnet: in 3000, out 300, cache read 0, cache write 0, messages 2/);
});

test('an agent of other work is shown with its label', () => {
  assert.match(ok(run(world(), [B])), /agent o1 \(team-engineer, sonnet, "Other work: unrelated docs fix"/);
});

test('the list shows start and branches, newest first', () => {
  const lines = ok(run(world())).trim().split('\n');
  assert.deepEqual(lines.map((l) => l.split(/\s+/)[0]), [B, A, D, C, F, E]);
  assert.match(lines[0], /start 2026-11-12T09:00:00\.000Z\s+branches main,change\/x\s+2 messages\s+cost missing/);
  assert.match(lines[1], /start 2026-11-10T10:00:00\.000Z\s+branches change\/x\s+3 messages\s+cost \$4\.00 recorded/);
});

test('two ids give each session, then the total per model', () => {
  const out = ok(run(world(), [A, B]));
  const [first, second] = [out.indexOf(`Session ${A}`), out.indexOf(`Session ${B}`)];
  const total = out.indexOf('Total across sessions');
  assert.ok(first >= 0 && first < second && second < total);
  const t = out.slice(total);
  assert.match(t, /model-opus: in 359, out 84, cache read 3009, cache write 509, messages 4/);
  assert.match(t, /model-sonnet: in 3023, out 335, cache read 47, cache write 59, messages 5/);
  assert.match(t, /model-haiku: in 1, out 2, cache read 3, cache write 4, messages 1/);
});

test('a bad id stops and reads no file, and the planted file is not read', () => {
  const w = world();
  assert.ok(readFileSync(join(w.projects, 'planted.jsonl'), 'utf8').includes('PLANTED_MARKER'), 'the planted file is there for the id to reach');
  for (const id of ['../planted', 'a/b', 'a.b', '', '..', `${w.projects}/planted`, 'a\\b']) {
    const r = run(w, [id]);
    assert.notEqual(r.status, 0, `id ${JSON.stringify(id)} stops`);
    assert.match(r.stderr, /Not a session id/);
    assert.doesNotMatch(r.stdout + r.stderr, /PLANTED_MARKER|model-opus/);
  }
  const r = run(w, [A, '../planted']);
  assert.notEqual(r.status, 0);
  assert.equal(r.stdout, '', 'nothing is reported once any id is bad');
});

test('a path in place of an id is refused and not read', () => {
  const w = world();
  const dir = join(w.top, 'elsewhere');
  mkdirSync(dir);
  writeFileSync(join(dir, 'x.jsonl'), 'PATH_MARKER\n');
  for (const arg of [dir, join(dir, 'x.jsonl'), join(dir, 'x')]) {
    const r = run(w, [arg]);
    assert.notEqual(r.status, 0);
    assert.doesNotMatch(r.stdout + r.stderr, /PATH_MARKER/);
  }
});

test('tokens are marked as summed from the session records', () => {
  const out = ok(run(world(), [A]));
  assert.match(out, /main session: 3 messages \(tokens summed from the session records\)/);
  assert.match(out, /agent a1 .*: 1 messages \(tokens summed from the session records\)/);
});

test('dollars are recorded with the source named', () => {
  assert.match(ok(run(world(), [A])), /cost: \$4\.00 recorded \(from the session's last cost-state\)/);
});

test('of several cost-state records the last counts, not the first and not a sum', () => {
  const out = ok(run(world(), [A]));
  assert.match(out, /\$4\.00 recorded/);
  assert.doesNotMatch(out, /\$1\.00|\$2\.50|\$7\.50/);
});

test('an open session is missing, with the covering label and not as the total', () => {
  const out = ok(run(world(), [B]));
  assert.match(out, /cost: missing \(last cost-state \$2\.00 covers the session up to its time\)/);
  assert.doesNotMatch(out, /\$2\.00 recorded/);
});

test('no cost-state is missing and no amount is worked out from tokens', () => {
  const out = ok(run(world(), [C]));
  assert.match(out, /cost: missing\n/);
  assert.ok(!out.includes('$'), 'no dollar amount anywhere');
  assert.ok(!ok(run(world())).split('\n').find((l) => l.startsWith(C)).includes('$'));
});

test('a cost-state without a total is missing, not zero', () => {
  const out = ok(run(world(), [D]));
  assert.match(out, /cost: missing\n/);
  assert.ok(!out.includes('$'));
});

test('a total over a session with a cost and one without is missing, with the partial label', () => {
  const out = ok(run(world(), [A, C]));
  assert.match(out.slice(out.indexOf('Total across sessions')), /cost: missing \(partial: \$4\.00 recorded\)/);
});

test('a total is recorded when every session is', () => {
  const out = ok(run(world(), [A, F]));
  assert.match(out.slice(out.indexOf('Total across sessions')), /cost: \$5\.25 recorded/);
});

test('the folder rule also holds with HOME in place of CLAUDE_CONFIG_DIR', () => {
  const w = world();
  mkdirSync(join(w.top, 'home/.claude'), { recursive: true });
  renameSync(w.projects, join(w.top, 'home/.claude/projects'));
  const home = join(w.top, 'home');
  assert.match(ok(run(w, [], { HOME: home, USERPROFILE: home })), new RegExp(`^${B}`));
});

test('a folder not found fails and names the folder', () => {
  const w = world();
  const r = run(w, [], { CLAUDE_CONFIG_DIR: join(w.top, 'none') });
  assert.notEqual(r.status, 0);
  assert.ok(r.stderr.includes(join(w.top, 'none', 'projects', realpathSync(w.work).replace(/[^A-Za-z0-9]/g, '-'))), r.stderr);
  assert.equal(r.stdout, '');
});

test('records with no readable usage are named, and no zero is printed as found', () => {
  const r = run(world(), [E]);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /main session: no usage could be read/);
  assert.doesNotMatch(r.stdout, /in 0|out 0|messages 0/);
});

test('the run leaves every file in the records and the working folder unchanged', () => {
  const w = world();
  const before = hashAll(w.top);
  ok(run(w));
  ok(run(w, [A, B, C, D, F]));
  run(w, [E]);
  run(w, ['../planted']);
  assert.deepEqual(hashAll(w.top), before);
});

test('the script source starts no process, opens no network and writes no file', () => {
  const src = readFileSync(SCRIPT, 'utf8');
  const bad = /child_process|node:net|node:http|node:https|fetch\(|\b(writeFile|appendFile|mkdir|rm|unlink|createWriteStream|rename|copyFile)(Sync)?\b|process\.std\w+\.write/;
  assert.ok(bad.test('x writeFileSync(y)') && bad.test("import 'node:child_process'") && bad.test('rm(p)'), 'the pattern hits planted strings');
  assert.doesNotMatch(src, bad);
});

// No new prerequisite: (a) imports are node: built-ins from an allowlist; (b) the installed script runs with an empty PATH.
const ALLOWED_IMPORTS = new Set(['node:fs', 'node:path', 'node:os']);
const importTargets = (src) => [
  ...[...src.matchAll(/\bimport\s+(?:[^'"();]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map((m) => m[1]),
  ...[...src.matchAll(/\b(?:import|require)\s*\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1]),
];
const badImports = (src) => importTargets(src).filter((t) => !ALLOWED_IMPORTS.has(t));

test('every import of the script is an allowed node: built-in, and the check can fail', () => {
  const targets = importTargets(readFileSync(SCRIPT, 'utf8'));
  assert.ok(targets.length >= 3, `found ${targets.length} imports`);
  assert.deepEqual(badImports(readFileSync(SCRIPT, 'utf8')), []);
  for (const planted of ["import x from 'left-pad';", "import { spawnSync } from 'node:child_process';", "const x = require('node:net');",
    "import('node:https')", "import 'worker_threads';"]) assert.equal(badImports(planted).length, 1, planted);
});

test('the installed script runs with an empty PATH and nothing but node: exit 0 and a known figure', () => {
  const project = makeProject();
  const install = spawnSync(process.execPath, [join(REAL_ROOT, 'scripts', 'install.mjs'), 'install', '--target', project,
    '--layers', 'planning,delivery', '--ref', 'HEAD'], { encoding: 'utf8' });
  assert.equal(install.status, 0, install.stdout + install.stderr);
  const w = world();
  const emptyPath = tmp('emptypath');
  const r = spawnSync(process.execPath, [join(project, '.claude/skills/team-usage/usage.mjs'), A],
    { cwd: w.work, env: { PATH: emptyPath, CLAUDE_CONFIG_DIR: w.cfg }, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /model-opus: in 300, out 70, cache read 3000, cache write 500, messages 2/);
});
