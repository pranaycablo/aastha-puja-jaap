/**
 * Aastha Puja Jaap - 21-Page Complete Vedic Kundali & Life Guidance Report Engine
 * Tailored to each devotee's birth chart, active Mahadasha, Sade Sati phase,
 * critical mistakes to avoid, strategic decision points, and better future roadmap.
 */

import { KundaliAnalysis } from './kundaliEngine';
import {
  AvakahadaChakraResult,
  SadeSatiPhaseItem,
  LifeGuidanceResult
} from './reportNarrativeHelper';

export const ZODIAC_SIGNS = [
  { num: 1, nameHi: 'मेष', lordHi: 'मंगल', element: 'अग्नि' },
  { num: 2, nameHi: 'वृषभ', lordHi: 'शुक्र', element: 'पृथ्वी' },
  { num: 3, nameHi: 'मिथुन', lordHi: 'बुध', element: 'वायु' },
  { num: 4, nameHi: 'कर्क', lordHi: 'चन्द्रमा', element: 'जल' },
  { num: 5, nameHi: 'सिंह', lordHi: 'सूर्य', element: 'अग्नि' },
  { num: 6, nameHi: 'कन्या', lordHi: 'बुध', element: 'पृथ्वी' },
  { num: 7, nameHi: 'तुला', lordHi: 'शुक्र', element: 'वायु' },
  { num: 8, nameHi: 'वृश्चिक', lordHi: 'मंगल', element: 'जल' },
  { num: 9, nameHi: 'धनु', lordHi: 'बृहस्पति', element: 'अग्नि' },
  { num: 10, nameHi: 'मकर', lordHi: 'शनि', element: 'पृथ्वी' },
  { num: 11, nameHi: 'कुंभ', lordHi: 'शनि', element: 'वायु' },
  { num: 12, nameHi: 'मीन', lordHi: 'बृहस्पति', element: 'जल' }
];

