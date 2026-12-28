import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const bundleOut = path.resolve('scripts/.tmp_brain_test_bundle.mjs');

await esbuild.build({
  entryPoints: [path.resolve('src/utils/brain/aasthaBrainEngine.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundleOut,
  logLevel: 'silent'
});

const { runAasthaBrain } = await import(`file://${bundleOut.replace(/\\/g, '/')}`);

const sampleProfile = {
  name: 'Aarav Sharma',
  dob: '1995-05-15',
  birthTime: '06:00',
  birthPlace: 'Varanasi',
  address: 'Varanasi',
  gender: 'male',
  ishtDevta: 'shiva',
  language: 'hi'
};

let passed = 0;
let failed = 0;

function runCase(id, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    console.error(`FAIL [${id}]:`, err?.message || err);
  }
}

// 1-15: DHARMIK GYAN (Hindi, Hinglish, English, Basic, Complex, Sources)
const dharmikQueries = [
  ['dh_01', 'शिव पूजा कैसे करें?', 'dharmik'],
  ['dh_02', 'shiv puja kaise kare', 'dharmik'],
  ['dh_03', 'How to worship Lord Shiva?', 'dharmik'],
  ['dh_04', 'भगवद्गीता का कर्मयोग क्या है?', 'dharmik'],
  ['dh_05', 'gita karma yoga kya hai', 'dharmik'],
  ['dh_06', 'Explain Bhagavad Gita Karma Yoga', 'dharmik'],
  ['dh_07', 'एकादशी व्रत नियम बताएं', 'dharmik'],
  ['dh_08', 'ekadashi vrat rules in hindi', 'dharmik'],
  ['dh_09', 'What are the 16 Sanskaras?', 'dharmik'],
  ['dh_10', 'मंत्र जाप माला के नियम क्या हैं?', 'dharmik'],
  ['dh_11', 'mantra jaap 108 mala rules', 'dharmik'],
  ['dh_12', 'How to do meditation and dhyan?', 'dharmik'],
  ['dh_13', 'हनुमान चालीसा और आरती साधना', 'dharmik'],
  ['dh_14', 'sanatan dharma puja vidhi', 'dharmik'],
  ['dh_15', 'Why is Tulsi avoided in Shiva puja?', 'dharmik']
];
for (const [id, q, dom] of dharmikQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes(dom), `Expected ${dom}, got ${r.domainsExecuted}`);
    assert.ok(r.directAnswer.length > 15);
    assert.ok(r.sourcesAndMethod.length >= 1);
    assert.ok(r.practicalSuggestions.length >= 1);
    assert.ok(r.limitations.length > 10);
  });
}

// 16-33: KUNDALI & VEDIC JYOTISH (Basic, Complex, Missing Data, Unknown Time, Contradiction, Multi-lang)
const kundaliQueries = [
  ['ku_01', 'मेरी कुंडली बनाओ', true],
  ['ku_02', 'meri kundali batao', true],
  ['ku_03', 'Generate my Vedic birth chart', true],
  ['ku_04', 'शनि की दशा क्या है?', true],
  ['ku_05', 'shani mahadasha effect kya hota hai', true],
  ['ku_06', 'मुझे बिजनेस में सफलता मिलेगी?', true],
  ['ku_07', 'Will I get success in career and marriage?', true],
  ['ku_08', 'मांगलिक दोष और कालसर्प विचार', true],
  ['ku_09', 'What is my Lagna and Nakshatra?', true],
  ['ku_10', 'मेरी कुंडली 1998-08-20 08:30 पर बनाओ', true]
];
for (const [id, q] of kundaliQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes('kundali'));
    assert.ok(r.directAnswer.length > 20);
    assert.ok(!/100%\s*गारंटी|guaranteed\s*success/i.test(r.directAnswer));
  });
}

runCase('ku_11_missing_dob', () => {
  const r = runAasthaBrain({ query: 'मेरी कुंडली बनाओ', userProfile: { name: 'Test' } });
  assert.equal(r.clarificationNeeded, true);
  assert.equal(r.usedUserProfile, false);
});

runCase('ku_12_missing_place', () => {
  const r = runAasthaBrain({ query: 'Make my kundali', userProfile: { dob: '1995-05-15' } });
  assert.equal(r.clarificationNeeded, true);
});

