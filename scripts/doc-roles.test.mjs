// The doc-role test: a planning-only install names no doc role that only the delivery layer defines.
// Roles are read from each layer's own `## Doc roles` table, not from a list kept here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { REAL_ROOT, listFiles, makeProject, write } from './helpers.mjs';

// Local copies of the helpers in installed-tree.test.mjs (importing that file would rerun its tests).
function installReal(layers) {
  const project = makeProject();
  const script = join(REAL_ROOT, 'scripts', 'install.mjs');
  const r = spawnSync(process.execPath, [script, 'install', '--target', project, '--layers', layers, '--ref', 'HEAD'],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return project;
}
const isText = (p) => /\.(md|mjs|yaml)$/.test(p);
const treeFiles = (project) =>
  listFiles(project).filter((p) => isText(p) && /^(\.claude\/|openspec\/schemas\/|docs\/team-profile\.md$)/.test(p));
const exempt = (path, line) =>
  path === '.claude/team/check.mjs' || (path === '.claude/team/README.md' && line.startsWith('**Layers:**'));

// The first cell of every row of the table under `## Doc roles`.
export function rolesOf(text) {
  const roles = [];
  let inSection = false;
  let rowsSeen = 0;
  for (const line of text.split(/\r?\n/)) {
    if (/^## /.test(line)) { inSection = /^## Doc roles\s*$/.test(line); rowsSeen = 0; continue; }
    if (!inSection || !line.startsWith('|')) continue;
    rowsSeen += 1;
    if (rowsSeen <= 2) continue; // header and rule rows
    const cell = line.split('|')[1].replace(/[`\s]/g, '');
    if (cell) roles.push(cell);
  }
  return roles;
}

const wordIn = (role, text) =>
  new RegExp(`(?<![A-Za-z0-9_-])${role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_-])`).test(text);

// Roles named in a text, as { line, role }: in backticks on one line, or in a role-list block (a line starting
// `**Always` or `**When relevant`, with the wrapped lines after it, joined). Whole word, lowercase, once per place.
export function namedRoles(text, roles, skipLine = () => false) {
  const lines = text.split(/\r?\n/);
  const found = [];
  const add = (line, role) => { if (!found.some((f) => f.line === line && f.role === role)) found.push({ line, role }); };
  for (let i = 0; i < lines.length; i++) {
    if (skipLine(lines[i])) continue;
    for (const span of lines[i].matchAll(/`([^`]*)`/g)) {
      for (const role of roles) if (wordIn(role, span[1])) add(i + 1, role);
    }
    if (/^\*\*(Always|When relevant)/.test(lines[i])) {
      const first = i + 1;
      let block = lines[i];
      while (i + 1 < lines.length && lines[i + 1].trim() !== '' && !/^(\*\*|-|#|\|)/.test(lines[i + 1])) block += ` ${lines[++i]}`;
      for (const role of roles) if (wordIn(role, block)) add(first, role);
    }
  }
  return found;
}
// Hits over a tree, as `path:line: role`. The finder is a parameter so a run can stub it.
export function hitsIn(project, files, roles, finder = namedRoles) {
  const hits = [];
  for (const path of files) {
    const text = readFileSync(join(project, path), 'utf8');
    for (const { line, role } of finder(text, roles, (l) => exempt(path, l))) hits.push(`${path}:${line}: ${role}`);
  }
  return hits;
}

const readRoles = (project, file) => rolesOf(readFileSync(join(project, file), 'utf8'));
const PLANTED = [
  '# Planted',
  '',
  '**When relevant,** in a change: security and branching;',
  'test-plan and device-testing when writing tasks.',
  '',
  'Ask about `help` here.',
  '',
].join('\n');
const PLANTED_PATH = '.claude/skills/team-planted/SKILL.md';
const stubFinder = () => [];

function planningWithPlant() {
  const project = installReal('planning');
  write(project, PLANTED_PATH, PLANTED);
  return project;
}
test('rolesOf reads the first cell of each row under Doc roles, and only that table', () => {
  const text = '## Roles\n\n| Role | x |\n|---|---|\n| `a` | b |\n\n## Doc roles\n\n| Role | Holds |\n|------|-----|\n'
    + '| vision | V |\n| `test-plan` | T |\n\n## Next\n\n| Role | x |\n|--|--|\n| other | y |\n';
  assert.deepEqual(rolesOf(text), ['vision', 'test-plan']);
});

test('The finder: wrapped comma-form block yields three roles and not branching; backticks caught; prose and Security are not', () => {
  const roles = ['security', 'test-plan', 'device-testing', 'help'];
  const wrapped = namedRoles('**When relevant,** in a change: security and branching;\ntest-plan and device-testing\n', roles);
  assert.deepEqual(wrapped.map((f) => f.role).sort(), ['device-testing', 'security', 'test-plan']);
  assert.ok(wrapped.every((f) => f.line === 1));
  assert.deepEqual(namedRoles('See `help` first.', roles), [{ line: 1, role: 'help' }]);
  assert.deepEqual(namedRoles('- a critical or high security finding goes to the human', roles), []);
  assert.deepEqual(namedRoles('Security and help are plain words.', roles), []);
  assert.deepEqual(namedRoles('**Always:** x\n\n**When relevant:** security', roles), [{ line: 3, role: 'security' }]);
  assert.deepEqual(namedRoles('**When relevant:** test-plan-x, my_security', roles), []);
});

test('Planted: a wrapped role-list block and a backticked role are reported with path, line and role', () => {
  const project = planningWithPlant();
  const deliveryOnly = ['security', 'test-plan', 'device-testing', 'help'];
  const finder = process.env.DOCROLES_DEMO === 'stub' ? stubFinder : namedRoles; // stub: task 1.8 demonstration
  const hits = hitsIn(project, treeFiles(project), deliveryOnly, finder);
  assert.deepEqual(hits.sort(), [
    `${PLANTED_PATH}:3: device-testing`,
    `${PLANTED_PATH}:3: security`,
    `${PLANTED_PATH}:3: test-plan`,
    `${PLANTED_PATH}:6: help`,
  ]);
});

// Demonstration only (task 1.8): run with DOCROLES_DEMO=plain to see the failing message, =stub for the stubbed detector.
test('Demo: the planted tree has no hit', { skip: !process.env.DOCROLES_DEMO }, () => {
  const project = planningWithPlant();
  const deliveryOnly = ['security', 'test-plan', 'device-testing', 'help'];
  const finder = process.env.DOCROLES_DEMO === 'stub' ? stubFinder : namedRoles;
  const hits = hitsIn(project, treeFiles(project), deliveryOnly, finder);
  assert.deepEqual(hits, []);
});

test('A detector stubbed to find nothing cannot satisfy the planted case', () => {
  const project = planningWithPlant();
  const hits = hitsIn(project, treeFiles(project), ['security', 'test-plan', 'device-testing', 'help'], stubFinder);
  assert.equal(hits.length, 0); // the planted case needs four hits
});

test('Planning alone: no delivery-only doc role is named; both role sets are read and non-empty', () => {
  const planningProject = installReal('planning');
  const both = installReal('planning,delivery');
  const planning = readRoles(planningProject, '.claude/team/README.md');
  const deliveryRoles = readRoles(both, '.claude/team/delivery.md');
  assert.ok(planning.length > 0 && deliveryRoles.length > 0);
  const deliveryOnly = deliveryRoles.filter((r) => !planning.includes(r));
  assert.ok(deliveryOnly.length > 0);
  assert.deepEqual(hitsIn(planningProject, treeFiles(planningProject), deliveryOnly), []);
});

test('Both layers: the planning files stay clean and the finder finds a delivery-only role in the delivery text', () => {
  const planningProject = installReal('planning');
  const both = installReal('planning,delivery');
  const planning = readRoles(planningProject, '.claude/team/README.md');
  const deliveryOnly = readRoles(both, '.claude/team/delivery.md').filter((r) => !planning.includes(r));
  const planningPaths = new Set(treeFiles(planningProject));
  assert.deepEqual(hitsIn(both, treeFiles(both).filter((p) => planningPaths.has(p)), deliveryOnly), []);
  const found = hitsIn(both, treeFiles(both).filter((p) => !planningPaths.has(p)), deliveryOnly);
  assert.ok(found.length > 0, 'no delivery-only role found in the delivery tree');
});
