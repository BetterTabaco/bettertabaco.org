// The source map (docs/SOURCE-MAP.md) is written by hand. This test fails when a source file,
// script, test or doc isn't mentioned in it, so it can't fall behind the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const walk = d =>
  readdirSync(join(ROOT, d)).flatMap(f => {
    const p = join(d, f);
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p.split(sep).join('/')];
  });

test('docs/SOURCE-MAP.md mentions every source file, script, test and doc', () => {
  const map = readFileSync(join(ROOT, 'docs/SOURCE-MAP.md'), 'utf8');
  const files = [
    'build.mjs',
    ...walk('src').filter(f => /^src\/[^/]+\.(mjs|json)$|^src\/assets\/[^/]+\.(css|js)$/.test(f)),
    ...walk('scripts').filter(f => !f.startsWith('scripts/certs/')),
    ...walk('test'),
    ...walk('docs'),
  ];
  const missing = files.filter(f => {
    const name = f.split('/').pop();
    return !map.includes(name) && !map.includes(relative('', f));
  });
  assert.deepEqual(missing, [], 'add these to docs/SOURCE-MAP.md');
});