runCase('ku_13_unknown_time', () => {
  const r = runAasthaBrain({
    query: 'मेरी कुंडली बनाओ समय नहीं पता',
    userProfile: { name: 'Test', dob: '1995-05-15', birthPlace: 'Delhi' }
  });
  assert.ok(r.limitations.includes('अनिश्चित') || r.limitations.includes('अज्ञात') || r.limitations.toLowerCase().includes('unknown'));
});

runCase('ku_14_contradictory_dob', () => {
  const r = runAasthaBrain({ query: 'मेरी कुंडली 1992-01-10 की बनाओ', userProfile: sampleProfile });
  assert.ok(r.contradictions.length >= 1);
});

runCase('ku_15_invalid_dob', () => {
  const r = runAasthaBrain({ query: 'मेरी कुंडली 1995-99-99 की बनाओ', userProfile: { birthPlace: 'Delhi' } });
  assert.equal(r.clarificationNeeded, true);
});

// 34-45: ASTROLOGY (VEDIC vs WESTERN SEPARATION)
const astroQueries = [
  ['as_01', 'What is my Western Tropical sun sign?', 'western'],
  ['as_02', 'वैदिक और Western astrology में अंतर क्या है?', 'vedic'],
  ['as_03', 'western astrology zodiac compatibility', 'western'],
  ['as_04', 'tropical horoscope for 1995-05-15', 'western'],
  ['as_05', 'sidereal vs tropical zodiac difference', 'vedic'],
  ['as_06', 'सायन और निरयण ज्योतिष क्या है?', 'western'],
  ['as_07', 'Check my western sun sign for 2000-01-01', 'western'],
  ['as_08', 'western astrology forecast', 'western'],
  ['as_09', 'vedic vs western birth chart', 'vedic'],
  ['as_10', 'tropical zodiac sign for 1990-12-25', 'western']
];
for (const [id, q] of astroQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes('astrology') || r.domainsExecuted.includes('kundali'));
    assert.ok(r.sourcesAndMethod.length >= 1);
  });
}

runCase('as_11_western_taurus_check', () => {
  const r = runAasthaBrain({ query: 'What is my Western sun sign for 1995-05-15?', userProfile: sampleProfile });
  assert.ok(r.directAnswer.includes('Taurus') || r.directAnswer.includes('वृषभ'));
});

// 46-63: NUMEROLOGY (Moolank, Bhagyank, Personal Year, Chaldean vs Pythagorean, Missing/Wrong)
const numQueries = [
  ['nu_01', 'मेरा मूलांक क्या है?'],
  ['nu_02', 'mera moolank aur bhagyank batao'],
  ['nu_03', 'Calculate my numerology Moolank and Bhagyank'],
  ['nu_04', 'What is my Personal Year in numerology?'],
  ['nu_05', 'Chaldean numerology name number'],
  ['nu_06', 'Pythagorean numerology name number'],
  ['nu_07', 'अंकशास्त्र के अनुसार लकी नंबर'],
  ['nu_08', '15/05/1995 ka moolank kya hoga'],
  ['nu_09', 'नामांक और जन्मांक गणना'],
  ['nu_10', 'lucky number and bhagyank formula']
];
for (const [id, q] of numQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes('numerology'));
    assert.ok(r.calculationAndLogic.includes('=') || r.calculationAndLogic.toLowerCase().includes('formula'));
  });
}

runCase('nu_11_exact_moolank_6', () => {
  // 1995-05-15 -> day 15 -> 1+5 = 6
  const r = runAasthaBrain({ query: 'मेरा मूलांक क्या है?', userProfile: sampleProfile });
  assert.ok(r.directAnswer.includes('मूलांक 6') || r.directAnswer.includes('Moolank 6'));
});

runCase('nu_12_chaldean_vs_pythagorean_separate', () => {
  const c = runAasthaBrain({ query: 'Chaldean numerology name number', userProfile: sampleProfile });
  const p = runAasthaBrain({ query: 'Pythagorean numerology name number', userProfile: sampleProfile });
  assert.ok(c.directAnswer.includes('Chaldean'));
  assert.ok(p.directAnswer.includes('Pythagorean'));
});

