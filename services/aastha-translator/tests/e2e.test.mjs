import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createTranslatorServer } from '../server/index.mjs';
import { validateTranslation, STATUS } from '../translation-validator/validator.mjs';
import { sha256Short } from '../cache/sharedCache.mjs';

const SAMPLE_SK = 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः। मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥';
const SAMPLE_TA = 'தர்மத்தின் களமான குருக்ஷேத்திரத்தில் போரிட விரும்பி கூடியுள்ள என் மகன்களும் பாண்டவர்களும் என்ன செய்தார்கள், சஞ்சயா?';
const SAMPLE_BN = 'ধর্মক্ষেত্র কুরুক্ষেত্রে যুদ্ধের জন্য সমবেত হয়ে আমার পুত্ররা ও পাণ্ডবরা কী করলেন, হে সঞ্জয়?';

async function startTempServer(customModelFn) {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aastha-tr-test-'));
  const { server, cache, metrics } = createTranslatorServer({ cacheDir, customModelFn });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    cacheDir,
    cache,
    metrics,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(cacheDir, { recursive: true, force: true });
    }
  };
}

test('E2E Tests 1–14: Aastha Independent On-Demand AI Translation Engine', async (t) => {
  let modelInvocations = 0;
  let simulateUnavailable = false;

  const svc = await startTempServer(async ({ text, targetLang }) => {
    modelInvocations++;
    await new Promise((r) => setTimeout(r, 40)); // Simulate real model latency
    if (simulateUnavailable) return null;
    if (targetLang === 'ta') return { text: SAMPLE_TA, provider: 'aastha_indictrans2_test', modelVersion: 'indictrans2-dist-320m-v1' };
    if (targetLang === 'bn') return { text: SAMPLE_BN, provider: 'aastha_indictrans2_test', modelVersion: 'indictrans2-dist-320m-v1' };
    if (targetLang === 'hi') return { text: 'धर्मक्षेत्र कुरुक्षेत्र में युद्ध के लिए एकत्र मेरे पुत्रों और पांडवों ने क्या किया?', provider: 'aastha_indictrans2_test', modelVersion: 'indictrans2-dist-320m-v1' };
    if (targetLang === 'en') return { text: 'O Sanjaya, what did my sons and the Pandavas do, gathered on the sacred field of Kurukshetra (Dharma)?', provider: 'aastha_indictrans2_test', modelVersion: 'indictrans2-dist-320m-v1' };
    return null;
  });

  t.after(async () => {
    await svc.close();
  });

  // TEST 11: Verify all 16 supported Aastha language mappings
  const langRes = await fetch(`${svc.baseUrl}/v1/languages`);
  assert.equal(langRes.status, 200);
  const langData = await langRes.json();
  assert.equal(langData.count, 16, 'Must map all 16 Aastha-supported languages');
  for (const code of ['sa', 'hi', 'en', 'bn', 'as', 'ne', 'mai', 'kok', 'mr', 'gu', 'pa', 'ta', 'te', 'kn', 'ml', 'or']) {
    assert.ok(langData.languages[code]?.flores200, `Missing FLORES-200 code for ${code}`);
  }

  // TEST 1 & 2: Open untranslated page in Tamil and generate real Tamil translation
  const r1 = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_1',
      sourceLanguage: 'sa',
      targetLanguage: 'ta',
      verses: [{ verseId: 'v_1', sourceText: SAMPLE_SK }]
    })
  });
  assert.equal(r1.status, 200);
  const d1 = await r1.json();
  assert.equal(d1.results[0].translatedMeaning, SAMPLE_TA);
  assert.equal(d1.results[0].verificationStatus, STATUS.MACHINE_TRANSLATED_UNVERIFIED);
  assert.equal(d1.results[0].cacheHit, false);
  // TEST 6: Original Sanskrit must remain 100% unchanged
  assert.equal(d1.results[0].originalText, SAMPLE_SK);
  const callsAfterFirst = modelInvocations;
  assert.equal(callsAfterFirst, 1);

  // TEST 3 & 4: Reopen same page (client 1 & second client) -> shared cache HIT, zero extra model calls
  const r2 = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Client-Id': 'second-client' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_1',
      sourceLanguage: 'sa',
      targetLanguage: 'ta',
      verses: [{ verseId: 'v_1', sourceText: SAMPLE_SK }]
    })
  });
  const d2 = await r2.json();
  assert.equal(d2.results[0].cacheHit, true);
  assert.equal(d2.results[0].translatedMeaning, SAMPLE_TA);
  assert.equal(modelInvocations, callsAfterFirst, 'Shared cache hit must not invoke model again');

  // TEST 5: Switch to Bengali -> separate cache entry & Bengali script verified
  const rBn = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_1',
      sourceLanguage: 'sa',
      targetLanguage: 'bn',
      verses: [{ verseId: 'v_1', sourceText: SAMPLE_SK }]
    })
  });
  const dBn = await rBn.json();
  assert.equal(dBn.results[0].cacheHit, false);
  assert.equal(dBn.results[0].translatedMeaning, SAMPLE_BN);
  assert.ok(/[\u0980-\u09FF]/.test(dBn.results[0].translatedMeaning));

  // TEST 8: Modify source content -> sourceContentHash changes -> stale cache invalidated
  const modifiedSk = `${SAMPLE_SK} (revised)`;
  const rStale = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_1',
      sourceLanguage: 'sa',
      targetLanguage: 'ta',
      verses: [{ verseId: 'v_1', sourceText: modifiedSk }]
    })
  });
  const dStale = await rStale.json();
  assert.equal(dStale.results[0].cacheHit, false, 'Modified source hash must bypass stale cache');
  assert.equal(dStale.results[0].sourceContentHash, sha256Short(modifiedSk));

  // TEST 10: Concurrent identical requests -> deduplicated into ONLY ONE model job
  const callsBeforeDedup = modelInvocations;
  const dedupPayload = JSON.stringify({
    bookId: 'bhagavad_gita',
    chapterId: 'ch_2',
    sourceLanguage: 'sa',
    targetLanguage: 'hi',
    verses: [{ verseId: 'v_47', sourceText: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।' }]
  });
  const [cd1, cd2, cd3] = await Promise.all([
    fetch(`${svc.baseUrl}/v1/translate/page`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: dedupPayload }).then((r) => r.json()),
    fetch(`${svc.baseUrl}/v1/translate/page`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: dedupPayload }).then((r) => r.json()),
    fetch(`${svc.baseUrl}/v1/translate/page`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: dedupPayload }).then((r) => r.json())
  ]);
  assert.equal(modelInvocations - callsBeforeDedup, 1, '3 concurrent identical requests must trigger only 1 model job');
  assert.ok(cd1.results[0].translatedMeaning && cd2.results[0].translatedMeaning && cd3.results[0].translatedMeaning);

  // TEST 9: Simulate model unavailable -> safe fallback preserves original Sanskrit with TRANSLATION_PENDING
  simulateUnavailable = true;
  const rDown = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_18',
      sourceLanguage: 'sa',
      targetLanguage: 'ta',
      verses: [{ verseId: 'v_66', sourceText: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।' }]
    })
  });
  const dDown = await rDown.json();
  assert.equal(dDown.results[0].verificationStatus, STATUS.TRANSLATION_PENDING);
  assert.equal(dDown.results[0].originalText, 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।');
  assert.equal(dDown.results[0].translatedMeaning, '');

  // Security gate: reject unrelated personal user data fields
  const rSec = await fetch(`${svc.baseUrl}/v1/translate/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookId: 'bhagavad_gita',
      chapterId: 'ch_1',
      targetLanguage: 'hi',
      birthDate: '1995-01-01',
      verses: [{ verseId: 'v_1', sourceText: SAMPLE_SK }]
    })
  });
  assert.equal(rSec.status, 400, 'Must reject personal data fields');

  // Validator quality & XSS checks
  assert.equal(validateTranslation({ sourceText: SAMPLE_SK, translatedText: '<script>alert(1)</script>धर्म', sourceLang: 'sa', targetLang: 'hi' }).valid, false);
  assert.equal(validateTranslation({ sourceText: SAMPLE_SK, translatedText: SAMPLE_SK, sourceLang: 'sa', targetLang: 'hi' }).valid, false);
  assert.equal(validateTranslation({ sourceText: SAMPLE_SK, translatedText: 'Hindi text in Latin only', sourceLang: 'sa', targetLang: 'ta' }).valid, false);
  assert.equal(validateTranslation({ sourceText: SAMPLE_SK, translatedText: SAMPLE_TA, sourceLang: 'sa', targetLang: 'ta' }).valid, true);

  // TEST 13: Health, cache stats, zero-cost guard & memory metrics check
  const health = await fetch(`${svc.baseUrl}/health`).then((r) => r.json());
  assert.equal(health.status, 'ok');
  assert.equal(health.costGuard.FREE_ONLY_MODE, true);
  assert.equal(health.costGuard.ALLOW_PAID_API, false);
  assert.equal(health.costGuard.ALLOW_PAID_INFERENCE, false);
  assert.equal(health.costGuard.ALLOW_AUTO_UPGRADE, false);
  assert.equal(health.costGuard.ALLOW_AUTO_BILLING, false);
  assert.equal(health.costGuard.authorizedIncrementalBudgetUSD, 0);
  assert.ok(health.cache.hits >= 1);
  assert.ok(health.cache.totalEntries >= 3);
  assert.ok(health.metrics.deduped >= 2);
});
