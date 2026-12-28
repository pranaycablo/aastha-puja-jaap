/**
 * Aastha Brain Knowledge Base (v2.6.0-brain)
 * Structured, source-attributed, multi-domain spiritual & Jyotish retrieval store.
 * Never fabricates scripture verses or unverified citations.
 */

export type BrainDomain =
  | 'dharmik'
  | 'kundali'
  | 'astrology'
  | 'numerology'
  | 'vastu'
  | 'hast_rekha'
  | 'panchang';

export interface KnowledgeSourceMeta {
  sourceName: string;
  sourceType: 'scripture' | 'classical_treatise' | 'calculation_standard' | 'tradition';
  reliabilityStatus: 'verified_canonical' | 'traditional_consensus' | 'mathematical_formula';
  referenceDetails: string;
  lastUpdated: string;
}

export interface BrainKnowledgeEntry {
  id: string;
  domain: BrainDomain;
  topicHi: string;
  topicEn: string;
  keywords: string[]; // Hindi, Sanskrit, Hinglish, English synonyms
  summaryHi: string;
  summaryEn: string;
  stepsOrRulesHi: string[];
  stepsOrRulesEn: string[];
  traditionNoteHi?: string;
  traditionNoteEn?: string;
  source: KnowledgeSourceMeta;
}

export const KNOWLEDGE_VERSION = '2.6.0-brain';

