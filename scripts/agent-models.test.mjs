// The agent-models test: every agent file an install writes has a non-empty `model:` line in its frontmatter.
// Agent files are found from what the install writes (`.claude/agents/*.md`), not from a list kept here, so a new
// role is covered with no edit to this file. The value is not checked, only that it is present and non-empty.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { REAL_ROOT, listFiles, makeProject, write } from './helpers.mjs';

// A local copy of installReal in doc-roles.test.mjs (importing that file would rerun its tests).
function installReal(layers) {
  const project = makeProject();
  const script = join(REAL_ROOT, 'scripts', 'install.mjs');
  const r = spawnSync(process.execPath, [script, 'install', '--target', project, '--layers', layers, '--ref', 'HEAD'],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return project;
}

// The value of `model:` in the frontmatter, or null when there is no frontmatter or no key.
export function modelOf(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return null;
  const close = lines.indexOf('---', 1);
  if (close === -1) return null;
  for (const line of lines.slice(1, close)) {
    const m = /^model:\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[1].trim();
    if (v.length >= 2 && (v[0] === '"' || v[0] === "'") && v[v.length - 1] === v[0]) v = v.slice(1, -1).trim();
    return v;
  }
  return null;
}

export const agentFiles = (project) => listFiles(project).filter((p) => /^\.claude\/agents\/[^/]+\.md$/.test(p));

// The path of each file whose model is not a non-empty string. `read` is a parameter so a run can stub it.
export function missing(project, files, read = modelOf) {
  return files.filter((path) => {
    const v = read(readFileSync(join(project, path), 'utf8'));
    return !(typeof v === 'string' && v !== '');
  });
}

// Detector mutants for the demonstration (task 1.8), chosen by AGENTMODELS_DEMO.
const DEMO = process.env.AGENTMODELS_DEMO;
const grepModel = (text) => {
  const m = /^model:\s*(.+)$/m.exec(text);
  return m ? m[1] : null;
};
const readModel = DEMO === 'stub' ? () => 'x' : DEMO === 'grep' ? grepModel : modelOf;
const listAgents = DEMO === 'nofiles' ? () => [] : agentFiles;

const ARCHITECT = '.claude/agents/team-architect.md';
const MODEL_LINE = /^model:.*\r?\n/m;
const CASES = {
  remove: (t) => t.replace(MODEL_LINE, ''),
  empty: (t) => t.replace(/^model:.*$/m, 'model:'),
  body: (t) => {
    const line = MODEL_LINE.exec(t)[0];
    const end = t.indexOf('\n---', 3) + 4; // end of the closing --- (the first line is the opener)
    return `${t.slice(0, end).replace(MODEL_LINE, '')}${t.slice(end)}\n${line}`;
  },
};
function plantedInstall(kind) {
  const project = installReal('planning,delivery');
  const text = readFileSync(join(project, ARCHITECT), 'utf8');
  const changed = CASES[kind](text);
  assert.notEqual(changed, text, `case ${kind} changed nothing`);
  write(project, ARCHITECT, changed);
  return project;
}

const fm = (body) => `---\nname: x\n${body}---\n\nBody\n`;
const notName = (v) => !(typeof v === 'string' && v !== '');
test('modelOf: plain value', () => assert.equal(readModel(fm('model: sonnet\n')), 'sonnet'));
test('modelOf: double quotes stripped', () => assert.equal(readModel(fm('model: "opus"\n')), 'opus'));
test('modelOf: single quotes stripped', () => assert.equal(readModel(fm("model: 'opus'\n")), 'opus'));
test('modelOf: surrounding spaces trimmed', () => assert.equal(readModel(fm('model:   sonnet  \n')), 'sonnet'));
test('modelOf: empty value is not a name', () => assert.ok(notName(readModel(fm('model:\n')))));
test('modelOf: empty quotes are not a name', () => assert.ok(notName(readModel(fm('model: ""\n')))));
test('modelOf: no key gives null', () => assert.equal(readModel(fm('')), null));
test('modelOf: key only after the closing --- gives null', () =>
  assert.equal(readModel('---\nname: x\n---\n\nmodel: sonnet\n'), null));
test('modelOf: no frontmatter gives null', () => assert.equal(readModel('# Title\n\nmodel: sonnet\n'), null));
test('modelOf: unclosed frontmatter gives null', () => assert.equal(readModel('---\nname: x\nmodel: x\n'), null));
test('modelOf: CRLF text', () =>
  assert.equal(readModel('---\r\nname: x\r\nmodel: sonnet\r\n---\r\nBody\r\n'), 'sonnet'));

test('missing returns the copy without the line, the empty one and the body-only one, not the good one', () => {
  const project = makeProject();
  write(project, '.claude/agents/good.md', '---\nname: a\nmodel: sonnet\n---\nBody\n');
  write(project, '.claude/agents/none.md', '---\nname: a\n---\nBody\n');
  write(project, '.claude/agents/empty.md', '---\nname: a\nmodel:\n---\nBody\n');
  write(project, '.claude/agents/body.md', '---\nname: a\n---\nBody\nmodel: sonnet\n');
  const files = agentFiles(project);
  assert.equal(files.length, 4);
  assert.deepEqual(missing(project, files, readModel),
    ['.claude/agents/body.md', '.claude/agents/empty.md', '.claude/agents/none.md']);
});

const cleanInstall = (layers) => {
  const project = installReal(layers);
  const files = listAgents(project);
  assert.ok(files.length > 0, `agent files found: ${files.length}`);
  const m = missing(project, files, readModel);
  assert.deepEqual(m, [], `no model line: ${m.join(', ')}`);
  return files;
};
test('Planning-only install: every agent file has a model line', () => {
  cleanInstall('planning');
});
test('Planning and delivery install: every agent file has a model line', () => {
  cleanInstall('planning,delivery');
});
test('The planning,delivery agent list is a superset of the planning list', () => {
  const planning = agentFiles(installReal('planning'));
  const both = agentFiles(installReal('planning,delivery'));
  assert.ok(planning.length > 0);
  assert.ok(planning.every((p) => both.includes(p)));
});

const planted = (kind) => () => {
  const project = plantedInstall(kind);
  assert.deepEqual(missing(project, listAgents(project), readModel), [ARCHITECT]);
};
test('Planted: the model line removed is reported by path', planted('remove'));
test('Planted: the model line emptied is reported by path', planted('empty'));
test('Planted: the model line only in the body is reported by path', planted('body'));

test('A reader stubbed to return a value cannot satisfy the planted case', () => {
  // The stub reports no file for the (a) copy, so the planted tests above, which need the path, would fail under it.
  const project = plantedInstall('remove');
  assert.deepEqual(missing(project, agentFiles(project), () => 'x'), []);
});

// Demonstration only (task 1.8): AGENTMODELS_DEMO=remove, empty or body fails on purpose, naming the file.
test('Demo: the planted tree has no file without a model', { skip: !Object.hasOwn(CASES, DEMO ?? "") }, () => {
  const project = plantedInstall(DEMO);
  const m = missing(project, listAgents(project), readModel);
  assert.deepEqual(m, [], `no model line: ${m.join(', ')}`);
});
