import assert from 'node:assert/strict';
import { build } from 'esbuild';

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
for (const amount of [0, 20, 91, 97, NaN]) assert.equal(api.resolvePdfPlaySkuByPrice(amount), '');
const valid = { purchased: true, productId: id, purchaseToken: 'fixture', purchaseState: 1 };
for (const [response, expected] of [
  [valid, true], [{ ...valid, productId: 'other' }, false],
  [{ ...valid, purchaseToken: ' ' }, false], [{ pending: true }, false], [{ cancelled: true }, false]
]) {
  mock.purchaseInApp = async () => response;
  assert.equal((await api.initiatePlayBillingPurchase(id)).success, expected);
}
mock.queryPurchases = async () => ({ ok: true, purchases: [
  valid, { ...valid, purchaseState: 2 }, { ...valid, productId: 'unknown' }, { ...valid, purchaseToken: '' }
] });
assert.deepEqual((await api.restorePlayPurchases()).purchases.map(p => p.productId), [id]);
mock.queryPurchases = async () => ({ ok: false, purchases: [valid] });
assert.equal((await api.restorePlayPurchases()).ok, false);
console.log('PASS Play Billing mocked purchase and restore guards');
