import assert from 'node:assert/strict';
import { test } from 'node:test';
import { satisfies } from './semver.mjs';

const yes = (v, r) => assert.ok(satisfies(v, r), `${v} should satisfy ${r}`);
const no = (v, r) => assert.ok(!satisfies(v, r), `${v} should not satisfy ${r}`);

test('tilde ranges', () => {
  yes('1.3.0', '~1.3.0'); yes('1.3.9', '~1.3.0'); no('1.4.0', '~1.3.0'); no('1.2.9', '~1.3.0'); no('2.3.0', '~1.3.0');
  yes('1.3.5', '~1.3.2'); no('1.3.1', '~1.3.2');
  yes('1.9.0', '~1'); no('2.0.0', '~1');
});

test('caret ranges', () => {
  yes('1.3.0', '^1.3.0'); yes('1.9.9', '^1.3.0'); no('2.0.0', '^1.3.0'); no('1.2.9', '^1.3.0');
  yes('0.3.5', '^0.3.1'); no('0.4.0', '^0.3.1'); no('0.0.4', '^0.0.3'); yes('0.0.3', '^0.0.3');
});

test('exact and x ranges', () => {
  yes('1.3.1', '1.3.1'); no('1.3.2', '1.3.1');
  yes('1.3.7', '1.3.x'); no('1.4.0', '1.3.x'); yes('1.9.0', '1.x'); yes('5.0.0', '*'); yes('1.3.4', '1.3');
  yes('1.3.1', '=1.3.1'); yes('1.3.1', 'v1.3.1');
});

test('comparators, "and" and "or"', () => {
  yes('1.3.0', '>=1.3.0 <2.0.0'); no('2.0.0', '>=1.3.0 <2.0.0'); no('1.2.0', '>=1.3.0 <2.0.0');
  yes('1.3.1', '>1.3.0'); no('1.3.0', '>1.3.0'); yes('1.3.0', '<=1.3.0'); no('1.3.0', '<1.3.0');
  yes('2.1.0', '~1.3.0 || ^2.0.0'); no('1.9.0', '~1.3.0 || ^2.0.0');
  yes('1.3.0', '>= 1.3.0');
});

test('prereleases count as their version; junk satisfies nothing', () => {
  yes('1.3.1-beta.2', '~1.3.0');
  no('latest', '~1.3.0'); no('', '~1.3.0');
});
