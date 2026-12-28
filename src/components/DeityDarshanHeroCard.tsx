import React, { useState, useMemo, useEffect } from 'react';
import {
  DEITY_VISUAL_MAP,
  DeityVisualInfo,
  getDeityVisualInfo,
  getWeekdayDeityKey
} from '../utils/deityImageHelper';
import { UserProfile, LanguageCode, MantraItem } from '../types';
import { useAppLanguage } from '../contexts/LanguageContext';
import { CHALISA_SUNDARKAND_MANTRAS } from '../data/chalisaSundarkandData';
import { COMPLETE_AARTI_COLLECTION, AartiItem } from '../data/aartiData';
import { ttsEngine } from '../utils/ttsEngine';
import { audioEngine } from '../utils/audioEngine';
import {
  Sparkles,
  Play,
  Flame,
  X,
  Volume2,
  VolumeX,
  BookOpen,
  ChevronUp,
  Maximize2,
  Copy,
  Check,
  RotateCcw
} from 'lucide-react';

interface DeityDarshanHeroCardProps {
  userProfile: UserProfile;
  language: LanguageCode;
  onStartJaap: (mantraName: string, mantraText: string) => void;
  onOpenAarti?: () => void;
  onOpenChalisa?: () => void;
}

// Deity specific mappings for Chalisa, Aarti, and Short Jaap Mantra
const DEITY_WORSHIP_MAP: Record<string, {
  chalisaId: string;
  aartiId: string;
  shortJaapMantra: string;
  shortJaapMantraName: string;
}> = {
  vishnu: {
    chalisaId: 'chalisa-vishnu',
    aartiId: 'aarti-om-jai-jagdish',
    shortJaapMantra: 'ॐ नमो भगवते वासुदेवाय',
    shortJaapMantraName: 'द्वादशाक्षर विष्णु महामंत्र'
  },
  shiva: {
    chalisaId: 'chalisa-shiva',
    aartiId: 'aarti-shiva',
    shortJaapMantra: 'ॐ नमः शिवाय',
    shortJaapMantraName: 'पंचाक्षर शिव महामंत्र'
  },
  hanuman: {
    chalisaId: 'chalisa-hanuman',
    aartiId: 'aarti-hanuman',
    shortJaapMantra: 'ॐ हं हनुमते नमः',
    shortJaapMantraName: 'संकटमोचन हनुमान बीज मंत्र'
  },
  ram: {
    chalisaId: 'chalisa-ram',
    aartiId: 'aarti-ram',
    shortJaapMantra: 'श्री राम जय राम जय जय राम',
    shortJaapMantraName: 'तारक राम महामंत्र'
  },
  krishna: {
    chalisaId: 'chalisa-krishna',
    aartiId: 'aarti-krishna',
    shortJaapMantra: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे। हरे राम हरे राम राम राम हरे हरे॥',
    shortJaapMantraName: 'महामंत्र संकीर्तन'
  },
  durga: {
    chalisaId: 'chalisa-durga',
    aartiId: 'aarti-durga',
    shortJaapMantra: 'ॐ दुं दुर्गायै नमः',
    shortJaapMantraName: 'दुर्गा नवार्ण बीज मंत्र'
  },
  ganesha: {
    chalisaId: 'chalisa-ganesh',
    aartiId: 'aarti-ganesh',
    shortJaapMantra: 'ॐ गं गणपतये नमः',
    shortJaapMantraName: 'विघ्नहर्ता गणेश बीज मंत्र'
  },
  lakshmi: {
    chalisaId: 'chalisa-lakshmi',
    aartiId: 'aarti-lakshmi',
    shortJaapMantra: 'ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः',
    shortJaapMantraName: 'महालक्ष्मी धनदा बीज मंत्र'
  },
  saraswati: {
    chalisaId: 'chalisa-saraswati',
    aartiId: 'aarti-saraswati',
    shortJaapMantra: 'ॐ ऐं सरस्वत्यै नमः',
    shortJaapMantraName: 'सरस्वती विद्या बीज मंत्र'
  },
  surya: {
    chalisaId: 'chalisa-surya',
    aartiId: 'aarti-surya',
    shortJaapMantra: 'ॐ घृणि सूर्याय नमः',
    shortJaapMantraName: 'सूर्य तेज मंत्र'
  },
  gayatri: {
    chalisaId: 'chalisa-gayatri',
    aartiId: 'aarti-gayatri',
    shortJaapMantra: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    shortJaapMantraName: 'वेदमूल गायत्री महामंत्र'
  },
  shani: {
    chalisaId: 'chalisa-shani',
    aartiId: 'aarti-shani',
    shortJaapMantra: 'ॐ शं शनैश्चराय नमः',
    shortJaapMantraName: 'शनि कष्ट निवारण मंत्र'
  },
  bhairav: {
    chalisaId: 'chalisa-bhairav',
    aartiId: 'aarti-bhairav',
    shortJaapMantra: 'ॐ भ्रं भैरवाय नमः',
    shortJaapMantraName: 'बटुक भैरव रक्षा मंत्र'
  }
};

