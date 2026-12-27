/**
 * Aastha Puja Jaap - Authentic Kundali & Rashi-Based User Daily Solution Engine
 * 
 * Computes 100% individualized daily Sanatan guidance based on:
 * 1. User Kundali: Moon Sign (चन्द्र राशि), Moon Lord (राशि स्वामी), Lagna (लग्न), Nakshatra (नक्षत्र)
 * 2. User Numerology: Moolank (मूलांक: 1-9) & Bhagyank (भाग्यांक: 1-9)
 * 3. Today's Transit Harmony: Weekday Graha Ruler vs. User's Rashi Lord
 * 
 * Delivers fully customized:
 * - राशिफल (Horoscope & Cosmic Score %)
 * - आज क्या करना है (Auspicious Actions to DO)
 * - आज क्या न करें (Strict Avoidances & Precautions)
 * - आज कौन सी पूजा करें (Deity, Diya, Flowers, Bhog & Procedure)
 * - आज कौन सा मंत्र जप करें (Mantra, Beej, Count & Audio Jaap Link)
 * - आज कौन सा कवच / यन्त्र देखें (Sacred Yantra Darshan & Drawing)
 * - हथेली / हाथ पर किस रंग से क्या लिखें (Magic Palm Switch Code Remedy)
 * - भाग्य अंक (Bhagyank, Moolank, Daily Lucky Number, Lucky Colors & Timings)
 */

import { UserProfile } from '../types';
import {
  calculateMoolank,
  calculateBhagyank,
  reduceToSingleDigit,
  NUMBER_RELATIONS,
  PLANET_RULERS
} from './ankaJyotishEngine';
import { generateOfflineKundali, NAKSHATRAS, computeRealPanchang } from './kundaliEngine';
import { getNaamRashiFromName } from './naamRashiEngine';
import { computeOfflinePanchang } from './offlinePanchangEngine';
import { resolveOfflineCity } from '../data/offlineCityDatabase';

export interface UserDailySolution {
  dateStr: string;
  weekdayNameHi: string;
  weekdayNameEn: string;
  rulingPlanetHi: string;
  tithiHi: string;
  tithiFullEn?: string;
  vikramSamvat?: number;
  masaHi?: string;
  masaEn?: string;
  pakshaHi?: string;
  pakshaEn?: string;
  tithiNameHi?: string;
  tithiNameEn?: string;
  sanatanDateHi?: string;
  sanatanDateEn?: string;
  todayNakshatraHi?: string;
  isPersonalized: boolean;

  // Personalized Astrological Profile info
  userRashiHi: string;
  userRashiLordHi: string;
  userNaamRashiHi?: string;
  userNaamRashiLordHi?: string;
  userLagnaHi: string;
  userNakshatraHi: string;
  userNakshatraLordHi?: string;
  userCharan?: number;
  userMahadashaHi?: string;
  userAntardashaHi?: string;

  // Navatara Chakra (नवतारा चक्र)
  navataraNumber?: number;
  navataraNameHi?: string;
  navataraNatureHi?: string;
  navataraMeaningHi?: string;
  navataraGuidanceHi?: string;

  // Numerology (अंक ज्योतिष)
  moolank: number;
  moolankLordHi?: string;
  bhagyank: number;
  bhagyankLordHi?: string;
  universalDayNumber?: number;
  moolankDaySynergyHi?: string;

  // 1. आज का दिन कैसा रहेगा (Rashifal / Forecast & Cosmic Score %)
  dayScorePercent: number; // 75 - 98%
  dayVerdictHi: string;
  forecastSummaryHi: string;
  careerFinanceSummaryHi: string;
  healthPeaceSummaryHi: string;

  // 2. आज क्या करना है (Positive Actions)
  whatToDo: {
    title: string;
    description: string;
    timing: string;
  }[];

  // 3. आज क्या न करें (Strict Avoidances)
  whatToAvoid: {
    title: string;
    reason: string;
  }[];

  // 4. आज कौन सी पूजा करें
  todaysPuja: {
    deityNameHi: string;
    deityTitleHi: string;
    diyaType: string;
    flowerOffering: string;
    bhogOffering: string;
    procedure: string;
  };

  // 5. आज कौन सा मंत्र जप करें
  todaysMantra: {
    titleHi: string;
    textHi: string;
    countRecommendation: string;
    benefitsHi: string;
    audioJaapName: string;
    audioJaapText: string;
  };

  // 6. आज कौन सा कवच / यन्त्र देखें या बनाएं
  todaysYantraKavach: {
    nameHi: string;
    imagePath: string;
    darshanVidhi: string;
    paperDrawingVidhi: string;
    benefitsHi: string;
  };

  // 7. हथेली / हाथ में किस रंग से क्या लिखें (Magic Palm Switch Code Remedy)
  magicPalmRemedy: {
    targetHand: string;
    penColor: string;
    penColorHex: string;
    codeOrWord: string;
    procedure: string;
    magicalEffect: string;
  };

  // 8. दैनिक शुभ मुहूर्त, रंग, अंक व राहुकाल
  luckyColorName: string;
  luckyColorHex: string;
  shortColorName: string;
  luckyNumber: number;
  secondaryLuckyNumber?: number;
  luckyTimeHi: string;
  rahuKaalHi: string;
  dishaShoolHi: string;
  dishaShoolRemedyHi: string;
  dailyDaanSevaHi: string;

  // 9. कुण्डली व आज के दिन अनुसार धारण करने योग्य रत्न, यन्त्र, धागा, घड़ी/बेल्ट व माला
  kundaliWearingGuide: {
    dailyColorHi: string;
    dailyColorEn?: string;
    ratnaHi: string;
    ratnaEn?: string;
    yantraHi: string;
    yantraEn?: string;
    dhagaHi: string;
    dhagaEn?: string;
    watchBeltHi: string;
    watchBeltEn?: string;
    malaHi: string;
    malaEn?: string;
  };
}

// 12 Authentic Vedic Rashi Configurations
interface RashiProfileConfig {
  num: number;
  nameHi: string;
  nameEn: string;
  lordHi: string;
  lordGrahaKey: 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn';
  elementHi: string;
  luckyColorName: string;
  shortColorName: string;
  luckyColorHex: string;
  luckyBase: number;
  secondaryBase: number;
  deity: string;
  deityTitle: string;
  diya: string;
  flower: string;
  bhog: string;
  pujaVidhi: string;
  mantraTitle: string;
  mantraText: string;
  mantraCount: string;
  mantraBenefits: string;
  audioMantraName: string;
  audioMantraText: string;
  yantraName: string;
  yantraImg: string;
  palmHand: string;
  palmPen: string;
  palmPenHex: string;
  palmCode: string;
  palmProcedure: string;
  palmEffect: string;
  daan: string;
  careerFocus: string;
  healthFocus: string;
  whatToDoList: { title: string; desc: string; timing: string }[];
  whatToAvoidList: { title: string; reason: string }[];
}