export const BRAIN_KNOWLEDGE_BASE: BrainKnowledgeEntry[] = [
  // ================= A. DHARMIK GYAN =================
  {
    id: 'dharmik_shiva_puja',
    domain: 'dharmik',
    topicHi: 'भगवान शिव पूजा विधि (सरल व शास्त्रोक्त)',
    topicEn: 'Lord Shiva Puja Vidhi (Simple & Traditional)',
    keywords: ['शिव', 'shiva', 'shiv', 'महादेव', 'mahadev', 'शिवलिंग', 'shivling', 'अभिषेक', 'abhishek', 'सोमवार', 'somwar', 'पूजा', 'puja', 'kaise kare'],
    summaryHi: 'भगवान शिव की पूजा में भाव, स्वच्छता और जल/बिल्वपत्र अर्पण को सर्वोपरि माना गया है। विभिन्न शैव व स्मार्त परंपराओं में कर्मकांड का विस्तार अलग हो सकता है, पर पंचोपचार विधि सर्वमान्य है।',
    summaryEn: 'Shiva worship centers on purity of intent, cleanliness, and simple Panchopachara offerings (water, bilva leaves, dhoop, deep, naivedya). Ritual elaboration varies across Shaiva and Smarta traditions.',
    stepsOrRulesHi: [
      '1. स्नान कर स्वच्छ वस्त्र पहनें और पूर्व या उत्तर दिशा की ओर मुख कर बैठें।',
      '2. आचमन व संकल्प लें, फिर शिवलिंग पर शुद्ध जल या गंगाजल से अभिषेक करें।',
      '3. चंदन या भस्म से त्रिपुंड लगाएं और तीन पत्तों वाला अखंड बिल्वपत्र (चिकना भाग नीचे रखकर) अर्पित करें।',
      '4. धूप, गाय के घी का दीपक जलाएं और सात्विक नैवेद्य (फल, मिश्री) अर्पित करें।',
      '5. "ॐ नमः शिवाय" मंत्र का शांत चित्त से जप करें और अंत में क्षमा प्रार्थना करें।'
    ],
    stepsOrRulesEn: [
      '1. Bathe, wear clean clothes, and sit facing East or North.',
      '2. Offer pure water or Gangajal over the Shivling with calm focus.',
      '3. Apply Chandan or Bhasma tripund and offer intact three-leaf Bilva patra.',
      '4. Light dhoop and a ghee diya, then offer pure fruits or mishri.',
      '5. Chant "Om Namah Shivaya" peacefully and conclude with gratitude.'
    ],
    traditionNoteHi: 'स्मार्त और लिंगायत/शैव परंपराओं में अभिषेक सामग्री व मंत्रों में स्थानीय भेद होते हैं; केतकी पुष्प व तुलसी पत्र शिव पूजा में सामान्यतः वर्जित माने जाते हैं।',
    traditionNoteEn: 'Regional Shaiva and Smarta customs differ in specific chants; traditionally Ketaki flower and Tulsi leaves are avoided in Shiva worship.',
    source: {
      sourceName: 'शिव महापुराण (विद्येश्वर संहिता) एवं स्मार्त पंचोपचार परंपरा',
      sourceType: 'scripture',
      reliabilityStatus: 'verified_canonical',
      referenceDetails: 'Shiva Mahapuran Vidyeshwara Samhita — Panchopachara & Bilva Archana',
      lastUpdated: '2026-12-10'
    }
  },
  {
    id: 'dharmik_gita_karma',
    domain: 'dharmik',
    topicHi: 'श्रीमद्भगवद्गीता — कर्मयोग व निष्काम कर्म',
    topicEn: 'Bhagavad Gita — Karma Yoga & Nishkama Karma',
    keywords: ['गीता', 'gita', 'bhagavad', 'कृष्ण', 'krishna', 'कर्म', 'karma', 'फल', 'अध्याय', 'श्लोक', 'मन', 'शांति', 'stress', 'dhyan'],
    summaryHi: 'भगवद्गीता (अध्याय 2, श्लोक 47) के अनुसार मनुष्य का अधिकार केवल अपने कर्तव्य-कर्म पर है, फल की आसक्ति पर नहीं। निष्काम कर्म से मन में समत्व और शांति आती है।',
    summaryEn: 'According to Bhagavad Gita (2.47), your authority lies in sincere action, not in anxious attachment to outcomes. Equanimity (Samatva) in success and failure is true Yoga.',
    stepsOrRulesHi: [
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन (गीता 2.47) — फल की चिंता छोड़कर श्रेष्ठ कर्म करें।',
      'समत्वं योग उच्यते (गीता 2.48) — सफलता और असफलता में मन को संतुलित रखें।',
      'ध्यान व प्राणायाम से इंद्रियों और चंचल मन को धीरे-धीरे स्थिर करें (गीता अध्याय 6)।'
    ],
    stepsOrRulesEn: [
      'Focus on dedicated action without anxiety over results (Gita 2.47).',
      'Maintain mental balance in both success and setbacks (Samatva, Gita 2.48).',
      'Practice steady breath and meditation to calm a restless mind (Gita Ch. 6).'
    ],
    source: {
      sourceName: 'श्रीमद्भगवद्गीता (अध्याय 2 व अध्याय 6)',
      sourceType: 'scripture',
      reliabilityStatus: 'verified_canonical',
      referenceDetails: 'Bhagavad Gita Chapter 2 Verses 47-48; Chapter 6 Dhyana Yoga',
      lastUpdated: '2026-12-10'
    }
  },
  {
    id: 'dharmik_vrat_sanskar',
    domain: 'dharmik',
    topicHi: 'एकादशी व्रत, त्योहार व सोलह संस्कार',
    topicEn: 'Ekadashi Vrat, Festivals & Sixteen Sanskaras',
    keywords: ['व्रत', 'vrat', 'एकादशी', 'ekadashi', 'त्योहार', 'festival', 'संस्कार', 'sanskar', 'नियम', 'fasting', 'उपवास', 'धार्मिक'],
    summaryHi: 'सनातन परंपरा में व्रत का उद्देश्य आत्म-संयम, सात्विक आहार और ईश्वर स्मरण है। अलग-अलग संप्रदायों (स्मार्त व वैष्णव) में एकादशी तिथि के पालन का समय भिन्न हो सकता है।',
    summaryEn: 'Vrat in Sanatan Dharma cultivates self-discipline, sattvic living, and devotion. Smarta and Vaishnava traditions may observe Ekadashi on consecutive days depending on Arunodaya.',
    stepsOrRulesHi: [
      'व्रत में शरीर की क्षमता अनुसार फलाहार या सात्विक आहार लें; स्वास्थ्य समस्या होने पर कठिन निर्जला उपवास न करें।',
      'सोलह संस्कार (गर्भाधान से अंत्येष्टि तक) जीवन के प्रमुख पड़ावों को नैतिक व आध्यात्मिक दिशा देने की परंपरा हैं।',
      'त्योहार व तिथि निर्णय स्थानीय पंचांग व सूर्योदय के अनुसार होता है।'
    ],
    stepsOrRulesEn: [
      'Observe fasting according to your health; avoid strict waterless fasts if medically inadvisable.',
      'The 16 Sanskaras mark key life milestones with ethical and spiritual intention.',
      'Festival and Ekadashi dates depend on local sunrise and Smarta/Vaishnava panchang rules.'
    ],
    source: {
      sourceName: 'धर्मसिंधु एवं निर्णयसिंधु (स्मार्त-वैष्णव परंपरा)',
      sourceType: 'classical_treatise',
      reliabilityStatus: 'traditional_consensus',
      referenceDetails: 'Dharmasindhu — Ekadashi Nirnaya & Shodasha Sanskara',
      lastUpdated: '2026-12-10'
    }
  },
  {
    id: 'dharmik_mantra_sadhana',
    domain: 'dharmik',
    topicHi: 'मंत्र जाप, माला नियम व ध्यान विधि',
    topicEn: 'Mantra Jaap, Mala Discipline & Meditation',
    keywords: ['मंत्र', 'mantra', 'जाप', 'jaap', 'jap', 'माला', 'mala', '108', 'ध्यान', 'dhyan', 'meditation', 'गायत्री', 'gayatri', 'ओम', 'om'],
    summaryHi: 'मंत्र जाप के तीन प्रमुख प्रकार हैं — वाचिक (बोलकर), उपांशु (धीमे स्वर में) और मानसिक (मन ही मन)। मानसिक जाप को शास्त्रों में अत्यंत श्रेष्ठ बताया गया है।',
    summaryEn: 'Mantra Jaap is practiced in three modes: Vachika (audible), Upanshu (whispered), and Manasika (silent mental), with Manasika considered the subtlest.',
    stepsOrRulesHi: [
      'रीढ़ की हड्डी सीधी रखकर आसन पर बैठें और सुमेरु (मुख्य मनके) को पार न करें।',
      'उच्चारण की शुद्धता और अर्थ का भाव रखें; जल्दबाजी में संख्या पूरी करने के बजाय एकाग्रता को महत्व दें।',
      'प्रातः ब्रह्ममुहूर्त या सायंकाल शांत स्थान पर नियमित 1 माला (108 मनके) से आरंभ करें।'
    ],
    stepsOrRulesEn: [
      'Sit with a straight spine on a clean mat and do not cross the Sumero bead on the mala.',
      'Prioritize clear pronunciation and calm focus over rushing bead counts.',
      'Begin with 1 mala (108 beads) daily in the morning or evening.'
    ],
    source: {
      sourceName: 'पातंजल योगसूत्र (1.27-1.28) एवं मंत्र महोदधि',
      sourceType: 'scripture',
      reliabilityStatus: 'verified_canonical',
      referenceDetails: 'Patanjali Yoga Sutras 1.27-28 (Tad-japas tad-artha-bhavanam)',
      lastUpdated: '2026-12-10'
    }
  },

  // ================= B. KUNDALI & VEDIC JYOTISH =================
  {
    id: 'kundali_shani_dasha',
    domain: 'kundali',
    topicHi: 'शनि महादशा, साढ़ेसाती व पारंपरिक विश्लेषण',
    topicEn: 'Shani Mahadasha, Sade Sati & Traditional Analysis',
    keywords: ['शनि', 'shani', 'saturn', 'दशा', 'dasha', 'महादशा', 'mahadasha', 'अंतर्दशा', 'antardasha', 'साढ़ेसाती', 'sade sati', 'ढैय्या'],
    summaryHi: 'वैदिक ज्योतिष में शनि को कर्म, अनुशासन, धैर्य और न्याय का कारक माना जाता है। शनि की दशा या साढ़ेसाती हमेशा अशुभ नहीं होती; यह लग्न, शनि की राशि स्थिति और कर्म पर निर्भर करती है।',
    summaryEn: 'In Vedic Jyotish, Shani represents karma, discipline, patience, and justice. Shani Dasha or Sade Sati is not universally negative; its effect depends on Lagna, house placement, and personal effort.',
    stepsOrRulesHi: [
      'लग्न और चन्द्र राशि के बिना केवल "शनि दशा" सुनकर भयभीत न हों — वृषभ, तुला, मकर व कुंभ लग्न के लिए शनि योगकारक या स्वराशि के हो सकते हैं।',
      'शनि काल में अनुशासन, समयबद्ध परिश्रम, ईमानदारी और कमजोर वर्ग की सेवा अत्यंत लाभकारी मानी जाती है।',
      'शनिवार को सरसों का तेल/दीपक और हनुमान चालीसा पाठ पारंपरिक रूप से शांतिदायक माना जाता है।'
    ],
    stepsOrRulesEn: [
      'Do not fear Shani Dasha without checking Lagna and Moon sign; Shani can be favorable for Taurus, Libra, Capricorn, and Aquarius ascendants.',
      'Discipline, consistent effort, honesty, and service to the needy are the highest remedies.',
      'Lighting a mustard oil lamp on Saturdays and reciting Hanuman Chalisa are traditional practices.'
    ],
    source: {
      sourceName: 'बृहत् पाराशर होरा शास्त्र (दशा फल अध्याय)',
      sourceType: 'classical_treatise',
      reliabilityStatus: 'verified_canonical',
      referenceDetails: 'Brihat Parashara Hora Shastra — Vimshottari Dasha & Shani Phala',
      lastUpdated: '2026-12-10'
    }
  },
  {
    id: 'kundali_career_marriage',
    domain: 'kundali',
    topicHi: 'करियर, व्यापार व विवाह संबंधी वैदिक ज्योतिष संकेत',
    topicEn: 'Career, Business & Marriage Traditional Jyotish Factors',
    keywords: ['बिजनेस', 'business', 'व्यापार', 'करियर', 'career', 'job', 'नौकरी', 'सफलता', 'success', 'शादी', 'विवाह', 'marriage', 'धन', 'money', 'पैसा', 'कुंडली', 'kundali'],
    summaryHi: 'वैदिक ज्योतिष में करियर व व्यापार के लिए दशम भाव (कर्म), द्वितीय/एकादश भाव (धन/लाभ), सप्तम भाव (साझेदारी/विवाह) तथा वर्तमान महादशा का विश्लेषण किया जाता है। जन्म कुंडली केवल प्रवृत्ति व समय-संकेत बताती है, निश्चित गारंटी नहीं।',
    summaryEn: 'Vedic Jyotish examines the 10th house (career), 2nd/11th houses (wealth/gains), 7th house (partnerships/marriage), and active Mahadasha. Charts indicate tendencies and timing, never absolute guarantees.',
    stepsOrRulesHi: [
      'सटीक लग्न व दशम भाव के लिए सही जन्म तिथि, जन्म समय (मिनट सहित) और जन्म स्थान आवश्यक है।',
      'यदि जन्म समय अज्ञात हो, तो लग्न अनिश्चित रहता है और केवल चन्द्र राशि/सूर्य स्थिति के सामान्य संकेत ही देखे जा सकते हैं।',
      'व्यापार व करियर में सफलता ज्योतिषीय समय के साथ-साथ कौशल, बाजार योजना और परिश्रम पर निर्भर करती है।'
    ],
    stepsOrRulesEn: [
      'Exact DOB, birth time (to the minute), and birth place are needed for accurate Lagna and 10th-house analysis.',
      'If birth time is unknown, Lagna cannot be confirmed; only Moon-sign tendencies can be discussed.',
      'Real-world success always depends on skill, planning, and disciplined effort alongside timing.'
    ],
    source: {
      sourceName: 'बृहत् पाराशर होरा शास्त्र एवं फलदीपिका (भाव व दशा विचार)',
      sourceType: 'classical_treatise',
      reliabilityStatus: 'verified_canonical',
      referenceDetails: 'BPHS & Phaladeepika — Dashama/Saptama Bhava & Dasha Timing',
      lastUpdated: '2026-12-10'
    }
  },

  // ================= C. ASTROLOGY (VEDIC vs WESTERN) =================
  {
    id: 'astrology_vedic_vs_western',
    domain: 'astrology',
    topicHi: 'वैदिक (निरयण/Lahiri) बनाम Western (सायन/Tropical) ज्योतिष',
    topicEn: 'Vedic (Sidereal/Lahiri) vs Western (Tropical) Astrology',
    keywords: ['western', 'tropical', 'sidereal', 'zodiac', 'sun sign', 'horoscope', 'compatibility', 'राशिफल', 'astrology', 'difference', 'अंतर'],
    summaryHi: 'वैदिक ज्योतिष निरयण (Sidereal, लाहिड़ी अयनांश ~24°) और चन्द्र राशि पर आधारित है, जबकि Western Astrology सायन (Tropical, ऋतु-आधारित) और Sun Sign पर आधारित है। दोनों प्रणालियों के नियम आपस में नहीं मिलाने चाहिए।',
    summaryEn: 'Vedic Jyotish uses the Sidereal zodiac (Lahiri Ayanamsa ~24°) and prioritizes Moon/Lagna, whereas Western Astrology uses the Tropical zodiac and prioritizes the Sun sign. Both systems must be kept distinct.',
    stepsOrRulesHi: [
      'एक ही व्यक्ति की Sun Sign Western में अलग और वैदिक में ~24° पीछे (अक्सर पिछली राशि) हो सकती है — दोनों अपनी जगह अलग पद्धति हैं।',
      'Compatibility व Transit विश्लेषण के लिए पहले तय करें कि आप वैदिक (गुण मिलान/चन्द्र राशि) चाहते हैं या Western (Synastry/Sun-Moon)।',
      'ज्योतिष को आत्म-चिंतन और मार्गदर्शन के रूप में देखें, भय या अंधविश्वास के रूप में नहीं।'
    ],
    stepsOrRulesEn: [
      'Because of the ~24° Ayanamsa offset, a person’s Sidereal Vedic sign often differs from their Tropical Western Sun sign.',
      'Always specify which system is being used and never mix Tropical Sun-sign rules with Vedic Nakshatra/Dasha rules.',
      'Treat forecasts as traditional interpretive tendencies rather than fixed fate.'
    ],
    source: {
      sourceName: 'भारतीय पंचांग लाहिड़ी अयनांश मानक बनाम सायन (Tropical) पद्धति',
      sourceType: 'calculation_standard',
      reliabilityStatus: 'mathematical_formula',
      referenceDetails: 'Chitrapaksha (Lahiri) Sidereal vs Vernal Equinox Tropical System',
      lastUpdated: '2026-12-10'
    }
  },

  // ================= D. NUMEROLOGY =================
  {
    id: 'numerology_systems',
    domain: 'numerology',
    topicHi: 'अंकशास्त्र: मूलांक, भाग्यांक, नामांक व चालडियन बनाम पाइथागोरियन',
    topicEn: 'Numerology: Moolank, Bhagyank, Namank & Chaldean vs Pythagorean',
    keywords: ['मूलांक', 'moolank', 'mulank', 'भाग्यांक', 'bhagyank', 'नामांक', 'namank', 'अंक', 'numerology', 'chaldean', 'pythagorean', 'personal year', 'lucky number', 'number'],
    summaryHi: 'मूलांक जन्म की तारीख (1-31) के अंकों का योग है, भाग्यांक पूरी जन्म तिथि (DD+MM+YYYY) का योग है, और Personal Year वर्तमान वर्ष + जन्म दिन व माह का योग है। नामांक के लिए चालडियन (1-8) और पाइथागोरियन (1-9) दो अलग प्रणालियां हैं।',
    summaryEn: 'Moolank is the single-digit sum of birth day; Bhagyank is the sum of full DOB; Personal Year sums birth day + birth month + current year. Name numbers differ between Chaldean (1-8) and Pythagorean (1-9) systems.',
    stepsOrRulesHi: [
      'मूलांक Formula: जन्म दिन के अंकों का एकल योग (जैसे 15 → 1+5 = 6)।',
      'भाग्यांक Formula: DD + MM + YYYY के सभी अंकों का एकल योग।',
      'Chaldean (चालडियन) में 9 को अक्षर नहीं दिया जाता (A=1, B=2, C=3...), जबकि Pythagorean में क्रमशः A=1..I=9 होता है — दोनों के परिणाम अलग हो सकते हैं।'
    ],
    stepsOrRulesEn: [
      'Moolank Formula: Digital root of birth day (e.g., 15 -> 1+5 = 6).',
      'Bhagyank Formula: Digital root of all digits in DD+MM+YYYY.',
      'Chaldean maps letters to 1-8 (excluding 9), while Pythagorean maps A-Z sequentially to 1-9; never mix their totals.'
    ],
    source: {
      sourceName: 'वैदिक अंक ज्योतिष एवं Chaldean / Pythagorean अंक प्रणाली',
      sourceType: 'calculation_standard',
      reliabilityStatus: 'mathematical_formula',
      referenceDetails: 'Digital-root DOB formulas & Chaldean (1-8) / Pythagorean (1-9) letter tables',
      lastUpdated: '2026-12-10'
    }
  },

  // ================= E. VASTU GYAN =================
  {
    id: 'vastu_zones_practical',
    domain: 'vastu',
    topicHi: 'वास्तु शास्त्र: 16 दिशाएं, प्रमुख कक्ष व बिना तोड़-फोड़ सुधार',
    topicEn: 'Vastu Shastra: 16 Zones, Room Placement & Non-Demolition Remedies',
    keywords: ['वास्तु', 'vastu', 'घर', 'house', 'home', 'दिशा', 'direction', 'ईशान', 'आग्नेय', 'नैऋत्य', 'किचन', 'kitchen', 'पूजा घर', 'pooja', 'entrance', 'मुख्य द्वार', 'bedroom', 'office', 'दुकान', 'shop', 'plot'],
    summaryHi: 'पारंपरिक वास्तु शास्त्र में उत्तर-पूर्व (ईशान) पूजा/जल के लिए, दक्षिण-पूर्व (आग्नेय) रसोई/अग्नि के लिए, और दक्षिण-पश्चिम (नैऋत्य) मुख्य शयनकक्ष/स्थिरता के लिए उत्तम माना जाता है। व्यावहारिक वास्तुकला (रोशनी, हवा, स्वच्छता) और पारंपरिक वास्तु को अलग समझकर बिना तोड़-फोड़ के सरल उपाय प्राथमिकता से अपनाने चाहिए।',
    summaryEn: 'Traditional Vastu aligns North-East (Ishaan) for prayer/water, South-East (Agneya) for kitchen/fire, and South-West (Nairitya) for stability/master bedroom. Practical architecture (ventilation, daylight) should always be respected, favoring zero-demolition adjustments.',
    stepsOrRulesHi: [
      'सटीक वास्तु विश्लेषण के लिए घर/दुकान का मुख (Direction) और कमरे की स्थिति (Placement) जानना जरूरी है।',
      'यदि रसोई या शौचालय आदर्श दिशा में न हो, तो महंगी तोड़-फोड़ के बजाय रंग संतुलन, प्रकाश, स्वच्छता व तांबे/पीतल के छोटे उपाय अपनाएं।',
      'व्यावहारिक नियम: पर्याप्त प्राकृतिक हवा, सूर्य प्रकाश और अव्यवस्था-मुक्त (Clutter-free) स्थान हर दिशा में सकारात्मक ऊर्जा बढ़ाते हैं।'
    ],
    stepsOrRulesEn: [
      'Accurate Vastu guidance requires knowing the entrance direction and specific room placement.',
      'Avoid costly demolition; use low-cost color balancing, proper lighting, decluttering, and brass/copper elements.',
      'Practical architecture (cross-ventilation, sunlight, hygiene) complements traditional Vastu principles.'
    ],
    source: {
      sourceName: 'विश्वकर्मा प्रकाश एवं समरांगण सूत्रधार (वास्तु परंपरा)',
      sourceType: 'classical_treatise',
      reliabilityStatus: 'traditional_consensus',
      referenceDetails: 'Vishwakarma Prakash — 16-Zone Directional Principles & Practical Remedies',
      lastUpdated: '2026-12-10'
    }
  },

  // ================= F. HAST REKHA / HAST GYAN =================
  {
    id: 'hast_rekha_samudrika',
    domain: 'hast_rekha',
    topicHi: 'हस्तरेखा (सामुद्रिक शास्त्र): प्रमुख रेखाएं व सीमाएं',
    topicEn: 'Palmistry (Samudrika Shastra): Major Lines & Honest Limits',
    keywords: ['हस्तरेखा', 'हथेली', 'हाथ', 'palm', 'palmistry', 'hast', 'rekha', 'जीवन रेखा', 'मस्तिष्क रेखा', 'हृदय रेखा', 'भाग्य रेखा', 'सूर्य रेखा', 'पर्वत', 'mount'],
    summaryHi: 'सामुद्रिक शास्त्र में जीवन रेखा (ऊर्जा/जीवनशैली), मस्तिष्क रेखा (बुद्धि/निर्णय), हृदय रेखा (भावनाएं), भाग्य रेखा (कर्म/करियर) और पर्वतों का पारंपरिक अध्ययन किया जाता है। यह सांस्कृतिक व पारंपरिक व्याख्या है, वैज्ञानिक चिकित्सा या मृत्यु/दुर्घटना की भविष्यवाणी नहीं।',
    summaryEn: 'Samudrika Shastra traditionally interprets the Life, Head, Heart, Fate, and Sun lines along with planetary mounts. It is a cultural/traditional art, not scientific prediction, and must never predict death, illness, or accidents.',
    stepsOrRulesHi: [
      'फोटो आधारित रेखा विश्लेषण तभी संभव है जब स्पष्ट कैमरा/विज़न इनपुट उपलब्ध हो; वर्तमान ऑफ़लाइन मोड में ऐप केवल आपके जन्म/कुण्डली-आधारित पारंपरिक सामुद्रिक संकेत दिखाता है।',
      'दायां हाथ वर्तमान कर्म (प्रयास) और बायां हाथ जन्मजात प्रवृत्तियों का प्रतीक माना जाता है (कुछ परंपराओं में महिला/पुरुष भेद भी होता है)।',
      'किसी भी रेखा से आयु, गंभीर रोग या दुर्घटना का डर न पालें — स्वास्थ्य के लिए सदैव चिकित्सक की सलाह लें।'
    ],
    stepsOrRulesEn: [
      'Visual line inspection requires a clear palm photo and active vision model; offline mode provides traditional Vedic-anchored Samudrika interpretation.',
      'The active/dominant hand reflects current karma and effort, while the passive hand reflects innate tendencies.',
      'Palmistry never determines lifespan or medical diagnosis; consult a doctor for health concerns.'
    ],
    source: {
      sourceName: 'स्कन्द पुराण व भविष्य पुराण (सामुद्रिक शास्त्र परंपरा)',
      sourceType: 'classical_treatise',
      reliabilityStatus: 'traditional_consensus',
      referenceDetails: 'Samudrika Shastra — Major Palm Lines & Mounts Interpretation',
      lastUpdated: '2026-12-10'
    }
  }
];

/**
 * Weighted token retrieval across Hindi, Sanskrit, Hinglish, and English synonyms.
 */
export function retrieveKnowledge(
  query: string,
  domains?: BrainDomain[],
  limit = 3
): BrainKnowledgeEntry[] {
  const q = (query || '').toLowerCase().trim();
  const pool = domains && domains.length > 0
    ? BRAIN_KNOWLEDGE_BASE.filter((e) => domains.includes(e.domain))
    : BRAIN_KNOWLEDGE_BASE;

  if (!q) return pool.slice(0, limit);

  const tokens = q.split(/[\s,?.!।॥]+/).filter((t) => t.length >= 2);

  const scored = pool.map((entry) => {
    let score = 0;
    for (const kw of entry.keywords) {
      const k = kw.toLowerCase();
      if (q.includes(k)) score += 6;
      for (const tok of tokens) {
        if (k === tok) score += 5;
        else if (k.includes(tok) || tok.includes(k)) score += 2;
      }
    }
    const hay = `${entry.topicHi} ${entry.topicEn} ${entry.summaryHi} ${entry.summaryEn}`.toLowerCase();
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 1;
    }
    if (domains && domains.includes(entry.domain)) score += 3;
    return { entry, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}
