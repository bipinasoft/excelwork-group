import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// On Windows, `npm --prefix <dir> install` adds the root project to <dir>/package.json as "file:..".
test('setup does not use "npm --prefix <dir> install"', () => {
  assert.doesNotMatch(JSON.parse(read('package.json')).scripts.setup, /--prefix/);
});

test('server and client do not depend on the root project', () => {
  for (const dir of ['server', 'client']) {
    assert.equal(JSON.parse(read(`${dir}/package.json`)).dependencies['excelwork-group'], undefined);
  }
});

test('hero image uses the React spelling of fetchPriority', () => {
  assert.doesNotMatch(read('client/src/components/Hero.jsx'), /fetchpriority=/);
});
