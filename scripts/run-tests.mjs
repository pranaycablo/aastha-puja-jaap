import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

// Minimal localStorage + window polyfill for Node test execution
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => Array.from(store.keys())[i] ?? null,
  get length() {
    return store.size;
  }
};
globalThis.window = globalThis;

const outFile = path.resolve('scripts/.tmp_test_bundle.mjs');

await build({
  stdin: {
    contents: `
      export * from './src/utils/kundaliEngine.ts';
      export * from './src/utils/hastRekhaEngine.ts';
      export * from './src/utils/secureStorage.ts';
      export * from './src/config/admobConfig.ts';
      export * from './src/utils/admobService.ts';
      export * from './src/utils/razorpayService.ts';
      export * from './src/utils/cloudScriptureLoader.ts';
      export * from './src/utils/contentManifestService.ts';
      export * from './src/utils/startupCoordinator.ts';
      export * from './src/utils/adBrain.ts';
      export * from './src/utils/cloudImageLoader.ts';
      export * from './src/utils/userDailySolutionEngine.ts';
      export * from './src/data/offlineCityDatabase.ts';
      export * from './src/utils/staticTranslationLoader.ts';
      export * from './src/utils/readerLanguage.ts';
      export { sadhanaHistoryManager } from './src/utils/sadhanaHistoryManager.ts';
      export * from './src/utils/ankaJyotishEngine.ts';
      export * from './src/utils/dailyGuidanceI18n.ts';
      export * from './src/utils/deityImageHelper.ts';
      export * from './src/utils/indicScriptEngine.ts';
      export * from './src/utils/naamRashiEngine.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts'
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: outFile
});

const mod = await import(`file:///${outFile.replace(/\\/g, '/')}`);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

try {
  await test('Kundali engine rejects missing or invalid DOB and missing Birth Place', () => {
    assert.throws(() => mod.generateOfflineKundali('Test', '', '12:00', 'Varanasi'));
    assert.throws(() => mod.generateOfflineKundali('Test', '1995-05-15', '12:00', ''));
    assert.throws(() => mod.generateOfflineKundali('Test', 'invalid-date', '12:00', 'Varanasi'));
    assert.throws(() => mod.generateOfflineKundali('Test', '1995-13-45', '12:00', 'Varanasi'));
  });

  await test('Kundali engine computes valid chart and Lahiri Ayanamsa for known birth details', () => {
    const k = mod.generateOfflineKundali('Aarav', '1995-05-15', '06:00', 'वाराणसी');
    assert.ok(k.lagnaSign && k.lagnaSign.length > 0);
    assert.ok(k.moonSign && k.moonSign.length > 0);
    assert.ok(k.nakshatra && k.nakshatra.length > 0);
    assert.equal(k.houses.length, 12);
    assert.equal(k.planets.length, 9);
    // Lahiri Ayanamsa in May 1995 is ~23.79 deg
    assert.ok(k.ayanamsaDegree > 23.5 && k.ayanamsaDegree < 24.1);
    for (const p of k.planets) {
      assert.ok(p.degree >= 0 && p.degree < 30, `Planet ${p.name} degree out of 0-30 range`);
    }
  });

  await test('HastRekha engine works without DOB (pure palm metrics)', () => {
    const res = mod.analyzeHands(null, null, { name: 'Devotee', isProfileSet: false, language: 'hi', totalMalasCompletedAllTime: 0, totalBeadsAllTime: 0, dailyStreak: 1, gender: 'male', ishtDevta: 'shiva', gotra: '', kulDevta: '' }, {
      signature: 42, brightness: 120, contrast: 30, edgeDensity: 60, warmthIndex: 65, upperZoneEnergy: 50, middleZoneEnergy: 55, lowerZoneEnergy: 45
    }, null);
    assert.ok(res.elementNameHi.length > 0);
    // Honest truthfulness rule: zero fabricated vitality scores without validated landmark ML
    assert.equal(res.lifeLine.vitalityScore, 0);
    assert.equal(res.mounts.length, 7);
  });

  await test('HastRekha engine works with DOB', () => {
    const res = mod.analyzeHands(null, null, { name: 'Devotee', dob: '1995-05-15', birthTime: '06:00', birthPlace: 'वाराणसी', isProfileSet: true, language: 'hi', totalMalasCompletedAllTime: 0, totalBeadsAllTime: 0, dailyStreak: 1, gender: 'male', ishtDevta: 'shiva', gotra: '', kulDevta: '' });
    assert.ok(res.vedicAnchor.moolank >= 1 && res.vedicAnchor.moolank <= 9);
    assert.ok(res.vedicAnchor.bhagyank >= 1 && res.vedicAnchor.bhagyank <= 9);
  });

  await test('SecureStorage round-trip, tamper rejection, and legacy migration', () => {
    mod.setSecureJson('test_profile', { name: 'Ram', phone: '9999999999' });
    const loaded = mod.getSecureJson('test_profile');
    assert.equal(loaded.name, 'Ram');

    // Tamper with envelope
    const raw = localStorage.getItem('test_profile');
    localStorage.setItem('test_profile', raw.slice(0, -4) + '0000');
    assert.equal(mod.getSecureJson('test_profile'), null);

    // Unsigned plaintext is rejected by default (prevents entitlement forgery)
    localStorage.setItem('legacy_key', JSON.stringify({ ok: true }));
    assert.equal(mod.getSecureJson('legacy_key'), null);
    // Explicit opt-in migration succeeds and wraps in signed envelope
    assert.deepEqual(mod.getSecureJson('legacy_key', { allowLegacyMigration: true }), { ok: true });
    assert.ok(localStorage.getItem('legacy_key').startsWith('aastha_sec_v1:'));
  });

  await test('AdMob config defaults to Google Official TEST Mode (Round 13)', () => {
    assert.equal(mod.ADMOB_SETTINGS.isTestMode, true);
    assert.ok(mod.ADMOB_SETTINGS.admobAppId.startsWith('ca-app-pub-3940256099942544~'));
    assert.ok(mod.getActiveAdUnit('banner').startsWith('ca-app-pub-3940256099942544/'));
    assert.ok(mod.getActiveAdUnit('interstitial').startsWith('ca-app-pub-3940256099942544/'));
    assert.ok(mod.getActiveAdUnit('rewarded').startsWith('ca-app-pub-3940256099942544/'));
    assert.ok(mod.getActiveAdUnit('nativeAdvanced').startsWith('ca-app-pub-3940256099942544/'));
  });

  await test('Ad-Free pass grants, revokes, and rejects clock rollback or >24h tampering', () => {
    mod.revokeAdFreePass();
    assert.equal(mod.hasActiveAdFreePass(), false);
    mod.grantTemporaryAdFreePass(60_000);
    assert.equal(mod.hasActiveAdFreePass(), true);

    // Reject artificially extended (>24h) expiry window
    mod.setSecureJson('divya_jaap_ad_free_pass', {
      grantedAt: Date.now(),
      expiresAt: Date.now() + 72 * 60 * 60 * 1000
    });
    assert.equal(mod.hasActiveAdFreePass(), false);

    // Reject clock rollback (grantedAt in future)
    mod.setSecureJson('divya_jaap_ad_free_pass', {
      grantedAt: Date.now() + 120_000,
      expiresAt: Date.now() + 300_000
    });
    assert.equal(mod.hasActiveAdFreePass(), false);

    mod.revokeAdFreePass();
  });

  await test('Razorpay entitlement token rejects cross-product substitution and malformed tokens', () => {
    const validPayload = Buffer.from(JSON.stringify({ productId: 'kundali_19', verifiedAt: Date.now() })).toString('base64');
    mod.saveVerifiedEntitlementToken('kundali_19', `${validPayload}.abcdef0123456789abcdef0123456789`);
    assert.equal(mod.hasVerifiedEntitlementToken('kundali_19'), true);

    // Copy kundali_19 token into kundali_197 slot -> must be rejected
    mod.saveVerifiedEntitlementToken('kundali_197', `${validPayload}.abcdef0123456789abcdef0123456789`);
    assert.equal(mod.hasVerifiedEntitlementToken('kundali_197'), false);

    // Malformed token -> must be rejected
    mod.saveVerifiedEntitlementToken('anka_19', 'not-a-valid-token');
    assert.equal(mod.hasVerifiedEntitlementToken('anka_19'), false);
  });

  await test('CloudScriptureLoader recovers corrupted cache, deduplicates concurrent fetches, and falls back offline', async () => {
    localStorage.setItem('aastha_cloud_scripture_v3_test_book_ch_1', '{corrupted_json');
    assert.equal(mod.cloudScriptureLoader.getCachedChapter('test_book', 1), null);
    assert.equal(localStorage.getItem('aastha_cloud_scripture_v3_test_book_ch_1'), null);

    let fetchCount = 0;
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      if (String(url).includes('/data/scriptures/dedup_book/')) {
        fetchCount += 1;
        await new Promise((r) => setTimeout(r, 20));
        return new Response(JSON.stringify({
          chapterNumber: 1,
          title: 'Ch 1',
          sections: [{ id: 's1', title: 'V1', content: 'Om' }]
        }), { status: 200 });
      }
      return new Response('Not Found', { status: 404 });
    };

    try {
      const [a, b, c] = await Promise.all([
        mod.cloudScriptureLoader.loadChapter('dedup_book', 1),
        mod.cloudScriptureLoader.loadChapter('dedup_book', 1),
        mod.cloudScriptureLoader.loadChapter('dedup_book', 1)
      ]);
      assert.equal(fetchCount, 1, 'Expected concurrent calls to share 1 in-flight fetch');
      assert.equal(a.sections.length, 1);
      assert.equal(b.sections[0].content, 'Om');
      assert.equal(c.title, 'Ch 1');

      // Offline / 404 fallback to bundledFallback
      const fallbackChapter = { chapterNumber: 2, title: 'Offline Ch 2', sections: [{ id: 's2', title: 'V2', content: 'Shanti' }] };
      const offlineRes = await mod.cloudScriptureLoader.loadChapter('missing_book', 2, fallbackChapter);
      assert.equal(offlineRes.title, 'Offline Ch 2');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('Cloudflare Worker Razorpay verify-payment rejects invalid signatures, bad IDs, and replays', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const kvMap = new Map();
    const env = {
      RAZORPAY_KEY_ID: 'rzp_test_key_123456',
      RAZORPAY_KEY_SECRET: 'rzp_test_secret_123456',
      APP_HMAC_SECRET: 'app_hmac_secret_abcdef',
      RAZORPAY_WEBHOOK_SECRET: 'whsec_test_123456',
      PAYMENT_KV: {
        get: async (k) => kvMap.get(k) ?? null,
        put: async (k, v) => kvMap.set(k, v)
      }
    };

    // Fail-closed: /api/verify-integrity rejects unattested client JSON -> 501
    const intRes = await worker.fetch(new Request('https://edge.test/api/verify-integrity', {
      method: 'POST',
      body: JSON.stringify({ packageName: 'com.divyajaap.app', certSha256: 'ca956435690a9d1542626aba8ff86e4b9a1537ea0bdc31b7d36fe90d57b47e2f' })
    }), env);
    assert.equal(intRes.status, 501);

    // Invalid ID format -> 400
    const badRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ razorpay_order_id: 'bad', razorpay_payment_id: 'pay_123', razorpay_signature: 'a'.repeat(64), productId: 'kundali_19' })
    }), env);
    assert.equal(badRes.status, 400);

    // Invalid signature -> 403
    const forgedRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ razorpay_order_id: 'order_123', razorpay_payment_id: 'pay_123', razorpay_signature: '0'.repeat(64), productId: 'kundali_19' })
    }), env);
    assert.equal(forgedRes.status, 403);

    const crypto = await import('node:crypto');
    const validSig = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update('order_123|pay_123').digest('hex');

    // Fail-closed: missing RAZORPAY_KEY_ID -> 503 (never skips API verification)
    const noKeyIdRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ razorpay_order_id: 'order_123', razorpay_payment_id: 'pay_123', razorpay_signature: validSig, productId: 'kundali_19' })
    }), { ...env, RAZORPAY_KEY_ID: undefined });
    assert.equal(noKeyIdRes.status, 503);

    // Mock Razorpay API responses for captured payment verification
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s.includes('/v1/payments/')) {
        return new Response(JSON.stringify({ id: 'pay_123', order_id: 'order_123', status: 'captured', currency: 'INR', amount: 1900 }), { status: 200 });
      }
      if (s.includes('/v1/orders/')) {
        return new Response(JSON.stringify({ id: 'order_123', amount: 1900, notes: { productId: 'kundali_19' } }), { status: 200 });
      }
      return origFetch(url);
    };

    let okJson;
    try {
      // Fail-closed: missing PAYMENT_KV -> 503
      const noKvRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id: 'order_123', razorpay_payment_id: 'pay_123', razorpay_signature: validSig, productId: 'kundali_19' })
      }), { ...env, PAYMENT_KV: undefined });
      assert.equal(noKvRes.status, 503);

      // Valid HMAC-SHA256 signature + captured API + KV -> 200 + entitlementToken
      const okRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id: 'order_123', razorpay_payment_id: 'pay_123', razorpay_signature: validSig, productId: 'kundali_19' })
      }), env);
      assert.equal(okRes.status, 200);
      okJson = await okRes.json();
      assert.equal(okJson.verified, true);
      assert.ok(okJson.entitlementToken.includes('.'));

      // Replay with same paymentId -> 409
      const replayRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id: 'order_123', razorpay_payment_id: 'pay_123', razorpay_signature: validSig, productId: 'kundali_19' })
      }), env);
      assert.equal(replayRes.status, 409);
    } finally {
      globalThis.fetch = origFetch;
    }

    // Invalid webhook signature -> 403
    const whRes = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'X-Razorpay-Signature': 'f'.repeat(64) },
      body: JSON.stringify({ event: 'payment.captured' })
    }), env);
    assert.equal(whRes.status, 403);

    // Server-side verify-entitlement: valid token -> 200, tampered -> 403, wrong product -> 403
    const entOk = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: okJson.entitlementToken })
    }), env);
    assert.equal(entOk.status, 200);
    assert.equal((await entOk.json()).verified, true);

    const entTampered = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: okJson.entitlementToken.slice(0, -4) + '0000' })
    }), env);
    assert.equal(entTampered.status, 403);

    const entCross = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      body: JSON.stringify({ productId: 'kundali_197', entitlementToken: okJson.entitlementToken })
    }), env);
    assert.equal(entCross.status, 403);
  });

  await test('Kundli astronomical reference check (J2000.0 New Delhi & 1995-05-15 Varanasi)', () => {
    const k2000 = mod.generateOfflineKundali('J2000', '2000-01-01', '12:00', 'New Delhi');
    const sun2000 = k2000.planets.find((p) => p.name === 'Sun');
    const moon2000 = k2000.planets.find((p) => p.name === 'Moon');
    const ayanamsaDiffArcMin = Math.abs(k2000.ayanamsaDegree - 23.857) * 60;
    const sunSidereal2000 = sun2000.signIndex * 30 + sun2000.degree;
    const sunDiffArcMin = Math.abs(sunSidereal2000 - 256.40) * 60;
    assert.ok(ayanamsaDiffArcMin < 5.0, `Lahiri Ayanamsa J2000 diff too large: ${ayanamsaDiffArcMin.toFixed(2)}'`);
    assert.ok(sunDiffArcMin < 10.0, `Sun sidereal J2000 diff too large: ${sunDiffArcMin.toFixed(2)}'`);
    console.log(
      `  BENCHMARK J2000 (2000-01-01 12:00 IST Delhi): Ayanamsa=${k2000.ayanamsaDegree.toFixed(4)}° (diff=${ayanamsaDiffArcMin.toFixed(2)}'), Sun=${sunSidereal2000.toFixed(2)}° (diff=${sunDiffArcMin.toFixed(2)}'), Moon=${moon2000.signName} ${moon2000.degree}°, Lagna=${k2000.lagnaSign} ${k2000.lagnaDegree}°`
    );

    const k1995 = mod.generateOfflineKundali('Ref1995', '1995-05-15', '06:00', 'वाराणसी');
    console.log(
      `  BENCHMARK 1995 (1995-05-15 06:00 IST Varanasi): Ayanamsa=${k1995.ayanamsaDegree.toFixed(4)}°, Lagna=${k1995.lagnaSign} ${k1995.lagnaDegree}°, Moon=${k1995.moonSign}, Nakshatra=${k1995.nakshatra} (Charan ${k1995.charan})`
    );
  });

  await test('AdMob UMP consent state machine handles REQUIRED -> OBTAINED, refusal, and error fallback', async () => {
    let formShown = false;
    const obtained = await mod.resolveUmpConsent({
      requestConsentInfo: async () => ({
        status: 'REQUIRED',
        isConsentFormAvailable: true,
        canRequestAds: false,
        privacyOptionsRequirementStatus: 'REQUIRED'
      }),
      showConsentForm: async () => {
        formShown = true;
        return {
          status: 'OBTAINED',
          isConsentFormAvailable: true,
          canRequestAds: true,
          privacyOptionsRequirementStatus: 'REQUIRED'
        };
      },
      showPrivacyOptionsForm: async () => {}
    });
    assert.equal(formShown, true);
    assert.equal(obtained.canRequestAds, true);
    assert.equal(obtained.privacyOptionsRequired, true);

    const refused = await mod.resolveUmpConsent({
      requestConsentInfo: async () => ({
        status: 'REQUIRED',
        isConsentFormAvailable: true,
        canRequestAds: false,
        privacyOptionsRequirementStatus: 'REQUIRED'
      }),
      showConsentForm: async () => ({
        status: 'OBTAINED',
        isConsentFormAvailable: true,
        canRequestAds: false,
        privacyOptionsRequirementStatus: 'REQUIRED'
      }),
      showPrivacyOptionsForm: async () => {}
    });
    assert.equal(refused.canRequestAds, false);
    assert.equal(refused.privacyOptionsRequired, true);

    const offlineErr = await mod.resolveUmpConsent({
      requestConsentInfo: async () => {
        throw new Error('Network offline');
      },
      showConsentForm: async () => {
        throw new Error('Should not be called');
      },
      showPrivacyOptionsForm: async () => {}
    });
    assert.equal(offlineErr.canRequestAds, false);
    assert.equal(offlineErr.consentInfo, null);
  });

  await test('StartupCoordinator keeps ad failures independent from READY and detects offline/backend failures', async () => {
    // Online + healthy backend + failing ad => READY & AD_UNAVAILABLE
    const readySnap = await mod.runStartupSequence({
      healthDeps: {
        isDeviceConnected: async () => true,
        fetchFn: async () =>
          new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { 'content-type': 'application/json' }
          })
      },
      showAdFn: async () => {
        throw new Error('No fill');
      },
      adTimeoutMs: 200
    });
    assert.equal(readySnap.connectivity, 'READY');
    assert.equal(readySnap.backendReachable, true);
    assert.equal(readySnap.ad, 'AD_UNAVAILABLE');

    // Device online + hanging ad => times out cleanly without blocking READY
    const timeoutSnap = await mod.runStartupSequence({
      healthDeps: {
        isDeviceConnected: async () => true,
        fetchFn: async () =>
          new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { 'content-type': 'application/json' }
          })
      },
      showAdFn: () => new Promise(() => {}),
      adTimeoutMs: 50
    });
    assert.equal(timeoutSnap.connectivity, 'READY');
    assert.equal(timeoutSnap.ad, 'AD_UNAVAILABLE');

    // Device offline => NO_CONNECTION
    const offlineSnap = await mod.runStartupSequence({
      healthDeps: { isDeviceConnected: async () => false }
    });
    assert.equal(offlineSnap.connectivity, 'NO_CONNECTION');
    assert.equal(offlineSnap.errorReason, 'DEVICE_OFFLINE');

    // Device connected but backend returns 500 => NO_CONNECTION
    const badBackend = await mod.checkHybridConnectivity({
      isDeviceConnected: async () => true,
      fetchFn: async () => new Response('fail', { status: 500 })
    });
    assert.equal(badBackend.backendReachable, false);
    assert.equal(badBackend.reason, 'HTTP_500');
  });

  await test('AdBrain enforces STRICT_NO_ADS zones, 180s (3m) cooldown, and 4/session cap', () => {
    const brain = new mod.AdBrain();
    assert.equal(brain.canShowInterstitial('active_jaap_counter').allowed, false);
    assert.equal(brain.canShowInterstitial('audio_aarti_playback').allowed, false);
    assert.equal(brain.canShowInterstitial('payment_checkout').allowed, false);
    assert.equal(brain.canShowInterstitial('home_bottom', { hasAdFreePass: true }).allowed, false);
    assert.equal(brain.canShowInterstitial('home_bottom', { now: 1000 }).allowed, true);
    brain.recordInterstitialShown(1000);
    assert.equal(brain.canShowInterstitial('home_bottom', { now: 125_000 }).reason, 'cooldown_active');
    assert.equal(brain.canShowInterstitial('home_bottom', { now: 185_000 }).allowed, true);
    brain.recordInterstitialShown(185_000);
    brain.recordInterstitialShown(370_000);
    brain.recordInterstitialShown(555_000);
    assert.equal(brain.canShowInterstitial('home_bottom', { now: 800_000 }).reason, 'session_cap_reached');
  });

  await test('Worker enforces exact CORS allowlisting and rejects untrusted origins', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const evilRes = await worker.fetch(new Request('https://edge.test/api/config', {
      method: 'GET',
      headers: { Origin: 'https://evil.example' }
    }), { APP_VERSION: '2.6.0' });
    assert.equal(evilRes.headers.get('Access-Control-Allow-Origin'), null);

    const capRes = await worker.fetch(new Request('https://edge.test/api/config', {
      method: 'GET',
      headers: { Origin: 'capacitor://localhost' }
    }), { APP_VERSION: '2.6.0' });
    assert.equal(capRes.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost');
  });

  await test('Worker processes refund.processed webhook idempotently and revokes entitlement token', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const crypto = await import('node:crypto');
    const kvMap = new Map();
    const env = {
      RAZORPAY_KEY_ID: 'rzp_test_key_123456',
      RAZORPAY_KEY_SECRET: 'rzp_test_secret_123456',
      APP_HMAC_SECRET: 'app_hmac_secret_abcdef',
      RAZORPAY_WEBHOOK_SECRET: 'whsec_test_123456',
      PAYMENT_KV: {
        get: async (k) => kvMap.get(k) ?? null,
        put: async (k, v) => kvMap.set(k, v)
      }
    };

    const sig = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update('order_ref1|pay_ref1').digest('hex');
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s.includes('/v1/payments/')) {
        return new Response(JSON.stringify({ id: 'pay_ref1', order_id: 'order_ref1', status: 'captured', currency: 'INR', amount: 1900 }), { status: 200 });
      }
      if (s.includes('/v1/orders/')) {
        return new Response(JSON.stringify({ id: 'order_ref1', amount: 1900, notes: { productId: 'kundali_19' } }), { status: 200 });
      }
      return origFetch(url);
    };
    let token;
    try {
      const ok = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id: 'order_ref1', razorpay_payment_id: 'pay_ref1', razorpay_signature: sig, productId: 'kundali_19' })
      }), env);
      token = (await ok.json()).entitlementToken;
    } finally {
      globalThis.fetch = origFetch;
    }

    const whBody = JSON.stringify({ event: 'refund.processed', payload: { payment: { entity: { id: 'pay_ref1', order_id: 'order_ref1' } }, refund: { entity: { id: 'rfnd_1', payment_id: 'pay_ref1' } } } });
    const whSig = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(whBody).digest('hex');
    const wh1 = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'X-Razorpay-Signature': whSig, 'X-Razorpay-Event-Id': 'evt_rfnd_1' },
      body: whBody
    }), env);
    assert.equal(wh1.status, 200);
    const wh2 = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'X-Razorpay-Signature': whSig, 'X-Razorpay-Event-Id': 'evt_rfnd_1' },
      body: whBody
    }), env);
    assert.equal((await wh2.json()).duplicate, true);

    const revoked = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: token })
    }), env);
    assert.equal(revoked.status, 403);
    assert.equal((await revoked.json()).error, 'ENTITLEMENT_REVOKED_BY_REFUND');
  });

  await test('Worker rejects amount/currency mismatch and product substitution', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const crypto = await import('node:crypto');
    const kvMap = new Map();
    const env = {
      RAZORPAY_KEY_ID: 'rzp_test_key_123456',
      RAZORPAY_KEY_SECRET: 'rzp_test_secret_123456',
      APP_HMAC_SECRET: 'app_hmac_secret_abcdef',
      PAYMENT_KV: {
        get: async (k) => kvMap.get(k) ?? null,
        put: async (k, v) => kvMap.set(k, v)
      }
    };
    const sig = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update('order_mm|pay_mm').digest('hex');
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s.includes('/v1/payments/')) {
        return new Response(JSON.stringify({ id: 'pay_mm', order_id: 'order_mm', status: 'captured', currency: 'INR', amount: 100 }), { status: 200 });
      }
      if (s.includes('/v1/orders/')) {
        return new Response(JSON.stringify({ id: 'order_mm', amount: 100, notes: { productId: 'ebook_dakshina_1' } }), { status: 200 });
      }
      return origFetch(url);
    };
    try {
      const res = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id: 'order_mm', razorpay_payment_id: 'pay_mm', razorpay_signature: sig, productId: 'kundali_197' })
      }), env);
      assert.equal(res.status, 403);
      assert.equal((await res.json()).error, 'PAYMENT_AMOUNT_OR_PRODUCT_MISMATCH');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('CloudScriptureLoader rejects path traversal IDs before network', async () => {
    let called = false;
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => { called = true; return new Response('nope', { status: 404 }); };
    try {
      await assert.rejects(() => mod.cloudScriptureLoader.loadChapter('../etc/passwd', 1));
      assert.equal(called, false);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('CloudImageLoader blocks insecure http:// and URL-encoded traversal', async () => {
    assert.equal(await mod.loadCachedDarshanImage('http://evil.example/a.png'), '');
    assert.equal(await mod.loadCachedDarshanImage('/images/%2e%2e/secret.png'), '');
    assert.equal(await mod.loadCachedDarshanImage('/images/%252e%252e/secret.png'), '');
    assert.equal(await mod.loadCachedDarshanImage('/images/../secret.png'), '');
  });

  await test('Worker rejects expired entitlement tokens with 403 TOKEN_EXPIRED', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const crypto = await import('node:crypto');
    const secret = 'app_hmac_secret_exp_test';
    const payload = Buffer.from(JSON.stringify({
      productId: 'kundali_19',
      orderId: 'order_exp',
      paymentId: 'pay_exp',
      verifiedAt: Date.now() - 200_000,
      exp: Date.now() - 1_000
    })).toString('base64');
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const res = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: `${payload}.${sig}` })
    }), { APP_HMAC_SECRET: secret });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, 'TOKEN_EXPIRED');
  });

  await test('Worker records payment.failed webhook safely without revoking or granting entitlements', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const crypto = await import('node:crypto');
    const kvMap = new Map();
    const env = {
      RAZORPAY_WEBHOOK_SECRET: 'whsec_fail_test',
      PAYMENT_KV: {
        get: async (k) => kvMap.get(k) ?? null,
        put: async (k, v) => kvMap.set(k, v)
      }
    };
    const body = JSON.stringify({ event: 'payment.failed', payload: { payment: { entity: { id: 'pay_f1', order_id: 'order_f1' } } } });
    const sig = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex');
    const res = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'X-Razorpay-Signature': sig, 'X-Razorpay-Event-Id': 'evt_f1' },
      body
    }), env);
    assert.equal(res.status, 200);
    const saved = JSON.parse(kvMap.get('order:order_f1'));
    assert.equal(saved.status, 'failed');
    assert.equal(kvMap.get('revoked:order_f1'), undefined);
  });

  await test('Domain regressions: AnkaJyotish digit 0 is neutral and DailySolution exposes todayNakshatraHi', () => {
    const last4 = mod.analyzeLast4Digits('0000');
    assert.equal(last4.positions[0].rulingPlanet.planetHi, 'शून्य (अनंत ऊर्जा)');
    const daily = mod.getUserDailySolution({ name: 'Test', dob: '1995-05-15', birthTime: '06:00', birthPlace: 'Varanasi' });
    assert.ok(daily.todayNakshatraHi && daily.todayNakshatraHi.includes('नक्षत्र'));
  });

  await test('Scripture manifest and version JSON remain in sync with SHA-256 checksum', async () => {
    const crypto = await import('node:crypto');
    const manifestText = fs.readFileSync(path.resolve('public/data/content-manifest.json'), 'utf8');
    const versionObj = JSON.parse(fs.readFileSync(path.resolve('public/data/content-version.json'), 'utf8'));
    const actualSha = crypto.createHash('sha256').update(Buffer.from(manifestText, 'utf8')).digest('hex');
    assert.equal(actualSha, versionObj.manifestSha256);
    const manifestObj = JSON.parse(manifestText);
    assert.equal(versionObj.totalBooks, manifestObj.summary.totalBooks);
    assert.equal(versionObj.totalChapterFiles, manifestObj.summary.totalChapterFiles);
    assert.ok(versionObj.totalBooks >= 76);
    assert.ok(versionObj.totalChapterFiles >= 475);
  });

  await test('Reader refreshes cached and bundled chapters, keeps last good text on corruption', async () => {
    const oldFetch = globalThis.fetch;
    const previous = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    const chapter = title => JSON.stringify({title, sections:[{content:title}]});
    let raw = chapter('initial'), bad = false, requests = 0;
    const book = 'sync_test';
    try {
      globalThis.fetch = async url => {
        const index = JSON.stringify({schemaVersion:1,summary:{totalBooks:1,totalChapterFiles:1},
          books:[{contentId:book,title:book,chapterCount:1,chapters:[{chapterNum:1,sha256:await mod.sha256Hex(raw),status:'available'}]}]});
        if (url.endsWith('content-version.json')) {
          requests++;
          return Response.json({totalBooks:1,totalChapterFiles:1,manifestSha256:await mod.sha256Hex(index)});
        }
        if (url.endsWith('content-manifest.json')) return new Response(index);
        if (url.startsWith('/')) return new Response(chapter('initial'));
        return new Response(bad ? 'corrupt' : raw);
      };
      const load = () => mod.cloudScriptureLoader.loadChapter(book,1);
      await mod.refreshManifestIfStale(true);
      assert.equal((await load()).title,'initial');
      await mod.refreshManifestIfStale();
      assert.equal(requests,1);
      raw = chapter('updated');
      await mod.refreshManifestIfStale(true);
      assert.equal((await load()).title,'updated');
      raw = chapter('newest');
      bad = true;
      await mod.refreshManifestIfStale(true);
      assert.equal((await load()).title,'updated');
      bad = false;
      assert.equal((await load()).title,'newest');
    } finally {
      globalThis.fetch = oldFetch;
      if (previous) Object.defineProperty(navigator,'onLine',previous);
      else delete navigator.onLine;
    }
  });

  await test('Worker rejects untrusted Origin and invalid targetLang on /api/translate', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const evilOriginRes = await worker.fetch(new Request('https://edge.test/api/translate', {
      method: 'POST',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'नमस्ते', targetLang: 'en' })
    }), {});
    assert.equal(evilOriginRes.status, 403);
    assert.equal((await evilOriginRes.json()).error, 'ORIGIN_NOT_ALLOWED');

    const badLangRes = await worker.fetch(new Request('https://edge.test/api/translate', {
      method: 'POST',
      headers: { Origin: 'capacitor://localhost', 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'नमस्ते', targetLang: 'en&foo=bar' })
    }), {});
    assert.equal(badLangRes.status, 400);
    assert.equal((await badLangRes.json()).error, 'INVALID_TARGET_LANG');
  });

  await test('Paid flags cannot trigger inference or upstream requests on the free-only Worker', async () => {
    const {default: worker} = await import('../backend/src/worker.js');
    const original = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; throw new Error('unexpected network'); };
    try {
      const env = {
        FREE_ONLY_MODE: 'true', ALLOW_PAID_API: 'true',
        ENABLE_WORKERS_AI_INFERENCE: 'true', AI_DAILY_MAX_REQUESTS: '500',
        AI: { run: async () => { calls++; } }
      };
      const response = await worker.fetch(new Request('https://edge.test/api/translate', {
        method: 'POST', headers: {Origin:'capacitor://localhost','Content-Type':'application/json'},
        body: JSON.stringify({text:'परीक्षण',sourceLang:'hi',targetLang:'en'})
      }), env);
      assert.equal(response.status, 403);
      assert.equal((await response.json()).error, 'PAID_API_FORBIDDEN');
      assert.equal(calls, 0);
    } finally { globalThis.fetch = original; }
  });

  await test('Android configuration locks package com.divyajaap.app, official brand, and TEST AdMob ID', () => {
    const stringsXml = fs.readFileSync(path.resolve('android/app/src/main/res/values/strings.xml'), 'utf8');
    const manifestXml = fs.readFileSync(path.resolve('android/app/src/main/AndroidManifest.xml'), 'utf8');
    const buildGradle = fs.readFileSync(path.resolve('android/app/build.gradle'), 'utf8');
    assert.ok(stringsXml.includes('आस्था : पूजा जाप'));
    assert.ok(stringsXml.includes('com.aasthapujajaap.app'));
    assert.ok(manifestXml.includes('${admobAppId}'));
    assert.ok(buildGradle.includes('ca-app-pub-3940256099942544~3347511713'));
  });

  await test('Batch 01: English weekday, zodiac, ascendant, planet, and deity localization', () => {
    assert.equal(mod.getLocalizedWeekday('मंगलवार', 'Tuesday', true), 'Tuesday');
    assert.equal(mod.getLocalizedWeekday('मंगलवार', undefined, true), 'Tuesday');
    assert.equal(mod.getLocalizedWeekday('मंगलवार', 'Tuesday', false), 'मंगलवार');

    assert.equal(mod.getLocalizedRashiName('मकर (Capricorn)', true), 'Capricorn');
    assert.equal(mod.getLocalizedRashiName('कन्या', true), 'Virgo');
    assert.equal(mod.getLocalizedRashiName('मकर', false), 'मकर');

    assert.equal(mod.getLocalizedLagnaName('वृषभ लग्न', true), 'Taurus Ascendant');
    assert.equal(mod.getLocalizedLagnaName('Taurus लग्न', true), 'Taurus Ascendant');
    assert.equal(mod.getLocalizedLagnaName('वृषभ लग्न', false), 'वृषभ लग्न');

    assert.equal(mod.getLocalizedPlanetName('शनि देव', true), 'Saturn');
    assert.equal(mod.getLocalizedPlanetName('बृहस्पति', true), 'Jupiter');

    assert.equal(mod.getLocalizedDeityName('hanuman', 'श्री हनुमान जी', undefined, true), 'Lord Hanuman');
    assert.equal(mod.getLocalizedDeityName('shiva', 'श्री शिव जी', undefined, true), 'Lord Shiva');
    assert.equal(mod.getLocalizedDeityName('hanuman', 'श्री हनुमान जी', undefined, false), 'श्री हनुमान जी');
    assert.equal(Object.keys(mod.DEITY_EN_NAMES).length, 13);
  });

  await test('Batch 01: Navatara, color, date, and time range localization without malformed Hinglish', () => {
    assert.equal(
      mod.getLocalizedNavataraName('परम मित्र तारा (Param Mitra Tara)', true),
      'Param Mitra Tara (Best Friend Star)'
    );
    assert.equal(mod.getLocalizedNavataraName('परम मित्र तारा', false), 'परम मित्र तारा');

    const enColor = mod.getLocalizedColorText('गहरा नीला, स्लेटी व जामुनी (मकर रक्षा रंग)', true);
    assert.equal(enColor, 'Deep Blue, Slate & Purple (Capricorn Protection Color)');
    assert.ok(!enColor.includes('gGreen'));
    assert.ok(!enColor.includes('sletee'));
    assert.ok(!enColor.includes('raksha rng'));

    assert.equal(mod.getLocalizedColorText('गहरा हरा', true), 'Forest Green');
    assert.equal(mod.getLocalizedColorText('नीला', false), 'नीला');

    assert.equal(
      mod.getLocalizedTimeRange('11:52 - 12:42 • 04:45 - 06:00 PM', true),
      '11:52 - 12:42 • 04:45 - 06:00 PM'
    );
    assert.equal(
      mod.getLocalizedTimeRange('03:00 - 04:30 (अति सतर्कता)', true),
      '03:00 - 04:30 (High Caution)'
    );
    assert.equal(
      mod.getLocalizedTimeRange('10:30 - 11:55 (लाभ वेला)', true),
      '10:30 - 11:55 (Labh Vela)'
    );

    assert.equal(mod.getLocalizedGuidanceDate('22 दिसंबर 2026', true), '22 December 2026');
    assert.equal(mod.getLocalizedGuidanceDate('22 दिसंबर 2026', false), '22 दिसंबर 2026');
  });

  await test('Batch 01: Missing/undefined safety, verdict summary, and indicScriptEngine regression', () => {
    assert.equal(mod.getLocalizedWeekday(undefined, undefined, true), '');
    assert.equal(mod.getLocalizedRashiName(undefined, true), '');
    assert.equal(mod.getLocalizedLagnaName('', true), '');
    assert.equal(mod.getLocalizedNavataraName(undefined, true), '');
    assert.equal(mod.getLocalizedColorText(undefined, true), '');
    assert.equal(mod.getLocalizedTimeRange(undefined, true), '');
    assert.equal(mod.getLocalizedGuidanceDate(undefined, true), '');

    assert.equal(
      mod.getLocalizedVerdictSummary('परम मित्र तारा', 94, true, 'fallback'),
      'Param Mitra Tara (Best Friend Star): Highly auspicious & supportive day'
    );
    assert.equal(
      mod.getLocalizedVerdictSummary('विपत तारा', 81, true, 'fallback'),
      'Vipat Tara (Caution Star): Day for patience, calm focus & steady routine'
    );

    const translitColor = mod.transliterateDevanagariForAppLang('गहरा हरा', 'en');
    assert.ok(!translitColor.includes('gGreen'), `Unexpected gGreen in: ${translitColor}`);
    const translitAshwet = mod.transliterateDevanagariForAppLang('अश्वेत', 'en');
    assert.ok(!translitAshwet.includes('aWhite'), `Unexpected aWhite in: ${translitAshwet}`);
  });

  await test('Batch 02: AdMob banner reserved height calculation and fail-safe reset', () => {
    assert.equal(mod.computeBannerReservedHeight(56, true), 56);
    assert.equal(mod.computeBannerReservedHeight(62.4, true), 62);
    assert.equal(mod.computeBannerReservedHeight(56, false), 0);
    assert.equal(mod.computeBannerReservedHeight(0, true), 0);
    assert.equal(mod.computeBannerReservedHeight(-20, true), 0);
    assert.equal(mod.computeBannerReservedHeight(Number.NaN, true), 0);
    assert.equal(mod.computeBannerReservedHeight(240, true), 120);
  });

  await test('Batch 02: Complete English AajKaDin narratives contain zero malformed Hinglish', () => {
    const health = mod.getLocalizedHealthSummary(false, '', true, 'हिन्दी स्वास्थ्य');
    const career = mod.getLocalizedCareerSummary(false, 1, 6, '11:52 - 12:42', true, 'कार्यक्षेत्र में धैर्य...');
    const forecast = mod.getLocalizedForecastSummary(true, 'Pranay', 'Capricorn', 'Taurus Ascendant', 2, 7, 81, 'Tuesday', '03:00 - 04:30 (High Caution)', true, 'हिन्दी राशिफल');
    const disha = mod.getLocalizedDishaShool('उत्तर दिशा', true);
    const remedy = mod.getLocalizedDishaShoolRemedy('गुड़ अथवा धनिया खाकर निकलें।', true);
    const charity = mod.getLocalizedCharity(true, 'मसूर दाल', 'Tuesday', true);
    const palm = mod.getLocalizedMagicPalm('बाईं हथेली', 'procedure', 'effect', true);
    const todos = mod.getLocalizedWhatToDo(true, 'Red & Saffron', '11:52 - 12:42', true, []);
    const avoids = mod.getLocalizedWhatToAvoid('03:00 - 04:30 (High Caution)', 'North Direction', true, []);

    const joined = [health, career, forecast, disha, remedy, charity, palm.hand, palm.procedure, palm.effect, ...todos.map(t => t.title + ' ' + t.description), ...avoids.map(a => a.title + ' ' + a.reason)].join(' ');
    assert.ok(!/karyakshetr|dhairy|aapakee|mngalavar|sletee|raksha rng|gGreen/i.test(joined), `Unexpected Hinglish in: ${joined}`);
    assert.equal(disha, 'North Direction');
    assert.equal(palm.hand, 'Left Palm');
    assert.equal(todos.length, 3);
    assert.equal(avoids.length, 3);
    assert.equal(mod.getLocalizedHealthSummary(false, '', false, 'हिन्दी'), 'हिन्दी');
  });

  await test('Batch 02: All 27 Nakshatras and expanded colors/times localize cleanly', () => {
    assert.equal(Object.keys(mod.NAKSHATRA_HI_TO_EN).length, 27);
    assert.equal(mod.getLocalizedNakshatraName('श्रवण नक्षत्र (चरण 2)', true), 'Shravana (Pada 2)');
    assert.equal(mod.getLocalizedNakshatraName('श्रवण नक्षत्र', false), 'श्रवण नक्षत्र');
    assert.equal(mod.getLocalizedColorText('भगवा व पीली', true), 'Saffron & Yellow');
    assert.equal(mod.getLocalizedColorText('नीली, काली व सफ़ेद', true), 'Blue, Black & White');
    assert.equal(mod.getLocalizedTimeRange('प्रातः 06:00 से 08:30', true), 'Morning 06:00 to 08:30');
  });

  await test('Master: NaamRashi Hindi ब maps to Aries and Worker CORS covers Razorpay error responses', async () => {
    const hiB = mod.getNaamRashiFromName('बबलू');
    assert.ok(hiB && hiB.rashiEn === 'Aries', `Expected Aries for बबलू, got: ${JSON.stringify(hiB)}`);

    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const res = await worker.fetch(new Request('https://edge.test/api/razorpay/create-order', {
      method: 'POST',
      headers: { Origin: 'capacitor://localhost', 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'invalid_sku' })
    }), { RAZORPAY_KEY_ID: 'rzp_test_123', RAZORPAY_KEY_SECRET: 'secret_123' });
    assert.equal(res.status, 400);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost');
  });

  await test('Final Fix: Unpersonalized DailySolution avoids fake moolank/bhagyank and AnkaJyotish rejects invalid DOB', () => {
    const general = mod.getUserDailySolution({ name: 'साधक', isProfileSet: false, language: 'hi' });
    assert.equal(general.isPersonalized, false);
    const todoText = general.whatToDo.map((t) => `${t.title} ${t.description}`).join(' ');
    const avoidText = general.whatToAvoid.map((a) => `${a.title} ${a.reason}`).join(' ');
    assert.ok(!todoText.includes('आपकी जन्म तारा'), `Fake personalized claim found in whatToDo: ${todoText}`);
    assert.ok(!avoidText.includes('आपकी राशि व मूलांक'), `Fake personalized claim found in whatToAvoid: ${avoidText}`);

    // Impossible date 2020-02-31 must return 0 (invalid sentinel — never fake default 1)
    assert.equal(mod.calculateMoolank('2020-02-31'), 0);
    assert.equal(mod.calculateBhagyank('2020-02-31'), 0);
    // Valid date 1995-05-15 -> day 15 => 6, sum 1+9+9+5+0+5+1+5 = 35 => 8
    assert.equal(mod.calculateMoolank('1995-05-15'), 6);
    assert.equal(mod.calculateBhagyank('1995-05-15'), 8);
  });

  await test('CloudScriptureLoader normalizes flat Wikisource shlokas[] chapters into reader sections', async () => {
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (url) => {
        if (String(url).includes('content-version.json') || String(url).includes('content-manifest.json')) {
          return new Response('{}', { status: 404 });
        }
        return new Response(
          JSON.stringify({
            bookId: 'shiva_purana',
            chapterNum: 2,
            titleHi: 'शिव महापुराण — अध्याय 2',
            source: 'sa.wikisource.org',
            sourceLicense: 'CC-BY-SA-4.0',
            shlokas: [
              { shlokaNum: 1, sanskrit: 'ॐ नमः शिवाय॥', hindi: '', english: '' },
              { shlokaNum: 2, sanskrit: 'हर हर महादेव॥', hindi: '', english: '' }
            ]
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      };
      const ch = await mod.cloudScriptureLoader.loadChapter('shiva_purana', 2);
      assert.ok(ch && Array.isArray(ch.sections) && ch.sections.length === 1);
      assert.equal(ch.sections[0].verses.length, 2);
      assert.equal(ch.sections[0].verses[0].sanskrit, 'ॐ नमः शिवाय॥');
      assert.equal(ch.chapterIndex, 2);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('P0 Audit Fixes: Worker webhook CORS headers & zero scrape-garbage in garga/harivamsha', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const whRes = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { Origin: 'capacitor://localhost', 'Content-Type': 'application/json' },
      body: '{}'
    }), { RAZORPAY_WEBHOOK_SECRET: 'wh_secret_123' });
    assert.equal(whRes.status, 400);
    assert.equal(whRes.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost');

    const garga = fs.readFileSync(path.resolve('public/data/scriptures/garga_samhita/chapter_1.json'), 'utf8');
    const hari = fs.readFileSync(path.resolve('public/data/scriptures/harivamsha_purana/chapter_1.json'), 'utf8');
    assert.ok(!garga.includes('type=fulltext'), 'garga_samhita must not contain scrape garbage');
    assert.ok(!hari.includes('type=fulltext'), 'harivamsha_purana must not contain scrape garbage');
  });

  await test('Critical Fix 1: PDF HTML security blocks XSS, protocol-relative URLs & preserves Unicode', async () => {
    const secSrc = fs.readFileSync(path.resolve('src/utils/pdfHtmlSecurity.ts'), 'utf8');
    assert.ok(secSrc.includes('escapePdfHtml') && secSrc.includes('sanitizePdfImageSrc') && secSrc.includes('sanitizePdfFilename'));
    const tempOut = path.resolve('scripts/.tmp_pdf_sec.mjs');
    await build({
      entryPoints: ['src/utils/pdfHtmlSecurity.ts'],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: tempOut
    });
    try {
      const sec = await import(`file:///${tempOut.replace(/\\/g, '/')}`);
      assert.equal(sec.escapePdfHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
      assert.equal(sec.escapePdfHtml("राम's & ॐ"), 'राम&#39;s &amp; ॐ');
      assert.equal(sec.sanitizePdfImageSrc('//evil.com/x.png'), '');
      assert.equal(sec.sanitizePdfImageSrc('javascript:alert(1)'), '');
      assert.equal(sec.sanitizePdfImageSrc('data:image/svg+xml;base64,PHN2Zz4='), '');
      assert.equal(sec.sanitizePdfImageSrc('http://insecure.example/x.png'), '');
      assert.equal(sec.sanitizePdfImageSrc('/images/deities/real_hanuman.jpg'), '/images/deities/real_hanuman.jpg');
      assert.equal(sec.sanitizePdfImageSrc('data:image/png;base64,AAAA'), 'data:image/png;base64,AAAA');
      assert.equal(sec.sanitizePdfFilename('../../evil:name?.pdf'), 'evil_name_.pdf');
    } finally {
      if (fs.existsSync(tempOut)) fs.unlinkSync(tempOut);
    }
  });

  await test('Critical Fix 2: Worker webhook fails closed without PAYMENT_KV & scripture proxy catches errors with CORS', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const crypto = await import('node:crypto');
    const body = JSON.stringify({ event: 'refund.processed', payload: { refund: { entity: { id: 'rfnd_1', order_id: 'order_1' } } } });
    const sig = crypto.createHmac('sha256', 'wh_secret_123').update(body).digest('hex');
    const whRes = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { Origin: 'capacitor://localhost', 'Content-Type': 'application/json', 'X-Razorpay-Signature': sig },
      body
    }), { RAZORPAY_WEBHOOK_SECRET: 'wh_secret_123' });
    assert.equal(whRes.status, 503);
    assert.equal(whRes.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost');

    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => { throw new Error('network down'); };
    try {
      const scRes = await worker.fetch(new Request('https://edge.test/api/scripture?bookId=gita_complete&chapter=1', {
        method: 'GET',
        headers: { Origin: 'capacitor://localhost' }
      }), {});
      assert.equal(scRes.status, 502);
      assert.equal(scRes.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('Critical Fix 3: Palmistry PDF removes fabricated Kashi seal & escapes userName; native PDF plugins installed', async () => {
    const hrPdf = fs.readFileSync(path.resolve('src/utils/hastRekhaPdfEngine.ts'), 'utf8');
    const hrUi = fs.readFileSync(path.resolve('src/components/HastRekhaSection.tsx'), 'utf8');
    const ebPdf = fs.readFileSync(path.resolve('src/utils/ebookPdfGenerator.ts'), 'utf8');
    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
    assert.ok(!hrPdf.includes('काशी विश्वनाथ धाम, वाराणसी'), 'fabricated temple seal must be removed');
    assert.ok(!hrPdf.includes('डिजिटल वैदिक प्रमाण मुहर'), 'fabricated certification stamp must be removed');
    assert.ok(!hrPdf.includes('<strong>${userName}</strong>'), 'certificate userName must be escaped');
    assert.ok(!hrUi.includes('न्यूरल लेजर विश्लेषण'), 'unsupported neural laser claim must be removed');
    assert.ok(ebPdf.includes('escapePdfHtml(primaryText)') && ebPdf.includes('escapePdfHtml(book.titleHi)'));
    assert.ok(pkg.dependencies['@capacitor/filesystem'], '@capacitor/filesystem must be installed');
    assert.ok(pkg.dependencies['@capacitor/share'], '@capacitor/share must be installed');
  });

  await test('Final Qualification: AdMob race guard, global tab banner padding & official brand consistency', async () => {
    const admobSrc = fs.readFileSync(path.resolve('src/utils/admobService.ts'), 'utf8');
    assert.ok(admobSrc.includes('bannerEpoch') && admobSrc.includes('this.bannerVisible = false'), 'showBottomBanner must safely disable floating banner with bannerEpoch guard');
    for (const tabFile of [
      'src/components/MainLandingPage.tsx',
      'src/components/MantraSelectionPage.tsx',
      'src/components/SadhanaSetupPage.tsx',
      'src/components/SiddhiStatsPage.tsx',
      'src/components/MantraGuidePage.tsx'
    ]) {
      const content = fs.readFileSync(path.resolve(tabFile), 'utf8');
      assert.ok(content.includes('--admob-banner-height'), `${tabFile} must consume --admob-banner-height`);
    }
    for (const brandFile of [
      'src/components/RatnaGyanModal.tsx',
      'src/components/SacredYantraMahakoshModal.tsx',
      'src/utils/ebookPdfGenerator.ts'
    ]) {
      const content = fs.readFileSync(path.resolve(brandFile), 'utf8');
      assert.ok(!content.includes('आस्था पूजा व जाप') && !content.includes('आस्था पूजा जप'), `${brandFile} must use official brand आस्था : पूजा जाप`);
    }
  });

  await test('Enforcement 1: Durable Object atomic replay lock rejects concurrent duplicates & Play Integrity verifies verdicts', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const { PaymentReplayLock } = workerMod;
    const crypto = await import('node:crypto');

    // In-memory strongly consistent Durable Object storage simulation
    const doInstances = new Map();
    const PAYMENT_LOCK_DO = {
      idFromName: (name) => name,
      get: (id) => {
        if (!doInstances.has(id)) {
          const store = new Map();
          const state = {
            storage: {
              get: async (k) => store.get(k),
              put: async (k, v) => { store.set(k, v); }
            }
          };
          doInstances.set(id, new PaymentReplayLock(state));
        }
        return doInstances.get(id);
      }
    };

    const env = {
      RAZORPAY_KEY_ID: 'rzp_test_key',
      RAZORPAY_KEY_SECRET: 'rzp_test_secret',
      APP_HMAC_SECRET: 'hmac_test_secret_123456',
      PAYMENT_LOCK_DO
    };
    const orderId = 'order_DO_TEST_01';
    const paymentId = 'pay_DO_TEST_01';
    const productId = 'kundali_19';
    const rzpSig = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');

    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes('/payments/')) {
        return new Response(JSON.stringify({ id: paymentId, order_id: orderId, status: 'captured', currency: 'INR', amount: 1900 }), { status: 200 });
      }
      if (u.includes('/orders/')) {
        return new Response(JSON.stringify({ id: orderId, amount: 1900, notes: { productId } }), { status: 200 });
      }
      if (u.includes('playintegrity.googleapis.com')) {
        return new Response(JSON.stringify({
          tokenPayloadExternal: {
            requestDetails: { requestPackageName: 'com.divyajaap.app', nonce: 'n_123', timestampMillis: String(Date.now()) },
            appIntegrity: { appRecognitionVerdict: 'PLAY_RECOGNIZED' },
            deviceIntegrity: { deviceRecognitionVerdict: ['MEETS_DEVICE_INTEGRITY'] }
          }
        }), { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${u}`);
    };
    try {
      const makeReq = () => new Request('https://edge.test/api/razorpay/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: rzpSig,
          productId
        })
      });
      const [r1, r2] = await Promise.all([worker.fetch(makeReq(), env), worker.fetch(makeReq(), env)]);
      const statuses = [r1.status, r2.status].sort();
      assert.deepEqual(statuses, [200, 409], 'Concurrent duplicate verify must yield exactly one 200 and one 409');
      const okRes = r1.status === 200 ? r1 : r2;
      const okJson = await okRes.json();
      assert.equal(okJson.consistencyMode, 'durable_object_atomic');

      // Genuine Play Integrity mock test
      const piRes = await worker.fetch(new Request('https://edge.test/api/verify-integrity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integrityToken: 'mock_token', nonce: 'n_123', packageName: 'com.divyajaap.app' })
      }), { ...env, GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN: 'ya29.mock' });
      assert.equal(piRes.status, 200);
      const piJson = await piRes.json();
      assert.equal(piJson.verified, true);
      assert.equal(piJson.source, 'play_integrity');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await test('Enforcement 2: Zero scrape-garbage audio/wiki URLs remain in cleaned scripture chapters', async () => {
    const checks = [
      ['public/data/scriptures/valmiki_ramayana/chapter_6.json', 'sanskrit.github.io'],
      ['public/data/scriptures/ashtavakra_gita/chapter_1.json', 'mridulkirti.com'],
      ['public/data/scriptures/padma_purana/chapter_3.json', 'sa.wikisource.org/s/89a'],
      ['public/data/scriptures/vishnu_purana/chapter_2.json', 'puranastudy.freeoda.com'],
      ['public/data/scriptures/adhyatma_ramayana/chapter_1.json', '==प्रथमः सर्गः=='],
      ['public/data/scriptures/taittiriya_upanishad/chapter_1.json', '&nbsp;']
    ];
    for (const [file, bad] of checks) {
      const content = fs.readFileSync(path.resolve(file), 'utf8');
      assert.ok(!content.includes(bad), `${file} must not contain residue: ${bad}`);
    }
  });

  await test('Adversarial Closure: DO refund revocation, missing Play Integrity nonce, missing exp & backslash URL block', async () => {
    const workerMod = await import(`file:///${path.resolve('backend/src/worker.js').replace(/\\/g, '/')}`);
    const worker = workerMod.default;
    const { PaymentReplayLock } = workerMod;
    const crypto = await import('node:crypto');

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
      RAZORPAY_KEY_ID: 'rzp_test_key',
      RAZORPAY_KEY_SECRET: 'rzp_test_secret',
      RAZORPAY_WEBHOOK_SECRET: 'wh_sec_test',
      APP_HMAC_SECRET: 'hmac_test_secret_123456',
      PAYMENT_LOCK_DO
    };

    // 1. Refund webhook revokes via DO (even without PAYMENT_KV)
    const whBody = JSON.stringify({
      event: 'refund.processed',
      payload: { payment: { entity: { id: 'pay_r1', order_id: 'order_r1' } }, refund: { entity: { id: 'rfnd_r1' } } }
    });
    const whSig = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(whBody).digest('hex');
    const whRes = await worker.fetch(new Request('https://edge.test/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': whSig },
      body: whBody
    }), env);
    assert.equal(whRes.status, 200);

    // 2. verify-entitlement rejects revoked order via DO
    const payload = Buffer.from(JSON.stringify({ productId: 'kundali_19', orderId: 'order_r1', verifiedAt: Date.now(), exp: Date.now() + 60000 })).toString('base64');
    const tokSig = crypto.createHmac('sha256', env.APP_HMAC_SECRET).update(payload).digest('hex');
    const entRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: `${payload}.${tokSig}` })
    }), env);
    assert.equal(entRes.status, 403);
    assert.equal((await entRes.json()).error, 'ENTITLEMENT_REVOKED_BY_REFUND');

    // 3. verify-entitlement rejects missing exp
    const noExpPayload = Buffer.from(JSON.stringify({ productId: 'kundali_19', orderId: 'order_ok', verifiedAt: Date.now() })).toString('base64');
    const noExpSig = crypto.createHmac('sha256', env.APP_HMAC_SECRET).update(noExpPayload).digest('hex');
    const noExpRes = await worker.fetch(new Request('https://edge.test/api/razorpay/verify-entitlement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'kundali_19', entitlementToken: `${noExpPayload}.${noExpSig}` })
    }), env);
    assert.equal(noExpRes.status, 403);

    // 4. Play Integrity missing nonce MUST fail closed (403)
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({
      tokenPayloadExternal: {
        requestDetails: { requestPackageName: 'com.divyajaap.app', nonce: 'server_n', timestampMillis: String(Date.now()) },
        appIntegrity: { appRecognitionVerdict: 'PLAY_RECOGNIZED' },
        deviceIntegrity: { deviceRecognitionVerdict: ['MEETS_DEVICE_INTEGRITY'] }
      }
    }), { status: 200 });
    try {
      const piRes = await worker.fetch(new Request('https://edge.test/api/verify-integrity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integrityToken: 'tok', packageName: 'com.divyajaap.app' })
      }), { ...env, GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN: 'ya29.mock' });
      assert.equal(piRes.status, 403);
    } finally {
      globalThis.fetch = origFetch;
    }

    // 5. Backslash protocol-relative URL bypass blocked
    const tempSec = path.resolve('scripts/.tmp_sec_adv.mjs');
    await build({ entryPoints: ['src/utils/pdfHtmlSecurity.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tempSec });
    try {
      const sec = await import(`file:///${tempSec.replace(/\\/g, '/')}`);
      assert.equal(sec.sanitizePdfImageSrc('/\\evil.com/x.png'), '');
      assert.equal(sec.sanitizePdfImageSrc('https://evil.com\\x.png'), '');
    } finally {
      if (fs.existsSync(tempSec)) fs.unlinkSync(tempSec);
    }
  });

  await test('Kundali Personalization: no false-positive dosha yantras, Moon/Jupiter aliases & positive tone', async () => {
    const modalSrc = fs.readFileSync(path.resolve('src/components/KundaliSamadhanModal.tsx'), 'utf8');
    const yantraSrc = fs.readFileSync(path.resolve('src/data/yantraMahakoshData.ts'), 'utf8');
    const engineSrc = fs.readFileSync(path.resolve('src/utils/kundaliEngine.ts'), 'utf8');
    const pdf21Src = fs.readFileSync(path.resolve('src/utils/vedicReport21Pages.ts'), 'utf8');
    const pdfEngineSrc = fs.readFileSync(path.resolve('src/utils/vedicReportPdfEngine.ts'), 'utf8');
    assert.ok(!modalSrc.includes("manglikSeverity.includes('मांगलिक') && !kundali.doshAnalysis.manglikSeverity.includes('नहीं')"), 'Must use boolean isManglik, not substring');
    assert.ok(modalSrc.includes("!kundali.doshAnalysis.sadeSatiStatus.includes('मुक्त')"), 'Must exclude साढ़ेसाती मुक्त');
    assert.ok(!modalSrc.includes('कठोर चेतावनी: आपकी कुण्डली हेतु पूर्ण वर्जित रत्न!'), 'Fear-mongering gem warning must be softened');
    assert.ok(!modalSrc.includes('कठोर वर्जनाएं'), 'Fearful header must be softened');
    assert.ok(yantraSrc.includes("'चन्द्र': 'chandra_yantra'") && yantraSrc.includes("'बृहस्पति': 'guru_yantra'"), 'Yantra map must include चन्द्र & बृहस्पति aliases');
    assert.ok(engineSrc.includes('cleanLagnaLord === cleanMoonLord'), 'favorablePlanetText must deduplicate identical Lagna/Moon lord');
    assert.ok(!pdf21Src.includes('lalKitab.slice(0, 8)'), '21-page PDF must show all Lal Kitab planets without dropping Ketu');
    assert.ok(!pdf21Src.includes('छोटी पनौती'), 'Fearful पनौती wording must be removed');
    assert.ok(pdfEngineSrc.includes("!kundaliData.doshAnalysis.sadeSatiStatus.includes('मुक्त')"), 'PDF engine must exclude साढ़ेसाती मुक्त');
    assert.ok(pdfEngineSrc.includes("'राहु': '8 मुखी गणेश रुद्राक्ष"), 'Rudraksha map must include Rahu/Ketu');
  });

  await test('HastRekha Personalization, Positive Tone & PDF XSS: no lifespan claims, dynamic badges, escaped pages 2-14', async () => {
    const hrEngine = fs.readFileSync(path.resolve('src/utils/hastRekhaEngine.ts'), 'utf8');
    const hrPdf = fs.readFileSync(path.resolve('src/utils/hastRekhaPdfEngine.ts'), 'utf8');
    const hrUi = fs.readFileSync(path.resolve('src/components/HastRekhaSection.tsx'), 'utf8');

    // Engine: personalized mudras & remedial suite, no fake longevity years, no forced 2-sign fallback
    assert.ok(hrEngine.includes('const estimatedLongevityYears = 0;'), 'Must not compute fake lifespan years');
    assert.ok(!hrEngine.includes('signPool.slice(0, 2)'), 'Must not force 2 fake auspicious signs');
    assert.ok(hrEngine.includes('mountRemedialMap') && hrEngine.includes('weakestMount'), 'Remedies must adapt to weakest mount');
    assert.ok(hrEngine.includes('mudraCandidates') && hrEngine.includes('.sort((a, b) => a.score - b.score)'), 'Mudras must adapt to lowest line scores');
    assert.ok(!hrEngine.includes('अपेक्षित आयु ${estimatedLongevityYears}+'), 'Engine description must not promise lifespan years');

    // PDF: escaped analysis.* interpolations, removed fake claims
    assert.ok(!hrPdf.includes('estimatedLongevityYears'), 'PDF must not display estimatedLongevityYears');
    assert.ok(!hrPdf.includes('भीषण दुर्घटनाओं'), 'PDF must not contain fear-based accident claim');
    assert.ok(!hrPdf.includes('लाटरी से आकस्मिक लाभ'), 'PDF must not promote lottery gain claim');
    assert.ok(!hrPdf.includes('दोषों का समूल नाश'), 'PDF must not claim total dosha eradication');
    assert.ok(!hrPdf.includes('अशुभ रेखाओं को शुभ में बदल'), 'PDF must not claim mudras rewrite palm lines');
    assert.ok(hrPdf.includes('escapePdfHtml(analysis.karmaNarrativeHi)'), 'Page 2 must escape karmaNarrativeHi');
    assert.ok(hrPdf.includes('escapePdfHtml(analysis.lifeLine.descriptionHi)'), 'Page 3 must escape lifeLine description');
    assert.ok(hrPdf.includes('escapePdfHtml(analysis.remedialSuite.yantraHi)'), 'Page 14 must escape yantraHi');

    // UI: no lifespan badge, uplifting box, dynamic line badges, clean typography & dialogs
    assert.ok(!hrUi.includes('आयु संभावना:'), 'UI must not show numeric lifespan badge');
    assert.ok(hrUi.includes('आगे बढ़ने की शुभ दिशा'), 'UI must use uplifting direction heading');
    assert.ok(!hrUi.includes('क्या सुधार करें (आसान उपाय)'), 'UI must replace alarming red improvement header');
    assert.ok(hrUi.includes("const badgeLabel = score >= 82 ? 'मजबूत' : score >= 70 ? 'संतुलित' : 'विकासशील';"), 'Tab 2 badge must reflect real score');
    assert.ok(!hrUi.includes('आधुनिक न्यूरोसाइंस व वैदिक प्रमाण'), 'UI must avoid unsupported neuroscience claim');
    assert.ok(!hrUi.includes('खीचें'), 'Typo खीचें must be fixed to खींचें');
    assert.ok(hrUi.includes('role="dialog"'), 'Internal modals must have role="dialog"');
  });

  await test('Sanatan Hindi Date & Language Purity: Vikram Samvat, Masa, Paksha, Tithi, Vara + zero Hinglish on User Detail', async () => {
    const kundaliSrc = fs.readFileSync(path.resolve('src/utils/kundaliEngine.ts'), 'utf8');
    const dailySrc = fs.readFileSync(path.resolve('src/utils/userDailySolutionEngine.ts'), 'utf8');
    const aajUi = fs.readFileSync(path.resolve('src/components/AajKaDinModal.tsx'), 'utf8');
    const homeUi = fs.readFileSync(path.resolve('src/components/MainLandingPage.tsx'), 'utf8');
    const onboardUi = fs.readFileSync(path.resolve('src/components/SankalpOnboarding.tsx'), 'utf8');
    const setupUi = fs.readFileSync(path.resolve('src/components/SadhanaSetupPage.tsx'), 'utf8');
    const notifSrc = fs.readFileSync(path.resolve('src/utils/notificationEngine.ts'), 'utf8');
    const i18nSrc = fs.readFileSync(path.resolve('src/utils/i18n.ts'), 'utf8');
    const indicSrc = fs.readFileSync(path.resolve('src/utils/indicScriptEngine.ts'), 'utf8');

    // Sanatan date fields calculated & rendered
    assert.ok(kundaliSrc.includes('vikramSamvat') && kundaliSrc.includes('MASA_NAMES_HI') && kundaliSrc.includes('sanatanDateHi'), 'computeRealPanchang must compute Vikram Samvat & Masa');
    assert.ok(dailySrc.includes('sanatanDateHi:') && dailySrc.includes('offlinePanchang.tithiName'), 'Daily solution must expose sanatanDateHi from offlinePanchangEngine');
    assert.ok(dailySrc.includes('dailyColorEn') && dailySrc.includes('watchBeltEn'), 'Wearing guide must expose English fields');
    assert.ok(aajUi.includes('guidance.sanatanDateHi') && aajUi.includes('data-no-translit="true"'), 'AajKaDinModal must render Sanatan date & protect mantra');
    assert.ok(!aajUi.includes('unlock personalized astrology & moolank'), 'AajKaDinModal must not use moolank in EN');
    assert.ok(homeUi.includes('dailySolution.sanatanDateHi') && homeUi.includes('dailySolution.kundaliWearingGuide.dailyColorEn'), 'MainLandingPage must render Sanatan date & EN wearing guide');

    // User Detail / Onboarding / Profile language purity
    assert.ok(onboardUi.includes("labelEn: 'Male'") && onboardUi.includes("nameEn: 'Lord Shiva'"), 'SankalpOnboarding must localize Gender & Isht Devta');
    assert.ok(!onboardUi.includes('Language / भाषा चुनें'), 'SankalpOnboarding step 0 must not mix HI+EN');
    assert.ok(!onboardUi.includes("बाद में भरें (Skip)"), 'SankalpOnboarding skip button must be pure Hindi');
    assert.ok(setupUi.includes("userProfile.dob || (language === 'hi' ? 'दर्ज करें' : 'Add DOB')"), 'SadhanaSetupPage DOB fallback must be localized');
    assert.ok(setupUi.includes("label: language === 'hi' ? 'ॐकार' : 'Om'"), 'SadhanaSetupPage Om ambience must be localized');

    // Notifications & pipeline
    assert.ok(notifSrc.includes('aastha_notification_date_key') && notifSrc.includes("${isHindi ? 'hi' : 'en'}"), 'Notification cache key must include language');
    assert.ok(!i18nSrc.includes("changeLanguage: 'Change Language (भाषा बदलें)'"), 'i18n EN must not contain Devanagari');
    assert.ok(indicSrc.includes('devanagariToLatin(applyCleanEnglishGlossary(hiText))'), 'localizeText EN fallback must apply clean glossary first');
  });

  await test('Production Optimization & Integrity: APK slimming plugin, no fake Daan/Pronunciation/PDF-close', async () => {
    const viteCfg = fs.readFileSync(path.resolve('vite.config.ts'), 'utf8');
    const mandir = fs.readFileSync(path.resolve('src/components/MandirLiveDarshanModal.tsx'), 'utf8');
    const pron = fs.readFileSync(path.resolve('src/components/SanskritPronunciationStudioModal.tsx'), 'utf8');
    const ebook = fs.readFileSync(path.resolve('src/components/EbookDakshinaDownloadModal.tsx'), 'utf8');
    const reader = fs.readFileSync(path.resolve('src/components/SacredGranthReaderModal.tsx'), 'utf8');
    const errBound = fs.readFileSync(path.resolve('src/components/ErrorBoundary.tsx'), 'utf8');
    const widget = fs.readFileSync(path.resolve('src/components/WidgetGuideModal.tsx'), 'utf8');
    const widgetPin = fs.readFileSync(path.resolve('src/utils/widgetPinHelper.ts'), 'utf8');

    // APK optimization
    assert.ok(viteCfg.includes('CLOUD_ONLY_CH1') && viteCfg.includes('mahabharata'), 'vite.config.ts must prune large origin/main chapter_1 JSONs from dist/');
    assert.ok(viteCfg.includes('UNUSED_ROOT_PNGS') && viteCfg.includes('hands_cropped_test.png'), 'vite.config.ts must prune duplicate/unused root PNGs from dist/');
    assert.ok(reader.includes('loadBundledCatalog') && !viteCfg.includes('unlinkSync(localManifest)'), 'Offline reader needs the chapter catalog in the APK');

    // Fake/silent P0 fixes
    assert.ok(mandir.includes('प्रतीकात्मक संकल्प पत्र (अ-वित्तीय)'), 'MandirLiveDarshanModal must clearly mark offering symbolic');
    assert.ok(!mandir.includes('दान संकल्प सफलतापूर्वक समर्पित!'), 'Fake payment success header must be removed');
    assert.ok(!pron.includes('spokenTranscript || selectedShlokaText'), 'Pronunciation must never grade shloka against itself on silence');
    assert.ok(!ebook.includes("|| 'RZP_VERIFIED'"), 'Ebook modal must not invent synthetic ref ID');
    assert.ok(ebook.includes('PDF डाउनलोड में त्रुटि आई।'), 'Ebook modal must surface PDF errors instead of closing silently');
    assert.ok(reader.includes('Cloud chapter load failed:'), 'Reader must log & toast cloud chapter failures');
    assert.ok(errBound.includes("localStorage.getItem('aastha_preferred_language')"), 'ErrorBoundary must respect language');
    assert.ok(widgetPin.includes('Capacitor.isNativePlatform()') && widgetPin.includes('isHi = true'), 'widgetPinHelper must detect native & localize');
    assert.ok(!widget.includes('(अमृत)'), 'WidgetGuideModal must not mislabel luckyTimeHi as Amrit Choghadiya');
  });

  await test('Plan Phases 1-3: IST streak helper, Sankalp single-count, back-stack order, Observer guard, contrast & unused imports removed', async () => {
    const histSrc = fs.readFileSync(path.resolve('src/utils/sadhanaHistoryManager.ts'), 'utf8');
    const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
    const headerSrc = fs.readFileSync(path.resolve('src/components/Header.tsx'), 'utf8');
    const langSrc = fs.readFileSync(path.resolve('src/contexts/LanguageContext.tsx'), 'utf8');
    const readerSrc = fs.readFileSync(path.resolve('src/components/SacredGranthReaderModal.tsx'), 'utf8');
    const indicSrc = fs.readFileSync(path.resolve('src/utils/indicScriptEngine.ts'), 'utf8');
    const cssSrc = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
    const ebookSrc = fs.readFileSync(path.resolve('src/components/EbookDakshinaDownloadModal.tsx'), 'utf8');

    assert.ok(histSrc.includes("timeZone: 'Asia/Kolkata'") && histSrc.includes('lastIncrementedIsoDate'), 'IST date & single-day Sankalp guard required');
    assert.ok(appSrc.indexOf('if (showYantraMahakoshModal)') < appSrc.indexOf('if (showKundaliModal)'), 'Child Yantra modal must close before parent Kundali on Back');
    assert.ok(appSrc.includes("setPostProfileRedirect('ank_gyan')"), 'AnkaGyan profile redirect must be wired');
    assert.ok(appSrc.includes('{showAyurvedaModal &&') && appSrc.includes('{showYogaModal &&'), 'Heavy secondary modals must be lazily mounted');
    assert.ok(headerSrc.includes('sticky top-0 z-50') || headerSrc.includes('fixed top-0 left-0 right-0 z-[10000]'), 'Header must stay pinned above BottomNav and overlays');
    assert.ok(langSrc.includes('isFlushing') && langSrc.includes('observer.disconnect()'), 'MutationObserver must guard against self-triggering');
    assert.ok(!readerSrc.includes('CHALISA_SUNDARKAND_MANTRAS'), 'Unused 422KB legacy import must be removed from SacredGranthReaderModal');
    assert.ok(readerSrc.includes('ref={mainRef} data-no-translit="true"'), 'Reader main must skip MutationObserver and use mainRef scroll');
    assert.ok(indicSrc.includes('const LATIN_VOWELS = new Set') && indicSrc.includes('text.slice(i, i + 3)'), 'Hoisted Sets and 3-unit conjunct matching required');
    assert.ok(cssSrc.includes('transform: scaleY(0)'), 'jalStreamFlow must animate compositor transform instead of height');
    assert.ok(!ebookSrc.includes('अनुचित व अपूर्ण'), 'Guilt-inducing dakshina copy must be removed');
  });

  await test('Play Store Architecture: build-channel routing, per-book unlock isolation, PDF IndexedDB fallback & Dakshina SKUs', async () => {
    // 1. Static source verification
    const buildChSrc = fs.readFileSync(path.resolve('src/config/buildChannel.ts'), 'utf8');
    const updateSrc = fs.readFileSync(path.resolve('src/utils/updateEngine.ts'), 'utf8');
    const notifSrc = fs.readFileSync(path.resolve('src/utils/notificationEngine.ts'), 'utf8');
    const notifModalSrc = fs.readFileSync(path.resolve('src/components/NotificationCenterModal.tsx'), 'utf8');
    const ebookSrc = fs.readFileSync(path.resolve('src/components/EbookDakshinaDownloadModal.tsx'), 'utf8');
    const monetSrc = fs.readFileSync(path.resolve('src/config/monetizationConfig.ts'), 'utf8');
    const admobSrc = fs.readFileSync(path.resolve('src/utils/admobService.ts'), 'utf8');
    const nativeCardSrc = fs.readFileSync(path.resolve('src/components/AdMobNativeCard.tsx'), 'utf8');
    const manifestSrc = fs.readFileSync(path.resolve('android/app/src/main/AndroidManifest.xml'), 'utf8');
    const gradleSrc = fs.readFileSync(path.resolve('android/app/build.gradle'), 'utf8');

    assert.ok(buildChSrc.includes('resolveUpdateUrl') && buildChSrc.includes('resolveDigitalPaymentMethod'));
    assert.ok(updateSrc.includes('resolveUpdateUrl(manifest)'), 'updateEngine must honor VITE_BUILD_CHANNEL');
    assert.ok(!notifSrc.includes('Date.now() + 1000 * 10'), 'Aggressive 10-second id:999 launch notification must be removed');
    assert.ok(notifModalSrc.includes('hasVerifiedEntitlementToken'), 'NotificationCenterModal must check verified entitlement before paid redownload');
    assert.ok(ebookSrc.includes('isBookUnlocked(book.id)') && ebookSrc.includes('markBookUnlocked(book.id'), 'Ebook unlock must be scoped strictly per book.id');
    assert.ok(ebookSrc.includes('isPlayStoreChannel()') && ebookSrc.includes('initiatePlayBillingPurchase'), 'Play Store channel must hide raw UPI QR and route to Play Billing');
    assert.ok(monetSrc.includes('aastha_pdf_basic_19') && monetSrc.includes('aastha_pdf_detailed_54') && monetSrc.includes('aastha_pdf_complete_94'), 'All 3 PDF Play Console SKUs must be defined');
    for (const amt of [5, 11, 21, 51, 111]) {
      assert.ok(monetSrc.includes(`aastha_dakshina_${amt}`), `Missing Dakshina SKU aastha_dakshina_${amt}`);
    }
    assert.ok(admobSrc.includes('100% Inline / In-Feed Ad Architecture'), 'AdMob floating/pinned banners must be disabled in favor of inline ads');
    assert.ok(admobSrc.includes('prepareRewardVideoAd'), 'AdMob must support opt-in RewardedVideoAd');
    assert.ok(nativeCardSrc.includes('STRICT_BLOCKED_SLOTS') && nativeCardSrc.includes("'jaap'"), 'AdMobNativeCard must block active Jaap/Aarti zones');
    assert.ok(manifestSrc.includes('${admobAppId}') && gradleSrc.includes('manifestPlaceholders'), 'AndroidManifest must use Gradle manifestPlaceholders for AdMob App ID');

    // 2. Runtime behavior check via esbuild bundle for buildChannel & pdfStorageDb
    const tmpCh = path.resolve('scripts/.tmp_channel.mjs');
    const tmpDb = path.resolve('scripts/.tmp_pdfdb.mjs');
    await build({ entryPoints: ['src/config/buildChannel.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpCh });
    await build({ entryPoints: ['src/utils/pdfStorageDb.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpDb });
    try {
      const ch = await import(`file:///${tmpCh.replace(/\\/g, '/')}`);
      const db = await import(`file:///${tmpDb.replace(/\\/g, '/')}`);

      const m = { apkDownloadUrl: 'https://github.com/test.apk', playStoreUrl: 'https://play.google.com/store/apps/details?id=com.divyajaap.app' };
      assert.equal(ch.resolveUpdateUrl(m, 'playstore'), m.playStoreUrl, 'playstore must never sideload APK');
      assert.equal(ch.resolveUpdateUrl(m, 'direct'), m.apkDownloadUrl, 'direct may use apkDownloadUrl');
      assert.equal(ch.resolveDigitalPaymentMethod('playstore'), 'play_billing');
      assert.equal(ch.resolveDigitalPaymentMethod('direct'), 'razorpay_upi');

      // Per-book key isolation
      assert.notEqual(db.getBookUnlockStorageKey('gita_complete'), db.getBookUnlockStorageKey('ramcharitmanas_complete'));
      assert.equal(db.getBookUnlockStorageKey('gita_complete'), 'unlocked_book_gita_complete');

      // IndexedDB in-memory fallback round-trip
      await db.clearAllPdfRecords();
      await db.savePdfRecord({ id: 101, createdAt: 101, payload: { title: 'Test PDF' } });
      const rows = await db.listPdfRecords();
      assert.equal(rows.length, 1);
      assert.equal(rows[0].id, 101);
      await db.deletePdfRecord(101);
      assert.equal((await db.listPdfRecords()).length, 0);
    } finally {
      if (fs.existsSync(tmpCh)) fs.unlinkSync(tmpCh);
      if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
    }
  });

  await test('Codex Mobile Review Regressions: version sync, modal layering, Siddhi fallback, AdMob fail-closed, Play catalog', async () => {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const gradle = fs.readFileSync('android/app/build.gradle', 'utf8');
    const updateCfg = fs.readFileSync('src/config/updateConfig.ts', 'utf8');
    assert.ok(updateCfg.includes(`version: '${pkg.version}'`), 'updateConfig version must match package.json');
    assert.ok(updateCfg.includes('versionCode: 9'), 'updateConfig versionCode must match Gradle');
    assert.ok(gradle.includes('versionCode 9') && gradle.includes(`versionName "${pkg.version}"`), 'Gradle must match package.json');

    const onboarding = fs.readFileSync('src/components/SankalpOnboarding.tsx', 'utf8');
    const updateModal = fs.readFileSync('src/components/AutoUpdateModal.tsx', 'utf8');
    assert.ok(onboarding.includes('z-[10050]') && onboarding.includes('aria-modal="true"') && onboarding.includes('data-fullscreen-overlay="true"'), 'SankalpOnboarding must sit fullscreen above z-[10000] chrome');
    assert.ok(updateModal.includes('z-[10060]') && updateModal.includes('aria-modal="true"') && updateModal.includes('data-fullscreen-overlay="true"'), 'AutoUpdateModal must sit fullscreen above z-[10000] chrome');
    assert.ok(!onboarding.includes('(DD/MM/YYYY)'), 'SankalpOnboarding must not conflict with locale date input');

    const siddhi = fs.readFileSync('src/components/SiddhiStatsPage.tsx', 'utf8');
    assert.ok(siddhi.includes('साधक का साधना विवरण'), 'SiddhiStatsPage must provide neutral fallback when name is empty');

    const admobCfg = fs.readFileSync('src/config/admobConfig.ts', 'utf8');
    assert.ok(!admobCfg.includes('3326388153380424'), 'admobConfig must not embed hardcoded live publisher defaults');
    assert.ok(admobCfg.includes("if (modeEnv === 'TEST') return 'TEST';"), 'Explicit TEST must override legacy flags');

    const pbCfg = fs.readFileSync('src/config/playBillingConfig.ts', 'utf8');
    assert.ok(pbCfg.includes('PLAY_DAKSHINA_POLICY_ENABLED = false'), 'Dakshina must stay policy-gated OFF in Play Store builds');

    const granth = fs.readFileSync('src/components/SacredGranthReaderModal.tsx', 'utf8');
    assert.ok(!granth.includes("bg-white/5 text-amber-100/90"), 'Book category pills must have high-contrast dark text on white');
    assert.ok(!granth.includes("bg-white/5 text-amber-50"), 'Book list rows must have high-contrast dark text on white');
    assert.ok(granth.includes("setIsBookListOpen(false)") && granth.includes("__aasthaGranthCloseBookList"), 'Granth reader must close book list before exiting reader on Back');

    const wranglerToml = fs.readFileSync('backend/wrangler.toml', 'utf8');
    assert.ok(wranglerToml.includes('ENABLE_WORKERS_AI_INFERENCE = "false"'), 'Workers AI must stay disabled for strict zero-cost protection');
    assert.ok(wranglerToml.includes('AI_DAILY_MAX_REQUESTS = "0"'), 'AI_DAILY_MAX_REQUESTS must default to 0');
    const workerSrc = fs.readFileSync('backend/src/worker.js', 'utf8');
    assert.ok(!wranglerToml.includes('[ai]') && !workerSrc.includes('env.AI.run'), 'No metered AI binding or invocation is allowed');
    const guard = fs.readFileSync('src/components/NetworkGuard.tsx','utf8');
    assert.ok(!guard.includes('checkHybridConnectivity'), 'Network retry must not call the owner backend');

    const pbJava = fs.readFileSync('android/app/src/main/java/com/divyajaap/app/PlayBillingPlugin.java', 'utf8');
    assert.ok(pbJava.includes('public void queryPurchases(PluginCall call)'), 'PlayBillingPlugin.java must implement native queryPurchases');
    const sadhanaSetup = fs.readFileSync('src/components/SadhanaSetupPage.tsx', 'utf8');
    assert.ok(!sadhanaSetup.includes('खरीद सत्यापित होकर मिलीं'), 'UI must not claim restored purchases are server-verified without backend verification');

    // Samsung Master Prompt P0 regressions
    const bottomNav = fs.readFileSync('src/components/BottomNavBar.tsx', 'utf8');
    assert.ok(!bottomNav.includes('if (tabId === activeTab) return;'), 'BottomNavBar must call onTabChange even on same-tab tap so open overlays close in 1 tap');
    const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
    assert.ok(appSrc.includes('__aasthaGranthCloseBookList'), 'App.tsx must use unified ordered back dispatcher for Granth book list');
    const granthAfter = fs.readFileSync('src/components/SacredGranthReaderModal.tsx', 'utf8');
    assert.ok(!granthAfter.includes("App.addListener('backButton'"), 'SacredGranthReaderModal must not register a competing native backButton listener');
    const jaapSrc = fs.readFileSync('src/components/JaapPage.tsx', 'utf8');
    assert.ok(jaapSrc.includes('showExtraGuidance'), 'JaapPage must collapse optional guidance so the 108-bead Mala appears in the first viewport');
    const trManifest = JSON.parse(fs.readFileSync('public/data/translations/manifest.json', 'utf8'));
    assert.ok(trManifest.entries.length >= 36, 'GitHub translation manifest must index at least all 18 Gita chapters in hi and en');
    assert.ok(trManifest.coverage.hi.verses >= 701, 'hi static pack must have at least 701 Gita verses');
    assert.ok(trManifest.coverage.en.verses >= 701, 'en static pack must have at least 701 Gita verses');

    // Performance & Mala SVG engineering regressions
    const malaSrc = fs.readFileSync('src/components/RotatingMalaRosary.tsx', 'utf8');
    assert.ok(malaSrc.includes('React.memo'), 'RotatingMalaRosary must be memoized');
    assert.ok(!malaSrc.includes('drop-shadow('), 'RotatingMalaRosary must not use expensive SVG drop-shadow filters');
    assert.ok(malaSrc.includes("willChange: 'transform'"), 'RotatingMalaRosary must hint GPU transform compositing');
    const staticLoaderSrc = fs.readFileSync('src/utils/staticTranslationLoader.ts', 'utf8');
    assert.ok(staticLoaderSrc.includes('manifest.json') && staticLoaderSrc.includes('computeSha256Hex'), 'staticTranslationLoader must verify SHA-256 against manifest.json');
    assert.ok(granth.includes('staticReady ? translation?.records.get') && granth.includes('file?.verifiedSha256') && granth.includes('staticRec?.translatedMeaning'), 'SacredGranthReaderModal must render validated static translations visibly');
  });

  await test('Personalization Truthfulness Audit: reject non-palm, future DOB, invalid Moolank/Bhagyank, no SADHAK, invalid DailySolution', async () => {
    const tmpH = path.resolve('scripts/.tmp_hast.mjs');
    const tmpK = path.resolve('scripts/.tmp_kund.mjs');
    const tmpA = path.resolve('scripts/.tmp_anka.mjs');
    const tmpD = path.resolve('scripts/.tmp_daily.mjs');
    await Promise.all([
      build({ entryPoints: ['src/utils/hastRekhaEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpH }),
      build({ entryPoints: ['src/utils/kundaliEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpK }),
      build({ entryPoints: ['src/utils/ankaJyotishEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpA }),
      build({ entryPoints: ['src/utils/userDailySolutionEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpD })
    ]);
    try {
      const h = await import(`file:///${tmpH.replace(/\\/g, '/')}`);
      const k = await import(`file:///${tmpK.replace(/\\/g, '/')}`);
      const a = await import(`file:///${tmpA.replace(/\\/g, '/')}`);
      const d = await import(`file:///${tmpD.replace(/\\/g, '/')}`);

      // 1. Non-palm image MUST throw (never invent Lagna / Moolank / Karma)
      assert.throws(() => {
        h.analyzeHands('data:image/png;base64,fake', null, undefined, {
          signature: 123,
          isValidPalm: false,
          rejectionReason: 'SOLID_OR_BLANK_IMAGE',
          edgeDensity: 0,
          upperZoneEnergy: 0,
          middleZoneEnergy: 0,
          lowerZoneEnergy: 0,
          warmthIndex: 0,
          brightness: 100
        }, null);
      }, /अमान्य हथेली चित्र/, 'Solid/non-palm image must be rejected');

      // 2. Future DOB MUST be rejected in Kundali engine
      assert.throws(() => k.generateOfflineKundali('Test', '2099-01-01', '12:00', 'Varanasi'), /भविष्य की जन्म तिथि|Invalid DOB/);

      // 3. Invalid DOB in Numerology MUST return 0 (never default 1)
      assert.equal(a.calculateMoolank(''), 0);
      assert.equal(a.calculateMoolank('2025-02-31'), 0);
      assert.equal(a.calculateBhagyank(''), 0);
      assert.equal(a.calculateBhagyank('invalid'), 0);
      // Valid date still computes exact arithmetic (1995-05-15 -> 6, 8)
      assert.equal(a.calculateMoolank('1995-05-15'), 6);
      assert.equal(a.calculateBhagyank('1995-05-15'), 8);

      // 4. Invalid non-alphabetic names MUST NOT become 'SADHAK'
      const n1 = a.analyzeNameNumerology('123');
      const n2 = a.analyzeNameNumerology('!!!');
      assert.equal(n1.cleanName, '');
      assert.equal(n1.compoundTotal, 0);
      assert.equal(n2.cleanName, '');
      assert.equal(n2.compoundTotal, 0);

      // 5. Invalid AND future DOB in DailySolution MUST NOT return isPersonalized: true
      const dailyInvalid = d.getUserDailySolution({ name: 'Kiran', dob: 'invalid', isProfileSet: true, language: 'hi' });
      assert.equal(dailyInvalid.isPersonalized, false, 'Invalid DOB must never produce isPersonalized: true');
      const dailyFuture = d.getUserDailySolution({ name: 'Kiran', dob: '2099-01-01', isProfileSet: true, language: 'hi' });
      assert.equal(dailyFuture.isPersonalized, false, 'Future DOB 2099-01-01 must never produce isPersonalized: true');

      // 5b. Future DOB in Numerology MUST return 0
      assert.equal(a.calculateMoolank('2099-01-01'), 0);
      assert.equal(a.calculateBhagyank('2099-01-01'), 0);

      // 6. 100 synthetic valid profiles determinism & distinctness check
      const cities = ['Delhi', 'Mumbai', 'Varanasi', 'Kolkata', 'Chennai'];
      for (let i = 0; i < 100; i++) {
        const yr = 1950 + (i % 60);
        const mo = String((i % 12) + 1).padStart(2, '0');
        const dy = String((i % 28) + 1).padStart(2, '0');
        const hr = String(i % 24).padStart(2, '0');
        const dob = `${yr}-${mo}-${dy}`;
        const r1 = k.generateOfflineKundali(`User${i}`, dob, `${hr}:15`, cities[i % cities.length]);
        const r2 = k.generateOfflineKundali(`User${i}`, dob, `${hr}:15`, cities[i % cities.length]);
        assert.equal(r1.moonSign, r2.moonSign);
        assert.equal(r1.lagnaSign, r2.lagnaSign);
      }
    } finally {
      for (const f of [tmpH, tmpK, tmpA, tmpD]) {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      }
    }
  });

  await test('Offline Brain: MIT astronomy-engine J2000, multi-city Panchang, birthTimeKnown, dailyScore 0 & honest palm limit', async () => {
    const tmpAstro = path.resolve('scripts/.tmp_astro.mjs');
    const tmpPanch = path.resolve('scripts/.tmp_panch.mjs');
    const tmpH = path.resolve('scripts/.tmp_hast_ob.mjs');
    const tmpK = path.resolve('scripts/.tmp_kund_ob.mjs');
    const tmpD = path.resolve('scripts/.tmp_daily_ob.mjs');
    await Promise.all([
      build({ entryPoints: ['src/utils/offlineAstronomyEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpAstro }),
      build({ entryPoints: ['src/utils/offlinePanchangEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpPanch }),
      build({ entryPoints: ['src/utils/hastRekhaEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpH }),
      build({ entryPoints: ['src/utils/kundaliEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpK }),
      build({ entryPoints: ['src/utils/userDailySolutionEngine.ts'], bundle: true, format: 'esm', platform: 'node', outfile: tmpD })
    ]);
    try {
      const astro = await import(`file:///${tmpAstro.replace(/\\/g, '/')}`);
      const panch = await import(`file:///${tmpPanch.replace(/\\/g, '/')}`);
      const h = await import(`file:///${tmpH.replace(/\\/g, '/')}`);
      const k = await import(`file:///${tmpK.replace(/\\/g, '/')}`);
      const d = await import(`file:///${tmpD.replace(/\\/g, '/')}`);

      // 1. J2000.0 astronomical reference check
      const sky = astro.computeOfflineSkySnapshot({
        utcDate: new Date('2000-01-01T12:00:00Z'),
        latitude: 28.6139,
        longitude: 77.2090
      });
      assert.equal(sky.julianDay, 2451545.0, 'J2000.0 Julian Day must be exactly 2451545.0');
      assert.ok(Math.abs(sky.lahiriAyanamsaDeg - 23.8531) < 0.01, `Unexpected Lahiri ayanamsa: ${sky.lahiriAyanamsaDeg}`);
      assert.equal(sky.planets.length, 9, 'Must compute all 9 Navagrahas including mean Rahu and Ketu');
      const rahu = sky.planets.find((p) => p.body === 'Rahu');
      const ketu = sky.planets.find((p) => p.body === 'Ketu');
      assert.ok(rahu && ketu && Math.abs(((ketu.tropicalLongitudeDeg - rahu.tropicalLongitudeDeg + 360) % 360) - 180) < 0.01, 'Ketu must be exactly 180 deg opposite Rahu');
      for (const p of sky.planets) {
        assert.ok(p.siderealLongitudeDeg >= 0 && p.siderealLongitudeDeg < 360, `Invalid sidereal longitude for ${p.body}`);
        assert.ok(p.rashiNumber >= 1 && p.rashiNumber <= 12);
        assert.ok(p.nakshatraNumber >= 1 && p.nakshatraNumber <= 27);
        assert.ok(p.pada >= 1 && p.pada <= 4);
      }
      assert.ok(sky.sunriseUtc && sky.sunsetUtc, 'Sunrise and sunset UTC must be computed');

      // 2. Multi-city Panchang longitude ordering (Kolkata < Varanasi < Delhi < Mumbai sunrise IST)
      const cities = [
        { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
        { name: 'Varanasi', lat: 25.3176, lon: 82.9739 },
        { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
        { name: 'Mumbai', lat: 19.0760, lon: 72.8777 }
      ];
      const results = cities.map((c) => ({
        name: c.name,
        p: panch.computeOfflinePanchang({ year: 2026, month: 12, day: 26, latitude: c.lat, longitude: c.lon, timezoneOffsetHours: 5.5 })
      }));
      const sunriseMins = results.map((r) => {
        assert.ok(r.p.sunriseLocal && r.p.sunsetLocal && r.p.rahuKaal, `Missing Panchang windows for ${r.name}`);
        const [hh, mm] = r.p.sunriseLocal.split(':').map(Number);
        return hh * 60 + mm;
      });
      assert.ok(sunriseMins[0] < sunriseMins[1] && sunriseMins[1] < sunriseMins[2], `Expected Kolkata < Varanasi < Delhi sunrise IST, got: ${results.map(r => `${r.name}=${r.p.sunriseLocal}`).join(', ')}`);
      assert.notEqual(results[0].p.rahuKaal.startLocal, results[3].p.rahuKaal.startLocal, 'Rahu Kaal must vary by city sunrise/sunset');

      // 2b. Summer solstice early sunrise (< 05:30 IST / 00:00 UTC) must still compute all daytime windows
      const kolSummer = panch.computeOfflinePanchang({ year: 2026, month: 6, day: 21, latitude: 22.5726, longitude: 88.3639, timezoneOffsetHours: 5.5 });
      assert.ok(kolSummer.rahuKaal && kolSummer.gulikaKaal && kolSummer.yamaganda && kolSummer.abhijitMuhurta && kolSummer.brahmaMuhurta, 'Early summer sunrise in Kolkata must compute all muhurta windows');
      assert.ok(kolSummer.sampledAtActualSunrise && kolSummer.tithiWindow && kolSummer.nakshatraWindow && kolSummer.yogaWindow && kolSummer.karanaWindow, 'Sunrise Panchang must include exact limb start/end windows');
      assert.ok(kolSummer.sunriseTithiContinuity && kolSummer.atSunrise && kolSummer.atCurrentTime, 'Must separate sunrise vs current-time Panchang and report continuity');

      // 2c. Fixed 06:00 vs Actual Sunrise bug regression check (Kolkata 2026-05-05 / 2026-05-16 / 2026-05-23)
      for (const [m, dDay, expectedSrTithi, expected06Tithi] of [[5, 5, 18, 19], [5, 16, 29, 30], [5, 23, 7, 8]]) {
        const fixed06 = new Date(Date.UTC(2026, m - 1, dDay, 6, 0, 0) - 5.5 * 3600000);
        const res = panch.computeOfflinePanchang({ year: 2026, month: m, day: dDay, latitude: 22.5726, longitude: 88.3639, timezoneOffsetHours: 5.5, atUtcDate: fixed06 });
        assert.equal(res.atSunrise.tithiNumber, expectedSrTithi, `Kolkata 2026-05-${dDay} sunrise Tithi must be ${expectedSrTithi}`);
        assert.equal(res.atCurrentTime.tithiNumber, expected06Tithi, `Kolkata 2026-05-${dDay} 06:00 Tithi must be ${expected06Tithi}`);
      }

      // 3. Kundali birthTimeKnown & honesty integration
      const kNoTime = k.generateOfflineKundali('TestUser', '1995-05-15', '', 'Delhi');
      const kWithTime = k.generateOfflineKundali('TestUser', '1995-05-15', '06:00', 'Delhi');
      assert.equal(kNoTime.birthTimeKnown, false, 'Empty birth time must set birthTimeKnown: false');
      assert.equal(kNoTime.lagnaNumber, 0, 'Unknown birth time must NOT return confirmed Lagna number');
      assert.equal(kNoTime.houses.length, 0, 'Unknown birth time must NOT return confirmed houses');
      assert.ok(kNoTime.lagnaSign.includes('अज्ञात'), 'Unknown birth time lagnaSign must clearly indicate uncertainty');
      assert.equal(kWithTime.birthTimeKnown, true, 'Valid birth time must set birthTimeKnown: true');
      assert.ok(kWithTime.lagnaNumber >= 1 && kWithTime.lagnaNumber <= 12, 'Known birth time must return valid Lagna');
      assert.equal(kWithTime.houses.length, 12, 'Known birth time must return 12 houses');

      // 4. DailySolution missing birthPlace, invalid city (QZXunknown) & future DOB honesty + zero fake percentages
      const dailyNoPlace = d.getUserDailySolution({ name: 'Kiran', dob: '1995-05-15', isProfileSet: true, language: 'hi' });
      assert.equal(dailyNoPlace.isPersonalized, false, 'Missing birthPlace must NOT produce isPersonalized: true');
      assert.equal(dailyNoPlace.dayScorePercent, 0, 'Must never show artificial dayScorePercent');
      const dailyUnknownCity = d.getUserDailySolution({ name: 'Kiran', dob: '1995-05-15', birthTime: '06:00', birthPlace: 'QZXunknown', isProfileSet: true, language: 'hi' });
      assert.equal(dailyUnknownCity.isPersonalized, false, 'Unrecognized city QZXunknown must NOT produce isPersonalized: true');
      assert.equal(dailyUnknownCity.dayScorePercent, 0, 'Unrecognized city must never show artificial dayScorePercent');
      const dailyFuture = d.getUserDailySolution({ name: 'Kiran', dob: '2099-01-01', birthPlace: 'Delhi', isProfileSet: true, language: 'hi' });
      assert.equal(dailyFuture.isPersonalized, false);
      assert.equal(dailyFuture.dayScorePercent, 0, 'Unpersonalized/future DOB must never show fake dayScorePercent > 0');

      // 4c. Zero remaining || '12:00' fallbacks in UI/engine files & no scoreFromSeed in premiumRashifalBrain
      for (const f of [
        'src/components/KundaliSamadhanModal.tsx',
        'src/utils/dailyRashifalEngine.ts',
        'src/utils/hastRekhaEngine.ts',
        'src/utils/vedicReportPdfEngine.ts'
      ]) {
        const txt = fs.readFileSync(path.resolve(f), 'utf8');
        assert.ok(!txt.includes("|| '12:00'"), `${f} must not contain silent || '12:00' fallback`);
      }
      const prb = fs.readFileSync(path.resolve('src/utils/premiumRashifalBrain.ts'), 'utf8');
      assert.ok(!prb.includes('scoreFromSeed'), 'premiumRashifalBrain must not contain artificial scoreFromSeed');

      // 4b. HastRekhaSection error propagation check
      const hrUi = fs.readFileSync(path.resolve('src/components/HastRekhaSection.tsx'), 'utf8');
      assert.ok(hrUi.includes('catch (err)') && hrUi.includes('err.message'), 'HastRekhaSection must propagate actual analyzeHands error message');

      // 5. Hast Rekha honest PALM_LANDMARK_MODEL_NOT_INSTALLED error
      assert.throws(() => {
        h.analyzeHands('data:image/png;base64,fake', null, undefined, {
          signature: 123,
          isValidPalm: false,
          rejectionReason: 'PALM_LANDMARK_MODEL_NOT_INSTALLED',
          edgeDensity: 0,
          upperZoneEnergy: 0,
          middleZoneEnergy: 0,
          lowerZoneEnergy: 0,
          warmthIndex: 0,
          brightness: 100
        }, null);
      }, /मॉडल|लैंडमार्क|शैक्षिक/, 'PALM_LANDMARK_MODEL_NOT_INSTALLED must show honest model-limitation message');
    } finally {
      for (const f of [tmpAstro, tmpPanch, tmpH, tmpK, tmpD]) {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      }
    }
  });

  await test('Birth and current cities have separate purposes', () => {
    const p = { name:'Kiran', dob:'1995-05-15', birthTime:'06:00', birthPlace:'Varanasi', isProfileSet:true };
    const daily = changes => mod.getUserDailySolution({...p, ...changes});
    assert.equal(daily({}).rahuKaalHi, '—');
    assert.equal(daily({}).isPersonalized, true);
    assert.equal(daily({birthPlace:'', address:'Delhi'}).isPersonalized, false);
    assert.equal(daily({birthTime:''}).isPersonalized, false);
    assert.equal(mod.resolveOfflineCity('notDelhi'), null);
    const delhi = daily({panchangCity:'Delhi'});
    assert.notEqual(delhi.rahuKaalHi, daily({panchangCity:'Kolkata'}).rahuKaalHi);
    assert.equal(delhi.rahuKaalHi, daily({panchangCity:'Delhi',birthPlace:'Mumbai'}).rahuKaalHi);
  });
  await test('Local birth time handles DST gaps and overlaps', () => {
    const city = mod.resolveOfflineCity('New York');
    assert.equal(mod.birthOffset(city, Date.UTC(2024,6,1)), -4);
    assert.equal(mod.birthOffset(city, Date.UTC(2024,0,1)), -5);
    assert.throws(() => mod.birthOffset(city, Date.UTC(2024,2,10,2,30)), /Ambiguous/);
    assert.throws(() => mod.birthOffset(city, Date.UTC(2024,10,3,1,30)), /Ambiguous/);
  });
  await test('Static reader accepts only intact chapters in requested language', async () => {
    const original = globalThis.fetch;
    try {
      globalThis.fetch = async url => new Response(url.startsWith('/data/translations/') && !url.includes('chapter_2.')
        ? fs.readFileSync('public'+url) : '{}');
      const chapter = lang => mod.loadStaticChapterTranslation('gita_complete','chapter_1',lang);
      assert.equal((await chapter('hi'))?.records.length, 47);
      assert.equal((await chapter('en'))?.targetLanguage, 'en');
      assert.equal(await chapter('es'), null);
      const packed = await mod.loadStaticChapterTranslation('atharvaveda_complete','chapter_9','hi');
      assert.ok(packed?.records[0].sourceHash);
      assert.equal(packed.records[0].sourceHash, packed.records[0].sourceContentHash);
      assert.equal(await mod.loadStaticChapterTranslation('gita_complete','chapter_2','hi'), null);
    } finally { globalThis.fetch = original; }
  });
  await test('Translation catalog only replaces the bundled list after matching the published digest', async () => {
    const original = globalThis.fetch;
    const old = await mod.loadStaticTranslationManifest();
    const raw = JSON.stringify({...old, pilotScope:'sync fixture'});
    const expected = await mod.computeSha256Hex(raw);
    try {
      globalThis.fetch = async () => new Response('corrupt');
      assert.equal(await mod.syncTranslationIndex(expected), false);
      assert.equal(await mod.loadStaticTranslationManifest(), old);
      globalThis.fetch = async () => new Response(raw);
      assert.equal(await mod.syncTranslationIndex(expected), true);
      assert.equal((await mod.loadStaticTranslationManifest()).pilotScope, 'sync fixture');
      assert.equal(await mod.syncTranslationIndex(expected), false);
    } finally { globalThis.fetch = original; }
  });
  await test('Sankalp adds separate malas for the selected mantra once per day', () => {
    const h = mod.sadhanaHistoryManager;
    const save = (mantraId, beadsCount = 108) => h.saveSession({mantraId, beadsCount, malasCount:1});
    const start = {planName:'11 days', targetDays:11, dailyTargetMalas:3, mantraId:'a', mantraName:'A'};
    h.setActiveSankalp(start);
    assert.equal(h.getTodayMantraMalas('a'), 0);
    save('b');
    save('a', 10);
    assert.equal(h.getActiveSankalp().totalChantsCompleted, 0);
    save('a'); save('a');
    assert.equal(h.getActiveSankalp().daysCompleted, 0);
    save('a');
    assert.equal(h.getActiveSankalp().daysCompleted, 1);
    save('a');
    assert.equal(h.getActiveSankalp().daysCompleted, 1);
    assert.equal(h.getActiveSankalp().totalChantsCompleted, 432);
    assert.equal(h.getTodayMantraMalas('a'), 4);
    assert.equal(h.getTodayMantraMalas('b'), 1);
    const active = h.getActiveSankalp();
    localStorage.setItem('aastha_active_sankalp_plan_v1', JSON.stringify({
      ...active, progressDate:'2000-01-01', lastIncrementedIsoDate:'2000-01-01'
    }));
    save('a');
    assert.equal(h.getActiveSankalp().malasToday, 1);
    assert.equal(h.getActiveSankalp().daysCompleted, 1);
    save('a'); save('a');
    assert.equal(h.getActiveSankalp().daysCompleted, 2);
  });
  await test('Daily practice stays active, finite plans finish and stop counting', () => {
    const h = mod.sadhanaHistoryManager;
    const plan = {planName:'Practice', dailyTargetMalas:1, mantraId:'c', mantraName:'C'};
    const save = () => h.saveSession({mantraId:'c',beadsCount:108,malasCount:1});
    h.setActiveSankalp({...plan,targetDays:0});
    save();
    assert.equal(h.getActiveSankalp().daysCompleted, 1);
    assert.equal(h.getActiveSankalp().status, 'active');
    h.setActiveSankalp({...plan,targetDays:1});
    save(); save();
    assert.equal(h.getActiveSankalp().status, 'completed');
    assert.equal(h.getActiveSankalp().totalChantsCompleted, 108);
  });

  await test('Blocker Closure: offline MediaPipe assets, zero CDN, PAYMENT_KV + DO bindings & 77x16 matrix', async () => {
    for (const f of [
      'public/mediapipe/hands/hands.js',
      'public/mediapipe/hands/hands.binarypb',
      'public/mediapipe/hands/hand_landmark_lite.tflite',
      'public/mediapipe/hands/hands_solution_wasm_bin.wasm',
      'public/mediapipe/hands/hands_solution_simd_wasm_bin.wasm'
    ]) {
      assert.ok(fs.existsSync(path.resolve(f)), `Missing offline MediaPipe asset: ${f}`);
    }
    const mpSrc = fs.readFileSync(path.resolve('src/utils/offlineHandLandmarker.ts'), 'utf8');
    assert.ok((mpSrc.includes('/hands/') || mpSrc.includes('/mediapipe/hands/')) && !mpSrc.includes('cdn.jsdelivr.net'), 'MediaPipe loader must resolve local assets with zero CDN');
    assert.ok(mpSrc.includes('palmLineAnalysisAllowed: false'), 'MediaPipe landmark detection must keep palm-line predictions disabled');

    const wt = fs.readFileSync(path.resolve('backend/wrangler.toml'), 'utf8');
    assert.ok(wt.includes('binding = "PAYMENT_KV"') && wt.includes('f0c9eea2550c473c8661feaba1f0325c'), 'PAYMENT_KV must be bound to real namespace ID');
    assert.ok(wt.includes('name = "PAYMENT_LOCK_DO"') && wt.includes('new_sqlite_classes = ["PaymentReplayLock"]'), 'PAYMENT_LOCK_DO must be configured with SQLite migration');
    assert.ok(wt.includes('ENABLE_WORKERS_AI_INFERENCE = "false"') && wt.includes('AI_DAILY_MAX_REQUESTS = "0"'), 'Zero-cost AI guards must remain enforced');

    const matrixPath = path.resolve('audit_reports/blocker_closure/SCRIPTURE_77x16_COVERAGE_MATRIX.csv');
    assert.ok(fs.existsSync(matrixPath), '77x16 translation matrix CSV must exist');
    const lines = fs.readFileSync(matrixPath, 'utf8').trim().split('\n');
    assert.equal(lines.length, 78, 'Matrix must contain header + 77 scripture books');
  });

  await test('Reader rejects copied originals, metadata and wrong scripts', () => {
    assert.equal(mod.readableMeaning('कर्म', 'ta', 'धर्म'), '');
    assert.equal(mod.readableMeaning('कर्म', 'mr', 'कर्म'), '');
    assert.equal(mod.readableMeaning('Rigveda Mandala 1', 'en', 'कर्म'), '');
    assert.equal(mod.readableMeaning('செயல்', 'ta', 'कर्म'), 'செயல்');
  });
  console.log(`\nALL ${passed} TESTS PASSED`);
} finally {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
}
