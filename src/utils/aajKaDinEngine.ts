import { UserProfile } from '../types';
import { getUserDailySolution } from './userDailySolutionEngine';

export interface AajKaDinInfo {
  dateStr: string;
  dayNameHi: string;
  dayNameEn: string;
  tithiHi: string;
  sanatanDateHi?: string;
  sanatanDateEn?: string;
  vikramSamvat?: number;
  masaHi?: string;
  masaEn?: string;
  nakshatraHi: string;
  auspiciousColorNameHi: string;
  auspiciousColorHex: string;
  auspiciousColorDescHi: string;
  luckyNumber: number;
  secondaryLuckyNumber: number;
  luckyTimeHi: string;
  rahuKaalHi: string;
  dishaShoolHi: string;
  dishaShoolRemedyHi: string;
  dailyPredictionHi: string;
  healthPredictionHi: string;
  careerFinanceHi: string;
  spiritualSankalpHi: string;
  todaysMantraHi: string;
  todaysMantraTextHi: string;
  todaysCharityHi: string;
  isPersonalized: boolean;

  // Personalized Astrological & Numerological Fields
  userRashiHi?: string;
  userRashiLordHi?: string;
  userNaamRashiHi?: string;
  userNaamRashiLordHi?: string;
  userLagnaHi?: string;
  userNakshatraHi?: string;
  userMahadashaHi?: string;
  navataraNameHi?: string;
  navataraMeaningHi?: string;
  navataraGuidanceHi?: string;
  moolank?: number;
  moolankLordHi?: string;
  bhagyank?: number;
  universalDayNumber?: number;
  dayScorePercent?: number;
  dayVerdictHi?: string;

  // Do's & Don'ts
  whatToDo?: { title: string; description: string; timing: string }[];
  whatToAvoid?: { title: string; reason: string }[];

  // Magic Palm Code
  magicPalmHand?: string;
  magicPalmPen?: string;
  magicPalmPenHex?: string;
  magicPalmCode?: string;
  magicPalmProcedure?: string;
  magicPalmEffect?: string;
}

export function getTodayDivineGuidance(userProfile: UserProfile, overrideRashiNum?: number): AajKaDinInfo {
  const sol = getUserDailySolution(userProfile, overrideRashiNum);

  const auspiciousColorDescHi = sol.isPersonalized
    ? `आपकी ${sol.userRashiHi} राशि (स्वामी: ${sol.userRashiLordHi}) व मूलांक ${sol.moolank} के अनुसार यह शुभ रंग आपकी आभा व मानसिक एकाग्रता को प्रखर करेगा।`
    : 'जन्म विवरण (नाम व जन्म तिथि) दर्ज करने के उपरांत ही आपका वास्तविक शास्त्रोक्त शुभ वस्त्र रंग प्रदर्शित होगा।';

  return {
    dateStr: sol.dateStr,
    dayNameHi: sol.weekdayNameHi,
    dayNameEn: sol.weekdayNameEn,
    tithiHi: sol.tithiHi,
    sanatanDateHi: sol.sanatanDateHi,
    sanatanDateEn: sol.sanatanDateEn,
    vikramSamvat: sol.vikramSamvat,
    masaHi: sol.masaHi,
    masaEn: sol.masaEn,
    nakshatraHi: sol.todayNakshatraHi || sol.userNakshatraHi,
    auspiciousColorNameHi: sol.luckyColorName,
    auspiciousColorHex: sol.luckyColorHex,
    auspiciousColorDescHi,
    luckyNumber: sol.luckyNumber,
    secondaryLuckyNumber: sol.secondaryLuckyNumber || sol.bhagyank,
    luckyTimeHi: sol.luckyTimeHi,
    rahuKaalHi: sol.rahuKaalHi,
    dishaShoolHi: sol.dishaShoolHi,
    dishaShoolRemedyHi: sol.dishaShoolRemedyHi,
    dailyPredictionHi: sol.forecastSummaryHi,
    healthPredictionHi: sol.healthPeaceSummaryHi,
    careerFinanceHi: sol.careerFinanceSummaryHi,
    spiritualSankalpHi: `आज नित्य ${sol.todaysMantra.countRecommendation || '108 बार'} '${sol.todaysMantra.textHi || sol.todaysMantra.titleHi}' का जप करें। ${sol.todaysMantra.benefitsHi}`,
    todaysMantraHi: sol.todaysMantra.titleHi,
    todaysMantraTextHi: sol.todaysMantra.textHi,
    todaysCharityHi: sol.dailyDaanSevaHi,
    isPersonalized: sol.isPersonalized,
    userRashiHi: sol.userRashiHi,
    userRashiLordHi: sol.userRashiLordHi,
    userNaamRashiHi: sol.userNaamRashiHi,
    userNaamRashiLordHi: sol.userNaamRashiLordHi,
    userLagnaHi: sol.userLagnaHi,
    userNakshatraHi: sol.userNakshatraHi,
    userMahadashaHi: sol.userMahadashaHi,
    navataraNameHi: sol.navataraNameHi,
    navataraMeaningHi: sol.navataraMeaningHi,
    navataraGuidanceHi: sol.navataraGuidanceHi,
    moolank: sol.moolank,
    moolankLordHi: sol.moolankLordHi,
    bhagyank: sol.bhagyank,
    universalDayNumber: sol.universalDayNumber,
    dayScorePercent: sol.dayScorePercent,
    dayVerdictHi: sol.dayVerdictHi,
    magicPalmHand: sol.magicPalmRemedy.targetHand,
    magicPalmPen: sol.magicPalmRemedy.penColor,
    magicPalmPenHex: sol.magicPalmRemedy.penColorHex,
    magicPalmCode: sol.magicPalmRemedy.codeOrWord,
    magicPalmProcedure: sol.magicPalmRemedy.procedure,
    magicPalmEffect: sol.magicPalmRemedy.magicalEffect,
    whatToDo: sol.whatToDo,
    whatToAvoid: sol.whatToAvoid
  };
}
