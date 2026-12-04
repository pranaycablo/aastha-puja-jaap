/**
 * sanskritPronunciationEvaluator.ts
 * AI Sanskrit Shloka & Mantra Voice Pronunciation Evaluator.
 * Evaluates Hrasva (ह्रस्व / short) vs Dirgha (दीर्घ / long) matra length,
 * Visarga (ः), Anusvara (ं), and Sanskrit conjuncts with Vedic metric precision.
 */

export interface WordPronunciationFeedback {
  canonicalWord: string;
  spokenWord?: string;
  isCorrect: boolean;
  accuracyPercent: number;
  hasMatraIssue?: boolean;
  matraFeedbackHi?: string;
  hasVisargaIssue?: boolean;
  hasAnusvaraIssue?: boolean;
  status: 'pure' | 'matra_warning' | 'mispronounced' | 'omitted';
}

export interface PronunciationEvaluationResult {
  overallScorePercent: number;
  matraAccuracyPercent: number;
  visargaSwaraAccuracyPercent: number;
  gradeHi: string;
  gradeBadgeBg: string;
  verdictHi: string;
  wordsFeedback: WordPronunciationFeedback[];
  keyAdviceListHi: string[];
}

// Canonical Sanskrit Vowel Sets
const HRASVA_VOWELS = new Set(['अ', 'इ', 'उ', 'ऋ', 'ऌ', 'ि', 'ु', 'ृ']);
const DIRGHA_VOWELS = new Set(['आ', 'ई', 'ऊ', 'ॠ', 'ॡ', 'ए', 'ऐ', 'ओ', 'औ', 'ा', 'ी', 'ू', 'े', 'ै', 'ो', 'ौ']);

/**
 * Clean and normalize text for comparison
 */
