/**
 * AASTHA : MONETIZATION & ETHICAL AD PLACEMENT FRAMEWORK
 * 
 * कोर सिद्धांत (Core Tenet):
 * "साधना में व्यवधान शून्य, श्रद्धा में सेवा का भाव, और ज्ञान का उचित मूल्य।"
 * - No annoying popups or audio ads during Jaap/Puja/Aarti.
 * - 100% Free Core Spiritual Experience for lifelong retention.
 * - Micro-transactions (₹19, ₹97, ₹197) for deep personal astrological & palmistry reports.
 * - Voluntary Rewarded Ads for unlocking premium remedies.
 * - Devotional native affiliate cards for authentic puja items.
 */

export interface MonetizationTier {
  id: string;
  nameHi: string;
  priceInr: number;
  originalPriceInr: number;
  tagHi: string;
  featureSummaryHi: string;
  deliverableType: 'pdf_download' | 'instant_unlock' | 'donation';
}

export const MONETIZATION_TIERS: Record<string, MonetizationTier[]> = {
  kundali: [
    {
      id: 'free',
      nameHi: 'निःशुल्क कुण्डली व ग्रह स्थिति',
      priceInr: 0,
      originalPriceInr: 0,
      tagHi: 'सदा निःशुल्क',
      featureSummaryHi: 'जन्म लग्न चार्ट, ग्रह स्थिति, 12 भाव विवरण व संक्षिप्त फलादेश (2 पेज)',
      deliverableType: 'instant_unlock'
    },
    {
      id: 'tier_19',
      nameHi: 'विस्तृत कुण्डली व जीवन फलादेश',
      priceInr: 19,
      originalPriceInr: 149,
      tagHi: 'सर्वाधिक लोकप्रिय (51 पेज)',
      featureSummaryHi: '51 पृष्ठीय सम्पूर्ण कुण्डली, विंशोत्तरी महादशा, साढ़ेसाती, करियर, धन व विवाह मार्गदर्शन',
      deliverableType: 'pdf_download'
    },
    {
      id: 'tier_97',
      nameHi: 'महा-कुण्डली एवं 16-जोन वास्तु संहिता',
      priceInr: 97,
      originalPriceInr: 499,
      tagHi: 'सम्पूर्ण वास्तु व केपी (54 पेज)',
      featureSummaryHi: '54 पृष्ठीय महाग्रंथ, केपी कस्पल सब-लॉर्ड, 5-वर्षीय माह-दर-माह रोडमैप व 16-जोन वास्तु ब्लूप्रिंट',
      deliverableType: 'pdf_download'
    }
  ],

  hastrekha: [
    {
      id: 'free',
      nameHi: 'निःशुल्क हस्त तत्व व रेखा विश्लेषण',
      priceInr: 0,
      originalPriceInr: 0,
      tagHi: 'सदा निःशुल्क',
      featureSummaryHi: 'हस्त तत्व, कर्म vs प्रारब्ध स्कोर, प्रमुख रेखाओं व 7 पर्वतों का ऑन-स्क्रीन विवरण',
      deliverableType: 'instant_unlock'
    },
    {
      id: 'tier_19',
      nameHi: 'विस्तृत हस्तरेखा एवं भाग्य फलदीपिका',
      priceInr: 19,
      originalPriceInr: 149,
      tagHi: '15 पृष्ठीय रिपोर्ट',
      featureSummaryHi: '15 पृष्ठीय विस्तृत रिपोर्ट, दोनों हाथों की तुलना, 5-वर्षीय कालखंड व सरल शास्त्रोक्त उपाय',
      deliverableType: 'pdf_download'
    },
    {
      id: 'tier_197',
      nameHi: 'सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता',
      priceInr: 197,
      originalPriceInr: 999,
      tagHi: '31 पृष्ठीय VIP महाग्रंथ',
      featureSummaryHi: '31 पृष्ठीय बृहद महाग्रंथ, 100-वर्षीय आयु मानचित्र, मंगल सुरक्षा रेखा, मुद्रा चिकित्सा व भृगु आशीर्वाद',
      deliverableType: 'pdf_download'
    }
  ],

  numerology: [
    {
      id: 'tier_19',
      nameHi: 'अंक ज्योतिष प्रवेशिका रिपोर्ट',
      priceInr: 19,
      originalPriceInr: 99,
      tagHi: '5 पृष्ठीय रिपोर्ट',
      featureSummaryHi: 'मूलांक, भाग्यांक, नाम अंक व मोबाइल नंबर विश्लेषण',
      deliverableType: 'pdf_download'
    },
    {
      id: 'tier_91',
      nameHi: 'सम्पूर्ण अंक एवं ग्रह संहिता',
      priceInr: 91,
      originalPriceInr: 299,
      tagHi: '11 पृष्ठीय रिपोर्ट',
      featureSummaryHi: '11 पृष्ठीय विस्तृत अंक चक्र, शुभ रंग, दिन, मित्र अंक व दिशा निर्देश',
      deliverableType: 'pdf_download'
    }
  ],

  donation: [
    {
      id: 'daan_11',
      nameHi: 'पुष्प व धूप अर्पण सेवा',
      priceInr: 11,
      originalPriceInr: 11,
      tagHi: 'सूक्ष्म सेवा',
      featureSummaryHi: 'मंदिर में दीप, पुष्प व धूप सेवा हेतु स्वेच्छा दान',
      deliverableType: 'donation'
    },
    {
      id: 'daan_51',
      nameHi: 'गौ सेवा व चारा समर्पण',
      priceInr: 51,
      originalPriceInr: 51,
      tagHi: 'गौ ग्रास',
      featureSummaryHi: 'गौशाला में हरी घास, गुड़ व जल सेवा हेतु सहयोग',
      deliverableType: 'donation'
    },
    {
      id: 'daan_101',
      nameHi: 'अन्न क्षेत्र व धर्म प्रचार',
      priceInr: 101,
      originalPriceInr: 101,
      tagHi: 'अन्नदान',
      featureSummaryHi: 'साधु-संत व निर्धन जन हेतु भोजन व्यवस्था में सहयोग',
      deliverableType: 'donation'
    }
  ]
};

