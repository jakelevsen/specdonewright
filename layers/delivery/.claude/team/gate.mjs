// The pull-request gate for the specdonewright delivery layer. No dependencies; git only, through execFile with no shell.
// Run it as `npm run team:gate -- <base-ref>` (or `node .claude/team/gate.mjs <base-ref>`) in a checkout that has the base
// branch with enough history. It judges the paths changed between the merge base and HEAD, read from commits and never
// from the working tree. It writes nothing, fetches nothing and sends nothing. Exit 0 passed, 1 a rule failed, 2 it could
// not judge (usage, unknown base, no merge base, not a repository).
import { execFileSync } from 'node:child_process';

const MANIFEST = '.claude/team/manifest.json';
const FIXED = [MANIFEST, 'package.json', 'package-lock.json', 'openspec/config.yaml'];
const TEAM_SCRIPTS = ['team:check', 'team:gate'];
const POINTER = 'See `.claude/team/delivery.md` (Phase flow, Chores).';

// Paths, refs and git's messages are untrusted: control characters go before anything is printed, so a crafted name
// cannot start a CI log command (a line beginning ::).
const clean = (text) => String(text).replace(/[\p{Cc}\u2028\u2029]/gu, ''); // \p{Cc}: U+0000-001F, U+007F-009F
const list = (paths) => paths.map(clean).join(', ');
const stop = (message) => { throw Object.assign(new Error(message), { exit: 2 }); };
const fail = (message) => { throw Object.assign(new Error(message), { exit: 1 }); };

let cwd = process.cwd();
function git(...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
}

// ---- the range: base, head, merge base, and the changed paths ----

function resolveRange(args) {
  if (args.length !== 1) stop('usage: node gate.mjs <base-ref> (exactly one argument)');
  const ref = args[0];
  if (ref.startsWith('-') || ref.includes('\0')) stop(`the base ref must not start with - or hold a NUL: ${clean(ref)}`);
  try {
    cwd = git('rev-parse', '--show-toplevel').trim();
  } catch (error) {
    stop(`not a git repository (${clean(error.stderr || error.message)})`);
  }
  const shallow = () => { try { return git('rev-parse', '--is-shallow-repository').trim() === 'true'; } catch { return false; } };
  const sha = (rev) => git('rev-parse', '--verify', '--quiet', `${rev}^{commit}`).trim();
  let base;
  try {
    base = sha(ref);
  } catch {
    stop(shallow()
      ? `base ref ${clean(ref)} is not known and this clone is shallow: fetch the base branch with enough history before the gate runs`
      : `unknown base ref ${clean(ref)}`);
  }
  let head;
  try { head = sha('HEAD'); } catch { stop('HEAD is not a commit'); }
  let mergeBase;
  try {
    mergeBase = git('merge-base', base, head).trim();
  } catch (error) {
    if (error.status !== 1) throw error;
    stop(shallow()
      ? `no common history with ${clean(ref)}: this clone is shallow, so fetch the base branch with more history (for example a full-depth checkout); the gate fetches nothing`
      : `no common history between ${clean(ref)} and HEAD`);
  }
  const tokens = git('diff', '--no-renames', '--name-status', '-z', mergeBase, head, '--').split('\0');
  tokens.pop();
  const changes = [];
  for (let i = 0; i + 1 < tokens.length; i += 2) changes.push({ status: tokens[i], path: tokens[i + 1] });
  return { mergeBase, head, changes };
}

// ---- reading a commit: the fixed files and openspec/changes, "absent" decided by the listing, never by catching show ----

// read(path) is the file's text at the commit, or null; read.files is every listed path.
function reader(commit) {
  const files = new Set(git('ls-tree', '-r', '-z', '--name-only', commit, '--', ...FIXED, 'openspec/changes').split('\0'));
  return Object.assign((path) => (files.has(path) ? git('show', `${commit}:${path}`) : null), { files, commit });
}

// A path a file named (untrusted): refused if it leaves the repository, a literal pathspec, read only on an exact listing.
const outside = (path) => stop(`a path outside the repository cannot be read: ${clean(path)}`);
function readAt(commit, path) {
  if (path.startsWith('..') || path.startsWith('/') || path.includes('\0')) outside(path);
  const listed = git('ls-tree', '-r', '-z', '--name-only', commit, '--', `:(literal)${path}`).split('\0');
  return listed.includes(path) ? git('show', `${commit}:${path}`) : null;
}

