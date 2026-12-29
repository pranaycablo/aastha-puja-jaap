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
let payload, code = 200;
globalThis.fetch = async (url, init) => {
  if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'fixture', expires_in: 3600 });
  assert.equal(url, 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.aasthapujajaap.app/purchases/products/' + productId + '/tokens/' + purchaseToken);
  assert.equal(init.headers.Authorization, 'Bearer fixture');
  return Response.json(payload, { status: code });
};
for (const [fields, expected] of [[{}, 200], [{ purchaseState: 1 }, 403], [{ purchaseState: 2 }, 403],
  [{ consumptionState: 1 }, 403], [{ productId: 'mismatch' }, 403], [{ purchaseToken: 'other' }, 403]]) {
  payload = { productId, purchaseToken, purchaseState: 0, consumptionState: 0, ...fields };
  const response = await post();
  assert.equal(response.status, expected);
  assert.equal((await response.json()).valid, expected === 200);
}
code = 429;
assert.equal((await post()).status, 503);
code = 404;
assert.equal((await post()).status, 403);
console.log('PASS offline Publisher API verification fixtures');
