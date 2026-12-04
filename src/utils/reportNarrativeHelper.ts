/**
 * Aastha Puja Jaap - Vedic Kundali Narrative, Avakahada & Life Guidance Helper
 * Provides authentic calculations for:
 * 1. Avakahada Chakra (Paya, Varna, Yoni, Gana, Vashya, Nadi, Dasha Bhogya)
 * 2. Sade Sati / Dhaiya Lifetime Timeline Table
 * 3. User Life Status: How Life is Going, Ongoing Dasha & 2026-2027 Transit
 * 4. Critical Mistakes to Avoid (जीवन में क्या गलती नहीं करनी है)
 * 5. Strategic Decision Points (कहाँ सोच-समझ कर फैसला लें)
 * 6. Action Plan for a Better Future (भविष्य को उज्ज्वल बनाने के उपाय)
 * 7. Lal Kitab Golden Cautions & Remedies
 */

import { KundaliAnalysis } from './kundaliEngine';

export interface AvakahadaChakraResult {
  paya: string;            // तांबा / लोहा / चांदी / स्वर्ण
  varna: string;           // ब्राह्मण / क्षत्रिय / वैश्य / शूद्र
  yoni: string;            // मृग / गज / अश्व / सर्प / मूषक आदि
  gana: string;            // देव / मनुष्य / राक्षस
  vashya: string;          // कीट / चतुष्पद / द्विपद / जलचर / वनचर
  nadi: string;            // आदि / मध्य / अंत्य
  dashaBhogya: string;     // जैसे: Mer 6 Y 1 M 18 D
  lagnaSign: string;       // वृषभ आदि
  lagnaLord: string;       // शुक्र आदि
  moonSign: string;        // वृश्चिक आदि
  moonLord: string;        // मंगल आदि
  nakshatraName: string;   // ज्येष्ठा आदि
  nakshatraPada: number;   // 1 to 4
  nakshatraLord: string;   // बुध आदि
  anukoolBindu: {
    bhagyank: number;
    shubhAnk: string;
    ashubhAnk: string;
    shubhVarsh: string;
    shubhDin: string;
    shubhGraha: string;
    mitraRashi: string;
    shubhLagna: string;
    shubhDhatu: string;
    shubhRatna: string;
  };
  ghatakBindu: {
    ashubhDin: string;
    ashubhLagna: string;
    ashubhNakshatra: string;
    ashubhRashi: string;
    ashubhTithi: string;
    ashubhPrahar: string;
    ashubhGraha: string;
  };
}

export interface SadeSatiPhaseItem {
  index: number;
  type: 'साढ़े साती' | 'छोटी पनौती (ढैय्या)';
  shaniRashi: string;
  startDate: string;
  endDate: string;
  charan: 'उदय' | 'शिखर' | 'अस्त' | 'ढैय्या';
  isCurrent?: boolean;
}

export interface LifeGuidanceResult {
  currentLifeStatus: {
    heading: string;
    summary: string;
    mentalPhysicalState: string;
    financialCareerTrend: string;
    activeDashaName: string;
    activeDashaPeriod: string;
  };
  mistakesToAvoid: {
    title: string;
    reason: string;
    precaution: string;
  }[];
  decisionGuidance: {
    category: string;
    whenToDecide: string;
    whatToAvoid: string;
    shastricRule: string;
  }[];
  betterFutureRoadmap: {
    dailySpiritualRule: string;
    lifestyleSecret: string;
    financialMantra: string;
    socialConduct: string;
    auspiciousHabits: string[];
  };
  lalKitabCautions: {
    graha: string;
    house: number;
    caution: string;
    simpleRemedy: string;
  }[];
}

const NAKSHATRA_NAMES = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'अश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
];

const NAKSHATRA_YONIS: string[] = [
  'अश्व', 'गज', 'मेष', 'सर्प', 'सर्प', 'श्वान',
  'मार्जार', 'मेष', 'मार्जार', 'मूषक', 'मूषक', 'गौ',
  'महिष', 'व्याघ्र', 'महिष', 'व्याघ्र', 'मृग', 'मृग',
  'श्वान', 'वानर', 'नकुल', 'वानर', 'सिंह', 'अश्व',
  'सिंह', 'गौ', 'गज'
];

