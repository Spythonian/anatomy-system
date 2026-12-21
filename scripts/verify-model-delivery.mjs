// Run against a local Next.js server: MODEL_TEST_URL=http://127.0.0.1:3212 node scripts/verify-model-delivery.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {brotliDecompressSync, gunzipSync} from 'node:zlib';
const base = process.env.MODEL_TEST_URL || 'http://127.0.0.1:3210';
function get(file, encoding, extra = {}) {
  return new Promise((resolve, reject) => {
    http.get(`${base}/models/bodyparts3d/${file}`, {headers: {'Accept-Encoding': encoding, ...extra}}, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks)}));
      response.on('error', reject);
    }).on('error', reject);
  });
}
const rows = [];
for (const file of fs.readdirSync('public/models/bodyparts3d').filter(file => file.endsWith('.glb'))) {
  const source = fs.readFileSync(`public/models/bodyparts3d/${file}`);
  const response = await get(file, 'br');
  assert.equal(response.status, 200);
  assert.equal(response.headers['content-encoding'], 'br');
  assert.equal(response.headers.vary, 'Accept-Encoding');
  assert.equal(response.headers['content-type'], 'model/gltf-binary');
  assert.deepEqual(brotliDecompressSync(response.body), source, `${file} must be byte identical`);
  rows.push({file, originalBytes: source.length, transferredBytes: response.body.length});
}
const source = fs.readFileSync('public/models/bodyparts3d/skin.glb');
for (const [encoding, expected] of [['gzip', 'gzip'], ['br;q=0,gzip;q=1', 'gzip'], ['br;q=.3,gzip;q=.9', 'gzip'], ['identity', undefined], ['br;q=0,gzip;q=0', undefined]]) {
  const response = await get('skin.glb', encoding);
  assert.equal(response.status, 200);
  assert.equal(response.headers['content-encoding'], expected);
  assert.deepEqual(expected ? gunzipSync(response.body) : response.body, source);
}
const first = await get('skin.glb', 'br');
assert.equal((await get('skin.glb', 'br', {'If-None-Match': first.headers.etag})).status, 304);
assert.equal((await get('skin.glb', 'identity;q=0,*;q=0')).status, 406);
assert.equal((await get('missing.glb', 'br')).status, 404);
const totals = rows.reduce((sum, row) => ({originalBytes: sum.originalBytes + row.originalBytes, transferredBytes: sum.transferredBytes + row.transferredBytes}), {originalBytes: 0, transferredBytes: 0});
console.log(JSON.stringify({rows, totals, savedPercent: (1 - totals.transferredBytes / totals.originalBytes) * 100, bitExact: true}, null, 2));