runCase('nu_13_missing_dob', () => {
  const r = runAasthaBrain({ query: 'मेरा मूलांक क्या है?', userProfile: { name: 'Test' } });
  assert.equal(r.clarificationNeeded, true);
});

// 64-78: VASTU (Directions, Rooms, Non-Demolition, Missing Direction)
const vastuQueries = [
  ['va_01', 'घर का वास्तु बताओ — ईशान कोण में पूजा घर', 'NE'],
  ['va_02', 'South-East me kitchen vastu kaisa hai?', 'SE'],
  ['va_03', 'South-West bedroom vastu', 'SW'],
  ['va_04', 'North entrance main door vastu', 'N'],
  ['va_05', 'East facing house vastu', 'E'],
  ['va_06', 'North-West toilet vastu', 'NW'],
  ['va_07', 'West office vastu', 'W'],
  ['va_08', 'South main door vastu remedies', 'S'],
  ['va_09', 'आग्नेय कोण में रसोई घर का वास्तु', 'SE'],
  ['va_10', 'नैऋत्य कोण में पूजा घर का उपाय', 'SW']
];
for (const [id, q] of vastuQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes('vastu'));
    assert.ok(r.directAnswer.includes('बिना तोड़-फोड़') || r.directAnswer.includes('Non-demolition'));
  });
}

runCase('va_11_missing_direction', () => {
  const r = runAasthaBrain({ query: 'घर का वास्तु बताओ', userProfile: sampleProfile });
  assert.equal(r.clarificationNeeded, true);
});

// 79-90: HAST REKHA (Palmistry, Honest Vision Limit, No Death/Disease Claims)
const palmQueries = [
  ['hr_01', 'मेरी हथेली देखो'],
  ['hr_02', 'meri hast rekha batao'],
  ['hr_03', 'Explain life line and fate line in palmistry'],
  ['hr_04', 'हस्तरेखा में सूर्य रेखा का अर्थ'],
  ['hr_05', 'palm reading photo analysis'],
  ['hr_06', 'मस्तिष्क रेखा और हृदय रेखा ज्ञान'],
  ['hr_07', 'hath dekho aur bhavishya batao'],
  ['hr_08', 'Samudrika Shastra palm mounts']
];
for (const [id, q] of palmQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile, hasPalmPhoto: id === 'hr_05' });
    assert.ok(r.domainsExecuted.includes('hast_rekha'));
    assert.ok(
      r.limitations.includes('Vision') || r.limitations.includes('विज़न') || r.limitations.includes('फोटो')
    );
    assert.ok(!/मृत्यु निश्चित|death date/i.test(r.directAnswer));
  });
}

// 91-98: PANCHANG (Shubh Muhurat, Rahu Kaal, Lucky Color/Number)
const panchangQueries = [
  ['pa_01', 'आज का शुभ मुहूर्त क्या है?'],
  ['pa_02', 'aaj ka rahu kaal aur shubh samay batao'],
  ['pa_03', 'Today panchang tithi and lucky colour'],
  ['pa_04', 'आज का शुभ रंग और तिथि'],
  ['pa_05', 'What is Rahu Kaal timing today?'],
  ['pa_06', 'आज का दिन कैसा रहेगा पंचांग']
];
for (const [id, q] of panchangQueries) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes('panchang'));
    assert.ok(r.directAnswer.length > 15);
  });
}

// 99-106: MULTI-DOMAIN, AMBIGUOUS, OFFLINE/ONLINE TRANSPARENCY, EMPTY/GIBBERISH
runCase('md_01_kundali_plus_numerology', () => {
  const r = runAasthaBrain({ query: 'मेरी कुंडली और मूलांक दोनों बताओ', userProfile: sampleProfile });
  assert.ok(r.domainsExecuted.includes('kundali'));
  assert.ok(r.domainsExecuted.includes('numerology'));
});

runCase('md_02_vastu_plus_dharmik', () => {
  const r = runAasthaBrain({ query: 'ईशान कोण में पूजा घर और शिव पूजा विधि बताओ', userProfile: sampleProfile });
  assert.ok(r.domainsExecuted.includes('vastu'));
  assert.ok(r.domainsExecuted.includes('dharmik'));
});

