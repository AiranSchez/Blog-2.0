import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

test('the JaponesApp bundle is complete and its loader is allowed by the CSP', () => {
  const html = read('public/japonesapp/index.html');
  const loader = html.match(/<script type="module">([\s\S]*?)<\/script>/)![1];
  const hash = createHash('sha256').update(loader).digest('base64');
  const rule = JSON.parse(read('vercel.json')).headers
    .find((entry: { source: string }) => entry.source === '/japonesapp/(.*)');
  const csp = rule.headers.find((header: { key: string }) => header.key === 'Content-Security-Policy').value;
  assert.ok(csp.includes(`'sha256-${hash}'`), 'Update the JaponesApp CSP in vercel.json with the new loader hash');
  for (const [, path] of html.matchAll(/["'](\/japonesapp\/[^"']+)["']/g)) {
    assert.ok(existsSync(new URL(`public${path}`, root)), path);
  }
});