function parsed(text, what) {
  if (text === null) return null;
  try { return JSON.parse(text); } catch { return fail(`${what} is not valid JSON`); }
}

// ---- classifying paths ----

const isChange = (path) => path.startsWith('openspec/changes/');
const isDocs = (path) => /\.md$/.test(path) && !/^(\.claude|openspec)\//.test(path);
const isObject = (value) => value !== null && typeof value === 'object';

// A package.json or lock with the parts a reinstall or a release may change taken out, as text to compare.
function normal(doc, mode) {
  const copy = structuredClone(doc);
  if (mode === 'release') {
    delete copy.version;
    if (isObject(copy.packages?.[''])) delete copy.packages[''].version;
  } else {
    for (const name of TEAM_SCRIPTS) if (isObject(copy.scripts)) delete copy.scripts[name];
    if (isObject(copy.scripts) && Object.keys(copy.scripts).length === 0) delete copy.scripts;
  }
  return JSON.stringify(copy);
}

// Is this file the same at both ends once `mode`'s parts are removed? An absent or unparsable side is not the same.
function same(path, mode, readers) {
  const [before, after] = readers.map((read) => parsed(read(path), path));
  return isObject(before) && isObject(after) && normal(before, mode) === normal(after, mode);
}

// The manifest and every file either manifest lists: changed only by the install.
function coreFiles(readers) {
  const [oldManifest, newManifest] = readers.map((read) => parsed(read(MANIFEST), MANIFEST));
  const files = (manifest) => Object.keys(isObject(manifest?.files) ? manifest.files : {});
  return new Set([MANIFEST, ...files(oldManifest), ...files(newManifest)]);
}

// ---- a change: its folder, validity and delivered groups ----

const DATED = /^\d{4}-\d{2}-\d{2}-/;

// openspec/changes/<name>/... or openspec/changes/archive/<date>-<name>/... (the date comes off only under archive/).
function changeOf(path) {
  const parts = path.split('/');
  const archived = parts[2] === 'archive';
  const folder = parts[archived ? 3 : 2] ?? '';
  return { archived, name: archived ? folder.replace(DATED, '') : folder, dated: !archived || DATED.test(folder), dir: parts.slice(0, archived ? 4 : 3).join('/') };
}

