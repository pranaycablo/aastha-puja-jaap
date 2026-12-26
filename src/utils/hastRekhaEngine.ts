/**
 * HAST REKHA ENGINE (सामुद्रिक शास्त्र व हस्तरेखा विश्लेषण इंजन)
 * Authentic Shastric Palmistry Engine with 100% Deterministic Vedic Cross-Engine Synchronization
 * 
 * Synchronized with:
 * 1. Vedic Kundali Engine (Lagna, Moon Sign, Nakshatra, Planetary Lords)
 * 2. Chaldean & Vedic Numerology Engine (Moolank, Bhagyank, Ruling Planet)
 * 3. Skanda Purana & Bhavishya Purana Samudrika Shastra
 * 
 * Principle:
 * "यथा पिण्डे तथा ब्रह्माण्डे, यथा कुण्डल्यां तथा हस्ततले।"
 * (As is the Cosmic Kundali, so is the sacred palm imprint)
 */

import { UserProfile } from '../types';
import { generateOfflineKundali } from './kundaliEngine';
import { calculateMoolank, calculateBhagyank, PLANET_RULERS } from './ankaJyotishEngine';

export interface HandScanAnalysisResult {
  handElement: 'agni' | 'prithvi' | 'vayu' | 'jal';
  elementNameHi: string;
  elementNameEn: string;
  elementDescHi: string;
  handTypeHi: string;
  
  // Cross-Engine Astrological Anchor
  vedicAnchor: {
    lagnaSignHi: string;
    moonSignHi: string;
    nakshatraHi: string;
    moolank: number;
    bhagyank: number;
    primaryRulerPlanetHi: string;
    dominantElementHi: string;
  };

  // Right Hand (Karma/Present) vs Left Hand (Destiny/Past-Life)
  karmaVsDestinyScore: number;
  karmaNarrativeHi: string;
  destinyNarrativeHi: string;

  // Major Lines
  lifeLine: {
    nameHi: string;
    vitalityScore: number;
    estimatedLongevityYears: number;
    natureHi: string;
    descriptionHi: string;
    auspiciousMarks: string[];
    remedyHi: string;
  };
  headLine: {
    nameHi: string;
    focusScore: number;
    intellectTypeHi: string;
    descriptionHi: string;
    auspiciousMarks: string[];
    remedyHi: string;
  };
  heartLine: {
    nameHi: string;
    emotionalScore: number;
    heartNatureHi: string;
    descriptionHi: string;
    relationshipStatusHi: string;
    auspiciousMarks?: string[];
    remedyHi: string;
  };
  fateLine: {
    nameHi: string;
    fortuneScore: number;
    careerTrajectoryHi: string;
    wealthRiseAge: number[];
    descriptionHi: string;
    auspiciousMarks?: string[];
    remedyHi: string;
  };
  sunLine: {
    nameHi: string;
    fameScore: number;
    fameStatusHi: string;
    descriptionHi: string;
    auspiciousMarks?: string[];
    remedyHi: string;
  };
  mercuryLine: {
    nameHi: string;
    businessAcumenScore: number;
    healthStatusHi: string;
    descriptionHi: string;
    auspiciousMarks?: string[];
    remedyHi: string;
  };
  marriageLine: {
    nameHi: string;
    compatibilityScore: number;
    timingAge: number;
    descriptionHi: string;
    remedyHi: string;
  };

  // 7 Mounts Analysis
  mounts: {
    id: string;
    nameHi: string;
    planetHi: string;
    elevationPercent: number;
    statusHi: string;
    influenceHi: string;
    remedyHi: string;
    isPrimaryDominant?: boolean;
  }[];

  // Auspicious Identified Signs
  identifiedSigns: {
    id: string;
    nameHi: string;
    icon: string;
    locationHi: string;
    meaningHi: string;
    blessingHi: string;
  }[];

  // Age Timelines
  milestones: {
    ageRange: string;
    focusAreaHi: string;
    forecastHi: string;
    favorableLevel: 'उत्कृष्ट' | 'प्रगतिशील' | 'संतुलन व सजगता' | 'सावधानी';
  }[];

  // Personalized Past / Present / Future & Improvements
  lifeTimeline: {
    pastHi: string;
    presentHi: string;
    futureHi: string;
    improvementsHi: string[];
  };

  // Mudra Therapy & Daily Shastric Prescription
  recommendedMudras: {
    nameHi: string;
    purposeHi: string;
    durationHi: string;
    techniqueHi: string;
  }[];

  // Gemstone, Yantra & Rudraksha Guidance
  remedialSuite: {
    gemstoneHi: string;
    rudrakshaHi: string;
    yantraHi: string;
    mantraHi: string;
    daanHi: string;
    lifestyleTipHi: string;
  };
}

export interface PalmImageMetrics {
  signature: number;
  isValidPalm: boolean;
  rejectionReason?: string;
  edgeDensity: number;       // 0..100 overall palm line/crease complexity
  upperZoneEnergy: number;   // 0..100 Heart line & upper mounts
  middleZoneEnergy: number;  // 0..100 Head line & central palm
  lowerZoneEnergy: number;   // 0..100 Life/Fate base zone
  warmthIndex: number;       // 0..100 skin warmth (R vs B channel)
  brightness: number;        // 0..100 average luminance
  skinRatio?: number;        // 0..1 YCbCr skin-tone pixel fraction
  luminanceStdDev?: number;  // texture variance (rejects solid/blank images)
}

function computePalmImageSignature(img: string | null): number {
  if (!img || img.length < 64) return 0;
  let hash = 0;
  const step = Math.max(1, Math.floor(img.length / 128));
  for (let i = 0; i < img.length; i += step) {
    hash = (hash * 31 + img.charCodeAt(i)) % 100003;
  }
  return hash;
}

/**
 * Real HTML5 Canvas Computer-Vision Palm Analyzer:
 * Extracts edge/crease density across Upper/Middle/Lower palm zones and skin warmth
 * so different hand photos produce distinct, image-grounded readings.
 */