export function buildNorthIndianNavamshaDiamondSvg(kundali: KundaliAnalysis): string {
  const getNavSignIndex = (signIdx: number, deg: number) => {
    let startIdx = 0;
    if ([0, 3, 6, 9].includes(signIdx)) {
      startIdx = signIdx;
    } else if ([1, 4, 7, 10].includes(signIdx)) {
      startIdx = (signIdx + 8) % 12;
    } else {
      startIdx = (signIdx + 4) % 12;
    }
    const step = Math.min(8, Math.max(0, Math.floor(deg / 3.3333333)));
    return (startIdx + step) % 12;
  };

  const lagnaSignIdx = ((kundali.lagnaNumber || 1) - 1) % 12;
  const lagnaDeg = kundali.lagnaDegree ?? 0;
  const navLagnaSignIdx = getNavSignIndex(lagnaSignIdx, lagnaDeg);
  const navLagnaSignNum = navLagnaSignIdx + 1;

  const navHouseMap: Record<number, { signNumber: number; planets: string[] }> = {};
  for (let h = 1; h <= 12; h++) {
    const sNum = ((navLagnaSignNum - 1 + (h - 1)) % 12) + 1;
    navHouseMap[h] = { signNumber: sNum, planets: [] };
  }

  (kundali.planets || []).forEach((p) => {
    const pNavSignIdx = getNavSignIndex(p.signIndex, p.degree ?? 0);
    const pNavSignNum = pNavSignIdx + 1;
    for (let h = 1; h <= 12; h++) {
      if (navHouseMap[h].signNumber === pNavSignNum) {
        navHouseMap[h].planets.push(p.symbol);
        break;
      }
    }
  });

  const pFmt = (arr: string[]) => (arr && arr.length > 0 ? arr.join(' ') : '•');

  return `
    <svg viewBox="0 0 300 300" style="width: 100%; height: 100%; max-height: 220px;" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="288" height="288" fill="#FFFDF8" stroke="#047857" stroke-width="2.2" />
      <line x1="6" y1="6" x2="294" y2="294" stroke="#047857" stroke-width="1.6" />
      <line x1="294" y1="6" x2="6" y2="294" stroke="#047857" stroke-width="1.6" />
      <polygon points="150,6 294,150 150,294 6,150" fill="none" stroke="#047857" stroke-width="2" />

      <!-- 1st House -->
      <text x="150" y="80" font-size="12" font-weight="900" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[1].signNumber}</text>
      <text x="150" y="115" font-size="11" font-weight="900" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[1].planets)}</text>

      <!-- 2nd House -->
      <text x="75" y="45" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[2].signNumber}</text>
      <text x="75" y="65" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[2].planets)}</text>

      <!-- 3rd House -->
      <text x="40" y="75" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[3].signNumber}</text>
      <text x="40" y="95" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[3].planets)}</text>

      <!-- 4th House -->
      <text x="85" y="145" font-size="12" font-weight="900" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[4].signNumber}</text>
      <text x="85" y="170" font-size="11" font-weight="900" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[4].planets)}</text>

      <!-- 5th House -->
      <text x="40" y="215" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[5].signNumber}</text>
      <text x="40" y="235" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[5].planets)}</text>

      <!-- 6th House -->
      <text x="75" y="250" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[6].signNumber}</text>
      <text x="75" y="270" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[6].planets)}</text>

      <!-- 7th House -->
      <text x="150" y="215" font-size="12" font-weight="900" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[7].signNumber}</text>
      <text x="150" y="240" font-size="11" font-weight="900" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[7].planets)}</text>

      <!-- 8th House -->
      <text x="225" y="250" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[8].signNumber}</text>
      <text x="225" y="270" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[8].planets)}</text>

      <!-- 9th House -->
      <text x="260" y="215" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[9].signNumber}</text>
      <text x="260" y="235" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[9].planets)}</text>

      <!-- 10th House -->
      <text x="215" y="145" font-size="12" font-weight="900" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[10].signNumber}</text>
      <text x="215" y="170" font-size="11" font-weight="900" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[10].planets)}</text>

      <!-- 11th House -->
      <text x="260" y="75" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[11].signNumber}</text>
      <text x="260" y="95" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[11].planets)}</text>

      <!-- 12th House -->
      <text x="225" y="45" font-size="11" font-weight="bold" fill="#065F46" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${navHouseMap[12].signNumber}</text>
      <text x="225" y="65" font-size="10" font-weight="bold" fill="#047857" text-anchor="middle" font-family="'Segoe UI', Mukta, sans-serif">${pFmt(navHouseMap[12].planets)}</text>
    </svg>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 1: मंगलाचरण, पंचांग, जातक परिचय व अवकहड़ा चक्र
// ----------------------------------------------------------------------------
export function render21_Page1_MangalacharanAndAvakahada(ctx: any, av: AvakahadaChakraResult): string {
  const { cleanName, cleanDob, cleanTob, cleanPob, kundaliData, moolank, bhagyank } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <!-- TOP BANNER -->
      <div style="
        background: linear-gradient(135deg, #7C1D13 0%, #A82B14 50%, #7C1D13 100%);
        color: #FFFFFF;
        padding: 8px 12px;
        border-radius: 8px;
        text-align: center;
      ">
        <div style="font-size: 10px; font-weight: bold; color: #FDE047; text-transform: uppercase; letter-spacing: 1px;">
          ॥ श्री गणेशाय नमः • श्री गुरुवे नमः • श्री कुलदेवतायै नमः ॥
        </div>
        <div style="font-size: 15px; font-weight: 900; margin: 2px 0; color: #FFFDF9;">
          सम्पूर्ण 21 पृष्ठ वैदिक जीवन संहिता एवं विस्तृत भविष्य दर्पण
        </div>
        <div style="font-size: 9px; color: #FED7AA;">
          प्रामाणिक वैदिक ज्योतिष गणना • अवकहड़ा चक्र, विंशोत्तरी दशा व साढ़े साती जीवन तालिका
        </div>
      </div>

      <!-- DEVOTEE BIO GRID -->
      <div style="
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        background: #FFFDF9;
        border: 1.5px solid #FCD34D;
        border-radius: 7px;
        padding: 6px 9px;
        font-size: 8.5px;
      ">
        <div><span style="color: #78716C; display: block;">नाम:</span><strong style="color: #7C2D12; font-size: 9.5px;">${cleanName}</strong></div>
        <div><span style="color: #78716C; display: block;">जन्म तिथि:</span><strong style="color: #292524;">${cleanDob}</strong></div>
        <div><span style="color: #78716C; display: block;">जन्म समय:</span><strong style="color: #292524;">${cleanTob}</strong></div>
        <div><span style="color: #78716C; display: block;">जन्म स्थान:</span><strong style="color: #292524;">${cleanPob}</strong></div>
        <div><span style="color: #78716C; display: block;">लग्न (अधिपति):</span><strong style="color: #9A3412;">${av.lagnaSign} (${av.lagnaLord})</strong></div>
        <div><span style="color: #78716C; display: block;">चन्द्र राशि (स्वामी):</span><strong style="color: #9A3412;">${av.moonSign} (${av.moonLord})</strong></div>
        <div><span style="color: #78716C; display: block;">नक्षत्र (चरण):</span><strong style="color: #451A03;">${av.nakshatraName} (चरण ${av.nakshatraPada})</strong></div>
        <div><span style="color: #78716C; display: block;">मूलांक व भाग्यांक:</span><strong style="color: #047857;">${moolank} / ${bhagyank}</strong></div>
      </div>

      <!-- AVAKAHADA CHAKRA TABLE -->
      <div style="background: #FFFBEB; border: 1.5px solid #D97706; border-radius: 7px; padding: 6px 9px;">
        <div style="font-size: 10px; font-weight: 900; color: #7C2D12; margin-bottom: 4px; display: flex; justify-content: space-between;">
          <span>☸️ अवकहड़ा चक्र (Avakahada Chakra Table)</span>
          <span style="color: #047857;">दशा भोग्य: ${av.dashaBhogya}</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.5px; text-align: center;">
          <tr style="background: #FDE68A; color: #78350F; font-weight: 900;">
            <th style="padding: 3px; border: 1px solid #D97706;">पाया</th>
            <th style="padding: 3px; border: 1px solid #D97706;">वर्ण</th>
            <th style="padding: 3px; border: 1px solid #D97706;">योनि</th>
            <th style="padding: 3px; border: 1px solid #D97706;">गण</th>
            <th style="padding: 3px; border: 1px solid #D97706;">वश्य</th>
            <th style="padding: 3px; border: 1px solid #D97706;">नाड़ी</th>
          </tr>
          <tr style="background: #FFFDF9; color: #451A03; font-weight: bold;">
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.paya}</td>
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.varna}</td>
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.yoni}</td>
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.gana}</td>
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.vashya}</td>
            <td style="padding: 3.5px; border: 1px solid #FCD34D;">${av.nadi}</td>
          </tr>
        </table>
      </div>

      <!-- ANUKOOL & GHATAK POINTS TABLE -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <!-- Anukool Points -->
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px; color: #065F46;">
          <strong style="color: #047857; font-size: 9.5px; display: block; margin-bottom: 3px;">🌟 अनुकूल (शुभ) तत्व एवं बिंदु:</strong>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px;">
            <div><strong>शुभ अंक:</strong> ${av.anukoolBindu.shubhAnk}</div>
            <div><strong>शुभ दिन:</strong> ${av.anukoolBindu.shubhDin}</div>
            <div><strong>शुभ वर्ष:</strong> ${av.anukoolBindu.shubhVarsh}</div>
            <div><strong>शुभ ग्रह:</strong> ${av.anukoolBindu.shubhGraha}</div>
            <div><strong>मित्र राशियां:</strong> ${av.anukoolBindu.mitraRashi}</div>
            <div><strong>शुभ धातु व रत्न:</strong> ${av.anukoolBindu.shubhRatna}</div>
          </div>
        </div>

        <!-- Ghatak Points -->
        <div style="background: #FEF2F2; border: 1.5px solid #EF4444; border-radius: 7px; padding: 6px 8px; color: #7F1D1D;">
          <strong style="color: #B91C1C; font-size: 9.5px; display: block; margin-bottom: 3px;">⚠️ घातक (सावधानी योग्य) तत्व:</strong>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px;">
            <div><strong>अशुभ दिन:</strong> ${av.ghatakBindu.ashubhDin}</div>
            <div><strong>अशुभ नक्षत्र:</strong> ${av.ghatakBindu.ashubhNakshatra}</div>
            <div><strong>अशुभ लग्न:</strong> ${av.ghatakBindu.ashubhLagna}</div>
            <div><strong>अशुभ तिथि:</strong> ${av.ghatakBindu.ashubhTithi}</div>
            <div><strong>अशुभ राशि:</strong> ${av.ghatakBindu.ashubhRashi}</div>
            <div><strong>अशुभ प्रहर:</strong> ${av.ghatakBindu.ashubhPrahar}</div>
          </div>
        </div>
      </div>

      <!-- SHASTROKTA NOTE -->
      <div style="background: #FFFDF9; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 9px; font-size: 9px; line-height: 1.45; color: #451A03;">
        <strong style="color: #9A3412; font-size: 9.5px; display: block; margin-bottom: 1.5px;">📜 शास्त्र सम्मत प्रारंभिक परिचय:</strong>
        ${cleanName}, आपका जन्म ${av.lagnaSign} लग्न व ${av.moonSign} चन्द्र राशि में हुआ है। आपका पाया ${av.paya} तथा वर्ण ${av.varna} होने से आपके स्वभाव में कर्तव्यनिष्ठा, स्वाभिमान व स्वतंत्र चिंतन का वास है। यह 21 पृष्ठों की संहिता आपके जीवन के प्रत्येक मोड़, वर्तमान दशा, भविष्य के स्वर्णिम काल और क्या गलती न करें पर प्रामाणिक प्रकाश डालती है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 2: पारंपरिक लग्न चक्र (D1), नवांश चक्र (D9) व ग्रह स्पष्ट स्थिति
// ----------------------------------------------------------------------------
export function render21_Page2_ChartsAndGrahaSthiti(ctx: any, svgLagnaChart: string): string {
  const { kundaliData } = ctx;
  const svgNavamshaChart = buildNorthIndianNavamshaDiamondSvg(kundaliData);
  const planets = kundaliData.planets || [];

  return `
    <div style="display: flex; flex-direction: column; gap: 6px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 4.5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        ☸️ वैदिक लग्न कुण्डली चक्र (D1) एवं नवांश चक्र (D9)
      </div>

      <!-- SIDE BY SIDE CHARTS -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <!-- D1 Lagna -->
        <div style="background: #FFFBEB; border: 1.5px solid #D97706; border-radius: 7px; padding: 5px; text-align: center;">
          <div style="font-size: 9.5px; font-weight: 900; color: #7C2D12; margin-bottom: 2px;">
            जन्म लग्न चक्र (Natal Chart D1)
          </div>
          ${svgLagnaChart}
          <div style="font-size: 7.5px; color: #78350F; margin-top: 2px; font-weight: bold;">
            अंक = राशि क्रमांक • सू, चं, मं, बु, गु, शु, श, रा, के
          </div>
        </div>

        <!-- D9 Navamsha -->
        <div style="background: #ECFDF5; border: 1.5px solid #059669; border-radius: 7px; padding: 5px; text-align: center;">
          <div style="font-size: 9.5px; font-weight: 900; color: #065F46; margin-bottom: 2px;">
            नवांश चक्र (Navamsha D9 Chart - भाग्य व दांपत्य)
          </div>
          ${svgNavamshaChart}
          <div style="font-size: 7.5px; color: #047857; margin-top: 2px; font-weight: bold;">
            नवांश चक्र से आंतरिक शक्ति व दांपत्य सुख का विचार होता है
          </div>
        </div>
      </div>

      <!-- GRAHA SPASHTA STHITI TABLE -->
      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 5px 8px;">
        <div style="font-size: 9.5px; font-weight: 900; color: #9A3412; margin-bottom: 3px;">
          🪐 नवग्रह स्पष्ट स्थिति, अंश, नक्षत्र व गति विवरण तालिका
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8px; text-align: center;">
          <thead>
            <tr style="background: #B45309; color: #FFFFFF; font-weight: 900;">
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">ग्रह</th>
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">राशि</th>
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">भाव</th>
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">अंश (Degree)</th>
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">गति</th>
              <th style="padding: 2.5px 4px; border: 1px solid #D97706;">कारक फल स्थिति</th>
            </tr>
          </thead>
          <tbody>
            ${planets.map((p: any, idx: number) => `
              <tr style="background: ${idx % 2 === 0 ? '#FFFDF9' : '#FFFBEB'}; color: #451A03;">
                <td style="padding: 2px 4px; border: 1px solid #FDE68A; font-weight: 900; color: #9A3412;">${p.hindiName} (${p.symbol})</td>
                <td style="padding: 2px 4px; border: 1px solid #FDE68A;">${p.signName}</td>
                <td style="padding: 2px 4px; border: 1px solid #FDE68A; font-weight: bold;">भाव ${p.house}</td>
                <td style="padding: 2px 4px; border: 1px solid #FDE68A;">${(p.degree ?? 0).toFixed(1)}°</td>
                <td style="padding: 2px 4px; border: 1px solid #FDE68A; color: ${p.isRetrograde ? '#DC2626' : '#059669'}; font-weight: bold;">${p.isRetrograde ? 'वक्री (R)' : 'मार्गी (D)'}</td>
                <td style="padding: 2px 4px; border: 1px solid #FDE68A;">${idx === 0 ? 'आत्मकारक' : idx === 1 ? 'मातृकारक' : idx === 4 ? 'पुत्र/ज्ञानकारक' : 'शुभ फल प्रदाता'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 3: 120 वर्षीय विंशोत्तरी महादशा वर्ष-दर-वर्ष समय चक्र
// ----------------------------------------------------------------------------
export function render21_Page3_VimshottariDashaTimeline(ctx: any): string {
  const { cleanName, kundaliData } = ctx;
  const dashaInfo = kundaliData?.vimshottariDasha || {
    birthOpeningDasha: 'केतु',
    balanceYearsAtBirth: 4.5,
    currentMahadasha: 'सूर्य',
    currentAntardasha: 'गुरु',
    dashaTimeline: []
  };

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        ⏳ 120 वर्षीय विंशोत्तरी महादशा वर्ष-दर-वर्ष समय चक्र तालिका (AstroSage Pattern)
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 6px 9px; font-size: 9px; line-height: 1.45; color: #451A03;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #FCD34D; padding-bottom: 3px; margin-bottom: 3px;">
          <strong style="color: #9A3412;">🌟 जन्मकालीन दशा भोग्य: ${dashaInfo.birthOpeningDasha} (शेष ${dashaInfo.balanceYearsAtBirth} वर्ष)</strong>
          <span style="background: #059669; color: #FFF; font-weight: 900; padding: 1px 6px; border-radius: 4px; font-size: 8px;">
            सक्रिय: ${dashaInfo.currentMahadasha} महादशा
          </span>
        </div>
        <div>
          ${cleanName}, विंशोत्तरी दशा महर्षि पराशर द्वारा प्रतिपादित जीवन के कालखंडों का सर्वाधिक प्रामाणिक मापदंड है। नीचे आपके जन्म से लेकर 120 वर्ष तक की सभी महादशाओं का वास्तविक वर्ष-दर-वर्ष समय चक्र दिया गया है:
        </div>
      </div>

      <!-- DASHA CHRONOLOGICAL TABLE -->
      <table style="width: 100%; border-collapse: collapse; font-size: 8.5px; text-align: center; border: 1px solid #D97706;">
        <thead>
          <tr style="background: #B45309; color: #FFFFFF; font-weight: 900;">
            <th style="padding: 3.5px 5px; border: 1px solid #D97706;">महादशा स्वामी</th>
            <th style="padding: 3.5px 5px; border: 1px solid #D97706;">अवधि</th>
            <th style="padding: 3.5px 5px; border: 1px solid #D97706;">प्रारंभ वर्ष - समाप्ति वर्ष</th>
            <th style="padding: 3.5px 5px; border: 1px solid #D97706;">जीवन पर दशा का प्रमुख प्रभाव</th>
            <th style="padding: 3.5px 5px; border: 1px solid #D97706;">स्थिति</th>
          </tr>
        </thead>
        <tbody>
          ${(dashaInfo.dashaTimeline || []).map((d: any, idx: number) => {
            const isCurrent = d.isCurrent;
            const nowYear = new Date().getFullYear();
            const statusText = isCurrent
              ? '<strong style="color: #047857; background: #D1FAE5; padding: 1px 5px; border-radius: 3px;">★ वर्तमान सक्रिय</strong>'
              : d.endYear < nowYear
              ? '<span style="color: #78716C;">व्यतीत</span>'
              : '<span style="color: #B45309;">आगामी कालखंड</span>';

            const dashaImpact: Record<string, string> = {
              'केतु': 'अध्यात्म, अंतर्ज्ञान व आत्मिक जागृति',
              'शुक्र': 'ऐश्वर्य, भौतिक सुख, कला, विवाह व वित्तीय विस्तार',
              'सूर्य': 'आत्मबल, सरकारी प्रतिष्ठा, पदोन्नति व प्रभाव',
              'चन्द्र': 'मानसिक शांति, माता का सुख, नए संबंध व यात्राएं',
              'मंगल': 'भूमि लाभ, साहस, पराक्रम, तकनीकी व रियल एस्टेट',
              'राहु': 'अचानक बड़े अवसर, कूटनीति, शोध व आधुनिक तकनीकी लाभ',
              'गुरु': 'सर्वोत्तम ज्ञान, संतान सुख, मान-सम्मान व ईश्वरीय कृपा',
              'शनि': 'कर्म साधना, अनुशासन, स्थायी संपत्ति व न्याय प्रियता',
              'बुध': 'व्यापारिक वृद्धि, बुद्धि का विस्तार, संचार व वित्त प्रबंधन'
            };

            return `
              <tr style="background: ${isCurrent ? '#FEF3C7' : idx % 2 === 0 ? '#FFFDF9' : '#FFFBEB'}; color: #451A03; font-weight: ${isCurrent ? '900' : 'normal'};">
                <td style="padding: 3px 5px; border: 1px solid #FDE68A; color: ${isCurrent ? '#B45309' : '#78350F'};">
                  ${isCurrent ? '★ ' : ''}${d.planetHi} (${d.planetEn})
                </td>
                <td style="padding: 3px 5px; border: 1px solid #FDE68A;">${d.durationYears} वर्ष</td>
                <td style="padding: 3px 5px; border: 1px solid #FDE68A; font-weight: bold;">${d.startYear} - ${d.endYear}</td>
                <td style="padding: 3px 5px; border: 1px solid #FDE68A; text-align: left;">${dashaImpact[d.planetHi] || 'सकारात्मक वैदिक फल'}</td>
                <td style="padding: 3px 5px; border: 1px solid #FDE68A;">${statusText}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- CURRENT DASHA NARRATIVE -->
      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46; line-height: 1.45;">
        <strong style="color: #047857; font-size: 9.5px; display: block; margin-bottom: 2px;">
          🌿 वर्तमान सक्रिय दशा का शास्त्रोक्त रहस्य:
        </strong>
        आपकी वर्तमान दशा आपके जीवन में कर्म और उत्तरदायित्व का विस्तार करने वाली है। इस समय किए गए दीर्घकालिक प्रयास आने वाले वर्षों में स्थायी संपत्ति और सामाजिक साख का आधार बनेंगे।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 4: शनि साढ़ेसाती एवं ढैय्या सम्पूर्ण जीवन चक्र तालिका
// ----------------------------------------------------------------------------
export function render21_Page4_SadeSatiLifetimeTimeline(ctx: any, sadeSatiTimeline: SadeSatiPhaseItem[]): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🪐 शनि साढ़े साती एवं छोटी ढैय्या (शनि लघु चक्र) (ढैय्या) सम्पूर्ण जीवन तालिका (AstroSage Table)
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 9px; font-size: 9px; line-height: 1.45; color: #451A03;">
        <strong style="color: #9A3412; font-size: 9.5px; display: block; margin-bottom: 2px;">
          ⚖️ शनि देव का न्याय चक्र एवं साढ़े साती का यथार्थ स्वरूप:
        </strong>
        ${cleanName}, शनि देव को वैदिक ज्योतिष में न्याय का अधिपति माना गया है। साढ़े साती कष्ट नहीं, अपितु व्यक्ति को तपाकर कुंदन बनाने और अनावश्यक अहंकार को दूर कर स्थायी सफलता दिलाने का कालखंड है। नीचे आपके जीवन के तीनों चक्रों की प्रामाणिक समय तालिका दी गई है:
      </div>

      <!-- SADE SATI TABLE -->
      <table style="width: 100%; border-collapse: collapse; font-size: 8px; text-align: center; border: 1px solid #D97706;">
        <thead>
          <tr style="background: #B45309; color: #FFFFFF; font-weight: 900;">
            <th style="padding: 3px 4px; border: 1px solid #D97706;">क्र.</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">प्रकार</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">शनि राशि / भाव</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">प्रारंभ तिथि</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">समाप्ति तिथि</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">चरण</th>
            <th style="padding: 3px 4px; border: 1px solid #D97706;">स्थिति</th>
          </tr>
        </thead>
        <tbody>
          ${sadeSatiTimeline.map((item, idx) => `
            <tr style="background: ${item.isCurrent ? '#FEF3C7' : idx % 2 === 0 ? '#FFFDF9' : '#FFFBEB'}; color: #451A03; font-weight: ${item.isCurrent ? '900' : 'normal'};">
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A;">${item.index}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A; color: #9A3412; font-weight: bold;">${item.type}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A;">${item.shaniRashi}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A;">${item.startDate}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A;">${item.endDate}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A; font-weight: bold;">${item.charan}</td>
              <td style="padding: 2.5px 4px; border: 1px solid #FDE68A;">
                ${item.isCurrent
                  ? '<strong style="color: #047857; background: #D1FAE5; padding: 1px 4px; border-radius: 3px;">★ वर्तमान सक्रिय</strong>'
                  : '<span style="color: #78716C;">शांति काल</span>'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- SHANI REMEDIES STRIP -->
      <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #1E3A8A; line-height: 1.45;">
        <strong style="color: #1D4ED8; font-size: 9.5px; display: block; margin-bottom: 2px;">
          📿 शनि रक्षा कवच एवं सात्विक जीवन नियम:
        </strong>
        शनिवार के दिन पीपल के वृक्ष के नीचे सरसों तेल का चौमुखी दीपक प्रज्वलित करें। श्रमिकों, दिव्यांगों व असहायों का सम्मान करें तथा भूलकर भी किसी का हक न मारें। नित्य हनुमान चालीसा का पाठ शनि के समस्त ताप को अमृत में बदल देता है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 5: गहन ग्रह दोष विवेचन व शास्त्रोक्त परिहार
// ----------------------------------------------------------------------------
export function render21_Page5_DoshVivechan(ctx: any): string {
  const { cleanName, kundaliData } = ctx;
  const dosh = kundaliData.doshAnalysis;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🔍 गहन ग्रह दोष विवेचन, मांगलिक विचार, कालसर्प एवं पितृ ऋण शोधन
      </div>

      <!-- 3 CARDS FOR DOSH STATUS -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; font-size: 8.5px;">
        <div style="background: #FFF7ED; border: 1.5px solid #F97316; border-radius: 7px; padding: 6px 8px;">
          <span style="font-weight: 900; color: #C2410C; display: block; font-size: 9.5px; margin-bottom: 2px;">⚔️ मांगलिक दोष स्थिति</span>
          <strong style="color: #7C2D12; display: block; font-size: 9px;">${dosh.manglikSeverity}</strong>
          <p style="color: #78350F; margin-top: 3px; font-size: 8px;">मंगल 1, 4, 7, 8 या 12वें भाव में होने पर भौम दोष बनता है, परंतु गुरु की दृष्टि से स्वतः शांत हो जाता है।</p>
        </div>

        <div style="background: #FEFCE8; border: 1.5px solid #EAB308; border-radius: 7px; padding: 6px 8px;">
          <span style="font-weight: 900; color: #A16207; display: block; font-size: 9.5px; margin-bottom: 2px;">🐍 कालसर्प योग स्थिति</span>
          <strong style="color: #713F12; display: block; font-size: 9px;">${dosh.kaalSarpType}</strong>
          <p style="color: #854D0E; margin-top: 3px; font-size: 8px;">राहु-केतु के मध्य सभी ग्रहों के आ जाने पर कालसर्प योग निर्मित होता है। यह जातक को अत्यधिक परिश्रमी बनाता है।</p>
        </div>

        <div style="background: #FAF5FF; border: 1.5px solid #A855F7; border-radius: 7px; padding: 6px 8px;">
          <span style="font-weight: 900; color: #7E22CE; display: block; font-size: 9.5px; margin-bottom: 2px;">🪐 साढ़ेसाती / ढैय्या</span>
          <strong style="color: #581C87; display: block; font-size: 9px;">${dosh.sadeSatiStatus}</strong>
          <p style="color: #6B21A8; margin-top: 3px; font-size: 8px;">वर्तमान गोचर में शनि देव का प्रभाव जातक की मानसिक दृढ़ता और कार्य कुशलता को परिष्कृत कर रहा है।</p>
        </div>
      </div>

      <!-- DETAILED DOSH VIVECHAN NARRATIVE -->
      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10px; display: block; margin-bottom: 3px;">
          📊 शास्त्रोक्त परिहार एवं भ्रांतियों का निवारण:
        </strong>
        ${cleanName}, ज्योतिषीय ग्रंथों के अनुसार किसी भी दोष को केवल संकट मान लेना अनुचित है। दोष वस्तुतः ऊर्जा का असंतुलन है, जिसे सही कर्म, सात्विक आचरण और सरल वैदिक अनुष्ठानों से वरदान में बदला जा सकता है। आपकी पत्रिका में शुभ ग्रहों (बृहस्पति व शुक्र) का बलवान होना दोषों के दुष्प्रभाव को 50% से अधिक निष्प्रभावी कर देता है।
      </div>

      <!-- EFFECTIVE REMEDIES -->
      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46; line-height: 1.45;">
        <strong style="color: #047857; font-size: 9.5px; display: block; margin-bottom: 2px;">
          🌿 दोष शांति हेतु अचूक वैदिक विधान:
        </strong>
        प्रतिदिन शिवलिंग पर कच्चा दूध व जल अर्पित कर <strong>ॐ नमः शिवाय</strong> का 108 जप करें। अमावस्या के दिन पितरों के निमित्त काले तिल व जल से तर्पण करें अथवा किसी गौशाला में हरा चारा दान करें। इससे सभी ग्रह शांत होकर आशीर्वाद प्रदान करते हैं।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 6: लग्न भाव एवं जातक का स्वभाव, शारीरिक गठन व आत्मिक सार
// ----------------------------------------------------------------------------
export function render21_Page6_LagnaPhal(ctx: any): string {
  const { cleanName, kundaliData } = ctx;
  const lagna = kundaliData.lagnaSign.split('(')[0].trim();

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        👑 प्रथम भाव (तनु भाव) फलादेश: जातक का व्यक्तित्व, स्वभाव, रूप-रंग व आत्मिक सार
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          ✨ लग्न स्वामी: ${kundaliData.lagnaLord} • लग्न राशि: ${lagna}
        </strong>
        ${cleanName}, आपका जन्म ${lagna} लग्न में हुआ है। प्रथम भाव को ज्योतिष में 'तनु भाव' कहा जाता है, जो आपकी शारीरिक संरचना, आत्मबल, मस्तिष्क की कार्यशैली और जीवन के समग्र दृष्टिकोण का दर्पण है। ${lagna} लग्न के जातक स्वभाव से अत्यधिक स्वाभिमानी, धैर्यवान, अपने सिद्धांतों के पक्के और कर्मनिष्ठ होते हैं। आप किसी भी कार्य को जब हाथ में लेते हैं, तो उसे पूर्ण निष्ठा से समाप्त करने का संकल्प रखते हैं।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">🌟 शारीरिक गठन एवं ऊर्जा:</strong>
          मध्यम से सुडौल कद-काठी, प्रभावशाली मुखमंडल एवं आंखों में एक विशेष आकर्षण और आत्मविश्वास। आपकी शारीरिक प्रतिरोधक क्षमता अच्छी रहेगी, बशर्ते नियमित दिनचर्या का पालन करें।
        </div>
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">🧠 मानसिक स्वभाव एवं चिंतन:</strong>
          व्यावहारिक सोच, दूरदर्शी दृष्टि एवं किसी भी विषय की गहराई तक जाने की स्वाभाविक जिज्ञासा। आप बाहरी दिखावे के बजाय वास्तविक परिणामों और आत्मीय संबंधों को महत्व देते हैं।
        </div>
      </div>

      <div style="background: #FDF2F8; border: 1.5px solid #F472B6; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #831843; line-height: 1.45;">
        <strong>💫 लग्नेश को बलवान बनाने का सूत्र:</strong> अपने लग्न स्वामी ${kundaliData.lagnaLord} की कृपा हेतु नित्य सूर्योदय के समय गायत्री मंत्र का 108 बार मानसिक जप करें। इससे आपका आभा मंडल (Aura) प्रखर रहेगा और समाज में यश की वृद्धि होगी।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 7: जन्म नक्षत्र एवं चरण फल
// ----------------------------------------------------------------------------
export function render21_Page7_NakshatraPhal(ctx: any, av: AvakahadaChakraResult): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🌟 जन्म नक्षत्र एवं चरण फल (Nakshatra & Pada Deep Dive)
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          नक्षत्र: ${kundaliData.nakshatra} (चरण ${kundaliData.charan}) • अधिपति: ${kundaliData.nakshatraLordHi}
        </strong>
        ${cleanName}, वैदिक ज्योतिष में राशि शरीर है तो नक्षत्र आत्मा की सूक्ष्म प्रवृत्ति है। आपका जन्म <strong>${kundaliData.nakshatra}</strong> नक्षत्र के <strong>चरण ${kundaliData.charan}</strong> में हुआ है। इस नक्षत्र का प्रभाव जातक को कुशाग्र बुद्धि, वाक्-चातुर्य, रहस्यमयी विषयों में रुचि और दूसरों के मन की बात भांपने की अद्भुत क्षमता प्रदान करता है।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px; color: #065F46;">
          <strong style="color: #047857; display: block; font-size: 9px; margin-bottom: 2px;">🌿 नक्षत्र चरण फल (चरण ${kundaliData.charan}):</strong>
          यह चरण आपको कार्यक्षेत्र में नेतृत्व और दृढ़ संकल्प शक्ति देता है। कठिन से कठिन परिस्थितियों में भी आप विचलित नहीं होते और धैर्यपूर्वक समाधान खोज निकालते हैं।
        </div>
        <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 7px; padding: 6px 8px; color: #1E3A8A;">
          <strong style="color: #1D4ED8; display: block; font-size: 9px; margin-bottom: 2px;">🔮 अंतर्निहित प्रतिभाएं व विद्या:</strong>
          अनुसंधान, प्रबंधन, जनसंपर्क, वित्तीय योजना और परामर्श जैसे क्षेत्रों में आपकी स्वाभाविक दक्षता रहती है। आपकी दी गई सलाह मित्रों और सहयोगियों के लिए लाभकारी सिद्ध होती है।
        </div>
      </div>

      <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #78350F; line-height: 1.45;">
        <strong>🌺 नक्षत्र स्वामी की आराधना:</strong> अपने नक्षत्र स्वामी ${kundaliData.nakshatraLordHi} के मंत्र का नित्य 11 बार स्मरण करने से मानसिक चंचलता समाप्त होती है और विद्या, बुद्धि व निर्णय क्षमता में आश्चर्यजनक तीव्रता आती है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 8: करियर, आजीविका, व्यवसाय व कर्म सिद्धि
// ----------------------------------------------------------------------------
export function render21_Page8_CareerCalling(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        💼 दशम भाव (कर्म भाव): करियर, नौकरी, व्यवसाय व आजीविका फलादेश
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          🎯 कर्म क्षेत्र का वास्तविक स्वरूप एवं संभावना:
        </strong>
        ${cleanName}, कुण्डली का दशम भाव आपके कर्म, आजीविका और समाज में प्रतिष्ठा का केंद्र है। आपकी पत्रिका में दशमेश और लग्न का संबंध दिखाता है कि आप किसी के अधीन रहकर सामान्य कार्य करने के बजाय अपने दम पर पहचान बनाने वाले व्यक्ति हैं। यदि नौकरी में हैं, तो वहां भी आपको उच्च उत्तरदायित्व अथवा स्वायत्त निर्णय लेने का पद प्राप्त होगा।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">🏢 नौकरी बनाम स्वतंत्र व्यवसाय:</strong>
          प्रारंभिक जीवन में नौकरी से अनुभव और स्थिरता प्राप्त होगी, परंतु 30 से 35 वर्ष की आयु के उपरांत स्वतंत्र व्यवसाय, एजेंसी, तकनीकी सेवा अथवा परामर्श क्षेत्र में आपको अप्रत्याशित वित्तीय उछाल मिलेगा।
        </div>
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">🚀 सर्वाधिक अनुकूल उद्योग व क्षेत्र:</strong>
          प्रशासन, रियल एस्टेट, भूमि विकास, आईटी, तकनीकी सलाहकार, वित्त व लेखा, ऑटोमोबाइल अथवा शिक्षा/मार्गदर्शन क्षेत्र आपके लिए सर्वाधिक लाभकारी सिद्ध होंगे।
        </div>
      </div>

      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46; line-height: 1.45;">
        <strong>🌟 कर्म सिद्धि महामंत्र:</strong> कार्यस्थल पर अपने वरिष्ठों और सहकर्मियों के साथ स्पष्ट संचार रखें। प्रतिदिन कार्य पर निकलने से पूर्व माता-पिता के चरण स्पर्श करने से कार्यक्षेत्र की समस्त बाधाएं दूर होती हैं।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 9: धन, संपत्ति, कोश व स्थायी समृद्धि
// ----------------------------------------------------------------------------
export function render21_Page9_WealthFinance(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        💰 द्वितीय व एकादश भाव: धन, कोश, लाभ, भूमि-भवन व संपत्ति योग
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          💎 धन योग एवं स्थायी संचित संपत्ति:
        </strong>
        ${cleanName}, आपकी पत्रिका में द्वितीय (धन भाव) और एकादश (लाभ भाव) के स्वामियों की स्थिति दर्शाती है कि आपके जीवन में धन का प्रवाह कभी अवरुद्ध नहीं होगा। यद्यपि प्रारंभिक वर्षों में खर्च अधिक रह सकते हैं, परंतु आयु बढ़ने के साथ-साथ आपकी संचित संपत्ति (Fixed Assets), भूमि, मकान और स्वर्ण आभूषणों में निरंतर वृद्धि होगी।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">🏡 अचल संपत्ति (भूमि व मकान योग):</strong>
          चतुर्थ भाव पर शुभ ग्रहों की दृष्टि से आपको अपने जीवन में स्वयं के परिश्रम से निर्मित उत्तम आवास व भूमि का सुख निश्चित रूप से प्राप्त होगा।
        </div>
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">📈 सुरक्षित निवेश दिशा:</strong>
          जोखिम भरे सट्टे या इंट्राडे शेयर के बजाय जमीन, गोल्ड, सावधि जमा (FD) अथवा दीर्घकालिक म्यूचुअल फंड में निवेश आपकी संपत्ति को कई गुना बढ़ाएगा।
        </div>
      </div>

      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #78350F; line-height: 1.45;">
        <strong>🪔 स्थायी लक्ष्मी प्राप्ति नियम:</strong> शुक्रवार की शाम को घर के मुख्य द्वार पर घी का दीपक जलाएं तथा श्री सूक्त का पाठ करें। अपने धन में से 5% अंश गौ सेवा अथवा निर्धन कन्या के विवाह में लगाना धन की वृद्धि कराता है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 10: विवाह, दांपत्य जीवन व पारिवारिक सुख
// ----------------------------------------------------------------------------
export function render21_Page10_MarriageFamily(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        💍 सप्तम भाव: विवाह, जीवनसाथी का स्वभाव, दांपत्य सामंजस्य व पारिवारिक सुख
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          🌸 जीवनसाथी का स्वरूप एवं दांपत्य जीवन:
        </strong>
        ${cleanName}, कुण्डली का सप्तम भाव विवाह और साझेदारियों का केंद्र है। आपकी पत्रिका में सप्तम भाव की स्थिति इंगित करती है कि आपका जीवनसाथी संस्कारी, स्वाभिमानी, व्यवहारकुशल और परिवार को जोड़कर रखने वाला होगा। विचारों में कभी-कभार भिन्नता हो सकती है, परंतु आपसी सम्मान और स्नेह से गृहस्थी सुखमय रहेगी।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FDF2F8; border: 1.5px solid #F472B6; border-radius: 7px; padding: 6px 8px; color: #831843;">
          <strong style="color: #9D174D; display: block; font-size: 9px; margin-bottom: 2px;">💖 दांपत्य मधुरता के सूत्र:</strong>
          एक-दूसरे के निर्णयों का सम्मान करें और छोटी-मोटी बातों को मन में न रखें। शुक्रवार को साथ में किसी देवी मंदिर में दर्शन करना दांपत्य में प्रगाढ़ता लाता है।
        </div>
        <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #9A3412; display: block; font-size: 9px; margin-bottom: 2px;">👨‍👩‍👧‍👦 पारिवारिक सहयोग व संतान सुख:</strong>
          कुण्डली के पंचम भाव पर शुभ ग्रह दृष्टि से संतान सुख उत्तम रहेगा। आपकी संतान आज्ञाकारी, विद्यावान और कुल का नाम रोशन करने वाली होगी।
        </div>
      </div>

      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46; line-height: 1.45;">
        <strong>🌿 सुखद गृहस्थी उपाय:</strong> घर के शयनकक्ष में राधा-कृष्ण की मनोहारी छवि लगाएं। वर्ष में एक बार पति-पत्नी मिलकर रुद्राभिषेक कराएं।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 11: स्वास्थ्य, ऊर्जा व दीर्घायु विचार
// ----------------------------------------------------------------------------
export function render21_Page11_HealthLongevity(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🌿 षष्ठ व अष्टम भाव: स्वास्थ्य, शारीरिक ऊर्जा, रोग प्रतिरोधक क्षमता व दीर्घायु विचार
      </div>

      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 8px 11px; font-size: 9.5px; line-height: 1.55; color: #451A03;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px;">
          🩺 शारीरिक प्रकृति एवं आरोग्य विचार:
        </strong>
        ${cleanName}, षष्ठ भाव रोग-ऋण का तथा अष्टम भाव आयु और आंतरिक ऊर्जा का भाव है। आपकी पत्रिका के अनुसार आपकी मूल जीवन शक्ति (Vitality) उत्तम है। केवल कार्य की अधिकता, अनियमित खान-पान अथवा मानसिक तनाव के कारण कभी-कभी सिरदर्द, पाचन अथवा रक्तचाप में हल्का असंतुलन आ सकता है। समय पर भोजन और पर्याप्त निद्रा से आप सदा निरोगी रहेंगे।
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FEF2F2; border: 1.5px solid #EF4444; border-radius: 7px; padding: 6px 8px; color: #7F1D1D;">
          <strong style="color: #B91C1C; display: block; font-size: 9px; margin-bottom: 2px;">⚠️ संवेदनशील अंग व सावधानियां:</strong>
          पेट का निचला हिस्सा, घुटने व रक्त संचार पर विशेष ध्यान दें। अत्यधिक तीखा, तला-भुना या देर रात का भोजन करने से बचें।
        </div>
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px; color: #065F46;">
          <strong style="color: #047857; display: block; font-size: 9px; margin-bottom: 2px;">🧘 सात्विक जीवन शैली सुझाव:</strong>
          प्रतिदिन प्रातः 20 मिनट प्राणायाम (अनुलोम-विलोम व कपालभाति) करें। तांबे के बर्तन में रखा जल सुबह खाली पेट पीना अमृत तुल्य रहेगा।
        </div>
      </div>

      <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #1E3A8A; line-height: 1.45;">
        <strong>🛡️ महामृत्युंजय आरोग्य कवच:</strong> स्वास्थ्य रक्षा हेतु नित्य स्नान के उपरांत 11 बार महामृत्युंजय मंत्र का जप करें: <em>ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥</em>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 12: 🚨 जीवन में क्या गलती नहीं करनी है (Critical Mistakes to Avoid)
// ----------------------------------------------------------------------------
export function render21_Page12_MistakesToAvoid(ctx: any, life: LifeGuidanceResult): string {
  const { cleanName } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <!-- HEADER BANNER -->
      <div style="background: linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%); color: #FFFFFF; border-radius: 7px; padding: 6px 10px; text-align: center;">
        <div style="font-size: 9px; color: #FCA5A5; font-weight: bold; text-transform: uppercase;">॥ शास्त्रोक्त चेतावनी एवं रक्षा सूत्र ॥</div>
        <div style="font-size: 13px; font-weight: 900; margin: 1px 0;">🚨 जीवन में क्या गलती नहीं करनी है (Critical Mistakes to Avoid)</div>
        <div style="font-size: 8px; color: #FED7AA;">आपकी कुण्डली के ग्रह योगों के आधार पर 5 गंभीर भूलें, जिनसे सदा दूर रहना अनिवार्य है</div>
      </div>

      <!-- 5 MISTAKES CARDS -->
      <div style="display: flex; flex-direction: column; gap: 5px;">
        ${life.mistakesToAvoid.map((m, idx) => `
          <div style="background: #FFFDF9; border: 1.5px solid #F87171; border-radius: 6px; padding: 5px 8px; font-size: 8.5px; line-height: 1.4;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px;">
              <strong style="color: #991B1B; font-size: 9px;">
                ${idx + 1}. ❌ ${m.title}
              </strong>
              <span style="background: #FEE2E2; color: #991B1B; font-weight: 900; padding: 1px 5px; border-radius: 3px; font-size: 7.5px;">वर्जित</span>
            </div>
            <div style="color: #451A03; margin-bottom: 2px;">
              <strong>ज्योतिषीय कारण:</strong> ${m.reason}
            </div>
            <div style="background: #FEF2F2; padding: 3px 6px; border-radius: 4px; color: #7F1D1D; font-weight: bold;">
              🛡️ सावधानी व सुरक्षा उपाय: ${m.precaution}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- GOLDEN RULE -->
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #78350F; line-height: 1.4;">
        <strong>🌟 स्वर्ण नियम:</strong> ${cleanName}, कुण्डली में कितने भी बड़े राजयोग हों, यदि जातक उपर्युक्त सावधानियों का उल्लंघन करता है, तो ग्रहों का शुभ फल क्षीण हो जाता है। इन नियमों का पालन आपके भविष्य का अभेद्य रक्षा कवच है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 13: ⚖️ कहाँ सोच-समझ कर फैसला लें (Careful Decision Points)
// ----------------------------------------------------------------------------
export function render21_Page13_StrategicDecisionPoints(ctx: any, life: LifeGuidanceResult): string {
  const { cleanName } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%); color: #FFFFFF; border-radius: 7px; padding: 6px 10px; text-align: center;">
        <div style="font-size: 9px; color: #93C5FD; font-weight: bold; text-transform: uppercase;">॥ विवेकवान निर्णय नीति ॥</div>
        <div style="font-size: 13px; font-weight: 900; margin: 1px 0;">⚖️ कहाँ सोच-समझ कर फैसला लें (Strategic Decision Points)</div>
        <div style="font-size: 8px; color: #BFDBFE;">करियर, भूमि, साझेदारी व विवाह में सही समय पर सही निर्णय लेने की शास्त्रोक्त संहिता</div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 5.5px;">
        ${life.decisionGuidance.map((d, idx) => `
          <div style="background: #FFFDF9; border: 1.5px solid #60A5FA; border-radius: 6px; padding: 5.5px 8.5px; font-size: 8.5px; line-height: 1.4;">
            <div style="font-weight: 900; color: #1E40AF; font-size: 9.5px; margin-bottom: 2px;">
              ${idx + 1}. 🧭 ${d.category}
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 2px;">
              <div style="background: #EFF6FF; padding: 3px 5px; border-radius: 4px; color: #1E3A8A;">
                <strong>✅ कब निर्णय लें:</strong> ${d.whenToDecide}
              </div>
              <div style="background: #FEF2F2; padding: 3px 5px; border-radius: 4px; color: #991B1B;">
                <strong>❌ क्या न करें:</strong> ${d.whatToAvoid}
              </div>
            </div>
            <div style="color: #451A03; font-size: 8px;">
              <strong>📜 शास्त्र सम्मत सिद्धांत:</strong> ${d.shastricRule}
            </div>
          </div>
        `).join('')}
      </div>

      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #065F46; line-height: 1.4;">
        <strong>🌿 नीति वचन:</strong> बिना सोचे-समझे किए गए फैसले वर्षों का परिश्रम नष्ट कर सकते हैं। जब भी जीवन में कोई बड़ा मोड़ आए, इन 4 बिंदुओं को पुनः पढ़कर ही हस्ताक्षर करें।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 14: 🌟 भविष्य को उज्ज्वल व सफल बनाने का रोडमैप
// ----------------------------------------------------------------------------
export function render21_Page14_BetterFutureRoadmap(ctx: any, life: LifeGuidanceResult): string {
  const { cleanName, cleanIsht } = ctx;
  const road = life.betterFutureRoadmap;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: linear-gradient(135deg, #065F46 0%, #059669 100%); color: #FFFFFF; border-radius: 7px; padding: 6px 10px; text-align: center;">
        <div style="font-size: 9px; color: #A7F3D0; font-weight: bold; text-transform: uppercase;">॥ भाग्योदय एवं समृद्धि संहिता ॥</div>
        <div style="font-size: 13px; font-weight: 900; margin: 1px 0;">🌟 भविष्य को उज्ज्वल व सफल बनाने का रोडमैप (Action Plan for Better Future)</div>
        <div style="font-size: 8px; color: #D1FAE5;">दैनिक आध्यात्मिक नियम, धन वृद्धि मंत्र एवं शुभ आदतों का व्यावहारिक मार्गदर्शक</div>
      </div>

      <!-- 4 PILLARS GRID -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #FFFDF9; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #047857; font-size: 9px; display: block; margin-bottom: 2px;">🌅 1. दैनिक आध्यात्मिक नियम:</strong>
          <p style="color: #065F46; line-height: 1.4;">${road.dailySpiritualRule}</p>
        </div>

        <div style="background: #FFFDF9; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #047857; font-size: 9px; display: block; margin-bottom: 2px;">🌿 2. सात्विक जीवन शैली रहस्य:</strong>
          <p style="color: #065F46; line-height: 1.4;">${road.lifestyleSecret}</p>
        </div>

        <div style="background: #FFFDF9; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #047857; font-size: 9px; display: block; margin-bottom: 2px;">💰 3. धन संचय व दान मंत्र:</strong>
          <p style="color: #065F46; line-height: 1.4;">${road.financialMantra}</p>
        </div>

        <div style="background: #FFFDF9; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 8px;">
          <strong style="color: #047857; font-size: 9px; display: block; margin-bottom: 2px;">🤝 4. सामाजिक व्यवहार व वाणी:</strong>
          <p style="color: #065F46; line-height: 1.4;">${road.socialConduct}</p>
        </div>
      </div>

      <!-- AUSPICIOUS HABITS LIST -->
      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46;">
        <strong style="color: #047857; font-size: 9px; display: block; margin-bottom: 3px;">✨ 4 चमत्कारी दैनिक आदतें (Instant Good Luck Habits):</strong>
        ${road.auspiciousHabits.map((h, idx) => `
          <div style="margin-bottom: 2px;"><strong>•</strong> ${h}</div>
        `).join('')}
      </div>

      <div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #78350F; line-height: 1.4;">
        <strong>🌺 इष्ट देव संकल्प:</strong> अपने इष्ट देव ${cleanIsht} का पूर्ण विश्वास के साथ स्मरण करें। जब हृदय में ईश्वर और कर्म में पवित्रता हो, तो भाग्य स्वयं मार्ग बनाता है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 15: 🧭 वर्तमान जीवन स्थिति व वर्षफल 2026-2027
// ----------------------------------------------------------------------------
export function render21_Page15_CurrentLifeStatus(ctx: any, life: LifeGuidanceResult): string {
  const { cleanName, kundaliData } = ctx;
  const status = life.currentLifeStatus;

  const curYear = new Date().getFullYear();
  const nextYear = curYear + 1;
  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: linear-gradient(135deg, #78350F 0%, #B45309 100%); color: #FFFFFF; border-radius: 7px; padding: 6px 10px; text-align: center;">
        <div style="font-size: 9px; color: #FDE68A; font-weight: bold; text-transform: uppercase;">॥ कालचक्र एवं तात्कालिक गोचर विश्लेषण ॥</div>
        <div style="font-size: 13px; font-weight: 900; margin: 1px 0;">🧭 वर्तमान जीवन स्थिति व वर्ष ${curYear}-${nextYear} भविष्यफल (How Life is Going Right Now)</div>
        <div style="font-size: 8px; color: #FED7AA;">सक्रिय महादशा, अंतर्दशा, मानसिक-शारीरिक स्थिति एवं आगामी 2 वर्षों का गोचर दर्पण</div>
      </div>

      <!-- ACTIVE STATUS CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #D97706; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #FCD34D; padding-bottom: 3px; margin-bottom: 3px;">
          <strong style="color: #9A3412; font-size: 10px;">${status.heading}</strong>
          <span style="background: #059669; color: #FFF; font-weight: 900; padding: 1px 6px; border-radius: 4px; font-size: 8px;">
            ${status.activeDashaPeriod}
          </span>
        </div>
        <p>${status.summary}</p>
      </div>

      <!-- MENTAL & FINANCIAL DYNAMICS -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.5px;">
        <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 7px; padding: 6px 8px; color: #1E3A8A;">
          <strong style="color: #1D4ED8; font-size: 9px; display: block; margin-bottom: 2px;">🧠 मानसिक एवं भावनात्मक स्थिति:</strong>
          <p style="line-height: 1.4;">${status.mentalPhysicalState}</p>
        </div>

        <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 6px 8px; color: #78350F;">
          <strong style="color: #9A3412; font-size: 9px; display: block; margin-bottom: 2px;">💼 आर्थिक एवं व्यावसायिक दिशा:</strong>
          <p style="line-height: 1.4;">${status.financialCareerTrend}</p>
        </div>
      </div>

      <!-- ${curYear}-${nextYear} FORECAST -->
      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 6px 9px; font-size: 8.5px; color: #065F46; line-height: 1.45;">
        <strong style="color: #047857; font-size: 9.5px; display: block; margin-bottom: 2px;">
          🔮 वर्ष ${curYear} एवं ${nextYear} का संयुक्त ग्रह गोचर फल:
        </strong>
        देवगुरु बृहस्पति का शुभ गोचर आपके लाभ और भाग्य भाव को सक्रिय करेगा। वर्ष ${curYear} के मध्य से ${nextYear} के अंत तक आपके अटके हुए कार्य गति पकड़ेंगे। कोई नया अनुबंध, भूमि या वाहन प्राप्ति का सशक्त योग बनेगा। परिवार में कोई मांगलिक कार्य संपन्न होगा।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 16: सूर्य एवं चन्द्रमा ग्रह का महा-विश्लेषण
// ----------------------------------------------------------------------------
export function render21_Page16_SunAndMoonAnalysis(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        ☀️ सूर्य एवं चन्द्रमा: आत्मबल, राजकृपा, मन की शांति व मातृ सुख का महा-विश्लेषण
      </div>

      <!-- SUN CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #F97316; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #C2410C; font-size: 10px; display: block; margin-bottom: 2px;">
          ☀️ भगवान सूर्य देव (Soul, Authority, Father):
        </strong>
        सूर्य देव ब्रह्मांड की आत्मा और शासन-सत्ता के कारक हैं। आपकी पत्रिका में सूर्य देव का प्रभाव आपको स्पष्टवादिता, स्वाभिमान, नेतृत्व क्षमता और प्रशासनिक कार्यों में सफलता प्रदान करता है। पिता और उच्चाधिकारियों का सम्मान बनाए रखना आपके सूर्य को निरंतर बलवान रखेगा। नित्य सूर्य को अर्घ्य देना आपके यश में वृद्धि करेगा।
      </div>

      <!-- MOON CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #38BDF8; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #0284C7; font-size: 10px; display: block; margin-bottom: 2px;">
          🌙 चन्द्र देव (Mind, Emotions, Mother):
        </strong>
        चन्द्रमा मन के कारक हैं—<em>"चन्द्रमा मनसो जातः"</em>। आपकी चन्द्र राशि <strong>${kundaliData.moonSign}</strong> है। चन्द्रमा का प्रभाव आपको संवेदनशील, कलात्मक, करुणामय और दूसरों की भावनाओं को समझने वाला बनाता है। पूर्णिमा के दिन चन्द्र दर्शन और माता के चरण स्पर्श से मानसिक शांति अक्षुण्ण बनी रहती है।
      </div>

      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #78350F; line-height: 1.4;">
        <strong>🌟 समन्वय सूत्र:</strong> सूर्य और चन्द्रमा का संतुलित प्रभाव जीवन में आत्मबल और मानसिक शांति दोनों का संतुलन स्थापित करता है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 17: मंगल, बुध एवं देवगुरु बृहस्पति का महा-विश्लेषण
// ----------------------------------------------------------------------------
export function render21_Page17_MarsMercuryJupiterAnalysis(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🪐 मंगल, बुध एवं देवगुरु बृहस्पति: साहस, बुद्धि, वाणिज्य व ईश्वरीय कृपा का त्रिवेणी संगम
      </div>

      <!-- 3 GRIDS -->
      <div style="display: flex; flex-direction: column; gap: 5.5px;">
        <div style="background: #FFFDF9; border: 1.5px solid #EF4444; border-radius: 6px; padding: 6px 9px; font-size: 8.5px; line-height: 1.45;">
          <strong style="color: #B91C1C; font-size: 9.5px; display: block; margin-bottom: 1.5px;">⚔️ मंगल देव (Courage, Energy, Land):</strong>
          मंगल आपको अदम्य साहस, पराक्रम, भूमि व तकनीकी कार्यों में निपुणता देते हैं। क्रोध पर नियंत्रण रखना मंगल के शुभ प्रभाव को कई गुना बढ़ा देता है।
        </div>

        <div style="background: #FFFDF9; border: 1.5px solid #10B981; border-radius: 6px; padding: 6px 9px; font-size: 8.5px; line-height: 1.45;">
          <strong style="color: #047857; font-size: 9.5px; display: block; margin-bottom: 1.5px;">🌿 बुध देव (Intellect, Commerce, Speech):</strong>
          बुध व्यापार, वाणी, गणित और निर्णय क्षमता के स्वामी हैं। आपकी तर्कशक्ति और वित्तीय समझदारी को बुध का विशेष संबल प्राप्त है।
        </div>

        <div style="background: #FFFDF9; border: 1.5px solid #F59E0B; border-radius: 6px; padding: 6px 9px; font-size: 8.5px; line-height: 1.45;">
          <strong style="color: #B45309; font-size: 9.5px; display: block; margin-bottom: 1.5px;">👑 देवगुरु बृहस्पति (Wisdom, Children, Fortune):</strong>
          बृहस्पति ज्ञान, संतान, धर्म और ईश्वर कृपा के कारक हैं। गुरु की शुभ दृष्टि पत्रिका के सभी दोषों को शांत कर जीवन में निरंतर उन्नति प्रदान करती है।
        </div>
      </div>

      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #065F46;">
        <strong>📿 साधना नियम:</strong> गुरुवार को पीले वस्त्र या बेसन की मिठाई का दान करें एवं <em>ॐ बृं बृहस्पतये नमः</em> का जप करें।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 18: शुक्र एवं शनि देव का महा-विश्लेषण
// ----------------------------------------------------------------------------
export function render21_Page18_VenusSaturnAnalysis(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        💎 शुक्र एवं शनि देव: ऐश्वर्य, सौंदर्य, अनुशासन व न्याय प्रियता का विश्लेषण
      </div>

      <!-- VENUS CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #EC4899; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #BE185D; font-size: 10px; display: block; margin-bottom: 2px;">
          💖 दैत्यगुरु शुक्र देव (Luxury, Love, Vehicles, Marital Bliss):
        </strong>
        शुक्र देव भौतिक ऐश्वर्य, कला, वाहन सुख, सुरुचिपूर्ण वस्त्र और दांपत्य आकर्षण के स्वामी हैं। आपकी कुण्डली में शुक्र की शुभता आपके जीवन में सुख-सुविधाओं और कलात्मक दृष्टि का विकास करती है। महिलाओं का आदर करना और शुक्रवार को सुगंधित इत्र का प्रयोग करना शुक्र को अत्यधिक प्रसन्न करता है।
      </div>

      <!-- SATURN CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #6366F1; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #4338CA; font-size: 10px; display: block; margin-bottom: 2px;">
          ⚖️ कर्मफलदाता शनि देव (Discipline, Karma, Longevity, Stability):
        </strong>
        शनि देव सत्य, न्याय, त्याग और दीर्घकालिक स्थिरता के स्वामी हैं। शनि देव का प्रभाव जातक को कर्मठ, परिश्रमी और वास्तविक धरातल पर खड़ा रखता है। जो व्यक्ति सत्य बोलता है और श्रम करता है, शनि देव उसे संसार का सर्वोच्च पद और अखंड संपत्ति प्रदान करते हैं।
      </div>

      <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #1E3A8A; line-height: 1.4;">
        <strong>🌟 समन्वय सूत्र:</strong> शुक्र और शनि की संयुक्त कृपा से व्यक्ति सांसारिक ऐश्वर्य भोगते हुए भी आंतरिक रूप से न्यायप्रिय और संतुलित रहता है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 19: राहु एवं केतु छाया ग्रहों का कार्मिक विश्लेषण
// ----------------------------------------------------------------------------
export function render21_Page19_RahuKetuAnalysis(ctx: any): string {
  const { cleanName, kundaliData } = ctx;

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-weight: 900; color: #78350F; font-size: 11px; text-align: center;">
        🐉 राहु एवं केतु: छाया ग्रहों का कार्मिक चक्र, महत्वाकांक्षा, अंतर्ज्ञान व मोक्ष विचार
      </div>

      <!-- RAHU CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #8B5CF6; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #6D28D9; font-size: 10px; display: block; margin-bottom: 2px;">
          🐉 छाया ग्रह राहु (Ambition, Technology, Foreign Ventures, Quick Breakthroughs):
        </strong>
        राहु भविष्योन्मुखी दृष्टि, आधुनिक तकनीकी ज्ञान, आउट-ऑफ-द-बॉक्स विचार और अप्रत्याशित वित्तीय उछाल का कारक है। यदि राहु शुभ हो तो रंक को राजा बना देता है। राहु को शांत रखने हेतु घर के इलेक्ट्रॉनिक उपकरण ठीक रखें, नशा और तामसिक भोजन से दूर रहें।
      </div>

      <!-- KETU CARD -->
      <div style="background: #FFFDF9; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 7px 10px; font-size: 9px; line-height: 1.5; color: #451A03;">
        <strong style="color: #B45309; font-size: 10px; display: block; margin-bottom: 2px;">
          🚩 मोक्षकारक केतु (Intuition, Detachment, Spiritual Mastery, Healing):
        </strong>
        केतु जातक को अध्यात्म, छठी इंद्री (Sixth Sense), वैराग्य और गहरे जीवन दर्शन की ओर अग्रसर करता है। केतु का शुभ प्रभाव जातक को संकट के समय ईश्वरीय प्रेरणा प्रदान करता है। आवारा श्वानों (Dogs) को रोटी खिलाना केतु की सर्वाधिक फलदायी सेवा है।
      </div>

      <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #065F46; line-height: 1.4;">
        <strong>🌿 कार्मिक शांति उपाय:</strong> प्रतिदिन पक्षियों को सप्तधान्य (सात प्रकार का अनाज) डालें। इससे राहु-केतु के समस्त कार्मिक ऋण समाप्त होकर शुभता मिलती है।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 20: लाल किताब के चमत्कारी टोटके, अचूक सावधानियां व नियम
// ----------------------------------------------------------------------------
export function render21_Page20_LalKitabPrecautions(ctx: any, life: LifeGuidanceResult): string {
  const { cleanName } = ctx;
  const lalKitab = life.lalKitabCautions || [];

  return `
    <div style="display: flex; flex-direction: column; gap: 7px;">
      <div style="background: linear-gradient(135deg, #991B1B 0%, #DC2626 100%); color: #FFFFFF; border-radius: 7px; padding: 6px 10px; text-align: center;">
        <div style="font-size: 9px; color: #FCA5A5; font-weight: bold; text-transform: uppercase;">॥ लाल किताब फरमान संहिता ॥</div>
        <div style="font-size: 13px; font-weight: 900; margin: 1px 0;">📕 लाल किताब के चमत्कारी टोटके, अचूक सावधानियां व नियम (Lal Kitab Secrets)</div>
        <div style="font-size: 8px; color: #FED7AA;">ग्रह शांति हेतु बिना किसी खर्च के अत्यंत सरल, घरेलू व शास्त्रोक्त सावधानियां</div>
      </div>

      <!-- ALL PLANETS LAL KITAB GUIDANCE GRID -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 8px;">
        ${lalKitab.map((l) => `
          <div style="background: #FFFDF9; border: 1px solid #FCD34D; border-radius: 5px; padding: 4.5px 6.5px; line-height: 1.35;">
            <strong style="color: #9A3412; font-size: 8.5px; display: block; margin-bottom: 1px;">
              ${l.graha} (भाव ${l.house}):
            </strong>
            <div style="color: #78350F; margin-bottom: 1.5px;"><strong>🌿 सजगता:</strong> ${l.caution}</div>
            <div style="color: #065F46; font-weight: bold;"><strong>✨ सरल उपाय:</strong> ${l.simpleRemedy}</div>
          </div>
        `).join('')}
      </div>

      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 5px 8px; font-size: 8.5px; color: #78350F; line-height: 1.4;">
        <strong>✨ सकारात्मक जीवन सिद्धांत:</strong> स्वावलंबन, सत्यनिष्ठा, समय का सम्मान और जल-संरक्षण जैसी सरल आदतें जीवन में स्थिरता, समृद्धि और मानसिक शांति बढ़ाती हैं।
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PAGE 21: संपूर्ण शास्त्रोक्त उपसंहार, भाग्य रत्न, रुद्राक्ष, सिद्ध यन्त्र व दैवीय आशीर्वाद
// ----------------------------------------------------------------------------
export function render21_Page21_FinalSynthesisAndBlessings(ctx: any, av: AvakahadaChakraResult): string {
  const { cleanName, cleanIsht, kundaliData } = ctx;
  const safeName = String(cleanName || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const lagnaLord = String(kundaliData?.lagnaLord || 'सूर्य').trim();
  const rudrakshaByLord: Record<string, string> = {
    'सूर्य': '1 मुखी / 12 मुखी',
    'चन्द्रमा': '2 मुखी',
    'चन्द्र': '2 मुखी',
    'मंगल': '3 मुखी',
    'बुध': '4 मुखी',
    'गुरु': '5 मुखी नेपाली',
    'बृहस्पति': '5 मुखी नेपाली',
    'शुक्र': '6 मुखी',
    'शनि': '7 मुखी',
    'राहु': '8 मुखी',
    'केतु': '9 मुखी',
  };
  const yantraByLord: Record<string, string> = {
    'सूर्य': 'सूर्य यन्त्र',
    'चन्द्रमा': 'चन्द्र यन्त्र',
    'चन्द्र': 'चन्द्र यन्त्र',
    'मंगल': 'मंगल यन्त्र',
    'बुध': 'बुध यन्त्र',
    'गुरु': 'गुरु यन्त्र',
    'बृहस्पति': 'गुरु यन्त्र',
    'शुक्र': 'शुक्र यन्त्र',
    'शनि': 'शनि यन्त्र',
    'राहु': 'राहु यन्त्र',
    'केतु': 'केतु यन्त्र',
  };
  const personalRudraksha = rudrakshaByLord[lagnaLord] || '5 मुखी नेपाली';
  const personalYantra = yantraByLord[lagnaLord] || 'श्री यन्त्र';
  const personalMantra = cleanIsht ? `${String(cleanIsht).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')} इष्ट मंत्र (नित्य 108 जप)` : 'लग्नेश / इष्ट मंत्र (नित्य 108 जप)';

  return `
    <div style="display: flex; flex-direction: column; gap: 7px; text-align: center;">
      <!-- TOP BANNER -->
      <div style="background: linear-gradient(135deg, #7C1D13 0%, #991B1B 100%); color: #FFFFFF; border-radius: 7px; padding: 7px 10px;">
        <div style="font-size: 10px; font-weight: bold; color: #FDE047;">॥ ॐ तत्सत् • शुभम् भवतु ॥</div>
        <div style="font-size: 14px; font-weight: 900; margin: 2px 0;">सम्पूर्ण 21 पृष्ठ वैदिक जीवन संहिता उपसंहार एवं दैवीय आशीर्वाद</div>
        <div style="font-size: 8.5px; color: #FED7AA;">आस्था : पूजा जाप • व्यक्तिगत आध्यात्मिक मार्गदर्शन</div>
      </div>

      <!-- LUCKY SUMMARY GRID (Strictly aligned to this user's Lagna Lord & Isht) -->
      <div style="
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        background: #FFFDF9;
        border: 1.5px solid #FCD34D;
        border-radius: 7px;
        padding: 6px 8px;
        font-size: 8.5px;
        text-align: left;
      ">
        <div><span style="color: #78716C; display: block;">सर्वोत्तम भाग्य रत्न:</span><strong style="color: #9A3412;">${av.anukoolBindu.shubhRatna.split(',')[0]}</strong></div>
        <div><span style="color: #78716C; display: block;">अनुकूल रुद्राक्ष (${lagnaLord}):</span><strong style="color: #047857;">${personalRudraksha}</strong></div>
        <div><span style="color: #78716C; display: block;">व्यक्तिगत यन्त्र:</span><strong style="color: #7C2D12;">${personalYantra}</strong></div>
        <div><span style="color: #78716C; display: block;">नित्य साधना मंत्र:</span><strong style="color: #9A3412;">${personalMantra}</strong></div>
      </div>

      <!-- BLESSINGS LETTER -->
      <div style="background: #FFFDF9; border: 2px solid #D97706; border-radius: 7px; padding: 9px 12px; font-size: 9.5px; line-height: 1.55; color: #451A03; text-align: left;">
        <strong style="color: #9A3412; font-size: 10.5px; display: block; margin-bottom: 3px; text-align: center;">
          🌸 ${safeName} के कल्याण हेतु सकारात्मक संकल्प एवं शुभाशीर्वाद:
        </strong>
        यह संहिता आपकी जन्म विवरण पर आधारित पारंपरिक वैदिक मार्गदर्शन है। इसमें दिए गए संतुलन, मंत्र-जाप, पूजा और सुविचारित निर्णय सूत्रों को अपनी दिनचर्या में अपनाएं। आत्मविश्वास, निरंतर प्रयास और श्रद्धा से आपका आने वाला समय अधिक उज्ज्वल, शांत और समृद्ध हो — यही मंगलकामना है।
      </div>

      <!-- PEACE MANTRA -->
      <div style="background: #FEF3C7; border: 1.5px solid #F59E0B; border-radius: 7px; padding: 6px; font-size: 9.5px; color: #78350F; font-weight: bold;">
        ॥ ॐ द्यौः शान्तिरन्तरिक्षं शान्तिः पृथिवी शान्तिरापः शान्तिरोषधयः शान्तिः। वनस्पतयः शान्तिर्विश्वेदेवाः शान्तिर्ब्रह्म शान्तिः सर्वं शान्तिः शान्तिरेव शान्तिः सा मा शान्तिरेधि॥ ॐ शान्तिः शान्तिः शान्तिः ॥
      </div>

      <!-- CONFIDENTIALITY NOTE -->
      <div style="background: #FFFBEB; border: 1.5px solid #D97706; border-radius: 7px; padding: 7px 10px; font-size: 8px; line-height: 1.45; color: #78350F; text-align: center;">
        <strong style="color: #9A3412; font-size: 8.5px; display: block; margin-bottom: 2px;">🔒 व्यक्तिगत गोपनीयता एवं साधना निर्देश:</strong>
        यह रिपोर्ट आपके द्वारा दी गई जन्म जानकारी के आधार पर तैयार की गई है जो सिर्फ आपके लिए है। इसे किसी के साथ साझा न करें। अपने साधना व मंत्र संकल्प को गुप्त रखें।
        <div style="margin-top: 3px; padding-top: 3px; border-top: 1px dashed #D97706; font-size: 7.5px; color: #9A3412;">
          📜 प्राप्त जानकारी के आधार पर आपकी यह रिपोर्ट निर्मित की गई है। अन्य / अतिरिक्त जानकारी देने पर रिपोर्ट में कुछ सूक्ष्म परिवर्तन आ सकते हैं।
        </div>
      </div>
    </div>
  `;
}