/**
 * 100% Free Features Checklist (कभी कोई पैसा या रुकावट नहीं)
 */
export const FREE_SPIRITUAL_FEATURES = [
  {
    featureHi: 'नित्य जप एवं डिजिटल माला काउंटर',
    descHi: '108 मनके, ॐ/घंटी/शंख ध्वनि, मणका कंपन, माला सिद्धि सांख्यिकी - 100% मुफ़्त व ऑफलाइन',
    icon: '📿'
  },
  {
    featureHi: 'सभी प्रमुख धाम व मंदिर दर्शन',
    descHi: 'चार धाम, 12 ज्योतिर्लिंग व पावन धामों के असली चित्र, जल-पुष्प-दीपक अर्पण - 100% मुफ़्त',
    icon: '🛕'
  },
  {
    featureHi: 'सम्पूर्ण चालीसा एवं सस्वर आरती संग्रह',
    descHi: 'हनुमान चालीसा, शिव चालीसा, दुर्गा चालीसा सहित 30+ देवी-देवताओं की आरती - 100% मुफ़्त',
    icon: '🚩'
  },
  {
    featureHi: 'दैनिक पंचांग व आज का दिन',
    descHi: 'शुभ मुहूर्त, राहुकाल, नक्षत्र, तिथि, दिन का इष्ट मंत्र व उपाय - 100% मुफ़्त',
    icon: '📅'
  },
  {
    featureHi: 'सम्पूर्ण सनातन धर्मग्रंथ वाचन',
    descHi: 'श्रीमद्भगवद्गीता के 18 अध्याय, सुंदरकांड, श्लोक अर्थ व भावार्थ - 100% मुफ़्त',
    icon: '📖'
  },
  {
    featureHi: 'हस्तरेखा व कुण्डली का बेसिक ऑन-स्क्रीन विश्लेषण',
    descHi: 'दोनों हाथों का स्कैन, तत्व पहचान, मुख्य रेखाएं व 2 भाव कुण्डली फलादेश - 100% मुफ़्त',
    icon: '✋'
  }
];