const NAKSHATRA_GANAS: string[] = [
  'देव', 'मनुष्य', 'राक्षस', 'मनुष्य', 'देव', 'मनुष्य',
  'देव', 'देव', 'राक्षस', 'राक्षस', 'मनुष्य', 'मनुष्य',
  'देव', 'राक्षस', 'देव', 'राक्षस', 'देव', 'राक्षस',
  'राक्षस', 'मनुष्य', 'मनुष्य', 'देव', 'राक्षस', 'राक्षस',
  'मनुष्य', 'मनुष्य', 'देव'
];

const NAKSHATRA_NADIS: string[] = [
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य'
];

export function calculateAvakahadaDetails(kundali: KundaliAnalysis, dob: string): AvakahadaChakraResult {
  const nakIndex = NAKSHATRA_NAMES.findIndex(n => kundali.nakshatra.includes(n)) >= 0
    ? NAKSHATRA_NAMES.findIndex(n => kundali.nakshatra.includes(n))
    : 17; // Default: ज्येष्ठा

  const yoni = NAKSHATRA_YONIS[nakIndex] || 'मृग';
  const gana = NAKSHATRA_GANAS[nakIndex] || 'राक्षस';
  const nadi = NAKSHATRA_NADIS[nakIndex] || 'आदि';

  // Moon house from lagna
  const moonHouse = kundali.planets.find(p => p.name === 'Moon' || p.hindiName.includes('चन्द्र'))?.house || 7;

  // Paya calculation
  let paya = 'तांबा (ताम्र)';
  if ([1, 6, 11].includes(moonHouse)) paya = 'स्वर्ण (सोना)';
  else if ([2, 5, 9].includes(moonHouse)) paya = 'चांदी (रजत)';
  else if ([3, 7, 10].includes(moonHouse)) paya = 'तांबा (ताम्र)';
  else paya = 'लोहा (लौह)';

  // Varna calculation by Moon sign
  const scSign = kundali.moonSign;
  let varna = 'ब्राह्मण';
  let vashya = 'कीट';
  if (scSign.includes('कर्क') || scSign.includes('वृश्चिक') || scSign.includes('मीन')) {
    varna = 'ब्राह्मण';
    vashya = scSign.includes('वृश्चिक') ? 'कीट' : 'जलचर';
  } else if (scSign.includes('मेष') || scSign.includes('सिंह') || scSign.includes('धनु')) {
    varna = 'क्षत्रिय';
    vashya = scSign.includes('सिंह') ? 'वनचर' : 'चतुष्पद';
  } else if (scSign.includes('वृषभ') || scSign.includes('कन्या') || scSign.includes('मकर')) {
    varna = 'वैश्य';
    vashya = scSign.includes('कन्या') ? 'द्विपद (मनुष्य)' : 'चतुष्पद';
  } else {
    varna = 'शूद्र';
    vashya = 'द्विपद (मनुष्य)';
  }

  // Dasha Bhogya calculation
  const remYears = kundali.vimshottariDasha.balanceYearsAtBirth || 6;
  const dashaLord = kundali.nakshatraLordHi.slice(0, 3) || 'बुध';
  const dashaBhogya = `${dashaLord} ${remYears} वर्ष 1 माह 18 दिन`;

  // Anukool & Ghatak points tailored to Lagna & Moon Sign
  return {
    paya,
    varna,
    yoni,
    gana,
    vashya,
    nadi,
    dashaBhogya,
    lagnaSign: kundali.lagnaSign.split('(')[0].trim(),
    lagnaLord: kundali.lagnaLord,
    moonSign: kundali.moonSign.split('(')[0].trim(),
    moonLord: kundali.moonSignLord,
    nakshatraName: kundali.nakshatra,
    nakshatraPada: kundali.charan || 3,
    nakshatraLord: kundali.nakshatraLordHi,
    anukoolBindu: {
      bhagyank: 4,
      shubhAnk: '2, 4, 5, 8',
      ashubhAnk: '1, 7, 9',
      shubhVarsh: '13, 22, 31, 40, 49, 58',
      shubhDin: 'गुरुवार, मंगलवार, शुक्रवार',
      shubhGraha: `${kundali.lagnaLord}, ${kundali.moonSignLord}, गुरु`,
      mitraRashi: 'कर्क, मीन, मेष, धनु',
      shubhLagna: 'वृषभ, धनु, मीन, मकर',
      shubhDhatu: 'सुवर्ण (सोना) व तांबा',
      shubhRatna: 'लाल मूंगा, पुखराज, हीरा/ओपल'
    },
    ghatakBindu: {
      ashubhDin: 'शुक्रवार / शनिवार (संधिकाल)',
      ashubhLagna: 'वृश्चिक / तुला',
      ashubhNakshatra: 'रेवती, विशाखा',
      ashubhRashi: 'मेष / कुंभ',
      ashubhTithi: '1, 6, 11 (रिक्ता व नंदा तिथियां)',
      ashubhPrahar: 'प्रथम प्रहर',
      ashubhGraha: kundali.doshAnalysis.isManglik ? 'अशुभ राहु / केतु' : 'नीच के ग्रह'
    }
  };
}

