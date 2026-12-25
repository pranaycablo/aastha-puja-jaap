export interface DeityVisualInfo {
  id: string;
  nameHi: string;
  titleHi: string;
  titleEn?: string;
  imageSrc: string;
  icon: string;
  shlokaHi: string;
  bgGradient: string;
  borderColor: string;
  accentColor: string;
  defaultMantraText: string;
}

export const DEITY_VISUAL_MAP: Record<string, DeityVisualInfo> = {
  shiva: {
    id: 'shiva',
    nameHi: 'श्री शिव जी',
    titleHi: 'देवाधिदेव महादेव श्री शिव जी',
    imageSrc: '/images/deities/real_shiva.jpg',
    icon: '🔱',
    shlokaHi: 'कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्। सदावसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥',
    bgGradient: 'from-[#EFF6FF] via-[#DBEAFE] to-[#BFDBFE]',
    borderColor: '#38BDF8',
    accentColor: '#0284C7',
    defaultMantraText: 'ॐ नमः शिवाय'
  },
  hanuman: {
    id: 'hanuman',
    nameHi: 'श्री हनुमान जी',
    titleHi: 'संकटमोचन श्री हनुमान जी महाराज',
    imageSrc: '/images/deities/real_hanuman.jpg',
    icon: '🚩',
    shlokaHi: 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्। वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये॥',
    bgGradient: 'from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA]',
    borderColor: '#F97316',
    accentColor: '#EA580C',
    defaultMantraText: 'ॐ हं हनुमते नमः'
  },
  ram: {
    id: 'ram',
    nameHi: 'श्री राम जी',
    titleHi: 'मर्यादा पुरुषोत्तम प्रभु श्री राम जी',
    imageSrc: '/images/deities/real_ram.jpg',
    icon: '🏹',
    shlokaHi: 'रामो विग्रहवान् धर्मः साधुः सत्यपराक्रमः। राजा सर्वस्य लोकस्य देवानामिव वासवः॥',
    bgGradient: 'from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]',
    borderColor: '#FBBF24',
    accentColor: '#D97706',
    defaultMantraText: 'श्री राम जय राम जय जय राम'
  },
  krishna: {
    id: 'krishna',
    nameHi: 'श्री कृष्ण जी',
    titleHi: 'योगेश्वर भगवान श्री कृष्ण जी',
    imageSrc: '/images/deities/real_krishna.jpg',
    icon: '🪈',
    shlokaHi: 'कस्तूरीतिलकं ललाटपटले वक्षःस्थले कौस्तुभं नासाग्रे वरमौक्तिकं करतले वेणुं करे कङ्कणम्॥',
    bgGradient: 'from-[#EEF2FF] via-[#E0E7FF] to-[#FEF3C7]',
    borderColor: '#A855F7',
    accentColor: '#8B5CF6',
    defaultMantraText: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे। हरे राम हरे राम राम राम हरे हरे॥'
  },
  durga: {
    id: 'durga',
    nameHi: 'श्री दुर्गा जी',
    titleHi: 'भगवती जगदम्बा श्री दुर्गा जी',
    imageSrc: '/images/deities/real_durga.jpg',
    icon: '🌸',
    shlokaHi: 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥',
    bgGradient: 'from-[#FFF1F2] via-[#FFE4E6] to-[#FED7AA]',
    borderColor: '#F43F5E',
    accentColor: '#E11D48',
    defaultMantraText: 'ॐ दुं दुर्गायै नमः'
  },
  ganesha: {
    id: 'ganesha',
    nameHi: 'श्री गणेश जी',
    titleHi: 'प्रथम पूज्य विघ्नहर्ता श्री गणेश जी',
    imageSrc: '/images/deities/real_ganesha.jpg',
    icon: '🐘',
    shlokaHi: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    bgGradient: 'from-[#FFFBEB] via-[#FEF3C7] to-[#FED7AA]',
    borderColor: '#FBBF24',
    accentColor: '#F59E0B',
    defaultMantraText: 'ॐ गं गणपतये नमः'
  },
  lakshmi: {
    id: 'lakshmi',
    nameHi: 'श्री महालक्ष्मी जी',
    titleHi: 'कमलवासिनी श्री महालक्ष्मी जी',
    imageSrc: '/images/deities/real_lakshmi.jpg',
    icon: '🪙',
    shlokaHi: 'नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते। शङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते॥',
    bgGradient: 'from-[#FDF2F8] via-[#FCE7F3] to-[#FEF3C7]',
    borderColor: '#FDE047',
    accentColor: '#EAB308',
    defaultMantraText: 'ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः'
  },
  saraswati: {
    id: 'saraswati',
    nameHi: 'श्री सरस्वती जी',
    titleHi: 'विद्या व वाग्देवी श्री सरस्वती जी',
    imageSrc: '/images/deities/real_saraswati.jpg',
    icon: '🪕',
    shlokaHi: 'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता। या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना॥',
    bgGradient: 'from-[#F8FAFC] via-[#EFF6FF] to-[#FEF9C3]',
    borderColor: '#E2E8F0',
    accentColor: '#38BDF8',
    defaultMantraText: 'ॐ ऐं सरस्वत्यै नमः'
  },
  vishnu: {
    id: 'vishnu',
    nameHi: 'श्री विष्णु जी',
    titleHi: 'क्षीरसागरवासी जगतपालक श्री विष्णु जी',
    imageSrc: '/images/deities/real_vishnu.jpg',
    icon: '🐚',
    shlokaHi: 'शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्॥',
    bgGradient: 'from-[#F0F9FF] via-[#E0F2FE] to-[#FEF3C7]',
    borderColor: '#FBBF24',
    accentColor: '#0EA5E9',
    defaultMantraText: 'ॐ नमो भगवते वासुदेवाय'
  },
  surya: {
    id: 'surya',
    nameHi: 'श्री सूर्य देव जी',
    titleHi: 'भगवान श्री भुवन भास्कर सूर्यदेव जी',
    imageSrc: '/images/deities/real_surya.jpg',
    icon: '☀️',
    shlokaHi: 'नमः सूर्याय शान्ताय सर्वरोग निवारिणे। आयुरारोग्यमैश्वर्यं देहि देव जगत्पते॥',
    bgGradient: 'from-[#FFFBEB] via-[#FFEDD5] to-[#FDE68A]',
    borderColor: '#F59E0B',
    accentColor: '#EA580C',
    defaultMantraText: 'ॐ घृणिः सूर्याय नमः'
  },
  gayatri: {
    id: 'gayatri',
    nameHi: 'श्री गायत्री माता जी',
    titleHi: 'वेदमाता आदि शक्ति श्री गायत्री माता जी',
    imageSrc: '/images/deities/real_gayatri.jpg',
    icon: '🪷',
    shlokaHi: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    bgGradient: 'from-[#FFFDF5] via-[#FEF3C7] to-[#FFEDD5]',
    borderColor: '#FDE047',
    accentColor: '#F59E0B',
    defaultMantraText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्'
  },
  shani: {
    id: 'shani',
    nameHi: 'श्री शनि देव जी',
    titleHi: 'कर्मफलदाता न्यायाधीश श्री शनि देव जी',
    imageSrc: '/images/deities/real_shani.jpg',
    icon: '🪐',
    shlokaHi: 'नीलांजनसमाभासं रविपुत्रं यमाग्रजम्। छायामार्तण्डसम्भूतं तं नमामि शनैश्चरम्॥',
    bgGradient: 'from-[#EFF6FF] via-[#E0E7FF] to-[#DBEAFE]',
    borderColor: '#60A5FA',
    accentColor: '#2563EB',
    defaultMantraText: 'ॐ शं शनैश्चराय नमः'
  },
  bhairav: {
    id: 'bhairav',
    nameHi: 'श्री काल भैरव जी',
    titleHi: 'काशी कोतवाल भगवान श्री काल भैरव जी',
    imageSrc: '/images/deities/real_bhairav.jpg',
    icon: '🕉️',
    shlokaHi: 'तीक्ष्णदंष्ट्र महाकाय कल्पान्तदहनोपम। भैरवाय नमस्तुभ्यमनुज्ञां दातुमहर्हसि॥',
    bgGradient: 'from-[#FFF7ED] via-[#FEE2E2] to-[#FFEDD5]',
    borderColor: '#EF4444',
    accentColor: '#DC2626',
    defaultMantraText: 'ॐ भ्रां भ्रीं भ्रौं सः भैरवाय नमः'
  }
};

