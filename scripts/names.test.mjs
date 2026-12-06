import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { REAL_ROOT, listFiles } from './helpers.mjs';

// The committed list, plus a maintainer's uncommitted project-names.local.json if there is one.
const list = (file) => JSON.parse(readFileSync(file, 'utf8')).names;
const names = () => {
  const dir = join(REAL_ROOT, 'scripts', 'fixtures');
  const local = join(dir, 'project-names.local.json');
  return [...list(join(dir, 'project-names.json')), ...(existsSync(local) ? list(local) : [])];
};

export function findNames(dir, list) {
  const hits = [];
  for (const path of listFiles(dir)) {
    const text = readFileSync(join(dir, path), 'utf8').toLowerCase();
    for (const name of list) if (text.includes(name.toLowerCase())) hits.push(`${path}: ${name}`);
  }
  return hits;
}

test('A core file names no project', () => {
  assert.ok(names().length >= 6);
  for (const dir of ['layers', 'templates']) assert.deepEqual(findNames(join(REAL_ROOT, dir), names()), [], dir);
});

test('The names search finds a planted name (the test can fail)', () => {
  const dir = join(REAL_ROOT, 'scripts', 'fixtures', 'planted');
  assert.deepEqual(findNames(dir, ['Quillmere']), ['file.md: Quillmere']);
});