const RASHI_CONFIGS: Record<number, RashiProfileConfig> = {
  // 1: मेष (Aries) - मंगल
  1: {
    num: 1,
    nameHi: 'मेष (Aries)',
    nameEn: 'Aries',
    lordHi: 'मंगल देव',
    lordGrahaKey: 'mars',
    elementHi: 'अग्नि तत्व',
    luckyColorName: 'लाल, सिंदूरी व केसरिया (Vermilion Red)',
    shortColorName: 'लाल',
    luckyColorHex: '#DC2626',
    luckyBase: 9,
    secondaryBase: 1,
    deity: 'श्री संकटमोचन हनुमान जी व कार्तिकेय',
    deityTitle: 'अतुलित बलधामा व समस्त संकट नाशक',
    diya: 'चमेली के तेल अथवा गाय के शुद्ध घी का दीपक',
    flower: 'लाल गुड़हल, लाल कनेर अथवा गुलाब पुष्प',
    bhog: 'गुड़-चना, बूंदी अथवा अनार',
    pujaVidhi: 'तांबे के पात्र में जल लेकर सूर्य व हनुमान जी को स्मरण करें। लाल चंदन का तिलक लगाएं और श्री हनुमान चालीसा का पाठ करें।',
    mantraTitle: 'मेष राशि स्वामी मंगल व हनुमान रक्षा मंत्र',
    mantraText: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः • ॐ हं हनुमते रुद्रात्मकाय हुं फट्॥',
    mantraCount: '21 या 108 बार',
    mantraBenefits: 'आत्मविश्वास, पराक्रम, भूमि-भवन लाभ व शत्रु बाधा से मुक्ति।',
    audioMantraName: 'हनुमान बीज मंत्र',
    audioMantraText: 'ॐ हं हनुमते रुद्रात्मकाय हुं फट्॥',
    yantraName: 'सिद्ध हनुमान यन्त्र एवं मंगल रक्षा कवच',
    yantraImg: '/images/yantras/hanuman_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'लाल जेल पेन',
    palmPenHex: '#DC2626',
    palmCode: '9 (अंक 9) अथवा "हं"',
    palmProcedure: 'बाईं हथेली के मंगल पर्वत पर लाल पेन से अंक "9" या "हं" लिखें। 1 मिनट मुट्ठी बंद कर "जय श्री राम" का स्मरण करें।',
    palmEffect: 'अदृश्य भय व नकारात्मकता दूर होती है और साहस में वृद्धि होती है।',
    daan: 'मसूर की दाल, लाल फल, गुड़ अथवा बंदरों को चना खिलाएं।',
    careerFocus: 'भूमि, तकनीकी, पुलिस/सेना, इंजीनियरिंग या नेतृत्व कार्यों में विशेष सफलता का योग है।',
    healthFocus: 'रक्तचाप व सिरदर्द से बचाव हेतु पर्याप्त जल पिएं और क्रोध पर नियंत्रण रखें।',
    whatToDoList: [
      { title: 'प्रातः श्री हनुमान चालीसा का श्रद्धापूर्वक पाठ करें', desc: 'हनुमान जी के चरणों में नतमस्तक होकर दिन की शुरुआत करें।', timing: 'प्रातः 06:00 से 08:30' },
      { title: 'लाल या केसरिया रूमाल अथवा वस्त्र धारण करें', desc: 'यह रंग आपकी अग्नि तत्व ऊर्जा को संतुलित और तेजस्वी बनाए रखेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'लंबित साहसिक निर्णयों को आज आगे बढ़ाएं', desc: 'आत्मविश्वास से लिया गया फैसला अनुकूल परिणाम देगा।', timing: 'अभिजित मुहूर्त में' },
      { title: 'पक्षियों को अन्न व बंदरों को गुड़-चना खिलाएं', desc: 'भौम दोष शांत रहता है और शुभ फल प्राप्त होते हैं।', timing: 'दोपहर भोजन से पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'क्रोध, आवेश या उतावलेपन में निर्णय न लें', reason: 'मंगल का उग्र प्रभाव जल्दबाजी में नुकसान करा सकता है।' },
      { title: 'अत्यधिक तीखा, तला-भुना या बासी भोजन न करें', reason: 'पित्त दोष बढ़ सकता है।' },
      { title: 'वाहन चलाते समय ओवरस्पीडिंग व जल्दबाजी से बचें', reason: 'दुर्घटना योग से सुरक्षा हेतु सावधानी आवश्यक है।' },
      { title: 'बिना पढ़े किसी कानूनी दस्तावेज पर हस्ताक्षर न करें', reason: 'पारदर्शिता बनाए रखना जरूरी है।' }
    ]
  },

  // 2: वृषभ (Taurus) - शुक्र
  2: {
    num: 2,
    nameHi: 'वृषभ (Taurus)',
    nameEn: 'Taurus',
    lordHi: 'शुक्र देव',
    lordGrahaKey: 'venus',
    elementHi: 'पृथ्वी तत्व',
    luckyColorName: 'दूधिया सफेद, क्रीम व चमकीला गुलाबी (Silk White & Pink)',
    shortColorName: 'सफेद',
    luckyColorHex: '#DB2777',
    luckyBase: 6,
    secondaryBase: 2,
    deity: 'माँ महालक्ष्मी एवं माँ जगदम्बा',
    deityTitle: 'अष्टलक्ष्मी व समस्त भौतिक ऐश्वर्य की स्वामिनी',
    diya: 'गाय के शुद्ध घी में 1 बूंद इत्र डालकर प्रज्वलित दीपक',
    flower: 'सफेद कमल, मोगरा, चमेली अथवा गुलाबी गुलाब',
    bhog: 'चावल की खीर, मिश्री, सफेद बताशे अथवा मखाना',
    pujaVidhi: 'माँ लक्ष्मी के सम्मुख घी का दीपक जलाएं, इत्र व श्वेत पुष्प अर्पित करें और कनकधारा स्तोत्र या श्री सूक्त का पाठ करें।',
    mantraTitle: 'वृषभ राशि स्वामी शुक्र व महालक्ष्मी ऐश्वर्य मंत्र',
    mantraText: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः • ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः॥',
    mantraCount: '108 बार',
    mantraBenefits: 'अखंड लक्ष्मी, वाहन-भवन सुख, दांपत्य मधुरता व आकर्षण शक्ति में वृद्धि।',
    audioMantraName: 'महालक्ष्मी मंत्र',
    audioMantraText: 'ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः॥',
    yantraName: 'महा-चमत्कारी श्री यन्त्र (Supreme Sri Yantra)',
    yantraImg: '/images/yantras/sri_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'गुलाबी पेन',
    palmPenHex: '#DB2777',
    palmCode: '6 (अंक 6) अथवा "श्रीं"',
    palmProcedure: 'बाईं हथेली के शुक्र पर्वत (अंगूठे के नीचे) पर गुलाबी पेन से "श्रीं" या "6" लिखें और 1 मिनट धन-समृद्धि का ध्यान करें।',
    palmEffect: 'अचानक धन लाभ के मार्ग खुलते हैं और वाणी में सौम्य आकर्षण बढ़ता है।',
    daan: 'चावल, दूध, मिश्री, सफेद वस्त्र अथवा कन्याओं को खीर खिलाएं।',
    careerFocus: 'वित्त, कला, वस्त्र, सौन्दर्य प्रसाधन, आभूषण या व्यापारिक साझेदारी में लाभ के उत्तम योग हैं।',
    healthFocus: 'गले व कफ संबंधी विकार से बचाव हेतु गुनगुने जल का सेवन करें।',
    whatToDoList: [
      { title: 'माँ लक्ष्मी को श्वेत पुष्प व मिश्री अर्पित करें', desc: 'प्रातः स्नान के बाद घर के मंदिर में लक्ष्मी स्तुति करें।', timing: 'प्रातः 06:30 से 08:30' },
      { title: 'सफेद, क्रीम या हल्के गुलाबी रंग के वस्त्र पहनें', desc: 'शुक्र देव की कृपा से व्यक्तित्व में निखार व तेज बना रहेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'दीर्घकालिक आर्थिक योजनाओं की रूपरेखा बनाएं', desc: 'आज किए गए वित्तीय निर्णय स्थायी लाभ देंगे।', timing: 'दोपहर 11:30 से 01:00' },
      { title: 'किसी सौभाग्यवती स्त्री या कन्या को सम्मान दें', desc: 'मातृशक्ति का सम्मान शुक्र को प्रबल करता है।', timing: 'संध्या काल' }
    ],
    whatToAvoidList: [
      { title: 'हठ, अड़ियल रुख और आलस्य से बचें', reason: 'पृथ्वी तत्व की स्थिरता को हठ में न बदलने दें।' },
      { title: 'विलासिता व दिखावे में अनाप-शनाप धन खर्च न करें', reason: 'बजट का संतुलन बनाए रखना आवश्यक है।' },
      { title: 'घर की स्त्रियों या जीवनसाथी से कटु वाणी न बोलें', reason: 'शुक्र ग्रह तुरंत क्षीण होता है।' },
      { title: 'बासी या अत्यधिक भारी भोजन न लें', reason: 'पाचन शिथिल हो सकता है।' }
    ]
  },

  // 3: मिथुन (Gemini) - बुध
  3: {
    num: 3,
    nameHi: 'मिथुन (Gemini)',
    nameEn: 'Gemini',
    lordHi: 'बुध देव',
    lordGrahaKey: 'mercury',
    elementHi: 'वायु तत्व',
    luckyColorName: 'पन्ना हरा, तोतिया व पिस्ता (Emerald Green)',
    shortColorName: 'हरा',
    luckyColorHex: '#16A34A',
    luckyBase: 5,
    secondaryBase: 3,
    deity: 'प्रथम पूज्य श्री गणेश जी',
    deityTitle: 'विघ्नहर्ता रिद्धि-सिद्धि के स्वामी',
    diya: 'गाय के शुद्ध घी का दीपक',
    flower: '21 दूर्वा (दूब घास) व गेंदे का पुष्प',
    bhog: 'मोदक, बेसन का लड्डू अथवा हरी मूंग के व्यंजन',
    pujaVidhi: 'गणेश जी को दूर्वा की 21 गांठें अर्पित करें, रोली-चंदन से तिलक कर मोदक का भोग लगाएं। "ॐ गं गणपतये नमः" का जप करें।',
    mantraTitle: 'मिथुन राशि स्वामी बुध व गणेश बुद्धि-व्यापार मंत्र',
    mantraText: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः • ॐ गं गणपतये नमः॥',
    mantraCount: '108 बार',
    mantraBenefits: 'कुशाग्र बुद्धि, तार्किक निर्णय, वाक्पटुता, व्यापार वृद्धि व परीक्षा में सफलता।',
    audioMantraName: 'गणेश बीज मंत्र',
    audioMantraText: 'ॐ गं गणपतये नमः॥',
    yantraName: 'सिद्ध कुबेर यन्त्र व गणेश यन्त्र',
    yantraImg: '/images/yantras/kuber_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'हरा जेल पेन',
    palmPenHex: '#16A34A',
    palmCode: '5 (अंक 5) अथवा "गं"',
    palmProcedure: 'कनिष्ठिका (छोटी उंगली) के नीचे बुध पर्वत पर हरे पेन से अंक "5" या "गं" लिखें। 1 मिनट व्यापारिक उन्नति का स्मरण करें।',
    palmEffect: 'व्यापारिक बातचीत में प्रभाव बढ़ता है और अटका हुआ धन वापस आता है।',
    daan: 'गौ माता को हरी घास (पालक), हरी मूंग दाल अथवा किन्नर को दान।',
    careerFocus: 'संचार, आईटी, सेल्स, लेखन, वकालत या व्यापार में बातचीत का बड़ा लाभ मिलेगा।',
    healthFocus: 'मानसिक तनाव व अनिद्रा से बचने हेतु शाम को स्क्रीन समय सीमित रखें।',
    whatToDoList: [
      { title: 'श्री गणेश जी को 21 दूर्वा अर्पित करें', desc: 'बुद्धि व व्यापार में सभी विघ्न दूर होते हैं।', timing: 'प्रातः 07:00 से 09:00' },
      { title: 'हरे रंग के वस्त्र अथवा हरा रूमाल पास रखें', desc: 'बुध ग्रह की सकारात्मक तरंगे आपके विचारों को स्पष्ट रखेंगी।', timing: 'पूरे दिन प्रभावी' },
      { title: 'महत्वपूर्ण बातचीत, मीटिंग व इंटरव्यू आज तय करें', desc: 'वाणी में सम्मोहन और तार्किकता रहेगी।', timing: 'दोपहर 12:00 से 02:00' },
      { title: 'गौ माता को पालक या हरी घास खिलाएं', desc: 'समस्त ग्रहों के दोष शांत होते हैं।', timing: 'दोपहर पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'एक साथ कई काम शुरू कर अधूरा न छोड़ें', reason: 'मन का भटकाव कार्यक्षमता घटा सकता है।' },
      { title: 'बिना सोचे-समझे किसी को वचन या वादा न दें', reason: 'बाद में पूरा करना कठिन हो सकता है।' },
      { title: 'व्यर्थ की गपशप या दूसरों की निंदा में समय न गंवाएं', reason: 'मानसिक ऊर्जा का क्षय होता है।' },
      { title: 'तले-भुने और अनियमित खानपान से बचें', reason: 'पेट के विकार हो सकते हैं।' }
    ]
  },

  // 4: कर्क (Cancer) - चन्द्रमा
  4: {
    num: 4,
    nameHi: 'कर्क (Cancer)',
    nameEn: 'Cancer',
    lordHi: 'चन्द्र देव',
    lordGrahaKey: 'moon',
    elementHi: 'जल तत्व',
    luckyColorName: 'मोती श्वेत, दूधिया व हल्का सिल्वर (Pearl White)',
    shortColorName: 'सिल्वर',
    luckyColorHex: '#0EA5E9',
    luckyBase: 2,
    secondaryBase: 7,
    deity: 'देवाधिदेव महादेव (शिव जी) व माँ पार्वती',
    deityTitle: 'समस्त ब्रह्मांड के आदिगुरु व दयालु भोलेनाथ',
    diya: 'गाय के घी का एकमुखी दीपक',
    flower: 'सफेद कनेर, मदार, श्वेत पुष्प अथवा बिल्वपत्र',
    bhog: 'कच्चा दूध, मखाना, मिश्री अथवा खीर',
    pujaVidhi: 'शिवलिंग पर शुद्ध जल व कच्चे दूध की पतली धार से अभिषेक करें। "ॐ नमः शिवाय" का मन ही मन जप करें।',
    mantraTitle: 'कर्क राशि स्वामी चन्द्र व महामृत्युंजय रक्षा मंत्र',
    mantraText: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः • ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
    mantraCount: '108 बार',
    mantraBenefits: 'मानसिक शांति, तनाव मुक्ति, माता का आशीर्वाद, अंतःप्रेरणा व उत्तम स्वास्थ्य।',
    audioMantraName: 'महामृत्युंजय मंत्र',
    audioMantraText: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
    yantraName: 'सिद्ध महामृत्युंजय यन्त्र एवं चन्द्र कवच',
    yantraImg: '/images/yantras/mahamrityunjaya_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'सफेद चंदन अथवा चांदी रंग का पेन',
    palmPenHex: '#0EA5E9',
    palmCode: '2 (अंक 2) अथवा "ॐ नमः शिवाय"',
    palmProcedure: 'हथेली के चंद्र पर्वत पर सफेद चंदन से "2" या "शिव" लिखें। 1 मिनट मन को शांत कर शिव जी का ध्यान करें।',
    palmEffect: 'अज्ञात भय, मानसिक उथल-पुथल व अनिद्रा शांत होती है।',
    daan: 'दूध, चावल, चांदी, सफेद वस्त्र अथवा जरूरतमंदों को जल सेवा।',
    careerFocus: 'क्रिएटिव कार्य, काउंसलिंग, जल या खाद्य पदार्थ, चिकित्सा व सेवा क्षेत्र में उत्तम लाभ।',
    healthFocus: 'अत्यधिक भावुकता व ठंडी चीजों से परहेज रखें, ध्यान अवश्य करें।',
    whatToDoList: [
      { title: 'शिवलिंग पर जल व कच्चा दूध अर्पित करें', desc: 'मन को असीम शांति व शीतलता प्राप्त होगी।', timing: 'प्रातः 06:00 से 08:30' },
      { title: 'माता का चरण स्पर्श कर आशीर्वाद लें', desc: 'चन्द्र ग्रह का सबसे शक्तिशाली उपाय मातृ आशीर्वाद है।', timing: 'घर से निकलते समय' },
      { title: 'श्वेत, क्रीम या हल्के चांदी रंग के वस्त्र पहनें', desc: 'मन शांत और सकारात्मक बना रहेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'किसी प्यासे व्यक्ति या पक्षी को जल पिलाएं', desc: 'पुण्य में वृद्धि व ग्रह शांति होती है।', timing: 'दोपहर काल' }
    ],
    whatToAvoidList: [
      { title: 'अति-भावुक होकर वित्तीय या संबंध संबंधी निर्णय न लें', reason: 'जज्बातों में किया गया फैसला नुकसान दे सकता है।' },
      { title: 'रात्रि के समय दही या अत्यधिक ठंडे पेय से परहेज करें', reason: 'कफ व जुकाम का प्रकोप हो सकता है।' },
      { title: 'पुरानी नकारात्मक यादों को बार-बार याद न करें', reason: 'वर्तमान ऊर्जा क्षीण होती है।' },
      { title: 'किसी पर भी बिना परखे अति-विश्वास न करें', reason: 'सतर्कता बनाए रखना आवश्यक है।' }
    ]
  },

  // 5: सिंह (Leo) - सूर्य
  5: {
    num: 5,
    nameHi: 'सिंह (Leo)',
    nameEn: 'Leo',
    lordHi: 'सूर्य देव',
    lordGrahaKey: 'sun',
    elementHi: 'अग्नि तत्व',
    luckyColorName: 'केसरिया, स्वर्णिम व गहरा नारंगी (Royal Gold & Saffron)',
    shortColorName: 'केसरिया',
    luckyColorHex: '#EA580C',
    luckyBase: 1,
    secondaryBase: 5,
    deity: 'भगवान सूर्यनारायण व भगवान श्री राम',
    deityTitle: 'समस्त ब्रह्मांड के प्रत्यक्ष देव व आत्मकारक',
    diya: 'गाय के घी का एकमुखी तांबे के दीए में दीपक',
    flower: 'लाल कनेर, लाल गुड़हल अथवा गुलाब',
    bhog: 'गेहूं की मीठी रोटी, गुड़ अथवा पेड़ा',
    pujaVidhi: 'तांबे के लोटे में जल, कुमकुम, अक्षत व लाल पुष्प डालकर सूर्य देव को अर्घ्य दें। "ॐ घृणिः सूर्याय नमः" का 11 बार जप करें।',
    mantraTitle: 'सिंह राशि स्वामी सूर्य व गायत्री महामंत्र',
    mantraText: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः • ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    mantraCount: '21 या 108 बार',
    mantraBenefits: 'राजकीय प्रतिष्ठा, उच्च पद, पिता का आशीर्वाद, नेत्र ज्योति व असीम आत्मबल।',
    audioMantraName: 'गायत्री मंत्र',
    audioMantraText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    yantraName: 'सिद्ध सूर्य यन्त्र एवं आदित्य हृदय कवच',
    yantraImg: '/images/yantras/surya_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'लाल / केसरिया पेन',
    palmPenHex: '#EA580C',
    palmCode: '1 (अंक 1) अथवा "ॐ"',
    palmProcedure: 'अनामिका के नीचे सूर्य पर्वत पर लाल पेन से अंक "1" लिखें। 1 मिनट सूर्य का ध्यान करें।',
    palmEffect: 'अधिकारियों का सहयोग मिलता है और समाज में मान-सम्मान बढ़ता है।',
    daan: 'तांबा, गेहूं, लाल वस्त्र, गुड़ अथवा धार्मिक संस्था में सेवा।',
    careerFocus: 'सरकारी नौकरी, प्रशासन, उच्च प्रबंधन, राजनीति या स्वतंत्र व्यवसाय में उत्कृष्ट सफलता।',
    healthFocus: 'हृदय व नेत्र स्वास्थ्य हेतु प्रातः 15 मिनट धूप में प्राणायाम करें।',
    whatToDoList: [
      { title: 'प्रातः सूर्योदय के समय तांबे के लोटे से अर्घ्य दें', desc: 'आदित्य हृदय स्तोत्र या गायत्री मंत्र का पाठ करें।', timing: 'सूर्योदय से 1 घंटे भीतर' },
      { title: 'केसरिया, नारंगी या गोल्डन वस्त्र धारण करें', desc: 'सूर्य तत्व प्रदीप्त रहेगा और प्रभाव बढ़ेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'पिता व वरिष्ठ अधिकारियों का आशीर्वाद लें', desc: 'काम में आने वाली अड़चनें स्वतः समाप्त होंगी।', timing: 'प्रातःकाल' },
      { title: 'मंदिर में गेहूं या गुड़ का दान करें', desc: 'मान-सम्मान में चार चांद लगेंगे।', timing: 'दोपहर पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'अहंकार, दंभ या दूसरों को कम आंकने से बचें', reason: 'सूर्य का घमंड प्रतिष्ठा को आहत करता है।' },
      { title: 'अधीनस्थ कर्मचारियों या सेवकों पर अकारण न चिल्लाएं', reason: 'सहयोगियों का विश्वास जरूरी है।' },
      { title: 'देर तक सोए रहने की आदत छोड़ें', reason: 'सूर्य उदय के बाद सोना भाग्य को सुप्त करता है।' },
      { title: 'अत्यधिक गरम, तला हुआ या बासी भोजन न करें', reason: 'पित्त विकार हो सकता है।' }
    ]
  },

  // 6: कन्या (Virgo) - बुध
  6: {
    num: 6,
    nameHi: 'कन्या (Virgo)',
    nameEn: 'Virgo',
    lordHi: 'बुध देव',
    lordGrahaKey: 'mercury',
    elementHi: 'पृथ्वी तत्व',
    luckyColorName: 'गहरा हरा, खाकी व मटमैला (Forest Green)',
    shortColorName: 'हरा',
    luckyColorHex: '#059669',
    luckyBase: 5,
    secondaryBase: 6,
    deity: 'माँ सरस्वती एवं श्री गणेश जी',
    deityTitle: 'विद्या, कला व विवेक की अधिष्ठात्री देवी',
    diya: 'गाय के घी अथवा तिल के तेल का दीपक',
    flower: 'सफेद पुष्प, पीले गेंदे अथवा दूर्वा',
    bhog: 'हरी मूंग का हलवा, फल अथवा बेसन का लड्डू',
    pujaVidhi: 'माँ सरस्वती के चरणों में श्वेत पुष्प अर्पित करें। "ॐ ऐं सरस्वत्यै नमः" का एकाग्र मन से जप करें।',
    mantraTitle: 'कन्या राशि स्वामी बुध व सरस्वती विद्या-व्यापार मंत्र',
    mantraText: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः • ॐ ऐं सरस्वत्यै नमः॥',
    mantraCount: '108 बार',
    mantraBenefits: 'एकाग्रता, विश्लेषणात्मक दक्षता, बौद्धिक सफलता, व्यापार शुद्धि व वाक् सिद्धि।',
    audioMantraName: 'सरस्वती मंत्र',
    audioMantraText: 'ॐ ऐं सरस्वत्यै नमः॥',
    yantraName: 'सिद्ध बुध यन्त्र एवं व्यापार वृद्धि कवच',
    yantraImg: '/images/yantras/budh_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'हरा पेन',
    palmPenHex: '#059669',
    palmCode: '5 (अंक 5) अथवा "ऐं"',
    palmProcedure: 'कनिष्ठिका के नीचे बुध पर्वत पर हरे पेन से "5" या "ऐं" लिखें और 1 मिनट ज्ञान का ध्यान करें।',
    palmEffect: 'स्मृति प्रखर होती है और व्यावसायिक जटिलताएं तुरंत सुलझती हैं।',
    daan: 'हरी मूंग, हरी सब्जियां, पुस्तकें अथवा विद्यार्थियों को कलम दान।',
    careerFocus: 'अकाउंटिंग, डेटा, रिसर्च, मेडिकल, विश्लेषण, संपादन या सलाहकार क्षेत्र में विशेष यश।',
    healthFocus: 'पाचन व आंतों के स्वास्थ्य हेतु फाइबर युक्त सात्विक भोजन लें।',
    whatToDoList: [
      { title: 'माँ सरस्वती व गणेश जी को प्रणाम कर दिन आरंभ करें', desc: 'बुद्धि व विवेक का प्रकाश बना रहेगा।', timing: 'प्रातः 07:00 से 08:30' },
      { title: 'गहरे हरे रंग का वस्त्र अथवा एक्सेसरी उपयोग करें', desc: 'बुध की तरंगे आपके काम को सटीकता प्रदान करेंगी।', timing: 'पूरे दिन प्रभावी' },
      { title: 'कागजात, बिल व खातों का बारीक विश्लेषण करें', desc: 'आज कोई बड़ी वित्तीय चूक पकड़ में आ सकती है।', timing: 'दोपहर 01:00 से 03:00' },
      { title: 'पक्षियों को दाना डालें या गौशाला में सेवा करें', desc: 'बुध दोष शांत रहता है।', timing: 'प्रातःकाल' }
    ],
    whatToAvoidList: [
      { title: 'अत्यधिक मीन-मेख (over-criticism) निकालने से बचें', reason: 'दूसरों से संबंध तनावपूर्ण हो सकते हैं।' },
      { title: 'अति-परफेक्शन के चक्कर में समय सीमा न गंवाएं', reason: 'समय पर काम पूरा करना भी जरूरी है।' },
      { title: 'अनावश्यक चिंता व संकोच में विचारों को दबाएं नहीं', reason: 'स्पष्ट संवाद ही विजय दिलाएगा।' },
      { title: 'खुला, बासी अथवा दूषित भोजन कतई न लें', reason: 'पेट के संक्रमण का भय रहता है।' }
    ]
  },

  // 7: तुला (Libra) - शुक्र
  7: {
    num: 7,
    nameHi: 'तुला (Libra)',
    nameEn: 'Libra',
    lordHi: 'शुक्र देव',
    lordGrahaKey: 'venus',
    elementHi: 'वायु तत्व',
    luckyColorName: 'आसमानी नीला, फिरोजी, सफेद व गुलाबी (Sky Blue & Silk)',
    shortColorName: 'गुलाबी',
    luckyColorHex: '#8B5CF6',
    luckyBase: 6,
    secondaryBase: 7,
    deity: 'माँ महालक्ष्मी एवं श्री राधा-कृष्ण',
    deityTitle: 'प्रेम, सामंजस्य व परम आनंद के अधिष्ठाता',
    diya: 'गाय के घी में थोड़ा इत्र व कपूर डालकर प्रज्वलित दीपक',
    flower: 'गुलाब, चमेली, मोगरा अथवा गेंदे का पुष्प',
    bhog: 'माखन-मिश्री, खीर अथवा काजू बर्फी',
    pujaVidhi: 'राधा-कृष्ण के सम्मुख घी का दीपक जलाएं। इत्र अर्पित करें और "ॐ क्लीं कृष्णाय नमः" का जप करें।',
    mantraTitle: 'तुला राशि स्वामी शुक्र व राधा-कृष्ण शांति मंत्र',
    mantraText: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः • ॐ क्लीं कृष्णाय नमः॥',
    mantraCount: '108 बार',
    mantraBenefits: 'संबंधों में मधुरता, आकर्षण, कानूनी विजय, व्यापारिक साझेदारी व मन की शांति।',
    audioMantraName: 'कृष्ण महामंत्र',
    audioMantraText: 'ॐ क्लीं कृष्णाय नमः॥',
    yantraName: 'सिद्ध शुक्र यन्त्र व महालक्ष्मी यन्त्र',
    yantraImg: '/images/yantras/shukra_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'गुलाबी / चमकीला पेन',
    palmPenHex: '#8B5CF6',
    palmCode: '6 (अंक 6) अथवा "क्लीं"',
    palmProcedure: 'हथेली के शुक्र पर्वत पर गुलाबी या हल्के नीले पेन से "6" या "क्लीं" लिखें। प्रेम व शांति की प्रार्थना करें।',
    palmEffect: 'तनावपूर्ण संबंधों में सुधार होता है और दांपत्य जीवन में मधुरता आती है।',
    daan: 'इत्र, सफेद वस्त्र, मिश्री अथवा किसी कन्या को उपहार दें।',
    careerFocus: 'पब्लिक डीलिंग, डिजाइनिंग, फैशन, मध्यस्थता, कानून, कला व साझेदारी व्यापार में विशेष लाभ।',
    healthFocus: 'कमर व गुर्दे (Kidney) के स्वास्थ्य हेतु पर्याप्त पानी पिएं।',
    whatToDoList: [
      { title: 'सुगंधित चंदन या गुलाब जल का प्रयोग करें', desc: 'दिन भर वातावरण व मन सुगंधित और शांत रहेगा।', timing: 'स्नान के तुरंत बाद' },
      { title: 'साफ, सुरुचिपूर्ण व आकर्षक वस्त्र पहनें', desc: 'सकारात्मक आकर्षण और प्रभाव में वृद्धि होगी।', timing: 'पूरे दिन प्रभावी' },
      { title: 'पारस्परिक मतभेदों को बातचीत से सुलझाएं', desc: 'न्यायपूर्ण दृष्टिकोण सभी को प्रभावित करेगा।', timing: 'दोपहर 02:00 से 04:00' },
      { title: 'किसी छोटी कन्या को फल या मीठा भोजन कराएं', desc: 'शुक्र व लक्ष्मी की विशेष कृपा प्राप्त होगी।', timing: 'सायं काल' }
    ],
    whatToAvoidList: [
      { title: 'अनिर्णय (Indecision) में समय न गंवाएं', reason: 'ज्यादा सोचने से अच्छे अवसर छूट सकते हैं।' },
      { title: 'दिखावे या दूसरों को खुश करने में सीमा पार न करें', reason: 'अपनी प्राथमिकताओं को नजरअंदाज न करें।' },
      { title: 'जीवनसाथी या बिजनेस पार्टनर से कटु बात न कहें', reason: 'संबंधों में खटास आ सकती है।' },
      { title: 'अत्यधिक मीठे व तैलीय भोजन से परहेज रखें', reason: 'आलस्य बढ़ सकता है।' }
    ]
  },

  // 8: वृश्चिक (Scorpio) - मंगल
  8: {
    num: 8,
    nameHi: 'वृश्चिक (Scorpio)',
    nameEn: 'Scorpio',
    lordHi: 'मंगल देव',
    lordGrahaKey: 'mars',
    elementHi: 'जल तत्व',
    luckyColorName: 'गहरा लाल, मैरून व सिंदूरी (Deep Maroon)',
    shortColorName: 'मैरून',
    luckyColorHex: '#B91C1C',
    luckyBase: 9,
    secondaryBase: 4,
    deity: 'श्री संकटमोचन हनुमान जी व भगवान कालभैरव',
    deityTitle: 'समस्त अमंगल के नाशक व परम रक्षक',
    diya: 'चमेली के तेल या सरसों के तेल का दीपक',
    flower: 'लाल गुड़हल, लाल कनेर अथवा सिंदूर अर्पित करें',
    bhog: 'गुड़-चना, चूरमा अथवा अनार',
    pujaVidhi: 'हनुमान जी के चरणों में सिंदूर का तिलक लगाएं, चमेली के तेल का दीपक जलाएं और संकटमोचन हनुमानाष्टक का पाठ करें।',
    mantraTitle: 'वृश्चिक राशि स्वामी मंगल व संकटमोचन मंत्र',
    mantraText: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः • ॐ नमो भगवते आंजनेयाय महाबलाय स्वाहा॥',
    mantraCount: '21 या 108 बार',
    mantraBenefits: 'गूढ़ शक्ति, सुरक्षा चक्र, ऋण मुक्ति, गुप्त शत्रुओं का शमन व आंतरिक बल।',
    audioMantraName: 'हनुमान बीज मंत्र',
    audioMantraText: 'ॐ हं हनुमते नमः॥',
    yantraName: 'सिद्ध मंगल यन्त्र एवं हनुमान बाहुक कवच',
    yantraImg: '/images/yantras/mangal_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'लाल / मैरून पेन',
    palmPenHex: '#B91C1C',
    palmCode: '9 (अंक 9) अथवा "ॐ हं"',
    palmProcedure: 'हथेली के मंगल पर्वत पर मैरून पेन से "9" या "ॐ हं" लिखें। मुट्ठी बंद कर शक्ति का ध्यान करें।',
    palmEffect: 'अदृश्य बाधाएं शांत होती हैं और गुप्त शत्रुओं पर विजय मिलती है।',
    daan: 'मसूर दाल, गुड़, लाल वस्त्र अथवा रक्तदान/दवा की सहायता।',
    careerFocus: 'अनुसंधान, सुरक्षा, पुलिस/डिफेंस, चिकित्सा, गूढ़ विद्या, रियल एस्टेट व जांच कार्यों में विजय।',
    healthFocus: 'मानसिक तनाव व अनिद्रा से बचें, शाम को 10 मिनट ध्यान या प्राणायाम करें।',
    whatToDoList: [
      { title: 'हनुमान जी के सम्मुख दीपक जलाकर चालीसा पढ़ें', desc: 'दिन भर किसी भी प्रकार का अनिष्ट नहीं हो सकता।', timing: 'प्रातःकाल' },
      { title: 'गहरे लाल या मैरून रंग के वस्त्र पहनें', desc: 'ऊर्जा और ध्यान एकाग्र बना रहेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'जटिल व गुप्त समस्याओं को सुलझाने का प्रयास करें', desc: 'आपकी छठी इंद्री (Intuition) सटीक मार्गदर्शन करेगी।', timing: 'दोपहर 01:00 से 03:00' },
      { title: 'किसी जरूरतमंद को लाल फल अथवा भोजन कराएं', desc: 'मंगल ग्रह की अनुकंपा बनी रहेगी।', timing: 'दोपहर पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'प्रतिशोध या बदले की भावना को मन में न पालें', reason: 'नकारात्मक ऊर्जा अपने ही स्वास्थ्य को नुकसान पहुंचाती है।' },
      { title: 'अनावश्यक रहस्यमय बनकर अपनों में अविश्वास न बनाएं', reason: 'पारदर्शिता से रिश्ते मजबूत होते हैं।' },
      { title: 'रात में अनजाने रास्तों पर जल्दबाजी में न चलें', reason: 'सावधानी ही सबसे बड़ा सुरक्षा कवच है।' },
      { title: 'अत्यधिक मसालेदार व तामसिक भोजन से बचें', reason: 'रक्त शुद्धि में बाधा आती है।' }
    ]
  },

  // 9: धनु (Sagittarius) - बृहस्पति
  9: {
    num: 9,
    nameHi: 'धनु (Sagittarius)',
    nameEn: 'Sagittarius',
    lordHi: 'देवगुरु बृहस्पति',
    lordGrahaKey: 'jupiter',
    elementHi: 'अग्नि तत्व',
    luckyColorName: 'हल्दी पीला, स्वर्णिम व केसरिया (Golden Saffron)',
    shortColorName: 'पीला',
    luckyColorHex: '#D97706',
    luckyBase: 3,
    secondaryBase: 9,
    deity: 'भगवान श्री हरि विष्णु व देवगुरु बृहस्पति',
    deityTitle: 'जगतपालक सच्चिदानंद भगवान नारायण',
    diya: 'गाय के शुद्ध घी में एक चुटकी हल्दी डालकर प्रज्वलित दीपक',
    flower: 'पीला गेंदा, पीला कनेर अथवा पीले पुष्प',
    bhog: 'चने की दाल व गुड़, बेसन का हलवा अथवा केले',
    pujaVidhi: 'भगवान विष्णु या केले के वृक्ष का पूजन करें। पीले चंदन का तिलक लगाएं और "ॐ नमो भगवते वासुदेवाय" का जप करें।',
    mantraTitle: 'धनु राशि स्वामी गुरु व द्वादशाक्षर महामंत्र',
    mantraText: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः • ॐ नमो भगवते वासुदेवाय॥',
    mantraCount: '108 बार',
    mantraBenefits: 'भाग्योदय, ज्ञान वृद्धि, संतान सुख, समाज में सर्वोच्च सम्मान व ईश्वरीय कृपा।',
    audioMantraName: 'विष्णु मंत्र',
    audioMantraText: 'ॐ नमो भगवते वासुदेवाय॥',
    yantraName: 'सिद्ध गुरु यन्त्र एवं श्री विष्णु कवच',
    yantraImg: '/images/yantras/guru_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'पीला चंदन अथवा पीला स्केच पेन',
    palmPenHex: '#D97706',
    palmCode: '3 (अंक 3) अथवा "श्रीहरि"',
    palmProcedure: 'तर्जनी उंगली के नीचे गुरु पर्वत पर पीले चंदन से "3" लिखें। गुरु व माता-पिता का ध्यान करें।',
    palmEffect: 'भाग्य के बंद ताले खुलते हैं और वरिष्ठों का आशीर्वाद मिलता है।',
    daan: 'चने की दाल, हल्दी की गांठ, पीले फल, बेसन के लड्डू अथवा धार्मिक पुस्तकें।',
    careerFocus: 'शिक्षा, उच्च अध्ययन, बैंकिंग, न्याय, धर्म, कंसल्टेंसी व विदेशी मामलों में भाग्यशाली योग।',
    healthFocus: 'लिवर व मोटापे के प्रति सजग रहें, सात्विक व ताजा भोजन लें।',
    whatToDoList: [
      { title: 'माथे पर पीले चंदन या केसर का तिलक लगाएं', desc: 'आज्ञा चक्र जाग्रत होता है और तेज बढ़ता है।', timing: 'प्रातः स्नान के बाद' },
      { title: 'पीले, स्वर्णिम अथवा केसरिया वस्त्र पहनें', desc: 'देवगुरु बृहस्पति की असीम कृपा बरसती है।', timing: 'पूरे दिन प्रभावी' },
      { title: 'गुरु, माता-पिता अथवा आचार्यों का आशीर्वाद लें', desc: 'दिन के सभी कार्यों में सफलता की गारंटी मिलती है।', timing: 'प्रातःकाल' },
      { title: 'किसी विद्यार्थी को पुस्तक अथवा चने की दाल दान करें', desc: 'ज्ञान व संपत्ति का अक्षय भंडार बनता है।', timing: 'दोपहर पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'बिना मांगे किसी को उपदेश या मुफ्त की सलाह न दें', reason: 'आपके वचनों का मूल्य कम हो सकता है।' },
      { title: 'अति-उत्साह में अपनी क्षमता से ज्यादा दायित्व न ओढ़ें', reason: 'तनाव बढ़ सकता है।' },
      { title: 'धार्मिक विषयों पर व्यर्थ कुतर्क न करें', reason: 'सकारात्मक ऊर्जा का ह्रास होता है।' },
      { title: 'बासी, भारी या तैलीय भोजन से बचें', reason: 'पाचन शिथिल हो सकता है।' }
    ]
  },

  // 10: मकर (Capricorn) - शनि
  10: {
    num: 10,
    nameHi: 'मकर (Capricorn)',
    nameEn: 'Capricorn',
    lordHi: 'शनि देव',
    lordGrahaKey: 'saturn',
    elementHi: 'पृथ्वी तत्व',
    luckyColorName: 'गहरा नीला, स्लेटी व जामुनी (Deep Navy Blue)',
    shortColorName: 'नीला',
    luckyColorHex: '#4B5563',
    luckyBase: 8,
    secondaryBase: 5,
    deity: 'कर्मफलदाता न्यायाधीश शनि देव व श्री भैरव',
    deityTitle: 'न्याय के अधिपति व निष्ठावान कर्म के रक्षक',
    diya: 'सरसों के तेल अथवा काले तिल के तेल का दीपक',
    flower: 'नीले अपराजिता, नीले पुष्प अथवा काले तिल',
    bhog: 'काले तिल के लड्डू, उड़द दाल खिचड़ी अथवा पूड़ी',
    pujaVidhi: 'पीपल वृक्ष के नीचे या शनि प्रतिमा के सम्मुख सरसों के तेल का दीपक जलाएं। "ॐ शं शनैश्चराय नमः" का जप करें।',
    mantraTitle: 'मकर राशि स्वामी शनि व कर्म शुद्धि महामंत्र',
    mantraText: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः • ॐ शं शनैश्चराय नमः॥',
    mantraCount: '108 बार',
    mantraBenefits: 'कर्म शुद्धि, साढ़ेसाती शांति, कानूनी विजय, स्थायित्व व बाधाओं का निवारण।',
    audioMantraName: 'शनि बीज मंत्र',
    audioMantraText: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः॥',
    yantraName: 'सिद्ध शनि यन्त्र एवं कालभैरव रक्षा यन्त्र',
    yantraImg: '/images/yantras/shani_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'नीला पेन',
    palmPenHex: '#4B5563',
    palmCode: '8 (अंक 8) अथवा "शं"',
    palmProcedure: 'हथेली के मध्य में नीले पेन से "8" या "शं" लिखें। न्याय व निष्ठा का संकल्प लें।',
    palmEffect: 'अकस्मात दुर्घटनाओं से सुरक्षा मिलती है और कर्म फलित होते हैं।',
    daan: 'सरसों का तेल, काले तिल, काले उड़द, कंबल अथवा किसी श्रमिक को भोजन।',
    careerFocus: 'उद्योग, निर्माण, मशीनरी, रियल एस्टेट, प्रबंधन व सरकारी कार्यों में दीर्घकालिक सफलता।',
    healthFocus: 'जोड़ों, घुटनों व वात रोग से बचाव हेतु हल्का व्यायाम व तेल मालिश करें।',
    whatToDoList: [
      { title: 'शनि देव या पीपल के वृक्ष को प्रणाम करें', desc: 'कर्मों में आने वाली अदृश्य बाधाएं दूर होंगी।', timing: 'प्रातः या संध्या काल' },
      { title: 'गहरे नीले, नेवी ब्लू या स्लेटी रंग के वस्त्र पहनें', desc: 'धैर्य व एकाग्रता बनी रहेगी।', timing: 'पूरे दिन प्रभावी' },
      { title: 'अधीनस्थ कर्मचारियों व श्रमिकों से विनम्रता बरतें', desc: 'शनि देव सबसे अधिक प्रसन्न होते हैं।', timing: 'कार्यस्थल पर' },
      { title: 'किसी निर्धन या असहाय को भोजन अथवा तिल दान करें', desc: 'कष्टों का निवारण होता है।', timing: 'सायं काल' }
    ],
    whatToAvoidList: [
      { title: 'आलस्य, काम टालने या उपेक्षा करने से बचें', reason: 'शनि की दृष्टि कर्मठता की परीक्षा लेती है।' },
      { title: 'किसी निर्बल का हक न मारें और न ही किसी को सताएं', reason: 'शनि देव का प्रकोप हो सकता है।' },
      { title: 'शॉर्टकट या अनैतिक मार्ग से धन कमाने का विचार त्यागें', reason: 'दीर्घकालिक नुकसान हो सकता है।' },
      { title: 'अत्यधिक ठंडा या वातकारक भोजन न लें', reason: 'जोड़ों का दर्द बढ़ सकता है।' }
    ]
  },

  // 11: कुंभ (Aquarius) - शनि
  11: {
    num: 11,
    nameHi: 'कुंभ (Aquarius)',
    nameEn: 'Aquarius',
    lordHi: 'शनि देव',
    lordGrahaKey: 'saturn',
    elementHi: 'वायु तत्व',
    luckyColorName: 'विद्युत नीला, गहरा बैंगनी व जामुनी (Electric Blue)',
    shortColorName: 'जामुनी',
    luckyColorHex: '#2563EB',
    luckyBase: 8,
    secondaryBase: 7,
    deity: 'देवाधिदेव महादेव (शिव जी) व भगवान कालभैरव',
    deityTitle: 'समस्त ब्रह्मांड के स्वामी व काल के अधिपति',
    diya: 'तिल के तेल का चौमुखी दीपक',
    flower: 'नीले पुष्प, आक, धतूरा अथवा बिल्वपत्र',
    bhog: 'ऋतु फल, सूखे मेवे अथवा काले चने',
    pujaVidhi: 'भगवान शिव का ध्यान करें, शिवलिंग पर जल अर्पित कर "ॐ नमः शिवाय" का 108 बार मानसिक जप करें।',
    mantraTitle: 'कुंभ राशि स्वामी शनि व शिव रक्षा स्तोत्र मंत्र',
    mantraText: 'ॐ शं शनैश्चराय नमः • ॐ नमः शिवाय शुभं शुभं कुरु कुरु शिवाय नमः ॐ॥',
    mantraCount: '108 बार',
    mantraBenefits: 'आध्यात्मिक चेतना, अनुसंधान, जनप्रियता, तकनीकी सफलता व भय मुक्ति।',
    audioMantraName: 'शिव पंचाक्षर मंत्र',
    audioMantraText: 'ॐ नमः शिवाय॥',
    yantraName: 'सिद्ध शनि यन्त्र एवं महामृत्युंजय यन्त्र',
    yantraImg: '/images/yantras/shani_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'नीला पेन',
    palmPenHex: '#2563EB',
    palmCode: '8 (अंक 8) अथवा "ॐ नमः शिवाय"',
    palmProcedure: 'हथेली के मध्य में नीले पेन से अंक "8" या "शिव" लिखें। 1 मिनट लोककल्याण का ध्यान करें।',
    palmEffect: 'मानसिक भ्रम दूर होता है और सामाजिक प्रतिष्ठा में अप्रत्याशित वृद्धि होती है।',
    daan: 'दिव्यांगों की सहायता, काले तिल, अन्नदान अथवा किसी रोगी को दवा।',
    careerFocus: 'आईटी, विज्ञान, रिसर्च, सामाजिक संस्था, मीडिया, नवीन आविष्कार व स्टार्टअप में उत्तम योग।',
    healthFocus: 'पैरों की नसों व रक्त संचार हेतु नियमित वॉक व प्राणायाम करें।',
    whatToDoList: [
      { title: 'शिवलिंग पर जल अर्पित कर "ॐ नमः शिवाय" जपें', desc: 'दिन भर मानसिक संतुलन व ऊर्जा बनी रहेगी।', timing: 'प्रातः 06:30 से 08:30' },
      { title: 'गहरे नीले या इलेक्ट्रिक ब्लू रंग के वस्त्र पहनें', desc: 'विचारों में स्पष्टता और आकर्षण रहेगा।', timing: 'पूरे दिन प्रभावी' },
      { title: 'नवीन तकनीकी व आधुनिक प्रयोगों पर ध्यान दें', desc: 'आज की गई नई सोच भविष्य में बड़ा फल देगी।', timing: 'दोपहर 11:30 से 02:00' },
      { title: 'दिव्यांग या वृद्ध आश्रम में सेवा अथवा दान करें', desc: 'असीम पुण्य की प्राप्ति होती है।', timing: 'सायं काल' }
    ],
    whatToAvoidList: [
      { title: 'परिवार व समाज से कटकर एकाकीपन में न खोएं', reason: 'सामूहिकता में ही आपकी शक्ति है।' },
      { title: 'पुराने वादों या नैतिक वचनों से पीछे न हटें', reason: 'छवि प्रभावित हो सकती है।' },
      { title: 'अत्यधिक सनकी या विद्रोही रुख से बचें', reason: 'विवाद की स्थिति बन सकती है।' },
      { title: 'देर रात तक जागने से बचें', reason: 'मानसिक थकावट हो सकती है।' }
    ]
  },

  // 12: मीन (Pisces) - बृहस्पति
  12: {
    num: 12,
    nameHi: 'मीन (Pisces)',
    nameEn: 'Pisces',
    lordHi: 'देवगुरु बृहस्पति',
    lordGrahaKey: 'jupiter',
    elementHi: 'जल तत्व',
    luckyColorName: 'पीला, स्वर्णिम, केसरिया व समुद्री हरा (Golden Yellow)',
    shortColorName: 'पीला',
    luckyColorHex: '#F59E0B',
    luckyBase: 3,
    secondaryBase: 2,
    deity: 'भगवान श्री हरि नारायण व माँ बगलामुखी',
    deityTitle: 'क्षीरसागर वासी भगवान श्रीमन नारायण',
    diya: 'गाय के शुद्ध घी का एकमुखी दीपक',
    flower: 'पीले पुष्प, कमल, गेंदा अथवा तुलसी पत्र',
    bhog: 'केसरिया खीर, बेसन के लड्डू अथवा पपीता',
    pujaVidhi: 'भगवान विष्णु को तुलसी पत्र अर्पित कर "ॐ नमो नारायणाय" का शांत चित्त से जप करें।',
    mantraTitle: 'मीन राशि स्वामी गुरु व नारायण महामंत्र',
    mantraText: 'ॐ बृं बृहस्पतये नमः • ॐ नमो नारायणाय॥',
    mantraCount: '108 बार',
    mantraBenefits: 'आध्यात्मिक शांति, विदेश यात्रा, उच्च ज्ञान, आर्थिक समृद्धि व ईश्वर कृपा।',
    audioMantraName: 'नारायण मंत्र',
    audioMantraText: 'ॐ नमो नारायणाय॥',
    yantraName: 'सिद्ध विष्णु यन्त्र एवं गुरु यन्त्र',
    yantraImg: '/images/yantras/guru_yantra.svg',
    palmHand: 'बाईं हथेली (Left Palm)',
    palmPen: 'पीला चंदन अथवा केसर',
    palmPenHex: '#F59E0B',
    palmCode: '3 (अंक 3) अथवा "नारायण"',
    palmProcedure: 'हथेली के गुरु पर्वत पर पीले चंदन से "3" या "नारायण" लिखें। 1 मिनट करुणा व शांति का ध्यान करें।',
    palmEffect: 'अंतःकरण शुद्ध होता है और रुके हुए कार्य स्वतः सिद्ध होने लगते हैं।',
    daan: 'मछलियों को आटे की गोलियां, चने की दाल, पीले फल अथवा धार्मिक सेवा।',
    careerFocus: 'परामर्श, चिकित्सा, मनोविज्ञान, कला, साहित्य, विदेश व्यापार व आध्यात्मिक क्षेत्र में शीर्ष यश।',
    healthFocus: 'पैरों के तलवों व कफ का ध्यान रखें, गुनगुना जल पिएं।',
    whatToDoList: [
      { title: 'जल में चुटकी भर हल्दी डालकर स्नान करें', desc: 'शरीर का आभा मंडल शुद्ध और तेजस्वी होता है।', timing: 'प्रातः स्नान काल' },
      { title: 'पीले, स्वर्णिम अथवा हल्के केसरिया वस्त्र पहनें', desc: 'गुरु ग्रह की दिव्य तरंगे आपके साथ रहेंगी।', timing: 'पूरे दिन प्रभावी' },
      { title: 'भगवान विष्णु को तुलसी दल अर्पित करें', desc: 'घर-परिवार में सुख-शांति का वास रहेगा।', timing: 'प्रातः 07:00 से 08:30' },
      { title: 'नदी/तालाब में मछलियों को आटे की गोलियां खिलाएं', desc: 'समस्त कष्ट व ग्रह दोष शांत होते हैं।', timing: 'दोपहर पूर्व' }
    ],
    whatToAvoidList: [
      { title: 'अति-उदारता में दूसरों की आर्थिक जिम्मेदारी न उठाएं', reason: 'खुद के लिए परेशानी खड़ी हो सकती है।' },
      { title: 'दिन के समय सोने और दिवास्वप्न में समय न गंवाएं', reason: 'सक्रियता बनाए रखना जरूरी है।' },
      { title: 'मदिरा, मांसाहार या तामसिक संगति से पूर्णतः दूर रहें', reason: 'देवगुरु बृहस्पति क्षीण होते हैं।' },
      { title: 'अपने व्यक्तिगत रहस्य हर किसी से साझा न करें', reason: 'गोपनीयता का सम्मान करें।' }
    ]
  }
};

// Weekday Astro Timing & Planetary Ruler (0 = Sun, 1 = Mon, ..., 6 = Sat)
const WEEKDAY_BASICS = [
  { nameHi: 'रविवार', nameEn: 'Sunday', planetHi: 'भगवान सूर्यनारायण', grahaKey: 'sun', baseNum: 1, luckyTime: '11:45 AM - 12:35 PM', rahuKaal: '04:30 - 06:00 PM', dishaShool: 'पश्चिम दिशा', dishaRemedy: 'घी अथवा पान खाकर निकलें।' },
  { nameHi: 'सोमवार', nameEn: 'Monday', planetHi: 'चंद्र देव व देवाधिदेव महादेव', grahaKey: 'moon', baseNum: 2, luckyTime: '12:00 - 12:48 PM', rahuKaal: '07:30 - 09:00 AM', dishaShool: 'पूर्व दिशा', dishaRemedy: 'दर्पण देखकर या दूध पीकर निकलें।' },
  { nameHi: 'मंगलवार', nameEn: 'Tuesday', planetHi: 'श्री हनुमान जी व मंगल देव', grahaKey: 'mars', baseNum: 9, luckyTime: '11:52 AM - 12:42 PM', rahuKaal: '03:00 - 04:30 PM', dishaShool: 'उत्तर दिशा', dishaRemedy: 'गुड़ अथवा धनिया खाकर निकलें।' },
  { nameHi: 'बुधवार', nameEn: 'Wednesday', planetHi: 'प्रथम पूज्य श्री गणेश जी व बुध देव', grahaKey: 'mercury', baseNum: 5, luckyTime: '10:30 - 11:55 AM (लाभ वेला)', rahuKaal: '12:00 - 01:30 PM', dishaShool: 'उत्तर दिशा', dishaRemedy: 'सौंफ खाकर निकलें।' },
  { nameHi: 'गुरुवार', nameEn: 'Thursday', planetHi: 'देवगुरु बृहस्पति व श्री हरि विष्णु', grahaKey: 'jupiter', baseNum: 3, luckyTime: '11:50 AM - 12:40 PM', rahuKaal: '01:30 - 03:00 PM', dishaShool: 'दक्षिण दिशा', dishaRemedy: 'दही अथवा पीली सरसों खाकर निकलें।' },
  { nameHi: 'शुक्रवार', nameEn: 'Friday', planetHi: 'माँ महालक्ष्मी व शुक्र देव', grahaKey: 'venus', baseNum: 6, luckyTime: '11:54 AM - 12:44 PM', rahuKaal: '10:30 AM - 12:00 PM', dishaShool: 'पश्चिम दिशा', dishaRemedy: 'दही या शक्कर खाकर निकलें।' },
  { nameHi: 'शनिवार', nameEn: 'Saturday', planetHi: 'कर्मफलदाता शनि देव व श्री भैरव बाबा', grahaKey: 'saturn', baseNum: 8, luckyTime: '11:48 AM - 12:38 PM', rahuKaal: '09:00 - 10:30 AM', dishaShool: 'पूर्व दिशा', dishaRemedy: 'अदरक अथवा तिल खाकर निकलें।' }
];

// Compatibility between Day Ruler and User Rashi Lord (1 = Friend, 0 = Neutral, -1 = Inimical/Challenging)
function getGrahaSynergy(userGraha: string, todayGraha: string): 'friend' | 'neutral' | 'challenging' {
  if (userGraha === todayGraha) return 'friend';
  const friendsMap: Record<string, string[]> = {
    sun: ['moon', 'mars', 'jupiter'],
    moon: ['sun', 'mercury'],
    mars: ['sun', 'moon', 'jupiter'],
    mercury: ['sun', 'venus'],
    jupiter: ['sun', 'moon', 'mars'],
    venus: ['mercury', 'saturn'],
    saturn: ['mercury', 'venus']
  };
  const challengingMap: Record<string, string[]> = {
    sun: ['venus', 'saturn'],
    moon: [], // Parashari Naisargika Maitri: Moon has no natural enemies (Saturn is neutral)
    mars: ['mercury'],
    mercury: ['moon'],
    jupiter: ['mercury', 'venus'],
    venus: ['sun', 'moon'],
    saturn: ['sun', 'moon', 'mars']
  };
  if (friendsMap[userGraha]?.includes(todayGraha)) return 'friend';
  if (challengingMap[userGraha]?.includes(todayGraha)) return 'challenging';
  return 'neutral';
}

// 9 Classical Vedic Navatara Definitions (Parashari & Muhurta Chintamani)
export const NAVATARA_DEFINITIONS: Record<number, {
  nameHi: string;
  natureHi: 'शुभ' | 'अति शुभ' | 'सतर्कता' | 'मध्यम';
  meaningHi: string;
  guidanceHi: string;
  actionHi: string;
  avoidHi: string;
}> = {
  1: {
    nameHi: 'जन्म तारा (Janma Tara)',
    natureHi: 'मध्यम',
    meaningHi: 'स्वास्थ्य, आत्मबल व आंतरिक ऊर्जा का संतुलन',
    guidanceHi: 'आज मानसिक शांति बनाए रखें। आत्म-अवलोकन, योग-प्राणायाम व नियमित कार्य करें। नए अनजाने जोखिम न लें।',
    actionHi: 'प्रातः 10 मिनट इष्ट देव का ध्यान करें और स्वास्थ्य को प्राथमिकता दें।',
    avoidHi: 'शारीरिक व मानसिक अति-श्रम या क्रोध से बचें।'
  },
  2: {
    nameHi: 'संपत तारा (Sampat Tara)',
    natureHi: 'अति शुभ',
    meaningHi: 'धन, समृद्धि, ऐश्वर्य व आर्थिक लाभ प्रदायक',
    guidanceHi: 'आज का दिन धन लाभ, व्यापारिक विस्तार, नए सौदे व वित्तीय योजनाओं के लिए अत्यंत फलदायी है।',
    actionHi: 'महत्वपूर्ण आर्थिक निर्णय, निवेश व खरीदारी के लिए अनुकूल समय का उपयोग करें।',
    avoidHi: 'आलस्य या टालमटोल में मिले हुए सुअवसर को न गंवाएं।'
  },
  3: {
    nameHi: 'विपत तारा (Vipat Tara)',
    natureHi: 'सतर्कता',
    meaningHi: 'आकस्मिक बाधाएं, विलंब व सतर्कता का संकेत',
    guidanceHi: 'आज किसी भी कार्य में जल्दबाजी न करें। कागजी कार्यवाही सावधानी से जांचें और व्यर्थ विवाद से दूर रहें।',
    actionHi: 'हनुमान चालीसा का पाठ करें और धैर्यपूर्वक नियमित कार्यों को ही पूर्ण करें।',
    avoidHi: 'उधार धन का लेन-देन, नई बड़ी साझेदारी अथवा अजनबी पर अंधविश्वास न करें।'
  },
  4: {
    nameHi: 'क्षेम तारा (Kshem Tara)',
    natureHi: 'शुभ',
    meaningHi: 'आरोग्य, पारिवारिक सुख, सुरक्षा व सर्वकल्याण',
    guidanceHi: 'आज किए गए कार्यों में सुरक्षा और अनुकूलता रहेगी। परिवार के साथ सामंजस्य व मन में संतोष बना रहेगा।',
    actionHi: 'पारिवारिक निर्णय, मांगलिक विचार व स्वास्थ्य सुधार के कदम उठाएं।',
    avoidHi: 'नकारात्मक विचारों या दूसरों की आलोचना में समय व्यर्थ न करें।'
  },
  5: {
    nameHi: 'प्रत्यरि तारा (Pratyari Tara)',
    natureHi: 'सतर्कता',
    meaningHi: 'विरोध, वाद-विवाद व प्रतिस्पर्धियों से सतर्कता',
    guidanceHi: 'आज वाणी पर विशेष नियंत्रण रखें। सहकर्मियों या संबंधियों के साथ बहस में न उलझें। शांति ही सबसे बड़ा अस्त्र है।',
    actionHi: 'मधुर वाणी का प्रयोग करें और भगवान गणेश को दूर्वा अर्पित करें।',
    avoidHi: 'कटु वचन बोलने, किसी की गारंटी लेने या कोर्ट-कचहरी के विवादों से बचें।'
  },
  6: {
    nameHi: 'साधक तारा (Sadhak Tara)',
    natureHi: 'अति शुभ',
    meaningHi: 'कार्यसिद्धि, मनोकामना पूर्ति व आध्यात्मिक उन्नति',
    guidanceHi: 'आज आपकी साधना व प्रयास रंग लाएंगे। उच्चाधिकारियों से सहयोग, इंटरव्यू, परीक्षा व बड़े प्रोजेक्ट में विजय का योग है।',
    actionHi: 'अपने सबसे महत्वपूर्ण और कठिन कार्य को आज ही संपन्न करने का संकल्प लें।',
    avoidHi: 'आत्मसंदेह या हीनभावना न पालें, अपनी क्षमताओं पर पूरा विश्वास रखें।'
  },
  7: {
    nameHi: 'वध / निधन तारा (Vadha Tara)',
    natureHi: 'सतर्कता',
    meaningHi: 'ऊर्जा ह्रास व सतर्कता — सुरक्षा कवच आवश्यक',
    guidanceHi: 'आज का दिन आत्मरक्षा व सतर्कता का है। वाहन अत्यंत सावधानी से चलाएं, जोखिम भरे कार्यों को आज के लिए टाल दें।',
    actionHi: 'महामृत्युंजय मंत्र अथवा ॐ नमः शिवाय का शांत मन से 108 बार जप करें।',
    avoidHi: 'दूर की अवांछित यात्रा, रात में अकेले चलना या भारी जोखिम भरे निवेश टालें।'
  },
  8: {
    nameHi: 'मित्र तारा (Mitra Tara)',
    natureHi: 'शुभ',
    meaningHi: 'सहयोग, आत्मीयता, मित्रता व सुखद वातावरण',
    guidanceHi: 'आज मित्रों व परिजनों का अप्रत्याशित सहयोग प्राप्त होगा। रुके हुए कार्य आपसी तालमेल से सुगम हो जाएंगे।',
    actionHi: 'सामाजिक संपर्क, नेटवर्किंग व प्रियजनों से संवाद स्थापित करें।',
    avoidHi: 'अहंकारवश किसी सच्चे हितैषी की सलाह की उपेक्षा न करें।'
  },
  9: {
    nameHi: 'परम मित्र तारा (Param Mitra Tara)',
    natureHi: 'अति शुभ',
    meaningHi: 'सर्वोच्च भाग्योदय, उत्कृष्ट सफलता व परम आनंद',
    guidanceHi: 'आज ब्रह्मांडीय ऊर्जाएं आपके पूर्ण पक्ष में हैं। दीर्घकालिक योजनाएं आरंभ करने व यश-सम्मान प्राप्ति का स्वर्णिम दिन है।',
    actionHi: 'बड़े संकल्प लें, शुभ अनुबंध करें और ईश्वरीय अनुकंपा के लिए धन्यवाद दें।',
    avoidHi: 'अहंकार या अति-उत्साह में मर्यादा का उल्लंघन न करें।'
  }
};

/**
 * Calculates current real Gochar Moon Nakshatra using accurate Meeus-Lahiri ephemeris
 */
export function getGocharMoonNakshatra(targetDate: Date = new Date()): { index: number; name: string; lordHi: string } {
  const panchang = computeRealPanchang(targetDate);
  const idx = NAKSHATRAS.findIndex((n) => n.name === panchang.nakshatraHi);
  const safeIdx = idx >= 0 ? idx : 0;
  const nakData = NAKSHATRAS[safeIdx] || NAKSHATRAS[0];
  return { index: safeIdx, name: nakData.name, lordHi: nakData.lordHi };
}

/**
 * Calculates the classical Navatara relation between user's birth Nakshatra and today's transit
 */
export function calculateNavataraChakra(
  birthNakshatraName: string,
  todayDate: Date = new Date()
) {
  const birthNakIdx = NAKSHATRAS.findIndex((n) => n.name === birthNakshatraName);
  const safeBirthIdx = birthNakIdx >= 0 ? birthNakIdx : 0;
  const gochar = getGocharMoonNakshatra(todayDate);
  const diff = ((gochar.index - safeBirthIdx + 27) % 27);
  const taraNumber = (diff % 9) + 1;
  const def = NAVATARA_DEFINITIONS[taraNumber] || NAVATARA_DEFINITIONS[1];
  return {
    taraNumber,
    taraNameHi: def.nameHi,
    natureHi: def.natureHi,
    meaningHi: def.meaningHi,
    guidanceHi: def.guidanceHi,
    actionHi: def.actionHi,
    avoidHi: def.avoidHi,
    gocharNakshatraHi: gochar.name
  };
}

/**
 * Calculates Universal Day Number (1-9) for any date
 */
export function getUniversalDayNumber(targetDate: Date = new Date()): number {
  const y = targetDate.getFullYear();
  const m = targetDate.getMonth() + 1;
  const d = targetDate.getDate();
  const sum = `${y}${m}${d}`.split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  return reduceToSingleDigit(sum);
}

// Resolver for user's configured Isht Devta
function getIshtDevtaNameHi(isht: string | undefined): string | null {
  if (!isht) return null;
  const map: Record<string, string> = {
    shiva: 'देवाधिदेव महादेव (शिव जी)',
    hanuman: 'श्री संकटमोचन हनुमान जी',
    krishna: 'भगवान श्री राधा-कृष्ण',
    ram: 'मर्यादा पुरुषोत्तम भगवान श्री राम',
    durga_kali: 'माँ आद्यशक्ति भगवती दुर्गा',
    ganesha: 'प्रथम पूज्य श्री गणेश जी',
    vishnu: 'जगतपालक भगवान श्री हरि विष्णु',
    bhairav: 'भगवान कालभैरव',
    lakshmi_kuber: 'माता महालक्ष्मी व कुबेर देव',
    saraswati: 'माँ सरस्वती',
    baglamukhi: 'माँ पीताम्बरा बगलामुखी'
  };
  return map[isht] || null;
}

export const ALL_RASHIS_LIST = Object.values(RASHI_CONFIGS).map((cfg) => ({
  num: cfg.num,
  nameHi: cfg.nameHi.split('(')[0].trim(),
  nameEn: cfg.nameEn,
  lordHi: cfg.lordHi,
}));

/**
 * Main User Daily Solution Generator:
 * Computes customized solution uniquely for this user's Kundali, Astrology & Numerology!
 */
export function getUserDailySolution(userProfile: UserProfile, overrideRashiNum?: number): UserDailySolution {
  const now = new Date();
  const dayIdx = now.getDay();
  const todayBase = WEEKDAY_BASICS[dayIdx];

  const trimmedName = (userProfile.name || '').trim();
  const hasName = Boolean(
    trimmedName !== '' &&
      trimmedName !== 'साधक' &&
      trimmedName !== 'भक्त' &&
      trimmedName.toLowerCase() !== 'devotee'
  );
  const trimmedDob = (userProfile.dob || '').trim();
  const parsedDobMoolank = trimmedDob ? calculateMoolank(trimmedDob) : 0;
  const parsedDobBhagyank = trimmedDob ? calculateBhagyank(trimmedDob) : 0;
  const hasDob = Boolean(parsedDobMoolank > 0 && parsedDobBhagyank > 0);
  const confirmedBirthPlace = (userProfile.birthPlace || '').trim();
  const resolvedBirthCity = resolveOfflineCity(confirmedBirthPlace);
  const hasConfirmedBirthPlace = Boolean(resolvedBirthCity);
  const isPersonalized = Boolean(userProfile.isProfileSet && hasName && hasDob && hasConfirmedBirthPlace);

  const cleanName = hasName ? userProfile.name.trim() : 'साधक';

  // 1. Calculate or Default Astrological Details
  let rashiNum = 1; // Default Aries
  let lagnaNum = 0;
  let lagnaSignName = 'जन्म समय अज्ञात — लग्न अनिश्चित';
  let nakshatraName = 'जन्म विवरण आवश्यक';
  let nakshatraLordHi = '—';
  let charanNum = 0;
  let currentMahadashaHi = 'जन्म विवरण आवश्यक';
  let currentAntardashaHi = '—';
  let moolank = todayBase.baseNum;
  let bhagyank = todayBase.baseNum;

  if (isPersonalized && userProfile.dob) {
    moolank = calculateMoolank(userProfile.dob);
    bhagyank = calculateBhagyank(userProfile.dob);

    try {
      const offlineKundali = generateOfflineKundali(
        cleanName,
        userProfile.dob,
        userProfile.birthTime || '',
        confirmedBirthPlace
      );

      // Parse Rashi Number from Kundali Moon Sign (e.g. 'वृषभ (Taurus)')
      const foundSign = Object.values(RASHI_CONFIGS).find((cfg) =>
        offlineKundali.moonSign.toLowerCase().includes(cfg.nameEn.toLowerCase()) ||
        offlineKundali.moonSign.includes(cfg.nameHi.split('(')[0].trim())
      );
      if (foundSign) {
        rashiNum = foundSign.num;
      } else {
        // Fallback: derive Rashi from Moolank & day of year
        rashiNum = (((moolank + bhagyank - 1) % 12) + 1);
      }

      lagnaNum = offlineKundali.birthTimeKnown ? (offlineKundali.lagnaNumber || 0) : 0;
      lagnaSignName = offlineKundali.birthTimeKnown && offlineKundali.lagnaSign
        ? `${offlineKundali.lagnaSign.split('(')[0].trim()} लग्न`
        : 'जन्म समय अज्ञात — लग्न अनिश्चित';
      nakshatraName = offlineKundali.nakshatra ? `${offlineKundali.nakshatra} नक्षत्र` : 'शुभ नक्षत्र';
      nakshatraLordHi = offlineKundali.nakshatraLordHi || 'शुभ ग्रह';
      charanNum = offlineKundali.charan || 1;
      currentMahadashaHi = offlineKundali.vimshottariDasha?.currentMahadasha ? `${offlineKundali.vimshottariDasha.currentMahadasha} महादशा` : 'अनुकूल महादशा';
      const rawAd = offlineKundali.vimshottariDasha?.currentAntardasha || '';
      currentAntardashaHi = rawAd ? (rawAd.includes('अंतरदशा') || rawAd.includes('अंतर्दशा') ? rawAd : `${rawAd} अंतर्दशा`) : 'शुभ अंतर्दशा';
    } catch (e) {
      rashiNum = (((moolank + bhagyank - 1) % 12) + 1);
    }
  } else {
    // For non-personalized users, cycle Rashi by weekday to keep lively
    rashiNum = ((dayIdx * 2) % 12) + 1;
  }

  if (overrideRashiNum && RASHI_CONFIGS[overrideRashiNum]) {
    rashiNum = overrideRashiNum;
  }

  const rashiCfg = RASHI_CONFIGS[rashiNum] || RASHI_CONFIGS[1];

  // 2. Compute Vedic Navatara Chakra for this devotee
  const rawBirthNakName = nakshatraName.replace(' नक्षत्र', '').trim();
  const navatara = calculateNavataraChakra(rawBirthNakName, now);

  // 3. Numerology Calculations
  const universalDayNumber = getUniversalDayNumber(now);
  const moolankRelations = NUMBER_RELATIONS[moolank] || NUMBER_RELATIONS[1];
  let moolankDaySynergyHi = 'संतुलित व सम अंक';
  let moolankScoreBonus = 0;

  if (moolankRelations.friends.includes(universalDayNumber)) {
    moolankDaySynergyHi = 'अति अनुकूल व शुभ अंक';
    moolankScoreBonus = 3;
  } else if (moolankRelations.enemies.includes(universalDayNumber)) {
    moolankDaySynergyHi = 'सतर्कता व धैर्य रखने का दिन';
    moolankScoreBonus = -3;
  }

  const moolankLordHi = PLANET_RULERS[moolank]?.planetHi || 'स्वामी ग्रह';
  const bhagyankLordHi = PLANET_RULERS[bhagyank]?.planetHi || 'भाग्य स्वामी ग्रह';

  // 4. Compute Planetary Harmony & Individual Day Score %
  const synergy = getGrahaSynergy(rashiCfg.lordGrahaKey, todayBase.grahaKey);

  let baseScore = 86;
  if (synergy === 'friend') {
    baseScore = 93;
  } else if (synergy === 'challenging') {
    baseScore = 80;
  }

  // Artificial prediction percentage scores removed per Religious Truthfulness Audit
  const dayScorePercent = 0;

  let dayVerdictHi: string;
  if (navatara.natureHi === 'सतर्कता') {
    dayVerdictHi = `${navatara.taraNameHi}: सतर्कता, धैर्य व शांतिपूर्वक साधना का दिन (सुरक्षा उपाय सहित)`;
  } else if (synergy === 'friend' && navatara.natureHi === 'अति शुभ') {
    dayVerdictHi = `${navatara.taraNameHi}: अत्यंत शुभ, सिद्ध व भाग्योदयकारी दिन`;
  } else {
    dayVerdictHi = `${navatara.taraNameHi}: अनुकूल, प्रगतिशील व शांतिदायक दिन`;
  }

  // 5. Dynamic Unique Lucky Number, Colour, Shubh Samay & Rahu Kaal (Day + User Rashi)
  // Synthesizes User Moolank + User Bhagyank + Rashi Base + Today's Transit
  const luckyNumber = isPersonalized
    ? (((moolank * 2 + bhagyank + todayBase.baseNum + rashiCfg.luckyBase - 1) % 9) + 1)
    : rashiCfg.luckyBase;
  const secondaryLuckyNumber = (((luckyNumber + 4) % 9) + 1);

  const weekdayColorMap: Record<number, { short: string; full: string; hex: string }> = {
    0: { short: 'सुनहरा केसरिया', full: 'सुनहरा व केसरिया', hex: '#EA580C' },
    1: { short: 'मोतिया श्वेत', full: 'श्वेत व चांदी', hex: '#64748B' },
    2: { short: 'सिंदूरी लाल', full: 'लाल व केसरिया', hex: '#DC2626' },
    3: { short: 'पन्ना हरा', full: 'हरा व हल्का पीला', hex: '#059669' },
    4: { short: 'हल्दी पीला', full: 'पीला व स्वर्णिम', hex: '#D97706' },
    5: { short: 'गुलाबी', full: 'चमकदार सफेद व गुलाबी', hex: '#DB2777' },
    6: { short: 'नीला', full: 'गहरा नीला व बैंगनी', hex: '#4338CA' }
  };
  const todayDayIdx = now.getDay();
  const vaarColor = weekdayColorMap[todayDayIdx] || weekdayColorMap[0];
  const rashiShortColor = rashiCfg.shortColorName || 'शुभ रंग';
  const grahaSynergy = getGrahaSynergy(rashiCfg.lordGrahaKey, todayBase.grahaKey);

  const rawColorMerge = (a: string, b: string) =>
    a === b || a.includes(b) || b.includes(a);
  const isSameColorFamily =
    rawColorMerge(rashiShortColor, vaarColor.short) ||
    rawColorMerge(rashiShortColor, vaarColor.full) ||
    (rashiShortColor.includes('पीला') && vaarColor.full.includes('पीला')) ||
    (rashiShortColor.includes('सफेद') && vaarColor.full.includes('सफेद')) ||
    (rashiShortColor.includes('हरा') && vaarColor.full.includes('हरा')) ||
    (rashiShortColor.includes('लाल') && vaarColor.full.includes('लाल'));

  // Always suggest a single crisp primary auspicious color matching computedColorHex
  const computedShortColor = isPersonalized
    ? grahaSynergy === 'friend'
      ? vaarColor.short
      : rashiShortColor
    : vaarColor.short;

  const computedFullColorName = isPersonalized
    ? grahaSynergy === 'friend'
      ? `${vaarColor.short} (${todayBase.nameHi} + ${rashiCfg.nameHi.split('(')[0].trim()})`
      : grahaSynergy === 'challenging'
      ? `${rashiShortColor} (${rashiCfg.nameHi.split('(')[0].trim()} रक्षा रंग)`
      : `${rashiShortColor} (${todayBase.nameHi} + राशि योग)`
    : `${vaarColor.short} (${todayBase.nameHi})`;

  const computedColorHex = isPersonalized
    ? (grahaSynergy === 'friend' ? vaarColor.hex : rashiCfg.luckyColorHex)
    : vaarColor.hex;

  // Rashi-Lord auspicious Hora window strictly avoiding today's Rahu Kaal (handles 12h AM/PM & afternoon rollover)
  const horaSlots = ['06:30 - 07:45 AM', '09:15 - 10:25 AM', '04:45 - 06:00 PM', '07:15 - 08:30 AM'];
  const toMinutes = (hhmm: string, defaultPm = false) => {
    const m = hhmm.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!m) return 0;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const mer = (m[3] || '').toUpperCase();
    if (mer === 'PM' && h < 12) h += 12;
    else if (mer === 'AM' && h === 12) h = 0;
    else if (!mer && defaultPm && h < 12) h += 12;
    return h * 60 + min;
  };
  const parseRange = (rangeStr: string, assumeAfternoonIfNoMer = false) => {
    const p = rangeStr.split('-');
    const rawStart = p[0] || '';
    const rawEnd = p[1] || '';
    const hasMer = /AM|PM/i.test(rangeStr);
    const endIsPm = /PM/i.test(rawEnd);
    let s = toMinutes(rawStart, assumeAfternoonIfNoMer && !hasMer ? true : !/AM/i.test(rawStart) && endIsPm);
    let e = toMinutes(rawEnd, assumeAfternoonIfNoMer && !hasMer);
    if (e <= s) {
      if (endIsPm && !/PM/i.test(rawStart) && s >= 12 * 60 && s < 24 * 60) {
        s -= 12 * 60; // e.g. "11:50 - 12:40 PM" => 11:50 AM to 12:40 PM
      } else {
        e += 12 * 60;
      }
    }
    return [s, e] as const;
  };
  const [rahuStart, rahuEnd] = parseRange(todayBase.rahuKaal, todayDayIdx === 0 || todayDayIdx === 2 || todayDayIdx === 3 || todayDayIdx === 4);
  const isOverlappingRahu = (slot: string) => {
    if (rahuStart < 0 || rahuEnd < 0) return false;
    const [s, e] = parseRange(slot, false);
    return s < rahuEnd && e > rahuStart;
  };
  const safeHoraSlots = horaSlots.filter((s) => !isOverlappingRahu(s));
  const activeSlots = safeHoraSlots.length > 0 ? safeHoraSlots : ['06:10 - 07:15 AM'];
  const pickedHora = activeSlots[(rashiCfg.luckyBase + todayDayIdx) % activeSlots.length];
  const abhijitRaw = todayBase.luckyTime.split('(')[0].trim();
  const abhijitLabel = /AM|PM/i.test(abhijitRaw) ? abhijitRaw : `${abhijitRaw} PM`;
  const [pickedStartMin] = parseRange(pickedHora, false);
  const [abhijitStartMin] = parseRange(abhijitLabel, false);
  const computedShubhSamay = isPersonalized
    ? (pickedStartMin < abhijitStartMin
        ? `${pickedHora} • ${abhijitLabel}`
        : `${abhijitLabel} • ${pickedHora}`)
    : abhijitLabel;

  const isAfternoonRahu = todayDayIdx === 0 || todayDayIdx === 2 || todayDayIdx === 3 || todayDayIdx === 4;
  const rahuLabel = /AM|PM/i.test(todayBase.rahuKaal)
    ? todayBase.rahuKaal
    : `${todayBase.rahuKaal} ${isAfternoonRahu ? 'PM' : 'AM'}`;
  const computedRahuKaal = isPersonalized
    ? `${rahuLabel} (${grahaSynergy === 'challenging' ? 'अति सतर्कता' : 'सामान्य सतर्कता'})`
    : rahuLabel;

  const dateOptions: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  const dateStr = now.toLocaleDateString('hi-IN', dateOptions);

  // 6. Personalized Summaries (incorporating Rashi, Lagna, Nakshatra, Mahadasha, Navatara & Moolank)
  const forecastSummaryHi = isPersonalized
    ? `${cleanName}, आपकी जन्म कुण्डली अनुसार आपकी चन्द्र राशि ${rashiCfg.nameHi.split('(')[0].trim()} (स्वामी: ${rashiCfg.lordHi}), ${lagnaSignName} तथा जन्म नक्षत्र ${nakshatraName} (चरण ${charanNum}) है। आज गोचर में आपके लिए "${navatara.taraNameHi}" सक्रिय है, जो ${navatara.meaningHi} को दर्शाता है। आपका मूलांक ${moolank} (${moolankLordHi}) आज के सार्वभौमिक अंक ${universalDayNumber} के साथ "${moolankDaySynergyHi}" में है। आपकी वर्तमान ${currentMahadashaHi} के साथ आज का दिन आंतरिक संकल्प व कर्मसिद्धि हेतु विशेष मार्गदर्शन प्रदान कर रहा है।`
    : `आज ${todayBase.nameHi} को ${todayBase.planetHi} की ऊर्जा सक्रिय है। आपकी राशि, जन्म नक्षत्र व मूलांक के अनुसार शत-प्रतिशत सटीक व सूक्ष्म फलादेश पाने के लिए अपना जन्म विवरण दर्ज करें।`;

  const muhuratLabel = todayDayIdx === 3 ? 'शुभ लाभ वेला' : 'अभिजित मुहूर्त';
  const careerFinanceSummaryHi = isPersonalized
    ? `${rashiCfg.careerFocus} आज आपके लिए तारा संकेत "${navatara.meaningHi}" है। महत्वपूर्ण आर्थिक व व्यावसायिक निर्णय ${muhuratLabel} (${todayBase.luckyTime}) में लें। आपके लिए आज का मुख्य भाग्य अंक ${luckyNumber} तथा सहायक अंक ${secondaryLuckyNumber} अत्यंत लाभकारी सिद्ध होगा।`
    : `कार्यक्षेत्र में धैर्य व एकाग्रता से लाभ होगा। किसी भी बड़े आर्थिक निर्णय से पूर्व बड़ों का मार्गदर्शन लें।`;

  const healthPeaceSummaryHi = isPersonalized
    ? `${rashiCfg.healthFocus} आज ${navatara.taraNameHi} अनुसार ${navatara.guidanceHi} प्रातःकाल 10 मिनट अपने इष्ट देव का ध्यान करने से आपका मन शांत व तेज बना रहेगा।`
    : `प्रातःकाल ताजी वायु और ध्यान से स्वास्थ्य उत्तम रहेगा।`;

  // 7. Kya Kare (What to DO) customized to User's Navatara + Moolank + Bhagyank + Rashi + Day + Active Dasha
  const todoIdx = (new Date().getDate() + moolank + bhagyank) % Math.max(1, rashiCfg.whatToDoList.length);
  const pickedTodo = rashiCfg.whatToDoList[todoIdx] || rashiCfg.whatToDoList[0];
  const dashaPlanet = (currentMahadashaHi || rashiCfg.lordHi).replace(' महादशा', '').trim();

  const whatToDo = isPersonalized
    ? [
        {
          title: `नवतारा कर्म: ${navatara.actionHi}`,
          description: `आज आपकी जन्म तारा ${navatara.taraNameHi} व भाग्यांक ${bhagyank} के प्रभाव से यह कार्य त्वरित और निर्विघ्न संपन्न होगा।`,
          timing: 'प्रातः अथवा दोपहर पूर्व'
        },
        {
          title: pickedTodo.title,
          description: pickedTodo.desc,
          timing: pickedTodo.timing
        },
        {
          title: `शुभ रंग वस्त्र धारण करें: ${computedShortColor}`,
          description: `आपकी ${rashiCfg.nameHi.split('(')[0].trim()} राशि के स्वामी ${rashiCfg.lordHi}, मूलांक ${moolank} व ${todayBase.nameHi.split('(')[0].trim()} के अनुसार ${computedFullColorName} आभा प्रखर करेगा।`,
          timing: 'पूरे दिन प्रभावी'
        },
        {
          title: `${dashaPlanet} दशा व ${todayBase.nameHi.split('(')[0].trim()} विशेष संकल्प`,
          description: `${rashiCfg.daan} (शुभ मुहूर्त: ${todayBase.luckyTime} में मुख्य कार्य आरंभ करें)।`,
          timing: todayBase.luckyTime
        }
      ]
    : [
        {
          title: 'प्रातः शांत मन से प्रार्थना व स्मरण करें',
          description: 'दिन की शुरुआत 5–10 मिनट ध्यान, कृतज्ञता अथवा मंत्र स्मरण से करें।',
          timing: 'प्रातःकाल'
        },
        {
          title: `शुभ मुहूर्त में मुख्य कार्य करें (${todayBase.luckyTime})`,
          description: 'आज के महत्वपूर्ण निर्णय व प्राथमिकता वाले कार्य शांत चित्त से पूर्ण करें।',
          timing: todayBase.luckyTime
        },
        {
          title: 'सामान्य दान व सेवा करें',
          description: `आज ${todayBase.nameHi} के अनुसार अन्न, जल अथवा किसी जरूरतमंद की यथाशक्ति सहायता करें।`,
          timing: 'पूरे दिन प्रभावी'
        }
      ];

  // 8. Kya Na Kare (What to AVOID) customized to Navatara Warning + Weak/Challenging Planet + Moolank + Rashi + Disha Shool
  const avoidIdx = (new Date().getDate() + moolank + bhagyank) % Math.max(1, rashiCfg.whatToAvoidList.length);
  const pickedAvoid = rashiCfg.whatToAvoidList[avoidIdx] || rashiCfg.whatToAvoidList[0];
  const challengingPl = dashaPlanet || rashiCfg.lordHi;

  const whatToAvoid = isPersonalized
    ? [
        {
          title: `नवतारा सतर्कता: ${navatara.avoidHi}`,
          reason: `${navatara.taraNameHi} के काल में ऊर्जा क्षय और गलत निर्णय से बचना सबसे बड़ा सुरक्षा कवच है।`
        },
        {
          title: pickedAvoid.title,
          reason: `${pickedAvoid.reason} (आपकी राशि व मूलांक ${moolank} / भाग्यांक ${bhagyank} अनुसार विशेष सावधानी)`
        },
        {
          title: `${challengingPl} संतुलन: जल्दबाजी व अकारण विवाद से बचें`,
          reason: `आज राहुकाल (${todayBase.rahuKaal}) में ${challengingPl} से जुड़े बड़े आर्थिक सौदे, गारंटी या उग्र संवाद न करें।`
        },
        {
          title: `दिशाशूल: ${todayBase.dishaShool} में अकारण यात्रा से बचें`,
          reason: todayBase.dishaRemedy
        }
      ]
    : [
        {
          title: 'जल्दबाजी व क्रोध में बड़े निर्णय न लें',
          reason: 'संयम व धैर्य रखने से अनावश्यक त्रुटियां टलती हैं।'
        },
        {
          title: `राहुकाल (${todayBase.rahuKaal}) में बड़े सौदे टालें`,
          reason: 'इस समय नए महत्वपूर्ण समझौते अथवा उग्र संवाद से बचना पारंपरिक रूप से उचित माना जाता है।'
        },
        {
          title: `दिशाशूल: ${todayBase.dishaShool} में अकारण यात्रा से बचें`,
          reason: todayBase.dishaRemedy
        }
      ];

  // 9. Personalized Todays Puja (integrating Rashi Lord + Devotee's Isht Devta)
  const ishtName = getIshtDevtaNameHi(userProfile.ishtDevta);
  const deityTitleCombined = ishtName
    ? `${rashiCfg.deity} एवं आपके नित्य आराध्य ${ishtName}`
    : rashiCfg.deityTitle;

  // 10. Magic Palm Switch Code Remedy (Gender-Aware & Moolank Polarity)
  const isFemale = userProfile.gender === 'female';
  const targetHand = isFemale ? 'बाईं हथेली (Left Palm - ऊर्जा आकर्षण)' : 'दाईं हथेली (Right Palm - सिद्धि प्रकटीकरण)';
  const palmCodeCombined = isPersonalized ? `${moolank} • ${rashiCfg.palmCode}` : rashiCfg.palmCode;

  const naamRashi = getNaamRashiFromName(userProfile.name);
  const realPanchang = computeRealPanchang(now);
  const locationCity = resolveOfflineCity(userProfile.address || userProfile.birthPlace || '') || resolveOfflineCity('Delhi')!;
  const offlinePanchang = computeOfflinePanchang({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    latitude: locationCity.latitude,
    longitude: locationCity.longitude,
    timezoneOffsetHours: locationCity.standardOffsetHours,
    atUtcDate: now,
    includeContinuity: false,
    includeWindows: false
  });
  const liveRahuDisplay = offlinePanchang.rahuKaal
    ? `${offlinePanchang.rahuKaal.startLocal} - ${offlinePanchang.rahuKaal.endLocal}`
    : computedRahuKaal;
  const liveAbhijitDisplay = offlinePanchang.abhijitMuhurta
    ? `${offlinePanchang.abhijitMuhurta.startLocal} - ${offlinePanchang.abhijitMuhurta.endLocal}`
    : computedShubhSamay;

  return {
    dateStr,
    weekdayNameHi: todayBase.nameHi,
    weekdayNameEn: todayBase.nameEn,
    rulingPlanetHi: todayBase.planetHi,
    tithiHi: `${offlinePanchang.paksha} ${offlinePanchang.tithiName} (${offlinePanchang.nakshatraName} नक्षत्र)`,
    tithiFullEn: realPanchang.tithiFullEn,
    vikramSamvat: realPanchang.vikramSamvat,
    masaHi: realPanchang.masaHi,
    masaEn: realPanchang.masaEn,
    pakshaHi: offlinePanchang.paksha,
    pakshaEn: realPanchang.pakshaEn,
    tithiNameHi: offlinePanchang.tithiName,
    tithiNameEn: realPanchang.tithiNameEn,
    sanatanDateHi: `विक्रम संवत् ${realPanchang.vikramSamvat} • ${realPanchang.masaHi} मास • ${offlinePanchang.paksha} ${offlinePanchang.tithiName} • दिन ${todayBase.nameHi}`,
    sanatanDateEn: realPanchang.sanatanDateEn,
    todayNakshatraHi: `${offlinePanchang.nakshatraName} नक्षत्र`,
    isPersonalized,

    userRashiHi: rashiCfg.nameHi,
    userRashiLordHi: rashiCfg.lordHi,
    userNaamRashiHi: naamRashi?.rashiHi,
    userNaamRashiLordHi: naamRashi?.lordHi,
    userLagnaHi: lagnaSignName,
    userNakshatraHi: nakshatraName,
    userNakshatraLordHi: nakshatraLordHi,
    userCharan: charanNum,
    userMahadashaHi: currentMahadashaHi,
    userAntardashaHi: currentAntardashaHi,

    navataraNumber: navatara.taraNumber,
    navataraNameHi: navatara.taraNameHi,
    navataraNatureHi: navatara.natureHi,
    navataraMeaningHi: navatara.meaningHi,
    navataraGuidanceHi: navatara.guidanceHi,

    moolank,
    moolankLordHi,
    bhagyank,
    bhagyankLordHi,
    universalDayNumber,
    moolankDaySynergyHi,

    dayScorePercent,
    dayVerdictHi,
    forecastSummaryHi,
    careerFinanceSummaryHi,
    healthPeaceSummaryHi,

    whatToDo,
    whatToAvoid,

    todaysPuja: {
      deityNameHi: rashiCfg.deity,
      deityTitleHi: deityTitleCombined,
      diyaType: rashiCfg.diya,
      flowerOffering: rashiCfg.flower,
      bhogOffering: rashiCfg.bhog,
      procedure: ishtName
        ? `${rashiCfg.pujaVidhi} अपने आराध्य ${ishtName} का स्मरण कर सुख-समृद्धि की प्रार्थना करें।`
        : rashiCfg.pujaVidhi
    },

    todaysMantra: {
      titleHi: rashiCfg.mantraTitle,
      textHi: rashiCfg.mantraText,
      countRecommendation: rashiCfg.mantraCount,
      benefitsHi: rashiCfg.mantraBenefits,
      audioJaapName: rashiCfg.audioMantraName,
      audioJaapText: rashiCfg.audioMantraText
    },

    todaysYantraKavach: {
      nameHi: rashiCfg.yantraName,
      imagePath: rashiCfg.yantraImg,
      darshanVidhi: `प्रातःकाल 1 मिनट अपनी ${rashiCfg.nameHi.split('(')[0].trim()} राशि (स्वामी ${rashiCfg.lordHi}) के इस ${rashiCfg.yantraName} के केंद्र पर एकाग्र दृष्टि से दर्शन करें और "${rashiCfg.audioMantraText}" का जप करें।`,
      paperDrawingVidhi: `कागज पर ${rashiCfg.palmPen} से "${rashiCfg.yantraName}" का स्वरूप व अंक ${moolank}-${bhagyank} बनाकर अपने पूजा स्थल या बटुए में रखें।`,
      benefitsHi: `आपकी ${rashiCfg.nameHi.split('(')[0].trim()} राशि व ${dashaPlanet} दशा के अनुसार अवरोधों का शमन, मानसिक बल एवं शुभ लाभ।`
    },

    magicPalmRemedy: {
      targetHand,
      penColor: rashiCfg.palmPen,
      penColorHex: rashiCfg.palmPenHex,
      codeOrWord: palmCodeCombined,
      procedure: `${targetHand} पर ${rashiCfg.palmPen} से कोड ${palmCodeCombined} लिखें (${rashiCfg.palmProcedure})। 1 मिनट शांत रहकर कार्यसिद्धि का ध्यान करें।`,
      magicalEffect: `${rashiCfg.palmEffect} मूलांक ${moolank} व भाग्यांक ${bhagyank} के समन्वय से शुभ फल मिलता है।`
    },

    luckyColorName: computedFullColorName,
    luckyColorHex: computedColorHex,
    shortColorName: computedShortColor,
    luckyNumber,
    secondaryLuckyNumber,
    luckyTimeHi: liveAbhijitDisplay,
    rahuKaalHi: liveRahuDisplay,
    dishaShoolHi: todayBase.dishaShool,
    dishaShoolRemedyHi: todayBase.dishaRemedy,
    dailyDaanSevaHi: rashiCfg.daan,
    kundaliWearingGuide: (() => {
      const weekdayColors: Record<number, string> = {
        0: 'सुनहरा / केसरिया (Gold / Saffron)',
        1: 'सफेद / सिल्वर (White / Silver)',
        2: 'लाल / सिंदूरी (Red / Vermilion)',
        3: 'हरा (Green)',
        4: 'पीला / गोल्ड (Yellow / Gold)',
        5: 'सफेद / हल्का गुलाबी (White / Pink)',
        6: 'काला / नीला (Black / Navy Blue)',
      };
      const rashiWearing: Record<number, { ratna: string; dhaga: string; watchBelt: string; mala: string }> = {
        1: { ratna: 'मूंगा (Red Coral - तांबे या सोने में)', dhaga: 'लाल या केसरिया धागा (दाहिनी कलाई)', watchBelt: 'गोल्डन / कॉपर घड़ी या भूरा बेल्ट', mala: 'लाल चंदन या 3 मुखी रुद्राक्ष माला' },
        2: { ratna: 'हीरा / ओपल (Diamond / Opal - चांदी में)', dhaga: 'सफेद रेशमी धागा या हल्का गुलाबी', watchBelt: 'सिल्वर / सफेद घड़ी या क्रीम बेल्ट', mala: 'स्फटिक (Crystal) या कमलगट्टा माला' },
        3: { ratna: 'पन्ना (Emerald - सोने या चांदी में)', dhaga: 'हरा धागा (बुधवार को बांधें)', watchBelt: 'हरा / सिल्वर घड़ी या डार्क ब्राउन बेल्ट', mala: 'तुलसी माला या हरे हकीक की माला' },
        4: { ratna: 'मोती (Pearl - चांदी की अंगूठी में)', dhaga: 'सफेद धागा (सोमवार को बांधें)', watchBelt: 'सिल्वर / सफेद डायल घड़ी', mala: 'मोती माला या 2 मुखी रुद्राक्ष' },
        5: { ratna: 'माणिक्य (Ruby - सोने या तांबे में)', dhaga: 'लाल / सुनहरा कलावा (रविवार को)', watchBelt: 'गोल्डन घड़ी या भूरा/टैन बेल्ट', mala: 'सूर्य माला / रुद्राक्ष माला' },
        6: { ratna: 'पन्ना (Emerald - कनिष्ठा उंगली में)', dhaga: 'हरा या सफेद धागा', watchBelt: 'सिल्वर / हरा स्ट्रैप घड़ी', mala: 'तुलसी माला या पन्ना/हकीक माला' },
        7: { ratna: 'हीरा / सफेद पुखराज (चांदी या प्लैटिनम में)', dhaga: 'सफेद या हल्का नीला धागा', watchBelt: 'सिल्वर / व्हाइट घड़ी या हल्का बेल्ट', mala: 'स्फटिक माला या वैजयंती माला' },
        8: { ratna: 'मूंगा (Red Coral - अनामिका में)', dhaga: 'लाल / सिंदूरी धागा (मंगलवार को)', watchBelt: 'गोल्डन / डार्क रेड घड़ी या भूरा बेल्ट', mala: 'लाल चंदन या पंचमुखी रुद्राक्ष' },
        9: { ratna: 'पीला पुखराज (Yellow Sapphire - सोने में)', dhaga: 'पीला या केसरिया धागा (गुरुवार को)', watchBelt: 'गोल्डन घड़ी या पीला/भूरा बेल्ट', mala: 'हल्दी माला या तुलसी माला' },
        10: { ratna: 'नीलम (Blue Sapphire - मध्यमा में, जांच के बाद)', dhaga: 'काला धागा (शनिवार को दाहिने हाथ/पैर में)', watchBelt: 'ब्लैक कलर घड़ी (Black Watch) व काला बेल्ट', mala: '7 मुखी रुद्राक्ष या काले हकीक की माला' },
        11: { ratna: 'नीलम / लाजवर्त (चांदी या पंचधातु में)', dhaga: 'काला या गहरा नीला धागा (शनिवार को)', watchBelt: 'ब्लैक / नेवी ब्लू घड़ी व काला बेल्ट', mala: 'रुद्राक्ष माला या नीले हकीक की माला' },
        12: { ratna: 'पीला पुखराज (Yellow Sapphire - तर्जनी में)', dhaga: 'पीला या सफेद धागा (गुरुवार को)', watchBelt: 'गोल्डन / सिल्वर घड़ी व भूरा बेल्ट', mala: 'हल्दी माला, स्फटिक या तुलसी माला' },
      };
      const weekdayColorsEn: Record<number, string> = {
        0: 'Gold / Saffron',
        1: 'White / Silver',
        2: 'Red / Vermilion',
        3: 'Green',
        4: 'Yellow / Gold',
        5: 'White / Light Pink',
        6: 'Black / Navy Blue',
      };
      const rashiWearingEn: Record<number, { ratna: string; yantra: string; dhaga: string; watchBelt: string; mala: string }> = {
        1: { ratna: 'Red Coral (copper or gold)', yantra: 'Shri Mangal Yantra', dhaga: 'Red or saffron thread (right wrist)', watchBelt: 'Gold / copper watch or brown belt', mala: 'Red sandalwood or 3-Mukhi Rudraksha' },
        2: { ratna: 'Diamond / Opal (silver)', yantra: 'Shri Shukra Yantra', dhaga: 'White silk or light pink thread', watchBelt: 'Silver / white watch or cream belt', mala: 'Crystal (Sphatik) or Lotus-seed mala' },
        3: { ratna: 'Emerald (gold or silver)', yantra: 'Shri Budh Yantra', dhaga: 'Green thread (tie on Wednesday)', watchBelt: 'Green / silver watch or dark brown belt', mala: 'Tulsi or green agate mala' },
        4: { ratna: 'Pearl (silver ring)', yantra: 'Shri Chandra Yantra', dhaga: 'White thread (tie on Monday)', watchBelt: 'Silver / white dial watch', mala: 'Pearl or 2-Mukhi Rudraksha mala' },
        5: { ratna: 'Ruby (gold or copper)', yantra: 'Shri Surya Yantra', dhaga: 'Red / golden kalawa (Sunday)', watchBelt: 'Golden watch or brown/tan belt', mala: 'Surya or Rudraksha mala' },
        6: { ratna: 'Emerald (little finger)', yantra: 'Shri Budh Yantra', dhaga: 'Green or white thread', watchBelt: 'Silver / green strap watch', mala: 'Tulsi or green agate mala' },
        7: { ratna: 'Diamond / White Sapphire (silver/platinum)', yantra: 'Shri Shukra Yantra', dhaga: 'White or light blue thread', watchBelt: 'Silver / white watch or light belt', mala: 'Sphatik or Vaijayanti mala' },
        8: { ratna: 'Red Coral (ring finger)', yantra: 'Shri Mangal Yantra', dhaga: 'Red / vermilion thread (Tuesday)', watchBelt: 'Gold / dark red watch or brown belt', mala: 'Red sandalwood or 5-Mukhi Rudraksha' },
        9: { ratna: 'Yellow Sapphire (gold)', yantra: 'Shri Guru Yantra', dhaga: 'Yellow / saffron thread (Thursday)', watchBelt: 'Golden watch or yellow/brown belt', mala: 'Turmeric or Tulsi mala' },
        10: { ratna: 'Blue Sapphire (middle finger, after consultation)', yantra: 'Shri Shani Yantra', dhaga: 'Black thread (Saturday, right wrist)', watchBelt: 'Black watch & black belt', mala: '7-Mukhi Rudraksha or black agate mala' },
        11: { ratna: 'Blue Sapphire / Lapis (silver or panchdhatu)', yantra: 'Shri Shani Yantra', dhaga: 'Black or deep blue thread (Saturday)', watchBelt: 'Black / navy blue watch & black belt', mala: 'Rudraksha or blue agate mala' },
        12: { ratna: 'Yellow Sapphire (index finger)', yantra: 'Shri Guru Yantra', dhaga: 'Yellow or white thread (Thursday)', watchBelt: 'Gold / silver watch & brown belt', mala: 'Turmeric, Sphatik or Tulsi mala' },
      };
      const rwIdx = isPersonalized && !overrideRashiNum ? lagnaNum : rashiNum;
      const rw = rashiWearing[rwIdx] || rashiWearing[1];
      const rwEn = rashiWearingEn[rwIdx] || rashiWearingEn[1];
      return {
        dailyColorHi: computedShortColor,
        dailyColorEn:
          grahaSynergy === 'friend'
            ? (weekdayColorsEn[dayIdx]?.split('/')[0].trim() || 'Gold')
            : (rashiCfg.shortColorName === 'हरा' ? 'Green' :
               rashiCfg.shortColorName === 'लाल' ? 'Red' :
               rashiCfg.shortColorName === 'पीला' ? 'Yellow' :
               rashiCfg.shortColorName === 'नीला' ? 'Blue' :
               rashiCfg.shortColorName === 'सफेद' ? 'White' :
               rashiCfg.shortColorName === 'केसरिया' ? 'Saffron' :
               rashiCfg.shortColorName === 'गुलाबी' ? 'Pink' :
               rashiCfg.shortColorName === 'मैरून' ? 'Maroon' :
               rashiCfg.shortColorName === 'सिल्वर' ? 'Silver' :
               rashiCfg.shortColorName === 'जामुनी' ? 'Purple' : 'Gold'),
        ratnaHi: rw.ratna,
        ratnaEn: rwEn.ratna,
        yantraHi: rashiCfg.yantraName,
        yantraEn: rwEn.yantra,
        dhagaHi: rw.dhaga,
        dhagaEn: rwEn.dhaga,
        watchBeltHi: rw.watchBelt,
        watchBeltEn: rwEn.watchBelt,
        malaHi: rw.mala,
        malaEn: rwEn.mala,
      };
    })(),
  };
}

// -------------------------------------------------------------
// 12 RASHIS DAILY RASHIFAL (समस्त १२ राशियों का दैनिक भविष्यफल)
// -------------------------------------------------------------
export interface DailyRashifalItem {
  num: number;
  nameHi: string;
  nameEn: string;
  symbol: string;
  lordHi: string;
  elementHi: string;
  luckyNumber: number;
  luckyColorName: string;
  luckyColorHex: string;
  scorePercent: number;
  verdictHi: string;
  predictionHi: string;
  remedyHi: string;
  deity: string;
  healthHi: string;
}

const RASHI_SYMBOLS: Record<number, string> = {
  1: '♈', 2: '♉', 3: '♊', 4: '♋', 5: '♌', 6: '♍',
  7: '♎', 8: '♏', 9: '♐', 10: '♑', 11: '♒', 12: '♓'
};

const RASHI_DAILY_PREDICTIONS: Record<number, { prediction: string; remedy: string }> = {
  1: {
    prediction: 'आज आत्मविश्वास और पराक्रम में वृद्धि होगी। रुके हुए कार्य मित्रों व वरिष्ठों के सहयोग से पूर्ण होंगे। नए विचार मन में उत्साह भरेंगे। क्रोध व जल्दबाजी से बचें।',
    remedy: 'श्री संकटमोचन हनुमान जी को सिंदूर अथवा लाल पुष्प अर्पित करें और हनुमान चालीसा पढ़ें।'
  },
  2: {
    prediction: 'पारिवारिक जीवन में सुख-शांति और सौहार्द बढ़ेगा। भौतिक सुख-साधनों व रचनात्मक कार्यों में सफलता मिलेगी। वाणी की मधुरता से बिगड़े संबंध सुधरेंगे।',
    remedy: 'माता महालक्ष्मी को सफेद पुष्प या मिश्री का भोग लगाएं।'
  },
  3: {
    prediction: 'बुद्धि और वाकपटुता से कठिन समस्याओं का समाधान निकलेगा। नई योजनाएं गति पकड़ेंगी। अध्ययन, लेखन व संवाद के क्षेत्रों में विशेष लाभ होगा।',
    remedy: 'श्री गणेश जी को 21 दूर्वा (दूब) और गुड़-धनिया अर्पित करें।'
  },
  4: {
    prediction: 'मानसिक शांति और आध्यात्मिक रुचि में वृद्धि होगी। माता-पिता का आशीर्वाद मिलेगा। भावनाओं में बहकर कोई निर्णय न लें। घर में मांगलिक वातावरण रहेगा।',
    remedy: 'शिवलिंग पर कच्चा दूध व जल अर्पित कर ॐ नमः शिवाय का जप करें।'
  },
  5: {
    prediction: 'सूर्य के प्रभाव से मान-सम्मान, प्रतिष्ठा व सामाजिक प्रभाव में वृद्धि होगी। नेतृत्वकारी भूमिका में सफलता मिलेगी। अहंकार को त्यागकर विनम्रता अपनाएं।',
    remedy: 'तांबे के लोटे से सूर्य देव को कुमकुम मिश्रित अर्घ्य दें और आदित्य हृदय स्तोत्र सुनें।'
  },
  6: {
    prediction: 'सूक्ष्म दृष्टि और परिश्रम से कार्यों में त्रुटिहीन सफलता मिलेगी। आर्थिक लेन-देन में सतर्कता बरतें। स्वास्थ्य अच्छा रहेगा, मन प्रसन्न रहेगा।',
    remedy: 'गौमाता को हरा चारा या पालक खिलाएं और तुलसी जी में संध्या को दीपक जलाएं।'
  },
  7: {
    prediction: 'जीवन में संतुलन और आनंद बढ़ेगा। साझेदारी व रिश्तों में प्रेम प्रगाढ़ होगा। सौंदर्य व कला से जुड़े कार्यों में मन लगेगा। अनपेक्षित शुभ समाचार मिल सकता है।',
    remedy: 'सफेद चंदन का तिलक लगाएं और कनकधारा स्तोत्र का पाठ करें।'
  },
  8: {
    prediction: 'आंतरिक संकल्प शक्ति और गुप्त ज्ञान में रुचि बढ़ेगी। पुरानी बाधाएं दूर होंगी। शत्रुओं पर विजय प्राप्त होगी। खान-पान में सात्विकता बनाए रखें।',
    remedy: 'हनुमान जी के चरणों का सिंदूर लगाएं और पक्षियों को जल-दाना दें।'
  },
  9: {
    prediction: 'देवगुरु बृहस्पति की कृपा से धर्म, दर्शन और ज्ञान में वृद्धि होगी। गुरुजनों का मार्गदर्शन प्राप्त होगा। दूर की यात्राएं सुखद व फलदायी रहेंगी।',
    remedy: 'माथे पर केसर अथवा हल्दी का तिलक लगाएं और विष्णु सहस्रनाम का श्रवण करें।'
  },
  10: {
    prediction: 'धैर्य और निरंतर परिश्रम का उत्तम फल प्राप्त होगा। सामाजिक व व्यावहारिक कार्यों में मान बढ़ेगा। आलस्य को त्यागें और समय का सदुपयोग करें।',
    remedy: 'शनि देव के निमित्त सरसों के तेल का दीपक जलाएं या काले तिल का दान करें।'
  },
  11: {
    prediction: 'नवीन विचार और समाज-कल्याण की भावना प्रबल रहेगी। मित्रों का भरपूर सहयोग मिलेगा। आध्यात्मिक साधना में मन गहरा उतरेगा। आर्थिक स्थिति सुदृढ़ होगी।',
    remedy: 'पीपल वृक्ष के नीचे जल अर्पित करें और "ॐ शं शनैश्चराय नमः" का जप करें।'
  },
  12: {
    prediction: 'अध्यात्म, ध्यान और परोपकार में मन रमेगा। मानसिक चिंताएं समाप्त होंगी। ईश्वर भक्ति से आंतरिक शांति व परम संतोष की अनुभूति होगी।',
    remedy: 'भगवान श्री हरि विष्णु को पीले पुष्प व बेसन के लड्डू का भोग लगाएं।'
  }
};

export function getAll12DailyRashifal(
  targetDate: Date = new Date(),
  userProfile?: UserProfile
): DailyRashifalItem[] {
  const dayIdx = targetDate.getDay();
  const todayBase = WEEKDAY_BASICS[dayIdx];

  // If user profile is available, compute user's personal Rashi
  let userRashiNum = 0;
  let userMoolank = 0;
  if (userProfile?.isProfileSet && userProfile.dob && userProfile.birthPlace?.trim()) {
    userMoolank = calculateMoolank(userProfile.dob);
    try {
      const offlineKundali = generateOfflineKundali(
        userProfile.name || 'साधक',
        userProfile.dob,
        userProfile.birthTime || '',
        userProfile.birthPlace.trim()
      );
      const found = Object.values(RASHI_CONFIGS).find((cfg) =>
        offlineKundali.moonSign.toLowerCase().includes(cfg.nameEn.toLowerCase()) ||
        offlineKundali.moonSign.includes(cfg.nameHi.split('(')[0].trim())
      );
      if (found) userRashiNum = found.num;
    } catch {
      // ignore
    }
  }

  const results: DailyRashifalItem[] = [];

  for (let num = 1; num <= 12; num++) {
    const rashiCfg = RASHI_CONFIGS[num] || RASHI_CONFIGS[1];
    const synergy = getGrahaSynergy(rashiCfg.lordGrahaKey, todayBase.grahaKey);

    // Artificial prediction percentage scores removed per Religious Truthfulness Audit
    const scorePercent = 0;
    let verdictHi = 'अनुकूल व शुभ दिन';

    if (synergy === 'friend') {
      verdictHi = 'अत्यंत शुभ व भाग्योदयकारी (Golden Day)';
    } else if (synergy === 'neutral') {
      verdictHi = 'संतुलित व प्रगतिशील दिन (Balanced)';
    } else {
      verdictHi = 'सावधानी व साधना का दिन (Patience)';
    }

    const data = RASHI_DAILY_PREDICTIONS[num] || RASHI_DAILY_PREDICTIONS[1];
    let prediction = data.prediction;

    // If this is the user's own Rashi, personalize the prediction!
    if (userRashiNum === num && userProfile && userMoolank > 0) {
      prediction = `${prediction} (आपकी जन्म कुण्डली अनुसार आज मूलांक ${userMoolank} व राशि स्वामी ${rashiCfg.lordHi} का शुभ प्रभाव सक्रिय है।)`;
    }

    results.push({
      num,
      nameHi: rashiCfg.nameHi.split('(')[0].trim(),
      nameEn: rashiCfg.nameEn,
      symbol: RASHI_SYMBOLS[num] || '🔱',
      lordHi: rashiCfg.lordHi,
      elementHi: rashiCfg.elementHi,
      luckyNumber: rashiCfg.luckyBase,
      luckyColorName: rashiCfg.shortColorName || 'शुभ रंग',
      luckyColorHex: rashiCfg.luckyColorHex,
      scorePercent,
      verdictHi,
      predictionHi: prediction,
      remedyHi: data.remedy,
      deity: rashiCfg.deity,
      healthHi: rashiCfg.healthFocus
    });
  }

  return results;
}