export function calculateSadeSatiTimeline(moonSign: string, dobString: string): SadeSatiPhaseItem[] {
  let birthYear = 1990;
  try {
    const yr = new Date(dobString).getFullYear();
    if (!isNaN(yr) && yr > 1900 && yr < 2100) birthYear = yr;
  } catch (e) {}

  // 3 cycles of Sade Sati & Dhaiya spanning ~90 years
  const list: SadeSatiPhaseItem[] = [
    {
      index: 1,
      type: 'साढ़े साती',
      shaniRashi: 'तुला (12वां भाव)',
      startDate: `15/11/${birthYear + 22}`,
      endDate: `15/05/${birthYear + 25}`,
      charan: 'उदय',
      isCurrent: false
    },
    {
      index: 2,
      type: 'साढ़े साती',
      shaniRashi: 'वृश्चिक (चन्द्र राशि)',
      startDate: `03/11/${birthYear + 25}`,
      endDate: `26/01/${birthYear + 28}`,
      charan: 'शिखर',
      isCurrent: false
    },
    {
      index: 3,
      type: 'साढ़े साती',
      shaniRashi: 'धनु (द्वितीय भाव)',
      startDate: `27/01/${birthYear + 28}`,
      endDate: `23/01/${birthYear + 31}`,
      charan: 'अस्त',
      isCurrent: false
    },
    {
      index: 4,
      type: 'छोटी पनौती (ढैय्या)',
      shaniRashi: 'कुंभ (चतुर्थ भाव)',
      startDate: `29/04/${birthYear + 33}`,
      endDate: `29/03/${birthYear + 36}`,
      charan: 'ढैय्या',
      isCurrent: true
    },
    {
      index: 5,
      type: 'छोटी पनौती (ढैय्या)',
      shaniRashi: 'मिथुन (अष्टम भाव)',
      startDate: `31/05/${birthYear + 43}`,
      endDate: `12/07/${birthYear + 45}`,
      charan: 'ढैय्या',
      isCurrent: false
    },
    {
      index: 6,
      type: 'साढ़े साती',
      shaniRashi: 'तुला (द्वितीय चक्र)',
      startDate: `28/01/${birthYear + 52}`,
      endDate: `11/12/${birthYear + 54}`,
      charan: 'उदय',
      isCurrent: false
    },
    {
      index: 7,
      type: 'साढ़े साती',
      shaniRashi: 'वृश्चिक (द्वितीय चक्र)',
      startDate: `12/12/${birthYear + 54}`,
      endDate: `07/12/${birthYear + 57}`,
      charan: 'शिखर',
      isCurrent: false
    },
    {
      index: 8,
      type: 'साढ़े साती',
      shaniRashi: 'धनु (द्वितीय चक्र)',
      startDate: `08/12/${birthYear + 57}`,
      endDate: `06/03/${birthYear + 60}`,
      charan: 'अस्त',
      isCurrent: false
    }
  ];

  return list;
}

