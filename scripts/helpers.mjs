// Shared by the tests: temporary specdonewright clones, fixture OpenSpec projects, and a way to run the scripts.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REAL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0' };

const scratch = new Set();

export const tmp = (label = 'x') => {
  const path = mkdtempSync(join(tmpdir(), `specdonewright-test-${label}-`));
  scratch.add(path);
  return path;
};

// Remove this process's scratch folders when it ends. Synchronous, never throws, never sets an exit code.
process.on('exit', () => {
  for (const path of scratch) {
    try {
      if (basename(path).startsWith('specdonewright-test-')) rmSync(path, { recursive: true, force: true });
    } catch {
      // A folder that cannot be removed is left; the run's result is not changed.
    }
  }
});

export function git(cwd, ...args) {
  return execFileSync(
    'git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false',
      '-c', 'core.autocrlf=false', '-c', 'tag.gpgsign=false', ...args],
    { cwd, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim();
}

export function write(root, path, content) {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

export const read = (root, path) => readFileSync(join(root, path), 'utf8');

export function listFiles(dir, base = dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) listFiles(full, base, out);
    else out.push(full.slice(base.length + 1).split(sep).join('/'));
  }
  return out.sort();
}

// A small specdonewright clone whose layers hold a few files each, plus the real scripts and the real check.mjs.
export const baseLayers = () => ({
  'layers/planning/.claude/team/README.md': 'readme v1\nline two\n',
  'layers/planning/.claude/team/planning.md': 'planning v1\n',
  'layers/planning/.claude/skills/team-product/SKILL.md': 'product skill v1\n',
  'layers/planning/.claude/agents/team-product.md': 'product agent v1\n',
  'layers/delivery/.claude/team/delivery.md': 'delivery v1\n',
  'layers/delivery/.claude/skills/team-lead/SKILL.md': 'lead skill v1\n',
  'layers/delivery/.claude/skills/team-lead/old.md': 'dropped in v2\n',
  'layers/delivery/.claude/skills/team-usage/SKILL.md': 'usage skill v1\n',
  'layers/delivery/.claude/skills/team-usage/usage.mjs': '// usage v1\n',
  'layers/delivery/openspec/schemas/team-driven/schema.yaml': 'name: team-driven\n',
  'templates/team-profile.md': '# Agent team profile: <project>\n\n## Doc map\n',
});

export function makeClone({ version = '0.1.0', repository = 'github:example/specdonewright', range = '~1.3.0' } = {}) {
  const root = tmp('clone');
  git(root, 'init', '-q', '-b', 'main');
  const packageJson = { name: 'specdonewright', version, type: 'module', repository, openspec: range };
  write(root, 'package.json', `${JSON.stringify(packageJson, null, 2)}\n`);
  for (const [path, content] of Object.entries(baseLayers())) write(root, path, content);
  write(root, 'layers/planning/.claude/team/check.mjs', readFileSync(join(REAL_ROOT, 'layers/planning/.claude/team/check.mjs')));
  cpSync(join(REAL_ROOT, 'scripts', 'install.mjs'), join(root, 'scripts', 'install.mjs'), { recursive: true });
  cpSync(join(REAL_ROOT, 'scripts', 'semver.mjs'), join(root, 'scripts', 'semver.mjs'));
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'v1');
  git(root, 'tag', `v${version}`);
  return root;
}

// Commit a change on top of the clone: a map of path to content, or null to delete; optionally bump the version and tag.
export function commitChange(root, changes, { version } = {}) {
  for (const [path, content] of Object.entries(changes)) {
    if (content === null) execFileSync('git', ['rm', '-q', path], { cwd: root });
    else write(root, path, content);
  }
  if (version) {
    const pkg = JSON.parse(read(root, 'package.json'));
    pkg.version = version;
    write(root, 'package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  }
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', version ? `v${version}` : 'later work');
  if (version) git(root, 'tag', `v${version}`);
  return git(root, 'rev-parse', 'HEAD');
}

export const EXISTING_PROJECT_CONFIG = `schema: spec-driven

context: |
  A project used in tests.
  Stack: anything.
  Test plan: docs/test-plan.md.

# Per-artifact rules (optional)
# rules:
#   proposal:
#     - Keep proposals short
`;

export function makeProject({ openspec = '1.3.1', config = EXISTING_PROJECT_CONFIG, withConfig = true, extraFiles = {} } = {}) {
  const root = tmp('project');
  const pkg = { name: 'fixture', version: '1.0.0', private: true, scripts: { test: 'echo ok' } };
  if (openspec !== null) pkg.devDependencies = { '@fission-ai/openspec': openspec };
  write(root, 'package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  if (withConfig) write(root, 'openspec/config.yaml', config);
  for (const [p, c] of Object.entries(extraFiles)) write(root, p, c);
  return root;
}

export function install(clone, project, ...args) {
  const result = spawnSync(
    process.execPath,
    [join(clone, 'scripts', 'install.mjs'), 'install', '--target', project, ...args],
    { encoding: 'utf8', env: ENV },
  );
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, out: `${result.stdout}${result.stderr}` };
}

export function check(project) {
  const result = spawnSync(process.execPath, [join(project, '.claude', 'team', 'check.mjs')], { encoding: 'utf8', cwd: project });
  return { status: result.status, out: `${result.stdout}${result.stderr}` };
}

// A minimal reading of a YAML file's top-level keys: key -> the text of its block. Enough to see that nothing but one
// key's block changed.
export function topLevelBlocks(text) {
  const blocks = new Map();
  let key = null;
  for (const line of text.split(/\r?\n/)) {
    const m = /^([A-Za-z_][\w-]*):/.exec(line);
    if (m) { key = m[1]; blocks.set(key, [line]); }
    else if (key !== null) blocks.get(key).push(line);
  }
  return blocks;
}
