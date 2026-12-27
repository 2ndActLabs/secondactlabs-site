// Run with Node 22.13+ from any directory. Uses only an in-memory database.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../../functions/api/letters.js';
import redirect from '../www/worker.mjs';

const db = new DatabaseSync(':memory:');
const schema = readFileSync(new URL('../sql/letters.sql', import.meta.url), 'utf8');
db.exec(schema);
db.exec(schema);
const env = {
  LETTERS: {
    prepare: sql => ({
      bind: email => ({
        run: () => {
          db.prepare(sql).run(email);
          return { success: true };
        }
      })
    })
  }
};
const host = 'https://secondactlabs.com';
const payload = email => JSON.stringify({ email });
const valid = payload("Studio+news@example.invalid");
let total = 0;

async function check(status, body, options = {}) {
  const request = new Request((options.host || host) + '/api/letters', {
    method: options.method || 'POST', body,
    headers: {
      Origin: options.origin ?? host,
      'Content-Type': options.type || 'application/json',
      ...options.headers
    }
  });
  const response = await onRequest({ request, env: options.env || env });
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), { ok: status === 200 });
  total++;
}

await check(405, undefined, { method: 'GET' });
await check(403, valid, { origin: 'https://other.invalid' });
await check(403, valid, { origin: '' });
await check(403, valid, { origin: 'https://preview.pages.dev', host: 'https://preview.pages.dev' });
await check(415, valid, { type: 'text/plain' });
await check(413, valid, { headers: { 'Content-Length': '99999' } });
await check(413, payload('a'.repeat(1100)));
for (const body of [undefined, '{', '{}', 'null', '[]', ...[
  null, 4, [], '', 'no-domain', 'x@y', 'a..b@c.invalid', 'x@.invalid', 'x@-y.invalid',
  'x@@y.invalid', 'a@bad host.invalid', 'x@y.invalid\nBcc: b@example.invalid',
  'a'.repeat(65) + '@example.invalid'
].map(payload)]) await check(400, body);
await check(503, valid, { env: {} });
await check(503, valid, { env: { LETTERS: { prepare() { throw new Error(); } } } });
const count = () => db.prepare('SELECT COUNT(*) AS n FROM studio_letters').get().n;
assert.equal(count(), 0);
await check(200, valid);
await check(200, payload(' studio+news@example.invalid '));
assert.equal(count(), 1);
await check(200, payload("o'hara@example.invalid"));
assert.equal(count(), 2);
db.close();

for (const path of ['/', '/journal/middle-management/?from=studio&ref=a%2Fb', '//other.invalid/a']) {
  const response = redirect.fetch(new Request('http://www.secondactlabs.com' + path));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), host + path);
}
assert.equal(redirect.fetch(new Request(host)).status, 404);
console.log('Passed ' + total + ' signup checks and four canonical redirect checks.');