/**
 * AASTHA : SANSTHA UPI & DAKSHINA CONFIGURATION
 */
export const SANSTHA_UPI_CONFIG = {
  // Official App UPI ID (Navi Axis)
  vpa: 'aasthapoojajap@naviaxis',
  payeeName: 'Aastha Pooja Jap',
  merchantCode: '0000',
  defaultDakshinaAmount: 11,
  minDakshina: 1,
  maxDakshina: 11,
  shastraMaryadaText:
    'सनातन धर्म शास्त्र सम्मत मर्यादा: धार्मिक व पवित्र ग्रंथों, वेदों, उपनिषदों व पुराणों के ज्ञान को बिना गुरु/धर्म दक्षिणा ग्रहण करना अनुचित व अपूर्ण माना गया है। अतः मात्र ₹1 से ₹11 तक की स्वैच्छिक दक्षिणा समर्पित कर प्रभु कृपा व ग्रंथ की अधिकृत PDF प्राप्त करें।'
};

export const DAKSHINA_TIER_OPTIONS = [
  { amount: 1, label: '₹1 • शुभ संकल्प', desc: 'आरंभिक शुभ संकल्प दक्षिणा' },
  { amount: 3, label: '₹3 • त्रिदेव दक्षिणा', desc: 'ब्रह्मा, विष्णु, महेश नमन' },
  { amount: 5, label: '₹5 • पंचतत्व दक्षिणा', desc: 'पंचतत्व संतुलन दक्षिणा' },
  { amount: 7, label: '₹7 • सप्तर्षि दक्षिणा', desc: 'सप्तर्षि ज्ञान आशीर्वाद' },
  { amount: 11, label: '₹11 • एकादश रुद्र (अनुशंसित)', desc: 'सर्वाधिक लोकप्रिय व पूर्ण दक्षिणा' }
];

export function generateDynamicUpiQrUrl(
  vpa: string,
  payeeName: string,
  amount: number,
  transactionNote: string
): { upiUrl: string; qrImageUrl: string } {
  const encodedNote = encodeURIComponent(transactionNote.slice(0, 50));
  const encodedName = encodeURIComponent(payeeName);
  const upiUrl = `upi://pay?pa=${vpa}&pn=${encodedName}&am=${amount.toFixed(2)}&cu=INR&tn=${encodedNote}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=8&data=${encodeURIComponent(upiUrl)}`;
  return { upiUrl, qrImageUrl };
}

/**
 * Ethical Ad Placement Zones
 */
export const AD_PLACEMENT_RULES = {
  // STRICT ZERO AD ZONES (यहाँ विज्ञापन दिखाना पूर्णतः वर्जित है)
  STRICT_NO_ADS: [
    'active_jaap_counter',      // जप चल रहा हो
    'audio_aarti_playback',     // आरती सस्वर बज रही हो
    'chalisa_reading_screen',   // चालीसा पाठ का मध्य भाग
    'mandir_sanctum_darshan',   // गर्भगृह दर्शन व अर्पण क्षण
    'onboarding_profile_setup'  // पहली बार नाम व गोत्र भरते समय
  ],

  // SAFE RESPECTFUL ZONES (यहाँ सात्विक नेटिव कार्ड या रिवॉर्डेड ऐड दिखाए जा सकते हैं)
  PERMITTED_ZONES: [
    'aaj_ka_din_feed_bottom',   // आज का दिन पंचांग के सबसे नीचे
    'granth_catalog_library',   // ग्रंथों की सूची के नीचे (पुस्तकों का विज्ञापन)
    'chalisa_completion_screen',// पाठ पूर्ण होने के बाद (जब साधक फ्री हो)
    'free_report_bottom_upsell',// फ्री रिपोर्ट के अंत में विस्तृत रिपोर्ट का सुझाव
    'rewarded_unlock_remedy'    // "1 विज्ञापन देखकर आज का विशेष उपाय अनलॉक करें"
  ]
};