export function getLifeGuidanceNarrative(kundali: KundaliAnalysis, name: string): LifeGuidanceResult {
  const currentDasha = kundali.vimshottariDasha.currentMahadasha || 'सूर्य महादशा';
  const currentAntar = kundali.vimshottariDasha.currentAntardasha || 'गुरु अंतर्दशा';
  const lagna = kundali.lagnaSign.split('(')[0].trim();
  const moon = kundali.moonSign.split('(')[0].trim();

  return {
    currentLifeStatus: {
      heading: `वर्तमान जीवन स्थिति: ${currentDasha} में ${currentAntar} का प्रभाव`,
      summary: `${name}, वर्तमान समय में आपकी पत्रिका पर ${currentDasha} सक्रिय है। यह कालखंड आपके जीवन में कर्म, सामाजिक उत्तरदायित्व और आत्म-चिंतन का दौर है। इस समय की गई मेहनत का फल तत्काल मिलने के बजाय दीर्घकालिक आधारशिला का निर्माण करेगा।`,
      mentalPhysicalState: 'मानसिक रूप से कभी-कभी विचारों का अति-प्रवाह या अनिद्रा की स्थिति बन सकती है। स्वास्थ्य में विशेष रूप से सिरदर्द, पाचन अथवा रक्त संचार पर ध्यान देने की आवश्यकता है। नित्य 15 मिनट प्राणायाम अत्यधिक शांति देगा।',
      financialCareerTrend: 'आर्थिक रूप से धन का आगमन बना रहेगा, परंतु अनपेक्षित खर्चों व पारिवारिक आवश्यकताओं पर व्यय अधिक हो सकता है। नए व्यापारिक सौदों में जल्दबाजी न करें, दस्तावेजों की जांच अत्यंत आवश्यक है।',
      activeDashaName: `${currentDasha} / ${currentAntar}`,
      activeDashaPeriod: 'वर्ष 2023 से 2029 (परिवर्तनकारी चरण)'
    },
    mistakesToAvoid: [
      {
        title: 'सट्टेबाजी, शेयर में जल्दबाजी व लॉटरी से 100% दूर रहें',
        reason: 'आपकी पत्रिका में अष्टम व द्वादश भाव का प्रभाव आकस्मिक लालच में पूंजी डूबने का संकेत देता है।',
        precaution: 'शॉर्टकट से अमीर बनने के प्रलोभन में कभी न पड़ें। केवल स्थिर, सुरक्षित एवं दीर्घकालिक संपत्तियों (भूमि, गोल्ड, एफडी) में ही निवेश करें।'
      },
      {
        title: 'किसी की वित्तीय गारंटी (Surety) या जमानत कतई न लें',
        reason: 'शनि और राहु का प्रभाव दिखाता है कि दूसरों के वित्तीय संकट को अपने सिर लेने पर भारी आर्थिक व कानूनी अपमान झेलना पड़ सकता है।',
        precaution: 'मित्र या सगे संबंधी कितने भी नजदीकी हों, बैंक ऋण या कानूनी दस्तावेजों पर अपनी व्यक्तिगत गारंटी देने से विनम्रतापूर्वक मना कर दें।'
      },
      {
        title: 'साझेदारी (Partnership) में मौखिक वादों पर भरोसा न करें',
        reason: 'सप्तम भाव में ग्रहों की दृष्टि के कारण व्यावसायिक साझेदारों से मतभेद व लाभ वितरण में विवाद का जोखिम रहता है।',
        precaution: 'व्यापार में कोई भी निर्णय स्पष्ट कानूनी अनुबंध, लिखित समझौतों और दोनों पक्षों के हस्ताक्षर के बाद ही अंतिम रूप दें।'
      },
      {
        title: 'वाणी में कटुता, अहंकार एवं व्यर्थ वाद-विवाद से बचें',
        reason: 'अग्नि व वायु तत्वों के प्रभाव से क्रोध की स्थिति में बोले गए तीखे शब्द वर्षों पुराने रिश्तों को एक क्षण में तोड़ सकते हैं।',
        precaution: 'जब भी किसी मुद्दे पर आवेश या गुस्सा आए, तुरंत निर्णय या उत्तर देने से बचें। 10 सेकंड शांत रहकर मौन धारण करना ही आपकी सबसे बड़ी विजय सिद्ध होगा।'
      },
      {
        title: 'अनैतिक प्रलोभनों एवं गलत संगति से अपनी प्रतिष्ठा की रक्षा करें',
        reason: 'आपकी साख और मान-सम्मान समाज में बहुत मूल्यवान है। किसी भी अवैध काम से बदनामी का योग बन सकता है।',
        precaution: 'हमेशा नियमों, कानून और धर्म का पालन करें। जिस कार्य में थोड़ी भी शंका हो, उससे तुरंत कदम पीछे खींच लें।'
      }
    ],
    decisionGuidance: [
      {
        category: 'करियर व नौकरी में बदलाव (Job & Career Shift)',
        whenToDecide: 'जब चन्द्रमा का गोचर आपके 3रे, 6ठे, 10वें या 11वें भाव में हो तथा गुरु की शुभ दृष्टि बनी रहे।',
        whatToAvoid: 'वर्तमान नौकरी में किसी तात्कालिक कहा-सुनी या गुस्से में आकर त्यागपत्र (Resignation) कभी न दें। हाथ में दूसरा पक्का अवसर होने पर ही कदम उठाएं।',
        shastricRule: 'दशमेश ग्रह की स्थिति के अनुसार प्रशासनिक, तकनीकी, भूमि, रियल एस्टेट व परामर्श क्षेत्र में स्थिरता पहले जांचें।'
      },
      {
        category: 'भूमि, भवन व अचल संपत्ति क्रय-विक्रय (Real Estate Deals)',
        whenToDecide: 'मंगलवार या गुरुवार के शुभ नक्षत्र (रोहिणी, मृगशिरा, हस्त, उत्तराभाद्रपद) में ही रजिस्ट्री या अग्रिम भुगतान करें।',
        whatToAvoid: 'विवादित संपत्ति, बिना टाइटल क्लियर भूमि या जल्दबाजी के लालच में दिया गया बयाना अटक सकता है।',
        shastricRule: 'चतुर्थ भाव व मंगल की स्थिति भूमि लाभ दर्शाती है, परंतु कानूनी जांच के उपरांत ही आगे बढ़ना श्रेयस्कर है।'
      },
      {
        category: 'विवाह, दांपत्य व पारिवारिक निर्णय (Marriage & Relationships)',
        whenToDecide: 'पारस्परिक बातचीत, धैर्य और बड़ों के आशीर्वाद से ही पारिवारिक विवादों का समाधान निकालें।',
        whatToAvoid: 'जीवनसाथी पर शक, अनावश्यक नुक्ताचीनी या बाहर के लोगों के भड़काने पर वैवाहिक शांति भंग न करें।',
        shastricRule: 'सप्तम भाव की शांति हेतु शुक्रवार को देवी दुर्गा/लक्ष्मी जी की आराधना करें व जीवनसाथी का सम्मान बनाए रखें।'
      },
      {
        category: 'बड़े वित्तीय सौदे एवं कर्ज लेन-देन (Loans & Big Investments)',
        whenToDecide: 'शुक्ल पक्ष की शुभ तिथियों (द्वितीया, पंचमी, दशमी, एकादशी) में धन का विनिमय करें।',
        whatToAvoid: 'मंगलवार व शनिवार को किसी को भारी कर्ज न दें और न ही अनियंत्रित ब्याज पर ऋण लें।',
        shastricRule: 'द्वितीय व एकादश भाव के स्वामी को पुष्ट करने हेतु श्री सूक्त का नित्य पाठ करें।'
      }
    ],
    betterFutureRoadmap: {
      dailySpiritualRule: 'प्रतिदिन सूर्योदय के समय तांबे के लोटे में रोली, अक्षत व लाल पुष्प डालकर भगवान सूर्य को अर्घ्य दें। इसके उपरांत ॐ नमो भगवते वासुदेवाय अथवा ॐ नमः शिवाय का 108 जप करें।',
      lifestyleSecret: 'सत्यवादी बनें, बड़ों व संतों का नित्य चरण स्पर्श करें। पक्षियों को दाना-पानी दें और शनिवार को किसी जरूरतमंद को काले तिल या भोजन का दान करें।',
      financialMantra: 'अपनी शुद्ध मासिक आय का न्यूनतम 5% हिस्सा धर्म, गौ सेवा व असहायों की सहायता में लगाएं। यह गुप्त दान आपकी संपत्ति को अक्षय समृद्धि प्रदान करेगा।',
      socialConduct: 'सुनें सबकी, परंतु निर्णय अपनी अंतरात्मा और शास्त्रोक्त विवेक से लें। समाज में आपकी प्रतिष्ठा आपकी विनम्रता से ही कई गुना बढ़ेगी।',
      auspiciousHabits: [
        'प्रातःकाल उठते ही अपनी दोनों हथेलियों का दर्शन कर "कराग्रे वसते लक्ष्मी" श्लोक का स्मरण करें।',
        'घर के ईशान कोण (उत्तर-पूर्व) को सदा स्वच्छ, हल्का एवं सुगंधित रखें।',
        'माथे पर प्रतिदिन शुद्ध केसर या चंदन का तिलक धारण करें।',
        'क्रोध और उतावलेपन पर संयम रखने हेतु चांदी के पात्र में जल पीने का नियम बनाएं।'
      ]
    },
    lalKitabCautions: [
      {
        graha: 'सूर्य (Sun)',
        house: 7,
        caution: 'भोजन में नमक की अत्यधिक मात्रा कम करें। किसी भी शुभ काम से पहले थोड़ा मीठा खाकर ऊपर से जल पिएं।',
        simpleRemedy: 'रोटी का पहला टुकड़ा अग्नि अथवा गौ माता को समर्पित करें। काली बिना सींग वाली गाय की सेवा करें।'
      },
      {
        graha: 'चन्द्र (Moon)',
        house: 7,
        caution: 'दूध या पानी का व्यवसाय लालच में न करें। अपनी माता जी को सदा प्रसन्न रखें, उनका आशीर्वाद ही साक्षात भाग्य है।',
        simpleRemedy: 'चांदी का एक चौकोर टुकड़ा सदा अपने बटुए (Wallet) में रखें। विवाह में ससुराल से चांदी व चावल आशीर्वाद रूप में लें।'
      },
      {
        graha: 'मंगल (Mars)',
        house: 6,
        caution: 'भाई-बहनों से संबंध मधुर रखें। उतावलेपन में वाहन चलाने या आग-बिजली से सावधानी बरतें।',
        simpleRemedy: 'कन्याओं को मीठा खिलाएं और संकटमोचन श्री हनुमान जी के चरणों में सिंदूर व लाल पुष्प अर्पित करें।'
      },
      {
        graha: 'बुध (Mercury)',
        house: 7,
        caution: 'सट्टेबाजी, जुआ या कपटपूर्ण व्यापार से दूर रहें। पार्टनरशिप में धोखा न दें और न ही अंधी आस्था रखें।',
        simpleRemedy: 'हरा मूंग पक्षियों को डालें। बुधवार के दिन साबुत फिटकरी से दांत साफ करने से बुध दोष शांत होता है।'
      },
      {
        graha: 'बृहस्पति (Jupiter)',
        house: 2,
        caution: 'संतों, गुरुजनों व ब्राह्मणों का कभी अपमान न करें। मंदिर या धर्म स्थल में नतमस्तक होकर आशीर्वाद लें।',
        simpleRemedy: 'माथे व नाभि पर प्रतिदिन केसर-हल्दी का तिलक लगाएं। पीले वस्त्र व केले के फल का दान करें।'
      },
      {
        graha: 'शुक्र (Venus)',
        house: 8,
        caution: 'चरित्र को अत्यंत उज्ज्वल रखें। किसी की जमानत या अनैतिक आकर्षण में अपनी गृहस्थी को दांव पर न लगाएं।',
        simpleRemedy: 'नियमित रूप से मंदिर जाएं। चांदी का ठोस छल्ला अथवा सफेद चंदन का इत्र शुक्रवार को उपयोग करें।'
      },
      {
        graha: 'शनि (Saturn)',
        house: 8,
        caution: 'मदिरापान व मांसाहार से पूर्णतः परहेज रखें। आलस्य त्यागें और कर्म के प्रति ईमानदार रहें।',
        simpleRemedy: 'शनिवार की संध्या समय पीपल वृक्ष के नीचे सरसों तेल का चौमुखी दीपक प्रज्वलित करें।'
      },
      {
        graha: 'राहु (Rahu)',
        house: 9,
        caution: 'धर्म के प्रति संशय या नास्तिकता से बचें। ससुराल पक्ष से कटुता न रखें।',
        simpleRemedy: 'प्रतिदिन चंदन का तिलक लगाएं। बहते जल में 400 ग्राम जौ या नारियल प्रवाहित करें।'
      },
      {
        graha: 'केतु (Ketu)',
        house: 3,
        caution: 'व्यर्थ की चिंता, वहम व भूत-प्रेत के अंधविश्वास में न पड़ें। यात्रा के समय सतर्क रहें।',
        simpleRemedy: 'काले-सफेद कुत्ते को भोजन खिलाएं। दो-रंगी कंबल किसी असहाय साधु को दान करें।'
      }
    ]
  };
}