// Deity authentic Vidhi & Ritual rules for Chalisa, Mantra, and Aarti
const DEITY_VIDHI_MAP: Record<string, {
  direction: string;
  bestTime: string;
  clothColor: string;
  offering: string;
  malaType: string;
  chalisaRules: string;
  mantraRules: string;
  aartiRules: string;
}> = {
  vishnu: {
    direction: 'पूर्व अथवा उत्तर दिशा',
    bestTime: 'प्रातःकाल ब्रह्म मुहूर्त अथवा सायं गोधूलि वेला',
    clothColor: 'पीले अथवा श्वेत पवित्र वस्त्र',
    offering: 'तुलसीदल, पीले पुष्प, पीला चन्दन, पंचामृत व फल',
    malaType: 'तुलसी की १०८ मनकों वाली माला',
    chalisaRules: 'कुशासन या कम्बल के पवित्र आसन पर बैठें। सम्मुख शुद्ध घी का अखण्ड दीपक प्रज्वलित करें। हाथ में जल व अक्षत लेकर संकल्प करें। शांत चित्त से एकाग्र होकर श्री विष्णु चालीसा का पाठ करें।',
    mantraRules: 'ॐ नमो भगवते वासुदेवाय द्वादशाक्षर महामंत्र का तुलसी माला पर नित्य कम से कम १०८ बार (१ माला) जप करें। जप करते समय मेरु मनके को न लांघें, मनके को अपनी ओर खींचें।',
    aartiRules: 'कपूर अथवा गौघृत के दीपक से आरती करें। आरती की थाल को ४ बार भगवान के श्रीचरणों में, २ बार नाभि पर, १ बार मुखारविंद पर और ७ बार सर्वांग (समस्त शरीर) पर दक्षिणावर्त (घड़ी की सुई की दिशा) घुमाएं।'
  },
  shiva: {
    direction: 'उत्तर अथवा पूर्व दिशा',
    bestTime: 'प्रातःकाल अथवा प्रदोष काल',
    clothColor: 'श्वेत अथवा हल्के वस्त्र',
    offering: 'बिल्वपत्र, धतूरा, श्वेत चन्दन, भस्म व गंगाजल',
    malaType: 'रुद्राक्ष की १०८ मनकों वाली माला',
    chalisaRules: 'शिवलिंग या भगवान शिव के विग्रह के सम्मुख भस्म व चन्दन त्रिपुण्ड लगाकर एकान्त में शांत मन से श्री शिव चालीसा का पाठ करें।',
    mantraRules: 'पंचाक्षर महामंत्र "ॐ नमः शिवाय" का जप रुद्राक्ष माला से करें। यह समस्त ताप व पापों का शमन कर आत्मशांति प्रदान करता है।',
    aartiRules: 'कपूर की आरती भगवान शिव को अत्यंत प्रिय है। कर्पूरगौरं मंत्र बोलते हुए भक्तिपूर्वक आरती संपन्न करें।'
  },
  hanuman: {
    direction: 'दक्षिण अथवा पूर्व दिशा',
    bestTime: 'प्रातःकाल अथवा संध्याकाल (विशेषतः मंगलवार व शनिवार)',
    clothColor: 'लाल अथवा नारंगी वस्त्र',
    offering: 'सिन्दूर, चमेली का तेल, गुड़-चना, बूंदी व तुलसीदल',
    malaType: 'रुद्राक्ष अथवा तुलसी की माला',
    chalisaRules: 'शुद्ध आसन पर बैठकर लाल पुष्प व सिन्दूर अर्पित करके पूर्ण श्रद्धा से श्री हनुमान चालीसा का पाठ करें। १०० बार पाठ से संकटमोचन होता है।',
    mantraRules: 'ॐ हं हनुमते नमः बीज मंत्र का १०८ बार जप करने से समस्त भय, बाधा व नकारात्मक ऊर्जा का नाश होता है।',
    aartiRules: 'चमेली के तेल या घी का दीपक प्रज्वलित कर "आरती कीजै हनुमान लला की" गाएं।'
  },
  krishna: {
    direction: 'पूर्व अथवा उत्तर दिशा',
    bestTime: 'प्रातःकाल अथवा सायं आरती समय',
    clothColor: 'पीताम्बरी (पीले) वस्त्र',
    offering: 'माखन-मिश्री, तुलसीदल, मोरपंख व पीले पुष्प',
    malaType: 'तुलसी की १०८ मनकों वाली पवित्र माला',
    chalisaRules: 'श्री कृष्ण के सम्मुख धूप-दीप जलाकर प्रेम व पूर्ण समर्पण भाव से श्री कृष्ण चालीसा का पाठ करें।',
    mantraRules: 'हरे कृष्ण महामंत्र का नाम-संकीर्तन अथवा तुलसी माला पर जप करें। यह कलियुग में परम तारक महामंत्र है।',
    aartiRules: 'आरती कुंजबिहारी की गाते हुए श्री राधा-कृष्ण के युगल स्वरूप की भावभीनी आरती करें।'
  },
  ram: {
    direction: 'पूर्व दिशा',
    bestTime: 'प्रातःकाल सूर्योदय समय',
    clothColor: 'पीले अथवा सात्विक वस्त्र',
    offering: 'तुलसीदल, पंचामृत, कमल पुष्प व भोग',
    malaType: 'तुलसी की माला',
    chalisaRules: 'श्री राम दरबार का ध्यान करते हुए निर्मल चित्त से श्री राम चालीसा का पाठ करें।',
    mantraRules: '"श्री राम जय राम जय जय राम" तारक मंत्र का नित्य जप समस्त विघ्नों को दूर कर अभय प्रदान करता है।',
    aartiRules: 'श्री रामचन्द्र कृपालु भजु मन अथवा आरती श्री रामायण जी की के साथ भावपूर्वक आरती करें।'
  },
  durga: {
    direction: 'उत्तर अथवा पूर्व दिशा',
    bestTime: 'प्रातः अथवा संध्याकाल (विशेषतः शुक्रवार व अष्टमी)',
    clothColor: 'लाल अथवा चटख रंग के वस्त्र',
    offering: 'लाल पुष्प (गुड़हल), कुमकुम, अक्षत, नारियल व हलवा-पूरी',
    malaType: 'रुद्राक्ष अथवा स्फटिक/कमलगट्टे की माला',
    chalisaRules: 'माँ दुर्गा के सम्मुख शुद्ध घी का दीपक जलाकर एकाग्रचित्त होकर दुर्गा चालीसा का पाठ करें।',
    mantraRules: 'नवार्ण मंत्र "ॐ दुं दुर्गायै नमः" का जप शक्ति, विजय और हर प्रकार की नकारात्मक शक्ति से सुरक्षा प्रदान करता है।',
    aartiRules: 'कपूर व लौंग के जोड़े से आरती करें। अम्बे तू है जगदम्बे काली आरती श्रद्धा से गाएं।'
  },
  ganesha: {
    direction: 'उत्तर दिशा',
    bestTime: 'प्रातःकाल (विशेषतः बुधवार व चतुर्थी)',
    clothColor: 'पीले अथवा लाल वस्त्र',
    offering: 'दूर्वा (२१ गांठे), मोदक, सिन्दूर व गेंदे का फूल',
    malaType: 'रुद्राक्ष अथवा स्फटिक माला',
    chalisaRules: 'सर्वप्रथम विघ्नहर्ता का स्मरण कर दूर्वा अर्पित करते हुए गणेश चालीसा का पाठ करें।',
    mantraRules: '"ॐ गं गणपतये नमः" मंत्र का जप समस्त कार्यों की निर्विघ्न सिद्धि के लिए करें।',
    aartiRules: 'जय गणेश जय गणेश देवा आरती के साथ दीपक को श्रद्धा से अर्पण करें।'
  },
  lakshmi: {
    direction: 'उत्तर दिशा (कुबेर दिशा)',
    bestTime: 'संध्याकाल गोधूलि वेला अथवा शुक्रवार',
    clothColor: 'गुलाबी अथवा लाल रेशमी वस्त्र',
    offering: 'कमल पुष्प, कौड़ी, कमलगट्टा, बताशा, खीर व इत्र',
    malaType: 'कमलगट्टे अथवा स्फटिक की माला',
    chalisaRules: 'लक्ष्मी जी के सम्मुख शुद्ध घी का दीपक और धूप जलाकर श्री लक्ष्मी चालीसा का पाठ करें।',
    mantraRules: '"ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः" मंत्र का १०८ बार जप धन, धान्य व समृद्धि प्रदायक है।',
    aartiRules: 'ॐ जय लक्ष्मी माता आरती के साथ माता की परिक्रमा अथवा वंदना करें।'
  },
  saraswati: {
    direction: 'पूर्व अथवा उत्तर-पूर्व (ईशान)',
    bestTime: 'प्रातःकाल (विशेषतः वसंत पंचमी व गुरुवार)',
    clothColor: 'श्वेत अथवा बसंती पीले वस्त्र',
    offering: 'श्वेत पुष्प, वीणा, कलम, पुस्तक, चन्दन व मिश्री',
    malaType: 'स्फटिक अथवा तुलसी की माला',
    chalisaRules: 'ज्ञान, विवेक व एकाग्रता की वृद्धि के लिए मां सरस्वती के सम्मुख चालीसा पाठ करें।',
    mantraRules: '"ॐ ऐं सरस्वत्यै नमः" विद्या बीज मंत्र का नित्य जप स्मृति व मेधा शक्ति बढ़ाता है।',
    aartiRules: 'जय सरस्वती माता आरती के साथ ज्ञान का प्रकाश अपने जीवन में धारण करें।'
  },
  surya: {
    direction: 'पूर्व दिशा',
    bestTime: 'प्रातःकाल सूर्योदय के समय',
    clothColor: 'लाल अथवा केसरिया वस्त्र',
    offering: 'तांबे के लोटे से जल, लाल चन्दन, गुड़ व लाल पुष्प',
    malaType: 'रुद्राक्ष की माला',
    chalisaRules: 'सूर्यनारायण को अर्घ्य देकर उनके सम्मुख खड़े या बैठकर सूर्य चालीसा का पाठ करें।',
    mantraRules: '"ॐ घृणि सूर्याय नमः" का जप तेज, आरोग्य और यश की वृद्धि करता है।',
    aartiRules: 'ॐ जय सूर्य भगवान आरती के साथ दिन की शुभ शुरुआत करें।'
  },
  gayatri: {
    direction: 'पूर्व दिशा',
    bestTime: 'ब्रह्म मुहूर्त, मध्याह्न व संध्या त्रिकाल',
    clothColor: 'श्वेत अथवा पीत वस्त्र',
    offering: 'यज्ञोपवीत, चन्दन, तुलसी व सात्विक भोग',
    malaType: 'तुलसी अथवा स्फटिक की माला',
    chalisaRules: 'पवित्र मन से गायत्री चालीसा का पाठ सद्बुद्धि व आत्मशुद्धि प्रदान करता है।',
    mantraRules: 'गायत्री महामंत्र का जप समस्त वेदों का सार है। शांत भाव से १०८ जप करें।',
    aartiRules: 'जयति जय गायत्री माता आरती गाकर वंदना करें।'
  },
  shani: {
    direction: 'पश्चिम दिशा',
    bestTime: 'सायंकाल (विशेषतः शनिवार)',
    clothColor: 'नीले अथवा काले वस्त्र',
    offering: 'तिल का तेल, काले तिल, नीला पुष्प व अपराजिता',
    malaType: 'रुद्राक्ष माला',
    chalisaRules: 'शनिदेव के सम्मुख सरसों अथवा तिल के तेल का दीपक जलाकर शनि चालीसा का पाठ करें।',
    mantraRules: '"ॐ शं शनैश्चराय नमः" मंत्र का जप साढ़ेसाती व ढैय्या के कष्टों को दूर करता है।',
    aartiRules: 'जय जय श्री शनिदेव आरती के साथ प्रार्थना करें।'
  },
  bhairav: {
    direction: 'उत्तर अथवा पूर्व दिशा',
    bestTime: 'सायंकाल अथवा रात्रि काल',
    clothColor: 'लाल अथवा काले वस्त्र',
    offering: 'सुगंधित धूप, चमेली का तेल, उड़द व इमरती',
    malaType: 'रुद्राक्ष माला',
    chalisaRules: 'भैरव जी के सम्मुख दीपक प्रज्वलित कर भैरव चालीसा का पाठ करें।',
    mantraRules: '"ॐ भ्रं भैरवाय नमः" मंत्र रक्षा, साहस और विजय प्रदायक है।',
    aartiRules: 'जय भैरव देवा आरती के साथ भयमुक्त जीवन की प्रार्थना करें।'
  }
};