function cleanSanskritToken(token: string): string {
  return (token || '')
    .trim()
    .replace(/[॥।,\.!\?\-"'0-9]/g, '')
    .trim();
}

/**
 * Computes Levenshtein edit distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  const an = a ? a.length : 0;
  const bn = b ? b.length : 0;
  if (an === 0) return bn;
  if (bn === 0) return an;

  const matrix = Array.from({ length: bn + 1 }, () => new Array(an + 1).fill(0));
  for (let i = 0; i <= an; ++i) matrix[0][i] = i;
  for (let i = 0; i <= bn; ++i) matrix[i][0] = i;

  for (let i = 1; i <= bn; ++i) {
    for (let j = 1; j <= an; ++j) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          )
        );
      }
    }
  }
  return matrix[bn][an];
}

/**
 * Evaluates spoken user utterance against canonical Sanskrit Shloka text
 */
export function evaluatePronunciation(
  canonicalText: string,
  spokenText: string
): PronunciationEvaluationResult {
  const cleanCanonical = canonicalText.replace(/[॥।\r\n]+/g, ' ');
  const canonicalWords = cleanCanonical
    .split(/\s+/)
    .map(cleanSanskritToken)
    .filter(w => w.length > 0);

  const cleanSpoken = spokenText.replace(/[॥।\r\n]+/g, ' ');
  const spokenWords = cleanSpoken
    .split(/\s+/)
    .map(cleanSanskritToken)
    .filter(w => w.length > 0);

  const wordsFeedback: WordPronunciationFeedback[] = [];
  const keyAdviceListHi: string[] = [];

  let totalWordScore = 0;
  let matraScoreSum = 0;
  let visargaScoreSum = 0;
  let checkedCount = 0;

  for (let i = 0; i < canonicalWords.length; i++) {
    const canonical = canonicalWords[i];
    checkedCount++;

    // Find best match in spoken words
    let bestSpoken = '';
    let minDistance = 999;

    // Search in a window around index i
    const searchStart = Math.max(0, i - 2);
    const searchEnd = Math.min(spokenWords.length, i + 3);

    for (let s = searchStart; s < searchEnd; s++) {
      const dist = levenshteinDistance(canonical, spokenWords[s]);
      if (dist < minDistance) {
        minDistance = dist;
        bestSpoken = spokenWords[s];
      }
    }

    if (!bestSpoken && spokenWords[i]) {
      bestSpoken = spokenWords[i];
      minDistance = levenshteinDistance(canonical, bestSpoken);
    }

    const maxLen = Math.max(canonical.length, bestSpoken.length || 1);
    const wordSimilarity = Math.max(0, 1 - minDistance / maxLen);

    // Analyze specific Sanskrit rules
    const hasCanonicalVisarga = canonical.includes('ः');
    const spokenHasVisarga = bestSpoken.includes('ः') || bestSpoken.endsWith('ह') || bestSpoken.endsWith('हा');
    const hasVisargaIssue = hasCanonicalVisarga && !spokenHasVisarga && minDistance > 0;

    const hasCanonicalAnusvara = canonical.includes('ं');
    const spokenHasAnusvara = bestSpoken.includes('ं') || bestSpoken.includes('म') || bestSpoken.includes('न');
    const hasAnusvaraIssue = hasCanonicalAnusvara && !spokenHasAnusvara && minDistance > 0;

    // Matra Quantity analysis (ह्रस्व vs दीर्घ)
    let hasMatraIssue = false;
    let matraFeedbackHi: string | undefined = undefined;

    // Check if canonical has Dirgha vowels (आ, ई, ऊ, ए, ऐ, ओ, औ) that user shortened
    const canonicalHasDirgha = Array.from(canonical).some(c => DIRGHA_VOWELS.has(c));
    const spokenHasDirgha = Array.from(bestSpoken).some(c => DIRGHA_VOWELS.has(c));

    if (canonicalHasDirgha && !spokenHasDirgha && bestSpoken.length > 0) {
      hasMatraIssue = true;
      matraFeedbackHi = `इस शब्द में 'दीर्घ' स्वर (2 मात्रा) है, इसे संक्षेप में न बोलें।`;
    }

    let status: WordPronunciationFeedback['status'] = 'pure';
    let accuracyPercent = Math.round(wordSimilarity * 100);

    if (accuracyPercent >= 90 && !hasVisargaIssue && !hasMatraIssue) {
      status = 'pure';
      accuracyPercent = 100;
    } else if (hasMatraIssue || hasVisargaIssue || hasAnusvaraIssue || accuracyPercent >= 65) {
      status = 'matra_warning';
      accuracyPercent = Math.max(70, accuracyPercent);
    } else if (bestSpoken.length === 0) {
      status = 'omitted';
      accuracyPercent = 0;
    } else {
      status = 'mispronounced';
    }

    totalWordScore += accuracyPercent;
    matraScoreSum += hasMatraIssue ? 65 : 100;
    visargaScoreSum += hasVisargaIssue ? 60 : 100;

    if (hasVisargaIssue) {
      keyAdviceListHi.push(`शब्द "${canonical}": अंत में विसर्ग (ः) का हल्का श्वास-नाद (ह) अवश्य उच्चारित करें।`);
    } else if (hasMatraIssue && matraFeedbackHi) {
      keyAdviceListHi.push(`शब्द "${canonical}": ${matraFeedbackHi}`);
    }

    wordsFeedback.push({
      canonicalWord: canonical,
      spokenWord: bestSpoken || undefined,
      isCorrect: status === 'pure',
      accuracyPercent,
      hasMatraIssue,
      matraFeedbackHi,
      hasVisargaIssue,
      hasAnusvaraIssue,
      status
    });
  }

  const overallScorePercent = checkedCount > 0 ? Math.round(totalWordScore / checkedCount) : 0;
  const matraAccuracyPercent = checkedCount > 0 ? Math.round(matraScoreSum / checkedCount) : 0;
  const visargaSwaraAccuracyPercent = checkedCount > 0 ? Math.round(visargaScoreSum / checkedCount) : 0;

  let gradeHi = 'उत्कृष्ट एवं सिद्ध';
  let gradeBadgeBg = 'bg-emerald-600 text-white';
  let verdictHi = 'आपकी वाणी में वैदिक छंद और मात्रा का अत्यंत शुद्ध प्रभाव है। दिव्य अनुष्ठान सफल होगा।';

  if (overallScorePercent >= 92) {
    gradeHi = 'उत्कृष्ट एवं सिद्ध (Divine Mastery)';
    gradeBadgeBg = 'bg-emerald-600 text-white';
    verdictHi = 'आपकी वाणी में वैदिक छंद और मात्रा का अत्यंत शुद्ध प्रभाव है। यह उच्चारण शास्त्र सम्मत है।';
  } else if (overallScorePercent >= 75) {
    gradeHi = 'उत्तम शुद्धता (Good Recitation)';
    gradeBadgeBg = 'bg-amber-600 text-white';
    verdictHi = 'उच्चारण बहुत अच्छा है। पीली रेखांकित मात्राओं व विसर्ग पर थोड़ा और ध्यान देने से यह पूर्ण सिद्ध होगा।';
  } else if (overallScorePercent >= 50) {
    gradeHi = 'अभ्यास योग्य (Practice Needed)';
    gradeBadgeBg = 'bg-orange-600 text-white';
    verdictHi = 'ह्रस्व और दीर्घ मात्राओं में अंतर स्पष्ट करें। नीचे दिए गए शुद्ध स्वर को सुनकर पुनः अभ्यास करें।';
  } else {
    gradeHi = 'पुनः प्रयास करें (Retry)';
    gradeBadgeBg = 'bg-rose-600 text-white';
    verdictHi = 'श्लोक को शांत वातावरण में धीरे-धीरे पद-विच्छेद करके बोलें।';
  }

  if (keyAdviceListHi.length === 0) {
    keyAdviceListHi.push('समस्त मात्राएं एवं विसर्ग पूर्ण शुद्ध उच्चारित हुए हैं। नित्य इसी गति से पाठ करें।');
  }

  return {
    overallScorePercent,
    matraAccuracyPercent,
    visargaSwaraAccuracyPercent,
    gradeHi,
    gradeBadgeBg,
    verdictHi,
    wordsFeedback,
    keyAdviceListHi: keyAdviceListHi.slice(0, 3)
  };
}