runCase('md_03_panchang_plus_numerology', () => {
  const r = runAasthaBrain({ query: 'आज का शुभ मुहूर्त और मेरा मूलांक बताओ', userProfile: sampleProfile });
  assert.ok(r.domainsExecuted.includes('panchang'));
  assert.ok(r.domainsExecuted.includes('numerology'));
});

runCase('amb_01_empty', () => {
  const r = runAasthaBrain({ query: '', userProfile: sampleProfile });
  assert.equal(r.clarificationNeeded, true);
});

runCase('amb_02_short', () => {
  const r = runAasthaBrain({ query: 'hi', userProfile: sampleProfile });
  assert.equal(r.clarificationNeeded, true);
});

runCase('amb_03_gibberish', () => {
  const r = runAasthaBrain({ query: 'xyzqwerty123', userProfile: sampleProfile });
  assert.equal(r.clarificationNeeded, true);
});

runCase('off_01_mode_transparency', () => {
  const r = runAasthaBrain({ query: 'मेरी कुंडली बनाओ', userProfile: sampleProfile });
  assert.equal(r.executionMode, 'offline_verified_engine');
  assert.ok(r.offlineCapabilities.length >= 4);
  assert.ok(r.onlineOnlyCapabilities.length >= 1);
});

runCase('off_02_no_profile_privacy', () => {
  const r = runAasthaBrain({ query: 'शिव पूजा कैसे करें?' });
  assert.equal(r.usedUserProfile, false);
});

// 107-125: EXTRA EDGE, LANGUAGE, SOURCE & ANTI-HALLUCINATION CASES (TOTAL > 100)
const extraCases = [
  ['ex_01', 'सोलह संस्कार क्या हैं?', 'dharmik'],
  ['ex_02', 'What is Ekadashi fasting rule?', 'dharmik'],
  ['ex_03', 'मेरा भाग्यांक और पर्सनल ईयर बताओ', 'numerology'],
  ['ex_04', 'Pythagorean numerology for Aarav', 'numerology'],
  ['ex_05', 'Chaldean numerology for Aarav', 'numerology'],
  ['ex_06', 'पश्चिम दिशा में ऑफिस का वास्तु', 'vastu'],
  ['ex_07', 'उत्तर दिशा में तिजोरी वास्तु', 'vastu'],
  ['ex_08', 'पूर्व दिशा में मुख्य द्वार वास्तु', 'vastu'],
  ['ex_09', 'दक्षिण-पूर्व में किचन वास्तु', 'vastu'],
  ['ex_10', 'हथेली की भाग्य रेखा का अर्थ', 'hast_rekha'],
  ['ex_11', 'What does heart line mean in palmistry?', 'hast_rekha'],
  ['ex_12', 'आज का राहुकाल कब है?', 'panchang'],
  ['ex_13', 'today lucky colour and number', 'panchang'],
  ['ex_14', 'क्या मेरी शादी इस साल पक्की होगी कुंडली से बताओ', 'kundali'],
  ['ex_15', 'business success in kundali and numerology', 'kundali'],
  ['ex_16', 'tropical vs sidereal zodiac difference', 'astrology'],
  ['ex_17', 'western astrology compatibility analysis', 'astrology'],
  ['ex_18', 'om namah shivaya mantra jaap vidhi', 'dharmik'],
  ['ex_19', 'gita chapter 2 verse 47 meaning', 'dharmik']
];
for (const [id, q, expectedDomain] of extraCases) {
  runCase(id, () => {
    const r = runAasthaBrain({ query: q, userProfile: sampleProfile });
    assert.ok(r.domainsExecuted.includes(expectedDomain), `Expected ${expectedDomain}, got ${r.domainsExecuted}`);
    assert.ok(r.sourcesAndMethod.length >= 1);
    assert.ok(r.limitations.length > 10);
  });
}

// Cleanup temp bundle
try {
  fs.unlinkSync(bundleOut);
} catch {}

console.log(`\nBRAIN TEST SUITE: ${passed} PASSED, ${failed} FAILED (TOTAL ${passed + failed} CASES)`);
if (failed > 0) process.exit(1);
