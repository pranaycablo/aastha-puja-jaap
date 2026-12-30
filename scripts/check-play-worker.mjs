import assert from 'node:assert/strict';
import worker from '../backend/src/worker.js';
import { generateKeyPairSync } from 'node:crypto';

const productId = 'aastha_pdf_basic_19';
const purchaseToken = 'offline-fixture-token';
const env = { ALLOWED_PACKAGE: 'com.aasthapujajaap.app', ALLOW_TEST_PURCHASE_STUB: 'true',
  ALLOW_TEST_INTEGRITY_STUB: 'true' };
const post = async (fields = {}) => worker.fetch(new Request('https://local.invalid/api/verify-purchase', {
  method: 'POST', body: JSON.stringify({ productId, purchaseToken, ...fields })
}), env);
assert.equal((await post()).status, 503);
assert.equal((await post({ productId: 'unknown' })).status, 400);
assert.equal((await post({ purchaseToken: 'short' })).status, 400);
env.PLAY_VERIFICATION_ENABLED = 'true';
env.PLAY_SERVICE_ACCOUNT_JSON = JSON.stringify({
  client_email: 'fixture@example.invalid',
  private_key: generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' })
});
let payload, code = 200, writes = 0, acknowledgements = 0;
env.PAYMENT_KV = { put: async (key, value) => {
  assert.ok(!key.includes(purchaseToken) && !value.includes(purchaseToken));
  writes++;
} };
const config = await (await worker.fetch(new Request('https://local.invalid/api/config'), env)).json();
assert.equal(config.playReceiptVerificationEnabled, true);
assert.equal(config.playVerificationConfigured, false);
globalThis.fetch = async (url, init) => {
  assert.equal(init.redirect, 'manual');
  if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'fixture', expires_in: 3600 });
  if (url.endsWith(':acknowledge')) {
    assert.equal(init.method, 'POST');
    assert.equal(writes, acknowledgements + 1);
    acknowledgements++;
    return new Response(null, {status: 204});
  }
  assert.equal(url, 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.aasthapujajaap.app/purchases/products/' + productId + '/tokens/' + purchaseToken);
  assert.equal(init.headers.Authorization, 'Bearer fixture');
  return Response.json(payload, { status: code });
};
for (const [fields, expected] of [[{}, 200], [{ purchaseState: 1 }, 403], [{ purchaseState: 2 }, 403],
  [{ consumptionState: 1 }, 403], [{ productId: 'mismatch' }, 403], [{ purchaseToken: 'other' }, 403]]) {
  payload = { productId, purchaseToken, purchaseState: 0, consumptionState: 0, acknowledgementState: 0, ...fields };
  const response = await post();
  assert.equal(response.status, expected);
  assert.equal((await response.json()).valid, expected === 200);
}
assert.equal(acknowledgements, 1);
payload = { productId, purchaseToken, purchaseState: 0, consumptionState: 0, acknowledgementState: 1 };
assert.equal((await post()).status, 200);
assert.equal(writes, 1);
assert.equal(acknowledgements, 1);
code = 429;
assert.equal((await post()).status, 503);
code = 404;
assert.equal((await post()).status, 403);
let refreshes = 0, lookups = 0;
globalThis.fetch = async url => {
  if (url === 'https://oauth2.googleapis.com/token') {
    refreshes++;
    return Response.json({access_token: 'refreshed-fixture', expires_in: 3600});
  }
  lookups++;
  if (lookups === 2) return Response.json(payload);
  const reason = lookups === 1 ? 'authError' : 'permissionDenied';
  return Response.json({error:{errors:[{reason}]}}, {status:401});
};
assert.equal((await post()).status, 200);
assert.equal(refreshes, 1);
const denied = await post();
assert.equal(denied.status, 502);
assert.equal((await denied.json()).error, 'PLAY_PUBLISHER_ACCESS_DENIED');
assert.equal(lookups, 3);
assert.equal(refreshes, 1);
assert.equal(writes, 1);
console.log('PASS offline Publisher API verification fixtures');