export function extractPalmImageMetrics(dataUrl: string | null): Promise<PalmImageMetrics | null> {
  if (!dataUrl || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const lum = new Float32Array(size * size);
        let rSum = 0;
        let bSum = 0;
        let lumSum = 0;
        let lumSqSum = 0;
        let skinPixels = 0;
        const totalPixels = size * size;
        for (let i = 0; i < totalPixels; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          const l = 0.299 * r + 0.587 * g + 0.114 * b;
          lum[i] = l;
          rSum += r;
          bSum += b;
          lumSum += l;
          lumSqSum += l * l;
          // Standard YCbCr skin-tone envelope (checks presence of actual human skin pixels)
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
          if (l > 30 && l < 245 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) {
            skinPixels++;
          }
        }
        const meanLum = lumSum / totalPixels;
        const variance = Math.max(0, lumSqSum / totalPixels - meanLum * meanLum);
        const lumStdDev = Math.sqrt(variance);
        const skinRatio = skinPixels / totalPixels;

        let upperEdge = 0;
        let midEdge = 0;
        let lowerEdge = 0;
        let edgePixelCount = 0;
        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const idx = y * size + x;
            const gx = Math.abs(lum[idx + 1] - lum[idx - 1]);
            const gy = Math.abs(lum[idx + size] - lum[idx - size]);
            const grad = gx + gy;
            if (grad > 22) {
              edgePixelCount++;
              if (y < size * 0.36) upperEdge += grad;
              else if (y < size * 0.68) midEdge += grad;
              else lowerEdge += grad;
            }
          }
        }

        const edgeRatio = edgePixelCount / ((size - 2) * (size - 2));
        let rejectionReason: string | undefined;
        let isValidPalm = true;
        if (lumStdDev < 12 || edgeRatio < 0.025) {
          isValidPalm = false;
          rejectionReason = 'SOLID_OR_BLANK_IMAGE';
        } else if (skinRatio < 0.15) {
          isValidPalm = false;
          rejectionReason = 'NO_HUMAN_PALM_DETECTED';
        } else if (meanLum < 25 || meanLum > 240) {
          isValidPalm = false;
          rejectionReason = 'POOR_LIGHTING';
        }

        const norm = (val: number) => (isValidPalm ? Math.min(99, Math.max(15, Math.round(val / 320))) : 0);
        const uScore = norm(upperEdge);
        const mScore = norm(midEdge);
        const lScore = norm(lowerEdge);
        const totalEdge = isValidPalm ? Math.round((uScore + mScore + lScore) / 3) : 0;
        const avgR = rSum / totalPixels;
        const avgB = Math.max(1, bSum / totalPixels);
        const warmth = isValidPalm ? Math.min(99, Math.max(15, Math.round(((avgR / avgB) - 0.8) * 65))) : 0;
        const brightness = Math.min(99, Math.max(0, Math.round((meanLum / 255) * 100)));

        resolve({
          signature: computePalmImageSignature(dataUrl),
          isValidPalm,
          rejectionReason,
          edgeDensity: totalEdge,
          upperZoneEnergy: uScore,
          middleZoneEnergy: mScore,
          lowerZoneEnergy: lScore,
          warmthIndex: warmth,
          brightness,
          skinRatio: Number(skinRatio.toFixed(3)),
          luminanceStdDev: Number(lumStdDev.toFixed(2)),
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Real HTML5 Canvas Black & White Palm Line Extractor:
 * Converts a raw hand photo into a clean, high-contrast Black-on-White ridge/crease map
 * using grayscale conversion + local adaptive thresholding (integral image mean) so major
 * and minor palm lines stand out clearly like a traditional inked palm print.
 */
export function extractCleanBwPalmLinesImage(dataUrl: string | null): Promise<string | null> {
  if (!dataUrl || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const w = Math.max(120, Math.round((img.width || 300) * scale));
        const h = Math.max(120, Math.round((img.height || 400) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const src = ctx.getImageData(0, 0, w, h);
        const d = src.data;

        // 1. Grayscale luminance array
        const gray = new Float32Array(w * h);
        for (let i = 0; i < w * h; i++) {
          gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
        }

        // 2. Integral image for fast adaptive local mean (captures palm creases even under uneven lighting)
        const integral = new Float64Array((w + 1) * (h + 1));
        for (let y = 1; y <= h; y++) {
          let rowSum = 0;
          for (let x = 1; x <= w; x++) {
            rowSum += gray[(y - 1) * w + (x - 1)];
            integral[y * (w + 1) + x] = integral[(y - 1) * (w + 1) + x] + rowSum;
          }
        }

        const out = ctx.createImageData(w, h);
        const od = out.data;
        const radius = 12; // wider local window avoids darkening whole fingers/shadows

        for (let y = 0; y < h; y++) {
          const y0 = Math.max(0, y - radius);
          const y1 = Math.min(h - 1, y + radius);
          for (let x = 0; x < w; x++) {
            const x0 = Math.max(0, x - radius);
            const x1 = Math.min(w - 1, x + radius);
            const area = (x1 - x0 + 1) * (y1 - y0 + 1);
            const sum =
              integral[(y1 + 1) * (w + 1) + (x1 + 1)] -
              integral[y0 * (w + 1) + (x1 + 1)] -
              integral[(y1 + 1) * (w + 1) + x0] +
              integral[y0 * (w + 1) + x0];
            const localMean = sum / area;

            const idx = y * w + x;
            const gVal = gray[idx];

            // Sobel gradient for crisp edges
            let grad = 0;
            if (x > 0 && x < w - 1 && y > 0 && y < h - 1) {
              const gx = Math.abs(gray[idx + 1] - gray[idx - 1]);
              const gy = Math.abs(gray[idx + w] - gray[idx - w]);
              grad = gx + gy;
            }

            // Only keep genuine dark crease valleys relative to local skin brightness
            const darknessDiff = localMean - gVal;
            const isMainLine = darknessDiff > 8.5 || (grad > 34 && darknessDiff > 3.5);
            const isThinLine = darknessDiff > 5.4 && grad > 18;

            // Clean ink-on-white aesthetic (crisp dark lines, pure white skin/background)
            const outVal = isMainLine ? 12 : isThinLine ? 125 : 255;
            const p = idx * 4;
            od[p] = outVal;
            od[p + 1] = outVal;
            od[p + 2] = outVal;
            od[p + 3] = 255;
          }
        }

        ctx.putImageData(out, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function analyzeHands(
  rightHandImage: string | null,
  leftHandImage: string | null,
  userProfile?: UserProfile,
  rightMetrics?: PalmImageMetrics | null,
  leftMetrics?: PalmImageMetrics | null
): HandScanAnalysisResult {
  const rightImgSig = rightMetrics?.signature ?? computePalmImageSignature(rightHandImage);
  const leftImgSig = leftMetrics?.signature ?? computePalmImageSignature(leftHandImage);
  const combinedImgSig = (rightImgSig + leftImgSig) % 97;
  // Reject explicitly invalid/non-palm images immediately — never generate fabricated palm readings
  const hasRightMetrics = rightMetrics !== undefined && rightMetrics !== null;
  const hasLeftMetrics = leftMetrics !== undefined && leftMetrics !== null;
  const rightValid = hasRightMetrics ? rightMetrics!.isValidPalm !== false : false;
  const leftValid = hasLeftMetrics ? leftMetrics!.isValidPalm !== false : false;
  if ((hasRightMetrics || hasLeftMetrics) && !rightValid && !leftValid) {
    const reason = rightMetrics?.rejectionReason || leftMetrics?.rejectionReason || 'INVALID_PALM_IMAGE';
    throw new Error(
      `अमान्य हथेली चित्र (${reason}): कृपया अच्छी रोशनी में स्पष्ट खुली हथेली की फोटो अपलोड करें।`
    );
  }

  const userName = userProfile?.name?.trim() || 'साधक';
  const dobStr = (userProfile?.dob || (userProfile as any)?.birthDate || '').trim();
  const hasDob = Boolean(dobStr);
  const birthTimeStr = userProfile?.birthTime?.trim() || '';
  const birthPlaceStr = userProfile?.birthPlace?.trim() || userProfile?.address?.trim() || '';
  const gender = userProfile?.gender || 'male';

  // 1. NEVER invent Lagna, Moolank or Bhagyank from image pixel signatures!
  const missingKundali = {
    lagnaNumber: 0,
    lagnaSign: 'जन्म विवरण आवश्यक',
    lagnaLord: 'अज्ञात',
    moonSign: 'जन्म विवरण आवश्यक',
    nakshatra: 'अज्ञात (DOB व समय आवश्यक)',
    houses: [] as Array<{ signNumber: number }>
  };
  let kundali = missingKundali;
  if (hasDob && birthPlaceStr) {
    try {
      kundali = generateOfflineKundali(userName, dobStr, birthTimeStr || '12:00', birthPlaceStr);
    } catch {
      kundali = missingKundali;
    }
  }
  const moolank = hasDob ? calculateMoolank(dobStr) : 0;
  const bhagyank = hasDob ? calculateBhagyank(dobStr) : 0;

  const moolankRuler = PLANET_RULERS[moolank] || PLANET_RULERS[1];
  const bhagyankRuler = PLANET_RULERS[bhagyank] || PLANET_RULERS[1];

  // 2. PARSE DOB NUMBERS SAFELY (supports YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY)
  const dobSep = dobStr.includes('/') ? '/' : '-';
  const rawDobParts = dobStr.split(dobSep).map((p: string) => parseInt(p, 10));
  const isYmd = rawDobParts.length === 3 && rawDobParts[0] > 1000;
  const bYear = rawDobParts.length === 3 && !Number.isNaN(rawDobParts[isYmd ? 0 : 2]) ? rawDobParts[isYmd ? 0 : 2] : 1995;
  const bMonth = rawDobParts.length === 3 && !Number.isNaN(rawDobParts[1]) ? rawDobParts[1] : 5;
  const bDay = rawDobParts.length === 3 && !Number.isNaN(rawDobParts[isYmd ? 2 : 0]) ? rawDobParts[isYmd ? 2 : 0] : 15;

  // 3. SYNCHRONIZE PALM ELEMENT DIRECTLY WITH KUNDALI LAGNA & MOON SIGN
  // 1=Aries(Agni), 2=Taurus(Prithvi), 3=Gemini(Vayu), 4=Cancer(Jal)
  // 5=Leo(Agni), 6=Virgo(Prithvi), 7=Libra(Vayu), 8=Scorpio(Jal)
  // 9=Sagittarius(Agni), 10=Capricorn(Prithvi), 11=Aquarius(Vayu), 12=Pisces(Jal)
  const signElementMap: Record<number, 'agni' | 'prithvi' | 'vayu' | 'jal'> = {
    1: 'agni', 2: 'prithvi', 3: 'vayu', 4: 'jal',
    5: 'agni', 6: 'prithvi', 7: 'vayu', 8: 'jal',
    9: 'agni', 10: 'prithvi', 11: 'vayu', 12: 'jal'
  };

  const elemCandidates: ('agni' | 'prithvi' | 'vayu' | 'jal')[] = ['agni', 'prithvi', 'vayu', 'jal'];
  let handElement = signElementMap[kundali.lagnaNumber] || 'agni';
  if (rightMetrics || leftMetrics) {
    const activeM = rightMetrics || leftMetrics!;
    if (activeM.warmthIndex >= 72 && activeM.edgeDensity >= 55) handElement = 'agni';
    else if (activeM.warmthIndex < 45 && activeM.upperZoneEnergy >= 55) handElement = 'jal';
    else if (activeM.middleZoneEnergy > activeM.lowerZoneEnergy + 12) handElement = 'vayu';
    else if (activeM.edgeDensity < 45) handElement = 'prithvi';
    else handElement = elemCandidates[(activeM.edgeDensity + activeM.warmthIndex) % 4];
  }

  const elementMetadata: Record<'agni' | 'prithvi' | 'vayu' | 'jal', {
    nameHi: string;
    nameEn: string;
    elementDescHi: string;
    handTypeHi: string;
  }> = {
    agni: {
      nameHi: `अग्नि तत्व हथेली (${kundali.lagnaSign} लग्न व ${kundali.moonSign} राशि संरेखण)`,
      nameEn: 'Fire Palm (Agni Tattva)',
      elementDescHi: `लंबी हथेली व सशक्त उंगलियां; आपकी कुण्डली के लग्न स्वामी ${kundali.lagnaLord} व मूलांक ${moolank} (${moolankRuler.planetHi}) के अनुरूप आपके भीतर असीम नेतृत्व क्षमता, ओजस्वी निर्णय, साहस और कर्मठता विद्यमान है।`,
      handTypeHi: 'राजसिक व कर्मठ'
    },
    prithvi: {
      nameHi: `पृथ्वी तत्व हथेली (${kundali.lagnaSign} लग्न व ${kundali.moonSign} राशि संरेखण)`,
      nameEn: 'Earth Palm (Prithvi Tattva)',
      elementDescHi: `चौकोर हथेली व सुदृढ़ उंगलियां; आपकी कुण्डली के लग्न स्वामी ${kundali.lagnaLord} व मूलांक ${moolank} (${moolankRuler.planetHi}) के अनुरूप आप यथार्थवादी, धैर्यवान, स्थायी संपत्ति व व्यापार में कुशल निर्णय लेने वाले साधक हैं।`,
      handTypeHi: 'सात्विक व व्यावहारिक'
    },
    vayu: {
      nameHi: `वायु तत्व हथेली (${kundali.lagnaSign} लग्न व ${kundali.moonSign} राशि संरेखण)`,
      nameEn: 'Air Palm (Vayu Tattva)',
      elementDescHi: `चौकोर हथेली व लंबी प्रबुद्ध उंगलियां; आपकी कुण्डली के लग्न स्वामी ${kundali.lagnaLord} व मूलांक ${moolank} (${moolankRuler.planetHi}) के प्रभाव से आपकी तार्किक बुद्धि, संवाद कौशल, अध्ययन-अध्यापन व लेखन प्रतिभा अत्यंत प्रखर है।`,
      handTypeHi: 'प्रबुद्ध व विचारक'
    },
    jal: {
      nameHi: `जल तत्व हथेली (${kundali.lagnaSign} लग्न व ${kundali.moonSign} राशि संरेखण)`,
      nameEn: 'Water Palm (Jal Tattva)',
      elementDescHi: `लंबी कोमल हथेली व कलात्मक उंगलियां; आपकी कुण्डली के लग्न स्वामी ${kundali.lagnaLord} व मूलांक ${moolank} (${moolankRuler.planetHi}) के अनुरूप आप गहन कल्पनाशक्ति, करुणा, आध्यात्मिक अंतर्ज्ञान व परोपकारी स्वभाव के धनी हैं।`,
      handTypeHi: 'भावुक व अंतर्ज्ञानी'
    }
  };

  const elemInfo = elementMetadata[handElement];

  // 4. IMAGE-SYNCHRONIZED + KUNDALI METRICS (Real Canvas Palm Line & Zone Energy)
  const rEdge = rightMetrics?.edgeDensity ?? 55;
  const lEdge = leftMetrics?.edgeDensity ?? 55;
  const uEnergy = rightMetrics?.upperZoneEnergy ?? leftMetrics?.upperZoneEnergy ?? 60;
  const mEnergy = rightMetrics?.middleZoneEnergy ?? leftMetrics?.middleZoneEnergy ?? 60;
  const lEnergy = rightMetrics?.lowerZoneEnergy ?? leftMetrics?.lowerZoneEnergy ?? 60;

  const karmaVsDestinyScore = Math.min(96, Math.max(62, Math.round(68 + (rEdge + lEdge) * 0.14 + (rightImgSig % 7))));
  const vitalityScore = Math.min(96, Math.max(58, Math.round(58 + lEnergy * 0.32 + (rightImgSig % 6))));
  // Non-predictive internal placeholder (never displayed as lifespan years in UI/PDF)
  const estimatedLongevityYears = 0;
  const focusScore = Math.min(96, Math.max(58, Math.round(58 + mEnergy * 0.32 + (leftImgSig % 6))));
  const emotionalScore = Math.min(96, Math.max(58, Math.round(58 + uEnergy * 0.32 + (leftImgSig % 6))));
  const fortuneScore = Math.min(96, Math.max(60, 66 + ((moolank * 4 + bhagyank * 3 + (combinedImgSig % 7)) % 28)));
  const fameScore = Math.min(96, Math.max(60, 64 + ((bDay + kundali.lagnaNumber * 2 + (rightImgSig % 9)) % 30)));
  const businessScore = Math.min(96, Math.max(60, 65 + ((moolank * 3 + bMonth * 4 + (leftImgSig % 7)) % 28)));
  const compatibilityScore = Math.min(96, Math.max(62, 66 + ((bDay * 2 + bhagyank * 5 + (combinedImgSig % 9)) % 28)));

  const lineTier = (score: number): 'strong' | 'balanced' | 'growing' =>
    score >= 82 ? 'strong' : score >= 70 ? 'balanced' : 'growing';
  const lineTierLabelHi = (score: number) =>
    score >= 82 ? 'मजबूत' : score >= 70 ? 'संतुलित' : 'विकासशील';
  const dobContextPrefix = hasDob
    ? `आपकी जन्म कुण्डली (${kundali.moonSign.split('(')[0].trim()} राशि, मूलांक ${moolank})`
    : 'आपकी अपलोड की गई हथेली की रेखाओं के अनुसार';

  // Milestone wealth rise ages derived from Moolank & Bhagyank cycles
  const wealthRiseAge = [
    24 + (moolank % 4),
    28 + (bhagyank % 5),
    35 + ((moolank + bhagyank) % 6),
    42 + (bMonth % 5),
    50 + (bDay % 6)
  ].sort((a, b) => a - b);

  // 5. 7 MOUNTS ELEVATION SYNCHRONIZED WITH KUNDALI LORDS
  const isSunLover = kundali.lagnaLord.includes('सूर्य') || moolank === 1;
  const isGuruLover = kundali.lagnaLord.includes('बृहस्पति') || kundali.lagnaLord.includes('गुरु') || moolank === 3;
  const isSaturnLover = kundali.lagnaLord.includes('शनि') || moolank === 8;
  const isMercuryLover = kundali.lagnaLord.includes('बुध') || moolank === 5;
  const isVenusLover = kundali.lagnaLord.includes('शुक्र') || moolank === 6;
  const isMarsLover = kundali.lagnaLord.includes('मंगल') || moolank === 9;
  const isMoonLover = kundali.lagnaLord.includes('चन्द्र') || moolank === 2;

  const mountElev = (base: number, zoneEnergy: number, dominant: boolean) =>
    Math.min(95, Math.max(58, Math.round(base + zoneEnergy * 0.22 + (dominant ? 10 : 0))));

  const mounts = [
    {
      id: 'guru',
      nameHi: 'गुरु पर्वत (Mount of Jupiter)',
      planetHi: 'बृहस्पति (ज्ञान, धर्म व विवेक)',
      elevationPercent: mountElev(60, uEnergy, isGuruLover),
      statusHi: isGuruLover ? 'प्रमुख सक्रिय एवं मार्गदर्शक' : (uEnergy >= 62 ? 'उन्नत व संतुलित' : 'विकासशील व शांत'),
      influenceHi: `${dobContextPrefix} में गुरु पर्वत ज्ञान, स्वाभिमान, नेतृत्व और गुरु-कृपा की भावना को दर्शाता है।`,
      remedyHi: 'माथे पर केसर-चंदन का तिलक लगाएं और गुरुवार को पीले फल या चने की दाल का दान करें।',
      isPrimaryDominant: isGuruLover
    },
    {
      id: 'shani',
      nameHi: 'शनि पर्वत (Mount of Saturn)',
      planetHi: 'शनिदेव (कर्म, न्याय व अनुशासन)',
      elevationPercent: mountElev(58, mEnergy, isSaturnLover),
      statusHi: isSaturnLover ? 'प्रमुख कर्म प्रधान' : (mEnergy >= 62 ? 'संतुलित व स्थिर' : 'अभ्यास से प्रबल होने योग्य'),
      influenceHi: 'कर्मठता, अनुशासन, धैर्य और निरंतर परिश्रम का सकारात्मक प्रतिफल शनि पर्वत से जुड़ता है।',
      remedyHi: 'शनिवार को पीपल वृक्ष के नीचे सरसों के तेल का दीपक जलाएं और परिश्रमी लोगों का सम्मान करें।',
      isPrimaryDominant: isSaturnLover
    },
    {
      id: 'surya',
      nameHi: 'सूर्य पर्वत (Mount of Sun)',
      planetHi: 'सूर्यदेव (यश, आत्मबल व सम्मान)',
      elevationPercent: mountElev(59, uEnergy, isSunLover),
      statusHi: isSunLover ? 'तेजस्वी एवं प्रमुख' : (uEnergy >= 60 ? 'उन्नत व सकारात्मक' : 'धीरे-धीरे निखरने योग्य'),
      influenceHi: `${dobContextPrefix} के अनुरूप आत्मविश्वास, रचनात्मकता और कार्यक्षेत्र में मान-सम्मान से सूर्य ऊर्जा जुड़ती है।`,
      remedyHi: 'प्रातः तांबे के पात्र से सूर्य को अर्घ्य दें और "ॐ घृणिः सूर्याय नमः" का 11 बार स्मरण करें।',
      isPrimaryDominant: isSunLover
    },
    {
      id: 'budh',
      nameHi: 'बुध पर्वत (Mount of Mercury)',
      planetHi: 'बुध देव (वाणी, वाणिज्य व मेधा)',
      elevationPercent: mountElev(58, mEnergy, isMercuryLover),
      statusHi: isMercuryLover ? 'प्रमुख सक्रिय व संवाद कुशल' : (mEnergy >= 60 ? 'संतुलित व सक्रिय' : 'विकासशील व सजग'),
      influenceHi: 'स्पष्ट संवाद, तार्किक निर्णय, व्यापारिक समझ और वित्तीय योजना बनाने में बुध ऊर्जा सहायक होती है।',
      remedyHi: 'बुधवार को गौमाता को हरा चारा खिलाएं और "ॐ बुं बुधाय नमः" का शांत मन से जप करें।',
      isPrimaryDominant: isMercuryLover
    },
    {
      id: 'shukra',
      nameHi: 'शुक्र पर्वत (Mount of Venus)',
      planetHi: 'शुक्राचार्य (वैभव, कला व स्नेह)',
      elevationPercent: mountElev(60, lEnergy, isVenusLover),
      statusHi: isVenusLover ? 'प्रमुख पुष्ट व कलात्मक' : (lEnergy >= 60 ? 'संतुलित व सौम्य' : 'संयम व साधना से खिलने योग्य'),
      influenceHi: 'पारिवारिक प्रेम, रचनात्मकता, सुख-सुविधा और मधुर व्यवहार की प्रवृत्ति शुक्र क्षेत्र से जुड़ी है।',
      remedyHi: 'शुक्रवार को स्वच्छता रखें, घर में हल्की सुगंध जलाएं और माता-पिता/परिवार का सम्मान करें।',
      isPrimaryDominant: isVenusLover
    },
    {
      id: 'mangal',
      nameHi: 'मंगल पर्वत (Mount of Mars)',
      planetHi: 'मंगल देव (शौर्य, ऊर्जा व पराक्रम)',
      elevationPercent: mountElev(59, lEnergy, isMarsLover),
      statusHi: isMarsLover ? 'प्रमुख साहसी व ऊर्जावान' : (lEnergy >= 60 ? 'सुदृढ़ व संतुलित' : 'नियमित व्यायाम से पुष्ट होने योग्य'),
      influenceHi: 'संकटों में धैर्य, आत्मरक्षा, लक्ष्य के प्रति दृढ़ता और सकारात्मक ऊर्जा मंगल से प्राप्त होती है।',
      remedyHi: 'नित्य हनुमान चालीसा का पाठ करें और सुबह 15 मिनट टहलने/प्राणायाम का नियम बनाएं।',
      isPrimaryDominant: isMarsLover
    },
    {
      id: 'chandra',
      nameHi: 'चंद्र पर्वत (Mount of Moon)',
      planetHi: 'चंद्रमा (मन, कल्पना व शांति)',
      elevationPercent: mountElev(58, (uEnergy + lEnergy) * 0.5, isMoonLover),
      statusHi: isMoonLover ? 'प्रमुख शांत व अंतर्ज्ञानी' : (uEnergy >= 58 ? 'संतुलित व संवेदनशील' : 'ध्यान से स्थिर होने योग्य'),
      influenceHi: `${dobContextPrefix} में चंद्र पर्वत मानसिक शांति, कल्पनाशक्ति, यात्रा और अंतर्ज्ञान का प्रतीक है।`,
      remedyHi: 'सोमवार को शिवलिंग पर जल अर्पित करें और रात्रि में मन शांत करने हेतु "ॐ सोमाय नमः" का स्मरण करें।',
      isPrimaryDominant: isMoonLover
    }
  ];

  // 6. DYNAMIC SACRED SIGNS (Derived from actual Palm Zone Metrics & Kundali — not identical for every user)
  const hasPalmPhoto = Boolean(rightHandImage || leftHandImage);
  const signPool = [
    {
      id: 'dhan_trikon',
      active: (mEnergy >= 55 && lEnergy >= 50) || isMercuryLover || moolank === 5 || moolank === 6,
      nameHi: 'वृहद धन त्रिकोण (Great Money Triangle)',
      icon: '🔺',
      locationHi: 'हथेली के केंद्र में (जीवन, मस्तिष्क व बुध रेखा के मिलन स्थल पर)',
      meaningHi: `आपकी कुण्डली के धन भाव (${kundali.houses[1]?.signNumber || 2} राशि) व कर्म संरेखण से धन संचय का प्रबल योग।`,
      blessingHi: 'आप धन कमाने के साथ-साथ उसे दीर्घकाल तक सुरक्षित रखने की उत्तम क्षमता रखते हैं।'
    },
    {
      id: 'matsya',
      active: (lEnergy >= 58 && rEdge >= 52) || isGuruLover || isMoonLover || moolank === 3 || moolank === 7,
      nameHi: 'मत्स्य चिह्न संकेत (Fish Sign Tendency - केतु क्षेत्र)',
      icon: '🐟',
      locationHi: 'मणिबंध एवं केतु पर्वत के संधि स्थल पर',
      meaningHi: `पूर्वजन्म के पुण्यों और नक्षत्र ${kundali.nakshatra} के प्रभाव से दैवीय सुरक्षा व आकस्मिक उन्नति।`,
      blessingHi: 'जीवन के उत्तरार्ध में ईश्वरीय कृपा से प्रतिष्ठा और स्थिर समृद्धि प्राप्त होगी।'
    },
    {
      id: 'trishul',
      active: (uEnergy >= 56 && rEdge >= 56) || isSunLover || isMarsLover || moolank === 1 || moolank === 9,
      nameHi: 'शिव त्रिशूल प्रभाव (Trishul Indication)',
      icon: '🔱',
      locationHi: isSunLover ? 'सूर्य रेखा के शीर्ष पर' : 'हृदय व भाग्य रेखा के शीर्ष पर',
      meaningHi: `लग्न स्वामी ${kundali.lagnaLord} की ऊर्जा व कर्म प्रबलता से संकटों से रक्षा और कार्यसिद्धि।`,
      blessingHi: 'धर्म व निष्ठा से किए गए कार्यों में अंतिम विजय प्राप्त होती है।'
    },
    {
      id: 'guru_valay',
      active: isGuruLover || isSaturnLover || moolank === 3 || moolank === 8 || uEnergy >= 64,
      nameHi: 'गुरु वलय योग (Ring of Solomon Indication)',
      icon: '👑',
      locationHi: 'तर्जनी उंगली के मूल में गुरु पर्वत पर',
      meaningHi: `देवगुरु बृहस्पति की कृपा से अच्छी समझबूझ व सही सलाह देने की क्षमता।`,
      blessingHi: 'आपकी सहज बुद्धि कठिन निर्णयों में सही मार्ग पहचानने में सहायक है।'
    },
    {
      id: 'kamal',
      active: isVenusLover || isMoonLover || moolank === 2 || moolank === 6 || (rightMetrics?.warmthIndex ?? 50) >= 62,
      nameHi: 'पद्म / कमल आभा योग (Lotus Energy)',
      icon: '🪷',
      locationHi: 'चंद्र एवं शुक्र पर्वत के संगम क्षेत्र में',
      meaningHi: `सौंदर्य, कलात्मकता, पारिवारिक आकर्षण व ${kundali.moonSign} राशि के शांत संस्कार।`,
      blessingHi: 'समाज में सौम्य व्यवहार के कारण विशेष प्रेम और आदर प्राप्त होगा।'
    },
    {
      id: 'dwaj',
      active: isSunLover || isMercuryLover || isSaturnLover || moolank === 4 || moolank === 8 || lEdge >= 58,
      nameHi: 'ध्वज चिह्न संकेत (Banner of Success)',
      icon: '🚩',
      locationHi: 'शनि अथवा सूर्य पर्वत के मध्य भाग में',
      meaningHi: `कर्मठता और लगन के बल पर ${kundali.lagnaSign} लग्न के अनुकूल स्थायी कीर्ति व सफलता।`,
      blessingHi: 'निरंतर परिश्रम से दीर्घकालिक सम्मान व पदोन्नति के योग बनते हैं।'
    }
  ];

  const matchedSigns = signPool.filter((s) => s.active).slice(0, 3);
  const identifiedSigns = (matchedSigns.length > 0
    ? matchedSigns
    : [
        {
          id: 'karma_rekha_prakash',
          active: true,
          nameHi: 'कर्म-निष्ठा आभा संकेत',
          icon: '🙏',
          locationHi: 'दायाँ हाथ (पुरुषार्थ क्षेत्र)',
          meaningHi: 'वर्तमान छवि में किसी विशिष्ट दुर्लभ चिह्न की पुष्टि नहीं हुई — उज्ज्वल रोशनी में साफ़ फोटो अपलोड करें।',
          blessingHi: 'निरंतर सत्कर्म, श्रद्धा और अनुशासन ही सबसे बड़ा शुभ योग बनाते हैं।'
        }
      ]
  ).map(({ active: _a, ...rest }) => ({
    ...rest,
    locationHi: hasPalmPhoto ? rest.locationHi : `${rest.locationHi} (जन्म-कुण्डली आधारित अनुमान — स्पष्ट फोटो अपलोड करें)`
  }));

  const weakestMount = [...mounts].sort((a, b) => a.elevationPercent - b.elevationPercent)[0];
  const dominantMount = [...mounts].sort((a, b) => b.elevationPercent - a.elevationPercent)[0];
  const mountRemedialMap: Record<string, { yantra: string; rudraksha: string; mantra: string; daan: string }> = {
    guru: { yantra: 'श्री गुरु यन्त्र', rudraksha: 'पंचमुखी रुद्राक्ष', mantra: 'ॐ बृं बृहस्पतये नमः', daan: 'गुरुवार को भीगी चने की दाल व पीला फल दान' },
    shani: { yantra: 'श्री शनि शांति यन्त्र', rudraksha: 'सातमुखी रुद्राक्ष', mantra: 'ॐ शं शनैश्चराय नमः', daan: 'शनिवार को काले तिल या सरसों तेल का दान' },
    surya: { yantra: 'श्री सूर्य यन्त्र', rudraksha: 'एकमुखी अथवा बारहमुखी रुद्राक्ष', mantra: 'ॐ घृणिः सूर्याय नमः', daan: 'रविवार को गुड़ व गेहूं की सेवा' },
    budh: { yantra: 'श्री बुध यन्त्र', rudraksha: 'चारमुखी रुद्राक्ष', mantra: 'ॐ बुं बुधाय नमः', daan: 'बुधवार को गौमाता को हरा चारा या हरी मूंग' },
    shukra: { yantra: 'श्री सम्पूर्ण महालक्ष्मी यन्त्र / श्री यन्त्र', rudraksha: 'छहमुखी रुद्राक्ष', mantra: 'ॐ शुं शुक्राय नमः', daan: 'शुक्रवार को मिश्री, चावल या सफेद वस्त्र सेवा' },
    mangal: { yantra: 'श्री मंगल यन्त्र', rudraksha: 'तीनमुखी रुद्राक्ष', mantra: 'ॐ अं अंगारकाय नमः', daan: 'मंगलवार को लाल मसूर या गुड़-चना सेवा' },
    chandra: { yantra: 'श्री चंद्र यन्त्र', rudraksha: 'दोमुखी रुद्राक्ष', mantra: 'ॐ सोमाय नमः', daan: 'सोमवार को जल, दूध या चावल का दान' }
  };
  const focusRemedy = mountRemedialMap[weakestMount.id] || mountRemedialMap.guru;

  const mudraCandidates = [
    {
      score: focusScore,
      nameHi: 'ज्ञान मुद्रा (Gyan Mudra)',
      purposeHi: `मस्तिष्क रेखा (${lineTierLabelHi(focusScore)} • ${focusScore}%) में एकाग्रता व स्पष्ट निर्णय बढ़ाने हेतु`,
      durationHi: 'प्रतिदिन 10 से 15 मिनट प्रातः',
      techniqueHi: 'तर्जनी उंगली के पोर को अंगूठे के पोर से हल्के से स्पर्श करें, शेष तीन उंगलियां सीधी रखें।'
    },
    {
      score: vitalityScore,
      nameHi: 'प्राण मुद्रा (Pran Mudra)',
      purposeHi: `जीवन रेखा (${lineTierLabelHi(vitalityScore)} • ${vitalityScore}%) में उत्साह व शारीरिक ऊर्जा बढ़ाने हेतु`,
      durationHi: 'प्रतिदिन 10 से 15 मिनट प्रातः',
      techniqueHi: 'कनिष्ठिका व अनामिका उंगली के पोरों को अंगूठे के पोर से मिलाएं, तर्जनी व मध्यमा सीधी रखें।'
    },
    {
      score: fortuneScore,
      nameHi: 'कुबेर मुद्रा (Kuber Mudra)',
      purposeHi: `भाग्य रेखा (${lineTierLabelHi(fortuneScore)} • ${fortuneScore}%) में संकल्प शक्ति व कार्य-सिद्धि बढ़ाने हेतु`,
      durationHi: 'प्रतिदिन 10 मिनट शांत मन से',
      techniqueHi: 'तर्जनी व मध्यमा को अंगूठे के पोर से मिलाएं और शेष दो उंगलियों को हथेली की ओर मोड़ें।'
    },
    {
      score: emotionalScore,
      nameHi: 'अपान वायु मुद्रा (Apan Vayu Mudra)',
      purposeHi: `हृदय रेखा (${lineTierLabelHi(emotionalScore)} • ${emotionalScore}%) में मानसिक शांति व भावनात्मक संतुलन हेतु`,
      durationHi: 'प्रतिदिन 10 मिनट संध्या समय',
      techniqueHi: 'तर्जनी को अंगूठे के मूल पर लगाएं, मध्यमा व अनामिका को अंगूठे के पोर से हल्के से जोड़ें।'
    }
  ]
    .sort((a, b) => a.score - b.score)
    .map(({ score: _s, ...rest }) => rest);

  return {
    handElement,
    elementNameHi: elemInfo.nameHi,
    elementNameEn: elemInfo.nameEn,
    elementDescHi: elemInfo.elementDescHi,
    handTypeHi: elemInfo.handTypeHi,

    vedicAnchor: {
      lagnaSignHi: kundali.lagnaSign,
      moonSignHi: kundali.moonSign,
      nakshatraHi: kundali.nakshatra,
      moolank,
      bhagyank,
      primaryRulerPlanetHi: moolankRuler.planetHi,
      dominantElementHi: moolankRuler.elementHi
    },

    karmaVsDestinyScore,
    karmaNarrativeHi: `दायाँ हाथ (Right Hand) आपके वर्तमान पुरुषार्थ और मेहनत का दर्पण है। ${dobContextPrefix} में आपका कर्म सूचकांक ${karmaVsDestinyScore}% है — यह दिखाता है कि आपकी नियमित मेहनत और सकारात्मक सोच ही आपका सबसे बड़ा बल है।`,
    destinyNarrativeHi: `बायाँ हाथ (Left Hand) जन्मजात संस्कार और अंतर्निहित क्षमताओं का प्रतीक है। ${hasDob ? `आपकी चंद्र राशि ${kundali.moonSign} (नक्षत्र: ${kundali.nakshatra})` : 'आपकी बायीं हथेली की ऊर्जा'} के अनुरूप आपके भीतर सीखने, समझने और आगे बढ़ने की स्वाभाविक शक्ति विद्यमान है।`,

    lifeLine: {
      nameHi: 'जीवन रेखा (ऊर्जा, उत्साह व जीवनशैली)',
      vitalityScore,
      estimatedLongevityYears,
      natureHi: lineTier(vitalityScore) === 'strong' ? 'स्पष्ट व ऊर्जावान' : lineTier(vitalityScore) === 'balanced' ? 'संतुलित व स्थिर' : 'संयम व अभ्यास से प्रबल होने योग्य',
      descriptionHi: lineTier(vitalityScore) === 'strong'
        ? `${userName}, आपकी जीवन रेखा ऊर्जा और उत्साह से भरी है। कठिन परिस्थितियों में भी जल्दी संभलकर आगे बढ़ना आपकी विशेषता है।`
        : lineTier(vitalityScore) === 'balanced'
          ? `${userName}, आपकी जीवन रेखा संतुलित है। नियमित दिनचर्या, अच्छा भोजन और सकारात्मक सोच से आपकी ऊर्जा और भी स्थिर रहेगी।`
          : `${userName}, आपकी जीवन रेखा संकेत देती है कि काम के साथ आराम, गहरी नींद और प्रातः ध्यान पर ध्यान देने से आपका उत्साह तेज़ी से बढ़ेगा।`,
      auspiciousMarks: hasPalmPhoto ? ['शुक्र क्षेत्र के पास निरंतर प्रवाह', 'सकारात्मक जीवन-ऊर्जा संकेत'] : ['जन्म विवरण आधारित सामान्य संकेत (स्पष्ट फोटो अपलोड करें)'],
      remedyHi: 'प्रातः गुनगुना जल पिएं, 15 मिनट टहलें और शांत मन से महामृत्युंजय मंत्र का 11 बार स्मरण करें।'
    },

    headLine: {
      nameHi: 'मस्तिष्क रेखा (सोच, विवेक व निर्णय)',
      focusScore,
      intellectTypeHi: elemInfo.handTypeHi,
      descriptionHi: lineTier(focusScore) === 'strong'
        ? `${userName}, आपकी सोच स्पष्ट और व्यावहारिक है। ${hasDob ? `आपकी ${kundali.moonSign} राशि` : 'आपकी हथेली की संरचना'} के अनुसार आप बड़े निर्णय शांति और समझदारी से लेने में सक्षम हैं।`
        : lineTier(focusScore) === 'balanced'
          ? `${userName}, आपकी बुद्धि में कल्पना और तर्क का सुंदर मेल है। महत्वपूर्ण निर्णयों से पहले थोड़ा समय लेकर लिखने से परिणाम और बेहतर होंगे।`
          : `${userName}, आपकी मस्तिष्क रेखा बताती है कि एक समय में एक ही लक्ष्य पर ध्यान लगाने से आपकी कार्यक्षमता और आत्मविश्वास दोगुना होगा।`,
      auspiciousMarks: hasPalmPhoto ? ['विवेक व व्यवहारिकता का संतुलन', 'स्पष्ट चिंतन प्रवृत्ति'] : ['स्पष्ट फोटो अपलोड कर रेखा विस्तार देखें'],
      remedyHi: `नित्य 10 मिनट ज्ञान मुद्रा करें और इष्ट मंत्र "${focusRemedy.mantra}" का शांत चित्त से जप करें।`
    },

    heartLine: {
      nameHi: 'हृदय रेखा (प्रेम, भाव व संबंध)',
      emotionalScore,
      heartNatureHi: lineTier(emotionalScore) === 'strong' ? 'उदार, निष्ठावान व शांत' : lineTier(emotionalScore) === 'balanced' ? 'संवेदनशील व समझदार' : 'आत्म-शांति व संवाद की आवश्यकता',
      descriptionHi: lineTier(emotionalScore) === 'strong'
        ? `${userName}, आप दिल से साफ़ और अपनों के प्रति निष्ठावान हैं। आपका विनम्र स्वभाव ही रिश्तों में विश्वास और सम्मान बढ़ाता है।`
        : lineTier(emotionalScore) === 'balanced'
          ? `${userName}, आप भावनाओं को गहराई से महसूस करते हैं। कभी-कभी मन की बात शांत होकर साझा करने से रिश्तों में और मिठास आती है।`
          : `${userName}, तनाव से बचने और मन शांत रखने पर विशेष ध्यान दें। नियमित प्राणायाम व सकारात्मक संगति से हृदय हल्का और प्रसन्न रहेगा।`,
      auspiciousMarks: hasPalmPhoto ? ['भावनात्मक संवेदनशीलता', 'परिवार के प्रति समर्पण भाव'] : ['स्पष्ट फोटो अपलोड कर रेखा विस्तार देखें'],
      relationshipStatusHi: 'आपसी आदर, धैर्य और मधुर संवाद से संबंधों में स्थायी सुख बना रहेगा।',
      remedyHi: 'प्रातः अनुलोम-विलोम प्राणायाम करें और शांत मन से "ॐ नमः शिवाय" का 11 बार जप करें।'
    },

    fateLine: {
      nameHi: 'भाग्य रेखा (करियर, कार्य व प्रगति)',
      fortuneScore,
      careerTrajectoryHi: lineTier(fortuneScore) === 'strong' ? 'निरंतर प्रगति व अवसर' : lineTier(fortuneScore) === 'balanced' ? 'स्थिर वृद्धि व मेहनत का फल' : 'योजना व अनुशासन से उत्थान',
      wealthRiseAge,
      descriptionHi: lineTier(fortuneScore) === 'strong'
        ? `${userName}, आपकी कर्म व भाग्य रेखा सक्रिय है। ${wealthRiseAge[1] || 28} वर्ष के आसपास से नए अवसर, कौशल विकास और स्थायी प्रगति के अच्छे संकेत बनते हैं।`
        : lineTier(fortuneScore) === 'balanced'
          ? `${userName}, आपकी प्रगति धीरे-धीरे परंतु मज़बूत आधार के साथ होती है। धैर्य और निरंतर अभ्यास आपको लंबे समय में स्थिर सफलता दिलाएगा।`
          : `${userName}, आपकी रेखा बताती है कि स्पष्ट योजना, नियमित बचत और सही मार्गदर्शन चुनने से आने वाले समय में करियर को नई गति मिलेगी।`,
      auspiciousMarks: hasPalmPhoto ? ['शनि क्षेत्र की ओर कर्म-प्रवाह', 'निरंतर पुरुषार्थ संकेत'] : ['सटीक कर्म विश्लेषण हेतु स्पष्ट फोटो अपलोड करें'],
      remedyHi: focusRemedy.daan + ' करें और अपने कार्य में ईमानदारी व समयबद्धता बनाए रखें।'
    },

    sunLine: {
      nameHi: 'सूर्य रेखा (आत्मविश्वास, यश व पहचान)',
      fameScore,
      fameStatusHi: isSunLover || fameScore >= 82 ? 'सकारात्मक पहचान व सम्मान' : 'निरंतर प्रयास से निखरती प्रतिष्ठा',
      descriptionHi: lineTier(fameScore) === 'strong'
        ? `${userName}, आपके भीतर नेतृत्व और रचनात्मक चमक है। सच्चे प्रयास और विनम्रता से समाज व कार्यक्षेत्र में आपको अच्छा मान-सम्मान मिलेगा।`
        : `${userName}, अपनी कला, ज्ञान और काम को नियमित निखारते रहें — समय के साथ आपकी अलग पहचान और सम्मान अवश्य बढ़ता जाएगा।`,
      auspiciousMarks: hasPalmPhoto ? ['आत्मबल व सृजनात्मकता संकेत'] : ['स्पष्ट फोटो अपलोड कर विवरण देखें'],
      remedyHi: 'प्रातः तांबे के लोटे से सूर्यदेव को अर्घ्य दें और अपने बड़ों का आदर करें।'
    },

    mercuryLine: {
      nameHi: 'बुध रेखा (संवाद, व्यापार व समझ)',
      businessAcumenScore: businessScore,
      healthStatusHi: 'सजग संवाद व संतुलित दिनचर्या',
      descriptionHi: lineTier(businessScore) === 'strong'
        ? `${userName}, आपकी बातचीत और व्यवहारिक समझ अच्छी है। व्यापार, परामर्श या शिक्षा से जुड़े कामों में यह गुण आपका बड़ा सहारा बनेगा।`
        : `${userName}, बोलने से पहले थोड़ा सोचने और वित्तीय हिसाब-किताब लिखित रखने से आपके काम और भी व्यवस्थित व सफल होंगे।`,
      auspiciousMarks: hasPalmPhoto ? ['व्यावहारिक संवाद कौशल संकेत'] : ['स्पष्ट फोटो अपलोड कर विवरण देखें'],
      remedyHi: 'बुधवार को गौमाता को हरा चारा खिलाएं और अनावश्यक विवाद से दूर रहें।'
    },

    marriageLine: {
      nameHi: 'विवाह रेखा (दांपत्य व पारिवारिक सुख)',
      compatibilityScore,
      timingAge: 25 + (bhagyank % 5),
      descriptionHi: `${userName}, यह रेखा जीवनसाथी और परिवार के साथ प्रेम, समझदारी और परस्पर सहयोग की भावना दर्शाती है। धैर्य और मधुर वाणी से गृहस्थ जीवन सुखमय बनता है।`,
      remedyHi: 'गुरुवार को श्रद्धा से पूजन करें और अपनों के प्रति सदैव मधुर व आदरपूर्ण वचन बोलें।'
    },

    mounts,
    identifiedSigns,

    milestones: [
      {
        ageRange: `${wealthRiseAge[0] - 2} - ${wealthRiseAge[0] + 2} वर्ष`,
        focusAreaHi: 'सीखने, कौशल व आत्मनिर्भरता का चरण',
        forecastHi: 'नई विद्या, सही आदतों और आत्मविश्वास की नींव रखने का सकारात्मक समय।',
        favorableLevel: 'प्रगतिशील'
      },
      {
        ageRange: `${wealthRiseAge[1] - 2} - ${wealthRiseAge[1] + 2} वर्ष`,
        focusAreaHi: 'करियर विकास व नए अवसरों का समय',
        forecastHi: 'मेहनत से कार्यक्षेत्र में मजबूती, आर्थिक संतुलन और पारिवारिक प्रसन्नता बढ़ने के संकेत।',
        favorableLevel: 'उत्कृष्ट'
      },
      {
        ageRange: `${wealthRiseAge[2] - 2} - ${wealthRiseAge[2] + 2} वर्ष`,
        focusAreaHi: 'विस्तार, अनुभव व प्रतिष्ठा का दौर',
        forecastHi: 'जिम्मेदारियों में वृद्धि, नए अनुभव और परिश्रम के परिणाम मिलने का अच्छा समय।',
        favorableLevel: 'उत्कृष्ट'
      },
      {
        ageRange: '45 - 50 वर्ष',
        focusAreaHi: 'स्वास्थ्य, संतुलन व सुरक्षित भविष्य काल',
        forecastHi: 'अच्छी दिनचर्या, नियमित जांच और समझदारी भरे निवेश से आने वाला जीवन और सुरक्षित व शांत बनता है।',
        favorableLevel: 'संतुलन व सजगता'
      },
      {
        ageRange: '52 - 60+ वर्ष',
        focusAreaHi: 'संतोष, मार्गदर्शन व आध्यात्मिक शांति',
        forecastHi: 'परिवार में प्रेम, अनुभव साझा करने का सुख, तीर्थाटन और मानसिक शांति के शुभ संकेत।',
        favorableLevel: 'उत्कृष्ट'
      }
    ],

    lifeTimeline: {
      pastHi: hasDob
        ? `${userName}, आपका शुरुआती समय अनुभव, धैर्य और ज़िम्मेदारियाँ सीखने में बीता है। आपकी राशि ${kundali.moonSign.split('(')[0].trim()} व बायीं हथेली के संस्कार दिखाते हैं कि आपने कठिन समय से भी कुछ अच्छा सीखा है।`
        : `${userName}, आपकी बायीं हथेली (जन्मजात संस्कार) बताती है कि अब तक के अनुभवों ने आपको भीतर से अधिक मज़बूत और समझदार बनाया है।`,
      presentHi: `अभी आपके लिए "${dominantMount.nameHi.split('(')[0].trim()}" आपकी ताकत है और "${weakestMount.nameHi.split('(')[0].trim()}" पर थोड़ा ध्यान देने से बड़ा संतुलन आएगा। जल्दबाज़ी छोड़कर एक स्पष्ट दिशा में नियमित मेहनत करें।`,
      futureHi: hasDob
        ? `आने वाले समय में (${wealthRiseAge[1] || 28} से ${wealthRiseAge[3] || 42} वर्ष के बीच) सही आदतों, निरंतर साधना और सकारात्मक कर्म से स्थिरता, बेहतर अवसर और मन की शांति बढ़ने के शुभ संकेत हैं।`
        : `आपकी दाहिनी हथेली (कर्म क्षेत्र) का संदेश स्पष्ट है — विश्वास, धैर्य और नियमित प्रयास से आपका आने वाला समय पहले से अधिक उज्ज्वल और संतुलित बनेगा।`,
      improvementsHi: [
        `मुख्य ताकत का उपयोग: आपका "${dominantMount.nameHi.split('(')[0].trim()}" (${dominantMount.elevationPercent}%) सक्रिय है — अपने निर्णयों में आत्मविश्वास रखें।`,
        focusScore < 78
          ? 'फोकस और स्पष्टता: एक समय में एक ही काम पूरा करें और सुबह 10 मिनट शांत बैठकर योजना बनाएं।'
          : 'वाणी और धैर्य: सोच स्पष्ट है — बस क्रोध या जल्दबाज़ी में प्रतिक्रिया देने से बचें।',
        vitalityScore < 78
          ? 'ऊर्जा और सेहत: रोज सुबह 15 मिनट टहलें, पर्याप्त पानी पिएं और नींद पूरी लें।'
          : 'संतुलन बनाए रखें: काम के साथ आराम और परिवार के लिए समय ज़रूर निकालें।',
        `सरल आध्यात्मिक नियम: सुबह उठकर "${focusRemedy.mantra}" का 11 बार शांत मन से जप करें — इससे मन में सकारात्मक ऊर्जा और दिशा बनी रहती है।`
      ]
    },

    recommendedMudras: mudraCandidates.slice(0, 3),

    remedialSuite: {
      gemstoneHi: `${hasDob ? `${moolankRuler.luckyStoneHi} (मूलांक ${moolank} आधारित सुझाव)` : 'रत्न के लिए जन्म तिथि (DOB) जोड़ें'} — कोई भी रत्न धारण करने से पहले योग्य ज्योतिषी से परामर्श अवश्य लें।`,
      rudrakshaHi: `${focusRemedy.rudraksha} (${weakestMount.nameHi.split('(')[0].trim()} संतुलन हेतु चुना गया)`,
      yantraHi: `${focusRemedy.yantra} (${weakestMount.nameHi.split('(')[0].trim()} व ${elemInfo.handTypeHi} प्रकृति हेतु)`,
      mantraHi: `${focusRemedy.mantra} (नित्य 11 या 108 बार शांत मन से जप)`,
      daanHi: `${focusRemedy.daan} (यथाशक्ति व श्रद्धा से)`,
      lifestyleTipHi: 'प्रातः उठकर अपनी दोनों हथेलियों के दर्शन करते हुए "कराग्रे वसते लक्ष्मीः..." का स्मरण करें और दिन की शुरुआत आभार व सकारात्मक संकल्प से करें।'
    }
  };
}
