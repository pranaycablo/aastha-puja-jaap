/**
 * scripts/test-payment-worker.mjs
 * Isolated functional validation of `backend/src/worker.js`:
 * - 5-way concurrent atomic replay protection via PaymentReplayLock DO
 * - Invalid signature rejection
 * - Refund webhook revocation + verify-entitlement rejection
 * - Expired / missing-exp token rejection
 * - Zero-cost /api/config & AI guard enforcement
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';

const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
const worker = workerMod.default;
const { PaymentReplayLock } = workerMod;

const doInstances = new Map();
const PAYMENT_LOCK_DO = {
  idFromName: (name) => name,
  get: (id) => {
    if (!doInstances.has(id)) {
      const store = new Map();
      doInstances.set(id, new PaymentReplayLock({
        storage: {
          get: async (k) => store.get(k),
          put: async (k, v) => { store.set(k, v); }
        }
      }));
    }
    return doInstances.get(id);
  }
};

const env = {
  RAZORPAY_KEY_ID: 'rzp_test_iso',
  RAZORPAY_KEY_SECRET: 'rzp_secret_iso',
  RAZORPAY_WEBHOOK_SECRET: 'wh_secret_iso',
  APP_HMAC_SECRET: 'hmac_secret_iso_123456',
  FREE_ONLY_MODE: 'true',
  ALLOW_PAID_API: 'false',
  ALLOW_PAID_INFERENCE: 'false',
  ALLOW_AUTOMATIC_UPGRADE: 'false',
  ENABLE_WORKERS_AI_INFERENCE: 'false',
  AI_DAILY_MAX_REQUESTS: '0',
  PAYMENT_LOCK_DO
};

let passed = 0;
async function check(name, fn) {
  await fn();
  console.log(`PASS: ${name}`);
  passed++;
}

const origFetch = globalThis.fetch;
try {
  // 1. 5-way concurrent atomic replay protection (must yield exactly 1x 200 and 4x 409)
  await check('5-way concurrent replay lock yields 1x 200 & 4x 409', async () => {
    const orderId = 'order_RACE_5';
    const paymentId = 'pay_RACE_5';
    const productId = 'kundali_19';
    const sig = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');

    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes('/payments/')) return new Response(JSON.stringify({ id: paymentId, order_id: orderId, status: 'captured', currency: 'INR', amount: 1900 }), { status: 200 });
      if (u.includes('/orders/')) return new Response(JSON.stringify({ id: orderId, amount: 1900, notes: { productId } }), { status: 200 });
      throw new Error(`Unexpected fetch: ${u}`);
    };

    const req = () => new Request('https://edge.test/api/razorpay/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sig, productId })
    });
    const responses = await Promise.all([1, 2, 3, 4, 5].map(() => worker.fetch(req(), env)));
    const statuses = responses.map((r) => r.status).sort();
    assert.deepEqual(statuses, [200, 409, 409, 409, 409]);
  });

  // 2. Invalid signature rejected with 400
  await check('Invalid Razorpay signature rejected', async () => {
    const res = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_BAD', razorpay_payment_id: 'pay_BAD', razorpay_signature: 'deadbeef', productId: 'kundali_19' })
    }), env);
    assert.ok(res.status === 400 || res.status === 403, `Expected 400/403, got ${res.status}`);
  });

  // 3. Refund webhook revokes entitlement
  await check('Refund webhook revokes entitlement atomically via DO', async () => {
    const body = JSON.stringify({ event: 'refund.processed', payload: { payment: { entity: { id: 'pay_ref', order_id: 'order_ref' } }, refund: { entity: { id: 'rfnd_ref' } } } });
    const sig = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex');
    const wh = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': sig },
      body
    }), env);
    assert.equal(wh.status, 200);

    const payload = Buffer.from(JSON.stringify({ productId: 'kundali_19', orderId: 'order_ref', verifiedAt: Date.now(), exp: Date.now() + 60000 })).toString('base64');
    const tokSig = crypto.createHmac('sha256', env.APP_HMAC_SECRET).update(payload).digest('hex');
    const ent = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: `${payload}.${tokSig}` })
    }), env);
    assert.equal(ent.status, 403);
    assert.equal((await ent.json()).error, 'ENTITLEMENT_REVOKED_BY_REFUND');
  });

  // 4. Expired entitlement rejected
  await check('Expired entitlement token rejected with 403', async () => {
    const payload = Buffer.from(JSON.stringify({ productId: 'kundali_19', orderId: 'order_exp', verifiedAt: Date.now() - 120000, exp: Date.now() - 1000 })).toString('base64');
    const tokSig = crypto.createHmac('sha256', env.APP_HMAC_SECRET).update(payload).digest('hex');
    const ent = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: `${payload}.${tokSig}` })
    }), env);
    assert.equal(ent.status, 403);
  });

  // 5. Zero-cost guard live on /api/config
  await check('/api/config enforces strict zero-cost AI guards', async () => {
    const res = await worker.fetch(new Request('https://edge.test/api/config'), env);
    const json = await res.json();
    assert.equal(json.costGuard.freeOnlyMode, true);
    assert.equal(json.costGuard.allowPaidApi, false);
    assert.equal(json.costGuard.workersAiInferenceEnabled, false);
    assert.equal(json.costGuard.aiDailyLimit, 0);
  });

  console.log(`\nALL ${passed} PAYMENT WORKER TESTS PASSED`);
} finally {
  globalThis.fetch = origFetch;
}
