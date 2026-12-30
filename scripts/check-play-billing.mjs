import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// The donation image used to sit outside the guard protecting the UPI link.
const setup = ts.createSourceFile('SadhanaSetupPage.tsx',
  readFileSync('src/components/SadhanaSetupPage.tsx', 'utf8'),
  ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function checkPaymentMarkup(node, directOnly = false) {
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      node.left.getText(setup) === '!isPlayStoreChannel()') {
    checkPaymentMarkup(node.right, true);
    return;
  }
  if ((ts.isStringLiteralLike(node) || ts.isTemplateHead(node)) &&
      /sanstha_donation_qr|upi:\/\/pay/i.test(node.text)) {
    assert.ok(directOnly, 'Play settings must hide both the donation QR and UPI intent');
  }
  ts.forEachChild(node, child => checkPaymentMarkup(child, directOnly));
}
checkPaymentMarkup(setup);

const { outputFiles } = await build({
  stdin: { contents: `export * from './src/services/payment/playBillingService.ts';
    export * from './src/config/playBillingConfig.ts';`, resolveDir: process.cwd() },
  bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'mock-android', setup(b) {
    b.onResolve({ filter: /^@capacitor\/core$/ }, () => ({ path: 'core', namespace: 'mock' }));
    b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
      contents: 'export const Capacitor={isNativePlatform:()=>true},registerPlugin=()=>globalThis.testBilling;'
    }));
  } }]
});
const mock = globalThis.testBilling = {};
const api = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const id = api.resolvePdfPlaySkuByPrice(19);
let online = false, accepted = false, checkoutCount = 0;
globalThis.fetch = async (url, init) => {
  assert.equal(init.redirect, 'error');
  if (url.endsWith('/api/config')) return Response.json({
    ok: true, allowedPackage: 'com.aasthapujajaap.app', playVerificationConfigured: online
  });
  assert.ok(url.endsWith('/api/verify-purchase'));
  assert.equal(JSON.parse(init.body).productId, id);
  return Response.json({ ok: true, valid: accepted, productId: id });
};
for (const amount of [0, 20, 91, 97, NaN]) assert.equal(api.resolvePdfPlaySkuByPrice(amount), '');
const valid = { purchased: true, productId: id, purchaseToken: 'fixture', purchaseState: 1 };
mock.purchaseInApp = async () => { checkoutCount++; return valid; };
assert.equal((await api.initiatePlayBillingPurchase(id)).errorCode, 'VERIFIER_OFFLINE');
assert.equal(checkoutCount, 0);
online = true;
assert.equal((await api.initiatePlayBillingPurchase(id)).errorCode, 'SERVER_NOT_VERIFIED');
accepted = true;
for (const [response, expected] of [
  [{ ...valid, productId: 'other' }, false],
  [{ ...valid, purchaseToken: ' ' }, false], [{ pending: true }, false], [{ cancelled: true }, false], [valid, true]
]) {
  mock.purchaseInApp = async () => response;
  assert.equal((await api.initiatePlayBillingPurchase(id)).success, expected);
}
mock.queryPurchases = async () => ({ ok: true, purchases: [
  valid, { ...valid, purchaseState: 2 }, { ...valid, productId: 'unknown' }, { ...valid, purchaseToken: '' }
] });
assert.deepEqual((await api.restorePlayPurchases()).purchases.map(p => p.productId), [id]);
mock.purchaseInApp = async () => { throw Error('Unexpected repeated payment'); };
assert.equal((await api.initiatePlayBillingPurchase(id)).success, true);
accepted = false;
assert.equal((await api.initiatePlayBillingPurchase(id)).success, false);
assert.equal((await api.restorePlayPurchases()).ok, false);
mock.queryPurchases = async () => ({ ok: false, purchases: [valid] });
assert.equal((await api.restorePlayPurchases()).ok, false);
console.log('PASS Play Billing mocked purchase and restore guards');