// The change's artifacts at a commit: the reasons it is not valid (none when it is).
function valid(name, dir, read) {
  const reasons = [];
  const text = (file) => (read(`${dir}/${file}`) ?? '').trim();
  const schemaOf = (source) => source?.match(/^schema:\s*["']?([\w-]+)/m)?.[1];
  const schema = schemaOf(read(`${dir}/.openspec.yaml`)) ?? schemaOf(read('openspec/config.yaml'));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) reasons.push(`the change name is not lowercase words joined by -: ${name}`);
  if (schema !== 'team-driven') reasons.push(`the change uses schema ${schema ?? 'none'}, not team-driven: it has no test plan; set schema: team-driven.`);
  for (const heading of ['Why', 'What Changes']) {
    if (!new RegExp(`^## ${heading}\\s*$`, 'm').test(text('proposal.md'))) reasons.push(`proposal.md has no ## ${heading}`);
  }
  for (const file of ['design.md', 'test-plan.md', 'tasks.md']) if (text(file) === '') reasons.push(`${file} is missing or empty`);
  if (text('tasks.md') !== '' && boxes(text('tasks.md')).length === 0) reasons.push('tasks.md has no task box');
  const deltas = [...read.files].filter((path) => path.startsWith(`${dir}/specs/`) && /^[^/]+\/spec\.md$/.test(path.slice(dir.length + 7))).map(read);
  if (!deltas.some((delta) => /^## (ADDED|MODIFIED|REMOVED|RENAMED) Requirements\s*$/m.test(delta))) {
    reasons.push('no specs/<capability>/spec.md with an ADDED, MODIFIED, REMOVED or RENAMED Requirements heading');
  }
  for (const delta of deltas) {
    for (const section of delta.split(/^## /m).filter((part) => /^(ADDED|MODIFIED) Requirements/.test(part))) {
      for (const requirement of section.split(/^### Requirement:/m).slice(1)) {
        const title = requirement.split('\n')[0].trim();
        if (!/\b(SHALL|MUST)\b/.test(requirement)) reasons.push(`requirement "${title}" has no SHALL or MUST`);
        if (!/^#### Scenario:/m.test(requirement)) reasons.push(`requirement "${title}" has no #### Scenario:`);
      }
    }
  }
  return reasons;
}

// The boxes of a tasks.md, each keyed by its group heading, its text and its place among equals in that group.
function boxes(tasks) {
  let heading = '';
  const seen = new Map();
  const found = [];
  for (const line of (tasks ?? '').split(/\r?\n/)) {
    const group = line.match(/^## (.*)$/);
    const box = line.match(/^\s*- \[([ xX])\] (.*)$/);
    if (group) heading = group[1].trim();
    if (!box) continue;
    const key = `${heading}\n${box[2].trim()}`;
    seen.set(key, (seen.get(key) ?? -1) + 1);
    found.push({ heading, id: `${key}\n${seen.get(key)}`, ticked: box[1] !== ' ' });
  }
  return found;
}

// Groups with a box ticked now that was not ticked at the base, and those of them with a box still open.
function groups(tasksBase, tasksHead) {
  const before = new Map(boxes(tasksBase).map((box) => [box.id, box.ticked]));
  const after = boxes(tasksHead);
  const delivered = [...new Set(after.filter((box) => box.ticked && !before.get(box.id)).map((box) => box.heading))];
  return { delivered, incomplete: delivered.filter((heading) => after.some((box) => box.heading === heading && !box.ticked)) };
}

const USAGE = /^Usage:[ \t]*(recorded|missing:[ \t]*\S)/m;

// The trials log the profile names, read at the base (a pull request cannot drop its own trials row), or null.
function trialsLog(base) {
  const profile = base('openspec/config.yaml')?.match(/^[ \t]*Team profile:[ \t]*(\S+)/m)?.[1];
  if (profile === undefined) return null;
  const text = readAt(base.commit, profile);
  if (text === null) stop(`the profile ${clean(profile)} named in openspec/config.yaml is not a file in the base commit`);
  const link = text.match(/^\|[ \t]*trials[ \t]*\|([^|\n]*)/m)?.[1].match(/\]\(([^)\s]*)\)/)?.[1].split('#')[0];
  if (!link || /^[a-z][a-z0-9+.-]*:/i.test(link)) return null;
  if (link.includes('\0')) outside(link);
  const parts = profile.split('/').slice(0, -1);
  for (const part of link.split('/')) {
    if (part === '..') { if (parts.pop() === undefined) outside(link); }
    else if (part !== '' && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

function archiveRecord(name, dir, base, head) {
  const reasons = [];
  if (!USAGE.test(head(`${dir}/review-notes.md`) ?? '')) reasons.push(`${dir}/review-notes.md has no usage record: a line "Usage: recorded" or "Usage: missing: <reason>"`);
  const log = trialsLog(base);
  if (log !== null) {
    const diff = git('diff', '--no-renames', '-U0', base.commit, head.commit, '--', `:(literal)${log}`);
    const added = diff.slice(Math.max(diff.indexOf('\n@@'), 0)).split('\n').filter((line) => line.startsWith('+'));
    const named = new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);
    if (!added.some((line) => named.test(line))) reasons.push(`no retro entry: ${log} adds no line naming ${name}`);
  }
  return reasons;
}

const needsChange = (paths) => `these paths need a change under openspec/changes/<name>/ (only docs, a release or a reinstall need none): ${list(paths)}`;

function decideChange(changes, readers) {
  const [base, head] = readers;
  const infos = changes.filter((change) => isChange(change.path)).map((change) => changeOf(change.path));
  const undated = infos.filter((info) => !info.dated).map((info) => info.dir);
  if (undated.length > 0) return reject(`an archive folder needs a YYYY-MM-DD- prefix: ${list(undated)}`);
  const names = [...new Set(infos.map((info) => info.name))];
  if (names.length > 1) return reject(`one change per pull request, this one touches: ${list(names)}`);
  const [name] = names;
  const archive = infos.find((info) => info.archived);
  const dir = (archive ?? infos[0]).dir;
  const rest = changes.map((change) => change.path).filter((path) => !isChange(path) && !isDocs(path));
  const reasons = [];
  if (archive) {
    reasons.push(...valid(name, dir, head));
    const open = boxes(head(`${dir}/tasks.md`)).filter((box) => !box.ticked);
    if (open.length > 0) reasons.push(`${open.length} task box(es) are not ticked in the archived change`);
    const stray = rest.filter((path) => !path.startsWith('openspec/specs/'));
    if (stray.length > 0) reasons.push(`an archive pull request changes only the archived change, docs and openspec/specs/: ${list(stray)}`);
    reasons.push(...archiveRecord(name, dir, base, head));
    return reasons.length > 0 ? reject(...reasons) : pass(`archive of ${name}`);
  }
  if (![...head.files].some((path) => path.startsWith(`${dir}/`))) { // the folder is gone and nothing archived it
    return rest.length > 0 ? reject(needsChange(rest)) : pass(`abandoned change ${name}`);
  }
  reasons.push(...valid(name, dir, head));
  const { delivered, incomplete } = groups(base(`${dir}/tasks.md`), head(`${dir}/tasks.md`));
  for (const heading of incomplete) reasons.push(`group "${heading}" is only partly ticked: a group the pull request delivers is ticked whole`);
  if (rest.length > 0) {
    if (delivered.length === 0) reasons.push(`no group is delivered (no box newly ticked), so these paths have no task: ${list(rest)}`);
    const specs = rest.filter((path) => path.startsWith('openspec/specs/'));
    if (specs.length > 0) reasons.push(`openspec/specs/ changes only in the archive pull request: ${list(specs)}`);
    const core = coreFiles(readers);
    const edited = rest.filter((path) => core.has(path));
    if (edited.length > 0) reasons.push(`core files change only by the install: ${list(edited)}`);
  }
  const number = (heading) => heading.match(/^(\d+)\./)?.[1] ?? heading;
  return reasons.length > 0 ? reject(...reasons) : pass(`change ${name}${delivered.length > 0 ? `, groups ${delivered.map(number).join(',')}` : ''}`);
}

// ---- the rules ----

const pass = (label) => ({ label });
const reject = (...reasons) => ({ reasons });

function decide(changes, readers) {
  const paths = changes.map((change) => change.path);
  const odd = changes.filter((change) => !['A', 'M', 'D'].includes(change.status)).map((change) => change.path);
  if (odd.length > 0) return reject(`a path changed type, a file became a link or the reverse: ${list(odd)}`);
  if (paths.some(isChange)) return decideChange(changes, readers);
  const rest = paths.filter((path) => !isDocs(path));
  if (rest.length === 0) return pass('docs only');

  const core = coreFiles(readers);
  const reinstalling = new Set([...core, 'AGENTS.md', 'CLAUDE.md', 'openspec/config.yaml']);
  // The manifest changed (an absent base manifest is empty, so the first adoption is a reinstall) and every other path
  // is one the install writes, or a docs path, or a package.json that differs only in the two team scripts.
  const reinstall = paths.includes(MANIFEST)
    && rest.every((path) => reinstalling.has(path) || (path === 'package.json' && same(path, 'reinstall', readers)));
  if (reinstall) return pass('reinstall');
  // A release: docs paths and the two package files, equal once their version fields are taken out.
  const release = rest.every((path) => ['package.json', 'package-lock.json'].includes(path))
    && rest.every((path) => same(path, 'release', readers));
  if (release) return pass('release');

  const reasons = [];
  const edited = rest.filter((path) => core.has(path));
  if (edited.length > 0) reasons.push(`core files change only by the install: ${list(edited)}`);
  const others = rest.filter((path) => !core.has(path));
  if (others.length > 0) {
    reasons.push(`these paths need a change under openspec/changes/<name>/ (only docs, a release or a reinstall need none): ${list(others)}`);
  }
  return reject(...reasons);
}

// ---- output ----

function main() {
  try {
    const { mergeBase, head, changes } = resolveRange(process.argv.slice(2));
    const result = decide(changes, [reader(mergeBase), reader(head)]);
    if (result.label !== undefined) {
      console.log(`team:gate passed: ${clean(result.label)}`);
    } else {
      report(result.reasons);
    }
  } catch (error) {
    if (error.exit === 1) {
      report([error.message]);
    } else {
      console.error(`team:gate could not judge: ${clean(error.exit === 2 ? error.message : `git failed (${error.stderr || error.message})`)}`);
      process.exitCode = 2;
    }
  }
}

function report(reasons) {
  console.log('team:gate failed:');
  for (const reason of reasons) console.log(`  - ${clean(reason)}`);
  console.log(POINTER);
  process.exitCode = 1;
}

main();
