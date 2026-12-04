/**
 * Sanskrit Pronunciation & Readable Text Engine
 * Breaks long compound Sanskrit sandhis into simple, chantable, word-by-word phonetic syllables.
 * "ताकि कोई भी सामान्य साधक बिना अटके सरलता से शुद्ध उच्चारण कर सके।"
 */

export interface ReadableMantraBreakdown {
  original: string;
  simpleReadable: string;
  syllablesGuide?: string[];
  pausesDescription?: string;
}

// 1. Curated Master Database of Easy-to-Chant Sanskrit Mantras
export const CURATED_READABLE_MANTRAS: Record<string, ReadableMantraBreakdown> = {
  // गायत्री महामंत्र
  gayatri: {
    original: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    simpleReadable: 'ॐ भूर् भुवः स्वः ।\nतत् सवितुर् वरेण्यं ।\nभर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥',
    syllablesGuide: ['ॐ', 'भूर्', 'भु-वः', 'स्वः', 'तत्', 'स-वि-तुर्', 'व-रे-ण्यं', 'भर्-गो', 'दे-व-स्य', 'धी-म-हि', 'धि-यो', 'यो', 'नः', 'प्र-चो-द-यात्'],
    pausesDescription: 'प्रत्येक चरण (।) पर आधा सेकंड रुककर गहरा सांस लें।'
  },

  // महामृत्युंजय मंत्र
  mahamrityunjaya: {
    original: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
    simpleReadable: 'ॐ त्र्यम्-ब-कं यजा-महे , सुगन्धिं पुष्टि-वर्धनम् ।\nउर्वा-रुकम्-इव बन्धनात् , मृत्योर्-मुक्षीय मा-अमृतात् ॥',
    syllablesGuide: ['ॐ', 'त्र्यम्-ब-कम्', 'य-जा-म-हे', 'सु-गन्-धिम्', 'पुष्-टि', 'वर्-ध-नम्', 'उर्-वा-रु-कम्', 'इ-व', 'बन्-ध-नात्', 'मृत्-योर्', 'मुक्-षी-य', 'मा', 'अ-मृ-तात्'],
    pausesDescription: 'सुगन्धिं के बाद अल्प विराम (,) और बन्धनात् के बाद विराम (।) लें।'
  },

  // शिव कर्पूरगौरं
  shiva_shloka: {
    original: 'कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्। सदावसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥',
    simpleReadable: 'कर्पूर-गौरं करुणा-अवतारं , संसार-सारं भुजगेन्द्र-हारम् ।\nसदा वसन्तं हृदय-अरविन्दे , भवं भवानी-सहितं नमामि ॥',
    syllablesGuide: ['कर्-पूर-गौरं', 'क-रु-णा-अव-ता-रं', 'सं-सार-सा-रं', 'भु-ज-गेन्-द्र-हा-रम्', 'स-दा', 'व-सन्-तं', 'हृ-दय-अर-विन्-दे', 'भ-वं', 'भ-वा-नी', 'स-हि-तं', 'न-मा-मि'],
    pausesDescription: 'लयबद्ध रूप से दो-दो शब्दों के जोड़े में बोलें।'
  },

  // कृष्ण श्लोक (कस्तूरी तिलकं)
  krishna_shloka: {
    original: 'कस्तूरीतिलकं ललाटपटले वक्षःस्थले कौस्तुभं नासाग्रे वरमौक्तिकं करतले वेणुं करे कङ्कणम्॥',
    simpleReadable: 'कस्तूरी-तिलकं ललाट-पटले , वक्षः-स्थले कौस्तुभम् ।\nनासा-अग्रे वर-मौक्तिकं करतले , वेणुं करे कङ्कणम् ॥',
    syllablesGuide: ['कस्-तू-री', 'ति-ल-कं', 'ल-लाट-प-ट-ले', 'वक्षः-स्थ-ले', 'कौस्-तु-भम्', 'ना-सा-अग्रे', 'व-र-मौक्-ति-कं', 'क-र-त-ले', 'वे-णुं', 'क-रे', 'कङ्-क-णम्'],
    pausesDescription: 'मधुर प्रेम भाव से प्रत्येक पद को अलग कर उच्चारण करें।'
  },

  // विष्णु शान्ताकारं
  vishnu_shloka: {
    original: 'शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्॥',
    simpleReadable: 'शान्त-आकारं भुजग-शयनं , पद्म-नाभं सुर-ईशम् ।\nविश्व-आधारं गगन-सदृशं , मेघ-वर्णं शुभ-अङ्गम् ॥',
    syllablesGuide: ['शान्त-आ-का-रं', 'भु-ज-ग-श-य-नं', 'पद्म-ना-भं', 'सु-र-ई-शम्', 'विश्व-आ-धा-रं', 'ग-ग-न-स-दृ-शं', 'मे-घ-वर्-णं', 'शुभ-अङ्-गम्'],
    pausesDescription: 'गंभीर व शांत स्वर में प्रत्येक विशेषण पर रुकें।'
  },

  // हनुमान मनोजवं
  hanuman_shloka: {
    original: 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्। वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये॥',
    simpleReadable: 'मनो-जवं मारुत-तुल्य-वेगं , जित-इन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवात-आत्मजं वानर-यूथ-मुख्यं , श्री-राम-दूतं शरणं प्रपद्ये ॥',
    syllablesGuide: ['म-नो-ज-वं', 'मा-रु-त-तुल्-य-वे-गं', 'जि-त-इन्-द्रि-यं', 'बुद्-धि-म-तां', 'व-रिष्-ठम्', 'वा-त-आत्म-जं', 'वा-न-र-यूथ-मुख्-यं', 'श्री-राम-दू-तं', 'श-र-णं', 'प्र-पद्-ये'],
    pausesDescription: 'वीर भाव के साथ स्पष्ट उच्चारण करें।'
  },

  // गणेश वक्रतुण्ड
  ganesha_shloka: {
    original: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    simpleReadable: 'वक्र-तुण्ड महा-काय , सूर्य-कोटि सम-प्रभ ।\nनिर्-विघ्नं कुरु मे देव , सर्व-कार्येषु सर्वदा ॥',
    syllablesGuide: ['वक्-र-तुण्-ड', 'म-हा-का-य', 'सूर्-य-को-टि', 'स-म-प्र-भ', 'निर्-विघ्-नं', 'कु-रु', 'मे', 'दे-व', 'सर्-व-कार्ये-षु', 'सर्-व-दा'],
    pausesDescription: 'प्रथम पूज्य श्री गणेश जी का ध्यान कर 2-2 पदों में बोलें।'
  },

  // दुर्गा सर्वमङ्गल
  durga_shloka: {
    original: 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥',
    simpleReadable: 'सर्व-मङ्गल-माङ्गल्ये शिवे , सर्व-अर्थ-साधिके ।\nशरण्ये त्र्यम्बके गौरि , नारायणि नमोऽस्तु ते ॥',
    syllablesGuide: ['सर्-व-मङ्-ग-ल', 'माङ्-गल्-ये', 'शि-वे', 'सर्-व-अर्थ', 'सा-धि-के', 'श-र-ण्ये', 'त्र्यम्-ब-के', 'गौ-रि', 'ना-रा-य-णि', 'न-मो-अस्-तु', 'ते'],
    pausesDescription: 'भक्ति भाव से प्रत्येक पावन नाम पर रुकें।'
  },

  // महालक्ष्मी नमस्तेऽस्तु
  lakshmi_shloka: {
    original: 'नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते। शङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते॥',
    simpleReadable: 'नमः-तेऽस्तु महा-माये , श्री-पीठे सुर-पूजिते ।\nशङ्ख-चक्र-गदा-हस्ते , महा-लक्ष्मि नमोऽस्तु ते ॥',
    syllablesGuide: ['न-मः-ते-अस्-तु', 'म-हा-मा-ये', 'श्री-पी-ठे', 'सु-र-पू-जि-ते', 'शङ्ख-चक्र', 'ग-दा-हस्-ते', 'म-हा-लक्ष्-मि', 'न-मो-अस्-तु', 'ते'],
    pausesDescription: 'हाथ में पुष्प लेकर शांत भाव से उच्चारण करें।'
  },

  // सरस्वती या कुन्देन्दु
  saraswati_shloka: {
    original: 'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता। या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना॥',
    simpleReadable: 'या कुन्द-इन्दु-तुषार-हार-धवला , या शुभ्र-वस्त्र-आवृता ।\nया वीणा-वर-दण्ड-मण्डित-करा , या श्वेत-पद्म-आसना ॥',
    syllablesGuide: ['या', 'कुन्द-इन्-दु', 'तु-षा-र-हा-र-ध-व-ला', 'या', 'शुभ्र-वस्-त्र-आ-वृ-ता', 'या', 'वी-णा-व-र-दण्ड', 'मण्-डि-त-क-रा', 'या', 'श्वे-त-पद्म-आ-स-ना'],
    pausesDescription: 'विद्या व वाग्देवी के श्वेत स्वरूप का ध्यान कर बोलें।'
  },

  // सूर्य नमः सूर्याय
  surya_shloka: {
    original: 'नमः सूर्याय शान्ताय सर्वरोग निवारिणे। आयुरारोग्यमैश्वर्यं देहि देव जगत्पते॥',
    simpleReadable: 'नमः सूर्याय शान्ताय , सर्व-रोग निवारिणे ।\nआयुर्-आरोग्यम्-ऐश्वर्यं , देहि देव जगत्-पते ॥',
    syllablesGuide: ['न-मः', 'सूर्-या-य', 'शान्-ता-य', 'सर्-व-रो-ग', 'नि-वा-रि-णे', 'आ-युर्', 'आ-रो-ग्यम्', 'ऐश्-वर्-यं', 'दे-हि', 'दे-व', 'ज-गत्-प-ते'],
    pausesDescription: 'भगवान सूर्य को तांबे के लोटे से जल देते समय बोलें।'
  },

  // बटुक / काल भैरव
  bhairav_shloka: {
    original: 'तीक्ष्णदंष्ट्र महाकाय कल्पान्तदहनोपम। भैरवाय नमस्तुभ्यमनुज्ञां दातुमहर्हसि॥',
    simpleReadable: 'तीक्ष्ण-दंष्ट्र महा-काय , कल्प-अन्त-दहन-उपम ।\nभैरवाय नमस्-तुभ्यम् , अनुज्ञां दातुम्-अर्हसि ॥',
    syllablesGuide: ['तीक्ष्ण-दंष्-ट्र', 'म-हा-का-य', 'कल्-प-अन्त', 'द-ह-न-उ-प-म', 'भै-र-वा-य', 'न-मस्-तुभ्-यम्', 'अ-नु-ज्ञां', 'दा-तुम्-अर्-ह-सि'],
    pausesDescription: 'भय मुक्ति हेतु दृढ़ वाणी में जपें।'
  }
};