// Pure Scripture Verses Parser for clear, high-contrast, beautiful reading
interface ScriptureSection {
  type: 'doha' | 'chaupai';
  title: string;
  lines: string[];
}

function parseScriptureVerses(rawText: string): ScriptureSection[] {
  if (!rawText) return [];
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const sections: ScriptureSection[] = [];
  let currentSection: ScriptureSection = { type: 'chaupai', title: '॥ चौपाई ॥', lines: [] };

  for (const line of lines) {
    if (line.includes('दोहा')) {
      if (currentSection.lines.length > 0) {
        sections.push(currentSection);
      }
      currentSection = { type: 'doha', title: line, lines: [] };
    } else if (line.includes('चौपाई')) {
      if (currentSection.lines.length > 0) {
        sections.push(currentSection);
      }
      currentSection = { type: 'chaupai', title: line, lines: [] };
    } else {
      currentSection.lines.push(line);
    }
  }
  if (currentSection.lines.length > 0) {
    sections.push(currentSection);
  }
  return sections;
}

function parseAartiStanzas(rawText: string): string[][] {
  if (!rawText) return [];
  const blocks = rawText.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean));
}

export const DeityDarshanHeroCard: React.FC<DeityDarshanHeroCardProps> = ({
  userProfile,
  language,
  onStartJaap,
  onOpenAarti,
  onOpenChalisa
}) => {
  const { isEn } = useAppLanguage();
  const isHi = !isEn;

  // Determine user's specific deity: ishtDevta if set, or current day's deity
  const activeDeityKey = useMemo(() => {
    if (userProfile.ishtDevta) {
      const match = getDeityVisualInfo(userProfile.ishtDevta);
      if (match) return match.id;
    }
    return 'vishnu'; // Default to Vishnu as requested
  }, [userProfile.ishtDevta]);

  const activeDeity: DeityVisualInfo = DEITY_VISUAL_MAP[activeDeityKey] || DEITY_VISUAL_MAP.vishnu;
  const worshipInfo = DEITY_WORSHIP_MAP[activeDeityKey] || DEITY_WORSHIP_MAP.vishnu;
  const deityVidhi = DEITY_VIDHI_MAP[activeDeityKey] || DEITY_VIDHI_MAP.vishnu;

  // Retrieve user's specific Chalisa and Aarti data
  const specificChalisa: MantraItem | undefined = useMemo(() => {
    return CHALISA_SUNDARKAND_MANTRAS.find((m) => m.id === worshipInfo.chalisaId);
  }, [worshipInfo.chalisaId]);

  const specificAarti: AartiItem | undefined = useMemo(() => {
    return COMPLETE_AARTI_COLLECTION.find((a) => a.id === worshipInfo.aartiId);
  }, [worshipInfo.aartiId]);

  // States
  const [imageError, setImageError] = useState(false);
  const [showEnlargeModal, setShowEnlargeModal] = useState(false);
  const [activeInlineTab, setActiveInlineTab] = useState<'none' | 'chalisa' | 'jaap' | 'aarti'>('none');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copiedMantra, setCopiedMantra] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  // Quick In-Place Jaap Counter
  const [inlineJaapCount, setInlineJaapCount] = useState<number>(0);

  // Stop audio on unmount or tab change
  useEffect(() => {
    return () => {
      ttsEngine.stop();
    };
  }, []);

  const handleToggleTab = (tab: 'chalisa' | 'jaap' | 'aarti') => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    audioEngine.triggerVibration(15);

    if (activeInlineTab === tab) {
      setActiveInlineTab('none');
    } else {
      setActiveInlineTab(tab);
    }
  };

  const handleStartChantingFull = () => {
    audioEngine.triggerVibration(25);
    onStartJaap(
      worshipInfo.shortJaapMantraName,
      worshipInfo.shortJaapMantra
    );
  };

  const handlePlayTts = (text: string) => {
    if (isPlayingAudio) {
      ttsEngine.stop();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      ttsEngine.speakMantra(text, {
        lang: 'hi',
        rate: 0.88,
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleInlineJaapTap = () => {
    audioEngine.triggerVibration(15);
    setInlineJaapCount((prev) => prev + 1);
  };

  return (
    <div className="w-full flex flex-col space-y-3">
      {/* ======================================================== */}
      {/* 1. MAIN PAWAN NITYA DEV DARSHAN HERO CARD */}
      {/* ======================================================== */}
      <div className="w-full bg-gradient-to-br from-[#1C0603] via-[#2F0B05] to-[#140302] rounded-3xl p-3.5 sm:p-4 border-2 border-amber-400 shadow-xl text-white relative overflow-hidden select-none group">
        {/* Background Divine Halo Shimmer */}
        <div
          className="absolute -top-16 -right-16 w-52 h-52 rounded-full blur-3xl opacity-35 pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: activeDeity.accentColor }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-44 h-44 rounded-full blur-2xl opacity-20 pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: activeDeity.accentColor }}
        />

        {/* Top Header Badge */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-amber-300">
              {isHi ? '॥ पावन नित्य इष्टदेव दर्शन ॥' : '॥ Daily Ishtadev Darshan ॥'}
            </span>
          </div>
          <span className="text-xs font-black bg-gradient-to-r from-amber-400 to-yellow-300 text-stone-950 px-3 py-0.5 rounded-full shadow-md border border-yellow-200 flex items-center gap-1">
            <span>{activeDeity.icon}</span>
            <span>{activeDeity.nameHi}</span>
          </span>
        </div>

        {/* Main Deity Darshan Showcase */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 relative z-10">
          {/* Deity Authentic Arched Portrait Frame */}
          <div
            onClick={() => setShowEnlargeModal(true)}
            className="relative shrink-0 cursor-pointer group/darshan"
            title={isHi ? 'क्लिक करके पूर्ण दर्शन व साधना विधि देखें' : 'Click for Darshan and Vidhi'}
          >
            <div
              className="rounded-2xl overflow-hidden bg-black/60 border-2 border-amber-400 shadow-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 relative"
              style={{
                width: '112px',
                height: '148px',
                minWidth: '112px',
                maxWidth: '112px',
                boxShadow: `0 0 22px ${activeDeity.accentColor}60`
              }}
            >
              {!imageError ? (
                <img
                  src={activeDeity.imageSrc}
                  alt={activeDeity.nameHi}
                  className="w-full h-full object-cover object-top"
                  onError={() => setImageError(true)}
                  decoding="sync"
                />
              ) : (
                <span className="text-4xl">{activeDeity.icon}</span>
              )}
            </div>
          </div>

          {/* Deity Details & Short Jaap Mantra */}
          <div className="min-w-0 flex-1 text-center sm:text-left space-y-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-amber-200 tracking-wide drop-shadow-xs">
                {activeDeity.titleHi}
              </h3>
            </div>

            {/* ======================================================== */}
            {/* PROMINENT SHORT JAAP MANTRA DISPLAYED RIGHT ON CARD */}
            {/* ======================================================== */}
            <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/25 to-amber-500/20 border-1.5 border-amber-400/80 rounded-2xl p-2.5 text-center relative group/mantra">
              <div className="flex items-center justify-center mb-1">
                <span className="text-[10px] font-black text-amber-300 uppercase tracking-widest flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-yellow-400" />
                  <span>{worshipInfo.shortJaapMantraName}</span>
                </span>
              </div>

              {/* Bold Short Mantra Text */}
              <p className="text-base sm:text-lg font-black font-sanskrit text-yellow-300 tracking-wide leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {worshipInfo.shortJaapMantra}
              </p>
            </div>

            {/* ======================================================== */}
            {/* 3 ACTION BUTTONS IN STRICT ORDER: 1. चालीसा, 2. जप, 3. आरती */}
            {/* ======================================================== */}
            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
              {/* 1. चालीसा बटन */}
              <button
                type="button"
                onClick={() => handleToggleTab('chalisa')}
                className={`py-2 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md active:scale-95 border ${
                  activeInlineTab === 'chalisa'
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-stone-950 border-yellow-200 ring-2 ring-yellow-300'
                    : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-300/40 hover:border-amber-300'
                }`}
              >
                <span>📿</span>
                <span>{isHi ? 'चालीसा' : 'Chalisa'}</span>
              </button>

              {/* 2. जप बटन */}
              <button
                type="button"
                onClick={() => handleToggleTab('jaap')}
                className={`py-2 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md active:scale-95 border ${
                  activeInlineTab === 'jaap'
                    ? 'bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 text-stone-950 border-orange-200 ring-2 ring-amber-300'
                    : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-400/80 hover:brightness-110'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isHi ? 'जप' : 'Jaap'}</span>
              </button>

              {/* 3. आरती बटन */}
              <button
                type="button"
                onClick={() => handleToggleTab('aarti')}
                className={`py-2 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md active:scale-95 border ${
                  activeInlineTab === 'aarti'
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-stone-950 border-yellow-200 ring-2 ring-yellow-300'
                    : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-300/40 hover:border-amber-300'
                }`}
              >
                <span>🪔</span>
                <span>{isHi ? 'आरती' : 'Aarti'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. INLINE EXPANDABLE VIEWER (क्लिक करने पर उसी पेज में नीचे खुलेगा) */}
      {/* ======================================================== */}
      {activeInlineTab !== 'none' && (
        <div className="w-full bg-[#FFFDF9] text-amber-950 rounded-3xl p-4 sm:p-5 border-2 border-amber-400 shadow-2xl relative animate-fadeIn select-none">
          
          {/* Top Control Header */}
          <div className="flex items-center justify-between pb-3 border-b border-amber-200 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">
                {activeInlineTab === 'chalisa' ? '📿' : activeInlineTab === 'jaap' ? '🌸' : '🪔'}
              </span>
              <div>
                <h4 className="text-base sm:text-lg font-black text-amber-950 leading-tight">
                  {activeInlineTab === 'chalisa' && (specificChalisa?.name || `${activeDeity.nameHi} चालीसा`)}
                  {activeInlineTab === 'jaap' && `॥ पावन नाम जप साधना ॥`}
                  {activeInlineTab === 'aarti' && (specificAarti?.name || `${activeDeity.nameHi} आरती`)}
                </h4>
                <p className="text-[11px] font-bold text-amber-800">
                  {activeInlineTab === 'chalisa' && 'सम्पूर्ण दोहा व चौपाई पाठ'}
                  {activeInlineTab === 'jaap' && `${activeDeity.nameHi} का पावन मंत्र जप`}
                  {activeInlineTab === 'aarti' && 'संध्या व प्रातः कालीन दिव्य आरती'}
                </p>
              </div>
            </div>

            {/* Actions: Audio, Font & Close */}
            <div className="flex items-center gap-1.5">
              {(activeInlineTab === 'chalisa' || activeInlineTab === 'aarti') && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const textToRead = activeInlineTab === 'chalisa'
                        ? specificChalisa?.text || ''
                        : specificAarti?.text || '';
                      handlePlayTts(textToRead);
                    }}
                    className={`p-2 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                      isPlayingAudio
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                    }`}
                    title={isPlayingAudio ? 'ऑडियो रोकें' : 'पाठ सुनें'}
                  >
                    {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span className="hidden sm:inline">{isPlayingAudio ? 'रोकें' : 'सुनें'}</span>
                  </button>

                  {/* Font Size Toggle */}
                  <div className="flex items-center bg-amber-100 rounded-xl p-0.5 border border-amber-300 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setFontSize(fontSize === 'lg' ? 'base' : 'sm')}
                      className={`px-1.5 py-0.5 rounded-lg ${fontSize === 'sm' ? 'bg-amber-600 text-white' : 'text-amber-900'}`}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize(fontSize === 'sm' ? 'base' : 'lg')}
                      className={`px-1.5 py-0.5 rounded-lg ${fontSize === 'lg' ? 'bg-amber-600 text-white' : 'text-amber-900'}`}
                    >
                      A+
                    </button>
                  </div>
                </>
              )}

              {/* Close Button */}
              <button
                type="button"
                onClick={() => {
                  ttsEngine.stop();
                  setIsPlayingAudio(false);
                  setActiveInlineTab('none');
                }}
                className="p-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-950 transition-all cursor-pointer"
                title="बन्द करें"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ======================================================== */}
          {/* TAB 1: चालीसा पाठ (CHALISA INLINE CONTENT) */}
          {/* ======================================================== */}
          {activeInlineTab === 'chalisa' && specificChalisa && (
            <div className="space-y-3">
              <div className="max-h-[460px] overflow-y-auto pr-1 scrollbar-thin bg-amber-50/70 p-3 sm:p-4 rounded-2xl border border-amber-200 select-text">
                {parseScriptureVerses(specificChalisa.text).map((sec, sIdx) => (
                  <div key={sIdx} className="my-2.5">
                    {sec.type === 'doha' ? (
                      <div className="my-2.5 bg-gradient-to-r from-amber-100/90 via-yellow-50 to-amber-100/90 border-2 border-amber-300 rounded-2xl p-3 text-center shadow-xs">
                        <span className="inline-block px-3 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider mb-1.5">
                          ॥ दोहा ॥
                        </span>
                        <div className="space-y-1">
                          {sec.lines.map((ln, lIdx) => (
                            <p
                              key={lIdx}
                              className={`font-bold font-hindi text-amber-950 leading-relaxed tracking-normal ${
                                fontSize === 'sm' ? 'text-xs sm:text-sm' : fontSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                              }`}
                            >
                              {ln}
                            </p>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5 my-2">
                        <div className="text-center my-2">
                          <span className="inline-block px-3 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                            ॥ चौपाई ॥
                          </span>
                        </div>
                        {sec.lines.map((ln, lIdx) => (
                          <div key={lIdx} className="space-y-2">
                            <div className="bg-white/95 hover:bg-amber-50/90 border border-amber-300/80 rounded-xl px-3 py-2.5 shadow-2xs text-center transition-colors">
                              <p
                                className={`font-bold font-hindi text-stone-900 leading-relaxed tracking-normal ${
                                  fontSize === 'sm' ? 'text-xs sm:text-sm' : fontSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                                }`}
                              >
                                {ln}
                              </p>
                            </div>
                            {/* Colorful divine saffron-gold gradient separator line */}
                            {lIdx < sec.lines.length - 1 && (
                              <div className="w-48 h-[2px] mx-auto bg-gradient-to-r from-transparent via-amber-400 to-transparent my-1.5 opacity-85 rounded-full" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Bottom Actions Bar */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-200">
                {onOpenChalisa && (
                  <button
                    type="button"
                    onClick={onOpenChalisa}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black transition-all text-xs shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>सम्पूर्ण चालीसा संग्रह</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveInlineTab('none')}
                  className="px-4 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-black transition-all text-xs shadow-xs active:scale-95 cursor-pointer ml-auto"
                >
                  ✕ बन्द करें
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: जप साधना (JAAP INLINE CHANTING PAD) */}
          {/* ======================================================== */}
          {activeInlineTab === 'jaap' && (
            <div className="space-y-3.5 text-center">
              {/* Divine Mantra Recitation Highlight */}
              <div className="bg-gradient-to-r from-orange-100 via-amber-100 to-orange-100 p-4 rounded-2xl border-2 border-orange-300">
                <span className="text-xs font-black text-orange-900 uppercase tracking-widest block mb-1">
                  {worshipInfo.shortJaapMantraName}
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-sanskrit text-orange-950 leading-snug drop-shadow-xs">
                  {worshipInfo.shortJaapMantra}
                </h3>
              </div>

              {/* In-Place Bead Counter Pad */}
              <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200 flex flex-col items-center justify-center space-y-3">
                <div className="flex items-center justify-between w-full px-2">
                  <span className="text-xs font-bold text-amber-800">
                    पेज पर त्वरित जप काउंटर:
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black bg-amber-200 px-2.5 py-0.5 rounded-full text-amber-950">
                      {inlineJaapCount} / 108
                    </span>
                    {inlineJaapCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setInlineJaapCount(0)}
                        className="p-1 rounded-lg hover:bg-amber-200 text-amber-800 transition-all"
                        title="रीसेट करें"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Big Interactive Bead Button */}
                <button
                  type="button"
                  onClick={handleInlineJaapTap}
                  className="w-28 h-28 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 hover:from-amber-300 hover:to-orange-400 text-white font-black text-2xl shadow-xl ring-4 ring-amber-300/80 active:scale-90 transition-all flex flex-col items-center justify-center cursor-pointer select-none"
                >
                  <span className="text-3xl animate-pulse">📿</span>
                  <span className="text-xs font-black mt-0.5">जप स्पर्श</span>
                </button>
                <p className="text-[11px] text-amber-800 font-semibold">
                  👆 माला के मणके की तरह स्पर्श करें और जप करें
                </p>
              </div>

              {/* Full Mala Jaap Launch Button */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleStartChantingFull}
                  className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white font-black text-sm shadow-lg hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 ring-2 ring-emerald-300"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>१०८ पूर्ण साधना माला शुरू करें 🔱</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveInlineTab('none')}
                  className="py-3 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold transition-all text-xs"
                >
                  ✕ बन्द करें
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: आरती पाठ (AARTI INLINE CONTENT) */}
          {/* ======================================================== */}
          {activeInlineTab === 'aarti' && specificAarti && (
            <div className="space-y-3">
              {/* Diya Atmosphere */}
              <div className="flex items-center justify-center gap-2 py-1 text-amber-700">
                <span className="text-xl animate-bounce">🪔</span>
                <span className="text-xs font-black uppercase tracking-wider">
                  {specificAarti.timing || 'पावन आरती दर्शन'}
                </span>
                <span className="text-xl animate-bounce">🪔</span>
              </div>

              <div className="max-h-[460px] overflow-y-auto pr-1 scrollbar-thin bg-amber-50/70 p-3 sm:p-4 rounded-2xl border border-amber-200 select-text space-y-2.5">
                {parseAartiStanzas(specificAarti.text).map((stanza, sIdx) => (
                  <div
                    key={sIdx}
                    className="bg-white/95 hover:bg-amber-50 border border-amber-200/90 rounded-xl px-3.5 py-3 shadow-2xs text-center space-y-1 transition-colors"
                  >
                    {stanza.map((ln, lIdx) => (
                      <p
                        key={lIdx}
                        className={`font-hindi leading-loose tracking-wide ${
                          lIdx === 0
                            ? 'text-amber-950 font-black ' + (fontSize === 'sm' ? 'text-base' : fontSize === 'lg' ? 'text-xl' : 'text-lg')
                            : 'text-stone-800 font-bold ' + (fontSize === 'sm' ? 'text-xs sm:text-sm' : fontSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm sm:text-base')
                        }`}
                      >
                        {ln}
                      </p>
                    ))}
                  </div>
                ))}
              </div>

              {/* Bottom Actions Bar */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-200">
                {onOpenAarti && (
                  <button
                    type="button"
                    onClick={onOpenAarti}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black transition-all text-xs shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🪔</span>
                    <span>सम्पूर्ण आरती संग्रह</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveInlineTab('none')}
                  className="px-4 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-black transition-all text-xs shadow-xs active:scale-95 cursor-pointer ml-auto"
                >
                  ✕ बन्द करें
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* 3. FULL SCREEN INTERACTIVE RITUAL & DARSHAN POPUP MODAL */}
      {/* ======================================================== */}
      {showEnlargeModal && (
        <div
          onClick={() => setShowEnlargeModal(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[92vh] bg-gradient-to-b from-[#2A0804] via-[#1A0402] to-[#120202] rounded-3xl border-2 border-amber-400 shadow-2xl flex flex-col overflow-hidden text-white"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-amber-500/30 bg-black/40 backdrop-blur-xs">
              <div className="flex items-center gap-2">
                <span className="text-xl">{activeDeity.icon}</span>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-amber-200 leading-tight">
                    {activeDeity.titleHi}
                  </h3>
                  <span className="text-[10px] text-amber-400/80 font-medium">
                    दर्शन • चालीसा • मंत्र • आरती
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEnlargeModal(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white transition-all"
                title="बन्द करें"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable / Sliding Content */}
            <div className="flex-1 overflow-y-auto px-3.5 sm:px-5 py-4 space-y-4 custom-scrollbar">
              {/* Top Deity Vigraha / Portrait */}
              <div className="flex flex-col items-center text-center space-y-2">
                <div
                  className="rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl bg-black relative max-w-[210px] w-full"
                  style={{ boxShadow: `0 0 25px ${activeDeity.accentColor}50` }}
                >
                  <img
                    src={activeDeity.imageSrc}
                    alt={activeDeity.nameHi}
                    className="w-full h-auto max-h-[260px] object-cover mx-auto"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-1.5 left-2 text-[11px] font-black text-amber-200 bg-black/70 px-2 py-0.5 rounded-md border border-amber-400/30">
                    {activeDeity.nameHi}
                  </span>
                </div>
                <p className="text-xs text-amber-300/90 font-medium">
                  ॥ ॐ श्री {activeDeity.nameHi} देवाय नमः ॥
                </p>
              </div>

              {/* ======================================================== */}
              {/* १. चालीसा विधि एवं सम्पूर्ण पाठ */}
              {/* ======================================================== */}
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center gap-2 border-b border-amber-500/30 pb-2">
                  <span className="text-lg">📖</span>
                  <h4 className="text-sm font-black text-amber-300">
                    १. चालीसा विधि
                  </h4>
                </div>

                {/* Vidhi Key Points Grid */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">🧭 दिशा:</span>
                    <span className="text-stone-200">{deityVidhi.direction}</span>
                  </div>
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">⏰ समय:</span>
                    <span className="text-stone-200">{deityVidhi.bestTime}</span>
                  </div>
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">🥻 वस्त्र:</span>
                    <span className="text-stone-200">{deityVidhi.clothColor}</span>
                  </div>
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">🌸 अर्पण:</span>
                    <span className="text-stone-200">{deityVidhi.offering}</span>
                  </div>
                </div>

                {/* Vidhi Details Paragraph */}
                <div className="bg-black/30 p-2.5 rounded-xl border border-amber-400/20 text-xs text-amber-100/90 leading-relaxed">
                  <span className="font-bold text-amber-300 block mb-1">📜 विधि:</span>
                  <p>{deityVidhi.chalisaRules}</p>
                </div>

                {/* Chalisa Full Text Reading Box */}
                {specificChalisa && (
                  <div className="bg-[#180402] border border-amber-500/40 rounded-2xl p-3 space-y-2">
                    <div className="border-b border-amber-500/30 pb-1.5 text-center">
                      <span className="text-xs sm:text-sm font-black text-amber-300">
                        ॥ {specificChalisa.name} ॥
                      </span>
                    </div>
                    <div className="max-h-[380px] overflow-y-auto pr-1 select-text space-y-2 custom-scrollbar">
                      {parseScriptureVerses(specificChalisa.text).map((sec, sIdx) => (
                        <div key={sIdx} className="my-2">
                          {sec.type === 'doha' ? (
                            <div className="my-2.5 bg-gradient-to-r from-amber-950/70 via-stone-950 to-amber-950/70 border-2 border-amber-400/60 rounded-xl p-3 text-center shadow-md">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-wider mb-1.5">
                                ॥ दोहा ॥
                              </span>
                              <div className="space-y-0.5">
                                {sec.lines.map((ln, lIdx) => (
                                  <p key={lIdx} className="text-sm sm:text-base font-bold font-hindi text-yellow-200 leading-loose tracking-wide">
                                    {ln}
                                  </p>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5 my-1.5">
                              <div className="text-center my-1.5">
                                <span className="inline-block px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 text-[10px] font-black uppercase tracking-wider">
                                  ॥ चौपाई ॥
                                </span>
                              </div>
                              {sec.lines.map((ln, lIdx) => (
                                <div key={lIdx} className="space-y-1.5">
                                  <div className="bg-black/50 hover:bg-black/70 border border-amber-500/25 rounded-xl px-3 py-2 text-center transition-colors">
                                    <p className="text-xs sm:text-sm font-bold font-hindi text-amber-100 leading-normal sm:leading-relaxed tracking-normal">
                                      {ln}
                                    </p>
                                  </div>
                                  {lIdx < sec.lines.length - 1 && (
                                    <div className="w-36 h-[1.5px] mx-auto bg-gradient-to-r from-transparent via-amber-500/60 to-transparent my-1 opacity-75 rounded-full" />
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ======================================================== */}
              {/* २. पावन महामंत्र एवं जप विधि */}
              {/* ======================================================== */}
              <div className="bg-gradient-to-r from-orange-950/40 to-amber-950/40 border border-orange-500/40 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center gap-2 border-b border-orange-500/30 pb-2">
                  <span className="text-lg">📿</span>
                  <h4 className="text-sm font-black text-amber-300">
                    २. महामंत्र व जप विधि
                  </h4>
                </div>

                {/* Highlighted Mantra Display */}
                <div className="bg-gradient-to-br from-amber-500/20 via-orange-500/25 to-yellow-500/20 border-2 border-amber-400 rounded-2xl p-3 text-center shadow-lg">
                  <span className="text-[10px] font-black text-amber-300 tracking-wider uppercase block mb-1">
                    ✨ {worshipInfo.shortJaapMantraName}
                  </span>
                  <p className="text-lg sm:text-xl font-black font-sanskrit text-yellow-300 tracking-wide drop-shadow-md leading-relaxed select-text">
                    {worshipInfo.shortJaapMantra}
                  </p>
                </div>

                {/* Mantra Rules Grid */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">📿 माला:</span>
                    <span className="text-stone-200">{deityVidhi.malaType}</span>
                  </div>
                  <div className="bg-black/40 p-2 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-0.5">🔢 संख्या:</span>
                    <span className="text-stone-200">१०८ जप (१ माला)</span>
                  </div>
                </div>

                <div className="bg-black/30 p-2.5 rounded-xl border border-amber-400/20 text-xs text-amber-100/90 leading-relaxed">
                  <span className="font-bold text-amber-300 block mb-1">🧘 जप नियम:</span>
                  <p>{deityVidhi.mantraRules}</p>
                </div>
              </div>

              {/* ======================================================== */}
              {/* ३. आरती विधान एवं आरती पाठ */}
              {/* ======================================================== */}
              <div className="bg-gradient-to-r from-red-950/40 to-amber-950/40 border border-red-500/40 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center gap-2 border-b border-red-500/30 pb-2">
                  <span className="text-lg">🪔</span>
                  <h4 className="text-sm font-black text-amber-300">
                    ३. आरती विधान
                  </h4>
                </div>

                <div className="bg-black/30 p-2.5 rounded-xl border border-amber-400/20 text-xs text-amber-100/90 leading-relaxed">
                  <span className="font-bold text-amber-300 block mb-1">🕯️ आरती नियम:</span>
                  <p>{deityVidhi.aartiRules}</p>
                </div>

                {/* Full Aarti Text Reading Box */}
                {specificAarti && (
                  <div className="bg-[#180402] border border-amber-500/40 rounded-2xl p-3 space-y-2">
                    <div className="border-b border-amber-500/30 pb-1.5 text-center">
                      <span className="text-xs sm:text-sm font-black text-amber-300">
                        ॥ {specificAarti.name} ॥
                      </span>
                    </div>
                    <div className="max-h-[380px] overflow-y-auto pr-1 select-text space-y-2 custom-scrollbar">
                      {parseAartiStanzas(specificAarti.text).map((stanza, sIdx) => (
                        <div
                          key={sIdx}
                          className="bg-black/50 hover:bg-black/70 border border-amber-500/25 rounded-xl px-3 py-2.5 text-center space-y-0.5 transition-colors"
                        >
                          {stanza.map((ln, lIdx) => (
                            <p
                              key={lIdx}
                              className={`font-hindi leading-loose tracking-wide ${
                                lIdx === 0
                                  ? 'text-yellow-300 font-black text-sm sm:text-base'
                                  : 'text-amber-100/90 font-bold text-xs sm:text-sm'
                              }`}
                            >
                              {ln}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Bottom Sticky Actions */}
            <div className="p-3 bg-black/60 border-t border-amber-500/30 backdrop-blur-sm flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowEnlargeModal(false);
                  handleStartChantingFull();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-stone-950 font-black text-xs sm:text-sm shadow-lg hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-1.5"
              >
                <span>🔱</span>
                <span>१०८ पावन साधना जपें</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEnlargeModal(false)}
                className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 font-bold text-xs sm:text-sm border border-amber-400/30 transition-all"
              >
                ✕ बन्द करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
