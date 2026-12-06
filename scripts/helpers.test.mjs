// Self-test of the scratch-folder cleanup in helpers.mjs: scenarios 2, 3 and 5 of the test-hygiene spec.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { REAL_ROOT } from './helpers.mjs';

const HELPERS = pathToFileURL(join(REAL_ROOT, 'scripts', 'helpers.mjs')).href;

// Run a child that makes a scratch folder with the helper, writes a file in it, prints the path, then runs `extra`.
function child(extra = '') {
  const code = `import { tmp } from ${JSON.stringify(HELPERS)};
import { writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const dir = tmp('selftest');
writeFileSync(join(dir, 'f.txt'), 'x');
console.log(dir);
${extra}`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
  const path = r.stdout.trim();
  assert.equal(r.status, 0, r.stderr);
  assert.ok(path !== '' && path.startsWith(join(tmpdir(), 'specdonewright-test-')), `unexpected path: ${path}`);
  return path;
}

test('scenario 2: a process that makes a scratch folder leaves none', () => {
  assert.equal(existsSync(child()), false);
});

test('scenario 3: a folder already removed does not fail the process', () => {
  assert.equal(existsSync(child('rmSync(dir, { recursive: true, force: true });')), false);
});

test('scenario 5: a prefixed folder the helper did not make is left alone', () => {
  const foreign = mkdtempSync(join(tmpdir(), 'specdonewright-test-foreign-'));
  try {
    child();
    assert.equal(existsSync(foreign), true);
  } finally {
    rmSync(foreign, { recursive: true, force: true });
  }
});