/**
 * Safely resolves any deity or mantra name string to its visual deity info
 */
export function getDeityVisualInfo(deityOrMantraName?: string): DeityVisualInfo {
  if (!deityOrMantraName) {
    return DEITY_VISUAL_MAP.shiva;
  }

  const s = deityOrMantraName.toLowerCase();

  if (s.includes('hanuman') || s.includes('हनुमान') || s.includes('बजरंग') || s.includes('सुंदरकांड')) {
    return DEITY_VISUAL_MAP.hanuman;
  }
  if (s.includes('shiv') || s.includes('शिव') || s.includes('महादेव') || s.includes('रुद्र') || s.includes('मृत्युंजय') || s.includes('भोले')) {
    return DEITY_VISUAL_MAP.shiva;
  }
  if (s.includes('ram') || s.includes('राम') || s.includes('रघु') || s.includes('सिया') || s.includes('सीता')) {
    return DEITY_VISUAL_MAP.ram;
  }
  if (s.includes('krishna') || s.includes('कृष्ण') || s.includes('कान्हा') || s.includes('गोपाल') || s.includes('राधा') || s.includes('गीता')) {
    return DEITY_VISUAL_MAP.krishna;
  }
  if (s.includes('durga') || s.includes('दुर्गा') || s.includes('काली') || s.includes('अम्बे') || s.includes('भवानी') || s.includes('चण्डी')) {
    return DEITY_VISUAL_MAP.durga;
  }
  if (s.includes('ganesh') || s.includes('गणेश') || s.includes('विनायक') || s.includes('गजानन')) {
    return DEITY_VISUAL_MAP.ganesha;
  }
  if (s.includes('lakshmi') || s.includes('लक्ष्मी') || s.includes('कमला') || s.includes('वैभव') || s.includes('कुबेर')) {
    return DEITY_VISUAL_MAP.lakshmi;
  }
  if (s.includes('saraswati') || s.includes('सरस्वती') || s.includes('शारदा') || s.includes('वाणी') || s.includes('विद्या')) {
    return DEITY_VISUAL_MAP.saraswati;
  }
  if (s.includes('vishnu') || s.includes('विष्णु') || s.includes('नारायण') || s.includes('हरि') || s.includes('सत्यनारायण') || s.includes('जगदीश')) {
    return DEITY_VISUAL_MAP.vishnu;
  }
  if (s.includes('surya') || s.includes('सूर्य') || s.includes('आदित्य') || s.includes('भास्कर')) {
    return DEITY_VISUAL_MAP.surya;
  }
  if (s.includes('gayatri') || s.includes('गायत्री') || s.includes('वेदमाता')) {
    return DEITY_VISUAL_MAP.gayatri;
  }
  if (s.includes('shani') || s.includes('शनि')) {
    return DEITY_VISUAL_MAP.shani;
  }
  if (s.includes('bhairav') || s.includes('भैरव')) {
    return DEITY_VISUAL_MAP.bhairav;
  }

  return DEITY_VISUAL_MAP.shiva;
}

/**
 * Gets the current day's governing deity key
 */
export function getWeekdayDeityKey(): string {
  const day = new Date().getDay();
  switch (day) {
    case 0: return 'surya'; // Sunday
    case 1: return 'shiva'; // Monday
    case 2: return 'hanuman'; // Tuesday
    case 3: return 'ganesha'; // Wednesday
    case 4: return 'vishnu'; // Thursday
    case 5: return 'durga'; // Friday
    case 6: return 'shani'; // Saturday
    default: return 'shiva';
  }
}
