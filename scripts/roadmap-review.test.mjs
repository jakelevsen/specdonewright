// The roadmap-review mode test: install the planning layer alone at HEAD, then check the text the roles would read.
// It guards the required fields the roadmap-review-mode and first-run specs name, and nothing more.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { REAL_ROOT, makeProject } from './helpers.mjs';

function installPlanning() {
  const project = makeProject();
  const script = join(REAL_ROOT, 'scripts', 'install.mjs');
  const r = spawnSync(process.execPath, [script, 'install', '--target', project, '--layers', 'planning', '--ref', 'HEAD'],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return project;
}

const flat = (s) => s.replace(/\s+/g, ' ');
const paragraphs = (s) => s.split(/\r?\n\s*\r?\n/).map(flat);

// One checker over a planning.md text: returns the list of what is missing (empty when the text is right).
function checkPlanning(text) {
  const bad = [];
  const at = text.search(/^## Roadmap review\s*$/m);
  if (at < 0) bad.push('no "## Roadmap review" section');
  const rest = at < 0 ? '' : text.slice(at + 1);
  const next = rest.search(/^## /m);
  const section = next < 0 ? rest : rest.slice(0, next);

  const pos = ['Strategy', 'Milestones', 'Order'].map((w) => section.indexOf(`**${w}`));
  if (pos.some((p) => p < 0) || !(pos[0] < pos[1] && pos[1] < pos[2])) bad.push('Strategy, Milestones, Order not in that order');

  const milestones = section.split(/\r?\n/).find((l) => l.includes('**Milestones')) ?? '';
  if (!/gives? a user a result/.test(flat(milestones))) bad.push('Milestones line lacks "gives a user a result"');

  const paras = paragraphs(section);
  if (!flat(section).includes('names its milestone and the strategy point')) bad.push('lacks "names its milestone and the strategy point"');
  const rule = paras.find((p) => p.includes('names its milestone and the strategy point')) ?? '';
  if (!rule.includes('listed as such, not ordered')) bad.push('that paragraph lacks "listed as such, not ordered"');

  const first = paras.find((p) => p.startsWith('**First run**'));
  if (!first) bad.push('no **First run** paragraph');
  else if (!first.includes('top ready item')) bad.push('First run paragraph lacks "top ready item"');
  return bad;
}

const checkSkill = (text) => (text.includes('Roadmap review') ? [] : ['skill does not name "Roadmap review"']);

// One checker over the lead skill text: a numbered step names the meeting run and says it calls no agents.
function checkLeadSkill(text) {
  const step = text.split(/\r?\n/).find((l) => /^\d+\. /.test(l) && /meeting run/i.test(l) && /call no agents/i.test(l));
  return step ? [] : ['no numbered step says a meeting run calls no agents'];
}

const project = installPlanning();
const lead = readFileSync(join(project, '.claude/skills/team-planning-lead/SKILL.md'), 'utf8');
const planning = readFileSync(join(project, '.claude/team/planning.md'), 'utf8');
const architect = readFileSync(join(project, '.claude/skills/team-architect/SKILL.md'), 'utf8');
const product = readFileSync(join(project, '.claude/skills/team-product/SKILL.md'), 'utf8');

// A planted copy must differ from the text, so a planted change that hits nothing cannot pass.
const plant = (text, from, to) => {
  const out = text.replace(from, to);
  assert.notEqual(out, text, `planting ${from} changed nothing`);
  return out;
};
const reports = (text, message) => {
  const bad = checkPlanning(text);
  assert.ok(bad.some((b) => b.includes(message)), `expected a report of "${message}", got ${JSON.stringify(bad)}`);
};

test('planning.md has the Roadmap review section', () => {
  assert.match(planning, /^## Roadmap review\s*$/m);
});

test('Strategy, Milestones and Order come in that order', () => {
  assert.deepEqual(checkPlanning(planning).filter((b) => b.includes('in that order')), []);
});

test('the Milestones line asks for the result a user gets (review-notes 23)', () => {
  assert.deepEqual(checkPlanning(planning).filter((b) => b.includes('gives a user a result')), []);
});

test('the text names the milestone and the strategy point of an item', () => {
  assert.deepEqual(checkPlanning(planning).filter((b) => b.startsWith('lacks "names')), []);
});

test('an item that cannot name both is listed, not ordered (review-notes 23)', () => {
  assert.deepEqual(checkPlanning(planning).filter((b) => b.includes('not ordered')), []);
});

test('a First run paragraph names the top ready item', () => {
  assert.deepEqual(checkPlanning(planning).filter((b) => b.includes('First run')), []);
});

test('both planning skills name the Roadmap review', () => {
  assert.deepEqual(checkSkill(architect), [], 'Architect SKILL.md');
  assert.deepEqual(checkSkill(product), [], 'Product SKILL.md');
});

test('the whole planning.md text passes the checker', () => {
  assert.deepEqual(checkPlanning(planning), []);
});

test('planted copy: Order before Strategy is reported', () => {
  const lines = planning.split('\n');
  const s = lines.findIndex((l) => /^1\. \*\*Strategy/.test(l));
  const o = lines.findIndex((l) => /^3\. \*\*Order/.test(l));
  assert.ok(s >= 0 && o >= 0, 'the Strategy and Order lines exist');
  [lines[s], lines[o]] = [lines[o], lines[s]];
  reports(lines.join('\n'), 'in that order');
});

test('planted copy: the milestone sentence removed is reported', () => {
  reports(plant(planning, 'names its milestone and the strategy point', 'names its place'), 'lacks "names');
});

test('planted copy: the "not ordered" clause removed is reported', () => {
  reports(plant(planning, 'listed as such, not ordered', 'listed as such'), 'not ordered');
});

test('planted copy: "gives a user a result" removed is reported', () => {
  reports(plant(planning, /gives? a user a result/, 'is worth doing'), 'gives a user a result');
});

test('planted copy: no First run paragraph is reported', () => {
  reports(plant(planning, /^\*\*First run\*\*[^\n]*(\n[^\n]+)*\n?/m, ''), 'no **First run**');
});

test('planted copy: a First run paragraph without "top ready item" is reported', () => {
  reports(plant(planning, 'top ready item', 'result'), 'lacks "top ready item"');
});

test('planted copy: Architect SKILL.md without "Roadmap review" is reported', () => {
  assert.notDeepEqual(checkSkill(plant(architect, /Roadmap review/g, 'the review')), []);
});

test('planted copy: Product SKILL.md without "Roadmap review" is reported', () => {
  assert.notDeepEqual(checkSkill(plant(product, /Roadmap review/g, 'the review')), []);
});

test('the installed lead skill has a numbered step: a meeting run calls no agents', () => {
  assert.deepEqual(checkLeadSkill(lead), []);
});

test('planted copy: a lead skill without that step is reported', () => {
  const bad = checkLeadSkill(plant(lead, /^2\. \*\*In a meeting run, call no agents\.\*\*/m, '2. **Be brief.**'));
  assert.equal(bad.length, 1);
});