/**
 * Automatically transforms any raw Sanskrit/Hindi mantra string into an
 * effortlessly readable, spaced phonetic format with natural pauses.
 */
export function formatMantraForEasyRecitation(mantraText: string): string {
  if (!mantraText) return '';

  const clean = mantraText.trim();

  // 1. Direct match with curated database
  if (clean.includes('भूर्भुवः') || clean.includes('सवितुर्वरेण्यं')) {
    return CURATED_READABLE_MANTRAS.gayatri.simpleReadable;
  }
  if (clean.includes('त्र्यम्बकं') || clean.includes('उर्वारुकमिव')) {
    return CURATED_READABLE_MANTRAS.mahamrityunjaya.simpleReadable;
  }
  if (clean.includes('कर्पूरगौरं') || clean.includes('भुजगेन्द्रहारम्')) {
    return CURATED_READABLE_MANTRAS.shiva_shloka.simpleReadable;
  }
  if (clean.includes('कस्तूरीतिलकं') || clean.includes('वरमौक्तिकं')) {
    return CURATED_READABLE_MANTRAS.krishna_shloka.simpleReadable;
  }
  if (clean.includes('शान्ताकारं') || clean.includes('भुजगशयनं')) {
    return CURATED_READABLE_MANTRAS.vishnu_shloka.simpleReadable;
  }
  if (clean.includes('मनोजवं') || clean.includes('मारुततुल्यवेगं')) {
    return CURATED_READABLE_MANTRAS.hanuman_shloka.simpleReadable;
  }
  if (clean.includes('वक्रतुण्ड') || clean.includes('सूर्यकोटि')) {
    return CURATED_READABLE_MANTRAS.ganesha_shloka.simpleReadable;
  }
  if (clean.includes('सर्वमङ्गल') || clean.includes('सर्वार्थसाधिके')) {
    return CURATED_READABLE_MANTRAS.durga_shloka.simpleReadable;
  }
  if (clean.includes('नमस्तेऽस्तु महामाये') || clean.includes('श्रीपीठे')) {
    return CURATED_READABLE_MANTRAS.lakshmi_shloka.simpleReadable;
  }
  if (clean.includes('या कुन्देन्दु') || clean.includes('शुभ्रवस्त्रावृता')) {
    return CURATED_READABLE_MANTRAS.saraswati_shloka.simpleReadable;
  }
  if (clean.includes('सूर्याय शान्ताय') || clean.includes('आयुरारोग्यम्')) {
    return CURATED_READABLE_MANTRAS.surya_shloka.simpleReadable;
  }
  if (clean.includes('तीक्ष्णदंष्ट्र') || clean.includes('कल्पान्तदहन')) {
    return CURATED_READABLE_MANTRAS.bhairav_shloka.simpleReadable;
  }

  // 2. Intelligent algorithmic breakdown for any general / custom mantra:
  // - Add spaces around dandas (।) and double dandas (॥)
  let formatted = clean
    .replace(/\s*([।॥])\s*/g, ' $1 \n')
    .replace(/\s*,\s*/g, ' , ')
    .replace(/([^\s]+)\s+([।॥])/g, '$1 $2')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // If already short single-line (e.g. "ॐ नमः शिवाय", "ॐ गं गणपतये नमः"), keep it clean with generous word spacing
  if (!formatted.includes('\n') && formatted.length < 35) {
    return formatted.replace(/\s+/g, '   '); // Generous breathing space between words
  }

  return formatted;
}

/**
 * Returns syllable breakdown array for step-by-step guidance
 */
export function getMantraSyllableGuide(mantraText: string): string[] | null {
  if (!mantraText) return null;
  const clean = mantraText.trim();

  for (const key of Object.keys(CURATED_READABLE_MANTRAS)) {
    const item = CURATED_READABLE_MANTRAS[key];
    if (clean.includes(item.original.slice(0, 15))) {
      return item.syllablesGuide || null;
    }
  }

  // Fallback: tokenize words
  const words = clean.split(/[\s,।॥]+/).filter(w => w.length > 0);
  return words.length > 1 ? words : null;
}
