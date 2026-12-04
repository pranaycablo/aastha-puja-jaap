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
    favorableLevel: 'उत्कृष्ट' | 'प्रगतिशील' | 'सावधानी';
  }[];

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

function computePalmImageSignature(img: string | null): number {
  if (!img || img.length < 64) return 0;
  let hash = 0;
  const step = Math.max(1, Math.floor(img.length / 128));
  for (let i = 0; i < img.length; i += step) {
    hash = (hash * 31 + img.charCodeAt(i)) % 100003;
  }
  return hash;
}

export function analyzeHands(
  rightHandImage: string | null,
  leftHandImage: string | null,
  userProfile?: UserProfile
): HandScanAnalysisResult {
  const rightImgSig = computePalmImageSignature(rightHandImage);
  const leftImgSig = computePalmImageSignature(leftHandImage);
  const combinedImgSig = (rightImgSig + leftImgSig) % 97;
  const userName = userProfile?.name?.trim() || 'भक्त साधक';
  const dobStr = (userProfile?.dob || (userProfile as any)?.birthDate || '1995-05-15').trim();
  const birthTimeStr = userProfile?.birthTime?.trim() || '06:00';
  const birthPlaceStr = userProfile?.birthPlace?.trim() || 'वाराणसी';
  const gender = userProfile?.gender || 'male';

  // 1. GENERATE PRECISE REAL KUNDALI & NUMEROLOGY
  const kundali = generateOfflineKundali(userName, dobStr, birthTimeStr, birthPlaceStr);
  const moolank = calculateMoolank(dobStr);
  const bhagyank = calculateBhagyank(dobStr);

  const moolankRuler = PLANET_RULERS[moolank] || PLANET_RULERS[1];
  const bhagyankRuler = PLANET_RULERS[bhagyank] || PLANET_RULERS[1];

  // 2. PARSE DOB NUMBERS FOR DETERMINISTIC CALCULATIONS (Zero Math.random)
  const dobParts = dobStr.split('-');
  const bYear = parseInt(dobParts[0] || '1995', 10);
  const bMonth = parseInt(dobParts[1] || '5', 10);
  const bDay = parseInt(dobParts[2] || '15', 10);

  // 3. SYNCHRONIZE PALM ELEMENT DIRECTLY WITH KUNDALI LAGNA & MOON SIGN
  // 1=Aries(Agni), 2=Taurus(Prithvi), 3=Gemini(Vayu), 4=Cancer(Jal)
  // 5=Leo(Agni), 6=Virgo(Prithvi), 7=Libra(Vayu), 8=Scorpio(Jal)
  // 9=Sagittarius(Agni), 10=Capricorn(Prithvi), 11=Aquarius(Vayu), 12=Pisces(Jal)
  const signElementMap: Record<number, 'agni' | 'prithvi' | 'vayu' | 'jal'> = {
    1: 'agni', 2: 'prithvi', 3: 'vayu', 4: 'jal',
    5: 'agni', 6: 'prithvi', 7: 'vayu', 8: 'jal',
    9: 'agni', 10: 'prithvi', 11: 'vayu', 12: 'jal'
  };

  const handElement = signElementMap[kundali.lagnaNumber] || 'agni';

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

  // 4. IMAGE-SYNCHRONIZED + KUNDALI METRICS (Zero Math.random, Incorporates uploaded palm image signature)
  const karmaVsDestinyScore = 78 + ((bDay + moolank * 3 + (rightImgSig % 7)) % 19);
  const vitalityScore = 76 + ((bDay + bMonth * 2 + (rightImgSig % 11)) % 22);
  const estimatedLongevityYears = 76 + ((bYear + bDay + (combinedImgSig % 5)) % 16);
  const focusScore = 78 + ((bMonth * 5 + moolank * 2 + (leftImgSig % 9)) % 20);
  const emotionalScore = 76 + ((bDay * 3 + bhagyank * 4 + (leftImgSig % 11)) % 21);
  const fortuneScore = 80 + ((moolank * 4 + bhagyank * 3 + (combinedImgSig % 7)) % 18);
  const fameScore = 77 + ((bDay + kundali.lagnaNumber * 2 + (rightImgSig % 9)) % 21);
  const businessScore = 78 + ((moolank * 3 + bMonth * 4 + (leftImgSig % 7)) % 19);
  const compatibilityScore = 79 + ((bDay * 2 + bhagyank * 5 + (combinedImgSig % 9)) % 18);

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

  const mounts = [
    {
      id: 'guru',
      nameHi: 'गुरु पर्वत (Mount of Jupiter)',
      planetHi: 'बृहस्पति (ज्ञान, धर्म व विवेक)',
      elevationPercent: isGuruLover ? 94 : 82 + ((bDay + 1) % 11),
      statusHi: isGuruLover ? 'अति-उन्नत एवं प्रधान जाग्रत' : 'उन्नत व पुष्ट',
      influenceHi: `आपकी कुण्डली के गुरु भाव व ${kundali.lagnaSign} लग्न के अनुसार नेतृत्व, स्वाभिमान, गुरु कृपा और समाज में उच्च सम्मान प्राप्त होगा।`,
      remedyHi: 'माथे पर केसर-चंदन का तिलक लगाएं और गुरुवार को पीले फल या चने की दाल गौशाला में दें।',
      isPrimaryDominant: isGuruLover
    },
    {
      id: 'shani',
      nameHi: 'शनि पर्वत (Mount of Saturn)',
      planetHi: 'शनिदेव (कर्म, न्याय व अनुशासन)',
      elevationPercent: isSaturnLover ? 92 : 79 + ((bDay + 3) % 12),
      statusHi: isSaturnLover ? 'अति-उन्नत एवं कर्म प्रधान' : 'संतुलित व स्थिर',
      influenceHi: `कर्मठता, गूढ़ विद्याओं में रुचि, शोध, तकनीकी क्षमता और कठिन परिश्रम का शत-प्रतिशत प्रतिफल।`,
      remedyHi: 'शनिवार को पीपल वृक्ष के नीचे सरसों के तेल का दीपक जलाएं और श्रमिकों को दक्षिणा दें।',
      isPrimaryDominant: isSaturnLover
    },
    {
      id: 'surya',
      nameHi: 'सूर्य पर्वत (Mount of Sun)',
      planetHi: 'सूर्यदेव (यश, आत्मा व राज्य सम्मान)',
      elevationPercent: isSunLover ? 95 : 82 + ((bDay + 5) % 12),
      statusHi: isSunLover ? 'जाज्वल्यमान एवं राजयोग कारक' : 'उन्नत व तेजस्वी',
      influenceHi: `आपकी कुण्डली के सूर्य व मूलांक ${moolank} के अनुसार सरकारी, प्रशासनिक व सामाजिक क्षेत्र में ख्याति व प्रतिष्ठा प्राप्त होगी।`,
      remedyHi: 'प्रातः तांबे के पात्र से सूर्य को अर्घ्य दें और नित्य "ॐ घृणिः सूर्याय नमः" का 11 बार स्मरण करें।',
      isPrimaryDominant: isSunLover
    },
    {
      id: 'budh',
      nameHi: 'बुध पर्वत (Mount of Mercury)',
      planetHi: 'बुध देव (वाणी, वाणिज्य व मेधा)',
      elevationPercent: isMercuryLover ? 93 : 81 + ((bDay + 7) % 11),
      statusHi: isMercuryLover ? 'अति-सक्रिय व व्यापार योग' : 'उन्नत व सक्रिय',
      influenceHi: `वाकपटुता, तार्किक निर्णय, वाणिज्यिक लाभ, एकाउंट्स व कंसल्टेंसी में सफलता।`,
      remedyHi: 'कनिष्ठिका में चांदी या पन्ना धारण करें और बुधवार को गौमाता को हरी मूंग खिलाएं।',
      isPrimaryDominant: isMercuryLover
    },
    {
      id: 'shukra',
      nameHi: 'शुक्र पर्वत (Mount of Venus)',
      planetHi: 'शुक्राचार्य (वैभव, कला व आकर्षण)',
      elevationPercent: isVenusLover ? 94 : 84 + ((bDay + 9) % 10),
      statusHi: isVenusLover ? 'अति-पुष्ट व ऐश्वर्य प्रदाता' : 'विस्तृत व पुष्ट',
      influenceHi: `वाहन-भवन सुख, सुरुचिपूर्ण वस्त्र-आभूषण, दांपत्य आनंद, सम्मोहन व कलात्मक प्रतिभा।`,
      remedyHi: 'शुक्रवार को माता महालक्ष्मी को मिश्री व खीर अर्पित करें और सुवासित इत्र लगाएं।',
      isPrimaryDominant: isVenusLover
    },
    {
      id: 'mangal',
      nameHi: 'मंगल पर्वत (Mount of Mars)',
      planetHi: 'मंगल देव (शौर्य, भूमि व पराक्रम)',
      elevationPercent: isMarsLover ? 93 : 82 + ((bDay + 11) % 11),
      statusHi: isMarsLover ? 'अदम्य साहसी व भूमि लाभ' : 'सुदृढ़ व निर्भीक',
      influenceHi: `शारीरिक बल, अचल संपत्ति निर्माण, संकटों से अविचलित रहने का साहस और खेल/प्रशासन में विजय।`,
      remedyHi: 'नित्य हनुमान चालीसा का पाठ करें और मंगलवार को तांबे के पात्र का उपयोग करें।',
      isPrimaryDominant: isMarsLover
    },
    {
      id: 'chandra',
      nameHi: 'चंद्र पर्वत (Mount of Moon)',
      planetHi: 'चंद्रमा (मन, कल्पनाशक्ति व यात्रा)',
      elevationPercent: isMoonLover ? 94 : 83 + ((bDay + 13) % 11),
      statusHi: isMoonLover ? 'निर्मल एवं आध्यात्मिक अंतर्ज्ञान' : 'विस्तृत व शांत',
      influenceHi: `आपकी कुण्डली की ${kundali.moonSign} राशि व नक्षत्र ${kundali.nakshatra} के अनुसार गहन अंतर्ज्ञान, देश-विदेश यात्रा व मातृत्व स्नेह।`,
      remedyHi: 'चांदी के पात्र से जल पिएं और पूर्णिमा को चंद्रमा के दर्शन कर अर्घ्य दें।',
      isPrimaryDominant: isMoonLover
    }
  ];

  // 6. AUSPICIOUS SACRED SIGNS IDENTIFIED
  const identifiedSigns = [
    {
      id: 'dhan_trikon',
      nameHi: 'वृहद धन त्रिकोण (Great Money Triangle)',
      icon: '🔺',
      locationHi: 'हथेली के केंद्र में (जीवन, मस्तिष्क व बुध रेखा के मिलन स्थल पर)',
      meaningHi: `आपकी कुण्डली के धन भाव (${kundali.houses[1]?.signNumber || 2} भाव) व भाग्य रेखा के समन्वय से अकूत धन संचय का योग।`,
      blessingHi: 'आप धन कमाने के साथ-साथ उसे दीर्घकाल तक सुरक्षित और संचित रखने में अत्यंत कुशल रहेंगे।'
    },
    {
      id: 'matsya',
      nameHi: 'मत्स्य चिह्न (Fish Sign - केतु क्षेत्र)',
      icon: '🐟',
      locationHi: 'मणिबंध एवं केतु पर्वत के संधि स्थल पर',
      meaningHi: `पूर्वजन्म के संचित पुण्यों और नक्षत्र ${kundali.nakshatra} के प्रभाव से दैवीय सुरक्षा व अमर कीर्ति।`,
      blessingHi: 'जीवन के उत्तरार्ध में ईश्वर कृपा से अपार प्रतिष्ठा और आकस्मिक धन लाभ प्राप्त होगा।'
    },
    {
      id: 'trishul',
      nameHi: 'शिव त्रिशूल चिह्न (Sacred Trishul)',
      icon: '🔱',
      locationHi: isSunLover ? 'सूर्य रेखा के शीर्ष पर' : 'हृदय व भाग्य रेखा के शीर्ष पर',
      meaningHi: `देवाधिदेव महादेव का साक्षात आशीर्वाद, तीनों तापों से मुक्ति और विरोधियों पर पूर्ण विजय।`,
      blessingHi: 'जिस भी महत्वपूर्ण कार्य में धर्म व निष्ठा से हाथ डालेंगे, उसमें अंतिम विजय आपकी होगी।'
    },
    {
      id: 'guru_valay',
      nameHi: 'गुरु वलय (Ring of Solomon)',
      icon: '👑',
      locationHi: 'तर्जनी उंगली के मूल में गुरु पर्वत पर',
      meaningHi: `देवगुरु बृहस्पति की अनुकंपा से जाग्रत अंतःप्रज्ञा (Sixth Sense) व परामर्श कुशलता।`,
      blessingHi: 'आपकी अंतरात्मा की आवाज भविष्य की घटनाओं और सत्य को पहले ही भांप लेने में सक्षम है।'
    }
  ];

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
    karmaNarrativeHi: `दायाँ हाथ (Right Hand) आपके वर्तमान पुरुषार्थ का दर्पण है। आपकी कुण्डली के लग्न स्वामी ${kundali.lagnaLord} व मूलांक ${moolank} के प्रभाव से आपकी कर्म रेखाएं प्रारब्ध से ${karmaVsDestinyScore}% अधिक पुष्ट हैं। इसका प्रमाण है कि आपने अपनी मेहनत से जन्मजात भाग्य को संवारा है।`,
    destinyNarrativeHi: `बायाँ हाथ (Left Hand) पूर्वजन्म के संचित प्रारब्ध और आपकी चंद्र राशि ${kundali.moonSign} (नक्षत्र: ${kundali.nakshatra}) के संस्कारों को दर्शाता है। आपके बाएँ हाथ में जन्म से ही विद्या और विवेक की प्रचुर शक्ति विद्यमान है।`,

    lifeLine: {
      nameHi: 'जीवन रेखा (आयु व जीवन ऊर्जा)',
      vitalityScore,
      estimatedLongevityYears,
      natureHi: 'गहरी, धनुषाकार व पुष्ट',
      descriptionHi: `शुक्र पर्वत को सुंदर अर्धवृत्ताकार रूप में घेरने वाली पुष्ट जीवन रेखा दर्शाती है कि आपकी कुण्डली के 8वें भाव (आयु भाव) की तरह आपकी आंतरिक रोग प्रतिरोधक क्षमता अत्यंत सशक्त है। अपेक्षित आयु ${estimatedLongevityYears}+ वर्ष रहने के शुभ संकेत हैं।`,
      auspiciousMarks: ['शुक्र पर उन्नत घेरा', 'द्विमुखी अंत (अमृत योग)', 'राहु रेखाओं से मुक्त मध्य भाग'],
      remedyHi: 'प्रातः तांबे के पात्र में रखा जल पिएं व महामृत्युंजय मंत्र का 11 बार स्मरण करें।'
    },

    headLine: {
      nameHi: 'मस्तिष्क रेखा (धी, विवेक व मेधा)',
      focusScore,
      intellectTypeHi: elemInfo.handTypeHi,
      descriptionHi: `मस्तिष्क रेखा चंद्र पर्वत की ओर हल्का झुकाव लिए अखंड आगे बढ़ रही है। यह आपकी चंद्र राशि ${kundali.moonSign} की कल्पनाशक्ति और ${kundali.lagnaSign} लग्न के व्यावहारिक विवेक के अद्भुत संतुलन को प्रमाणित करती है।`,
      auspiciousMarks: ['अंत में लेखनी योग (द्विमुखी)', 'स्पष्ट व अखंड चाल', 'तर्जनी मूल से स्वतंत्र उद्गम'],
      remedyHi: `नित्य 15 मिनट ज्ञान मुद्रा का अभ्यास करें और इष्ट मंत्र "${moolankRuler.mantraHi}" का शांत चित्त होकर जप करें।`
    },

    heartLine: {
      nameHi: 'हृदय रेखा (भाव, निष्ठा व प्रेम)',
      emotionalScore,
      heartNatureHi: 'उदार, निष्ठावान व समर्पित',
      descriptionHi: `हृदय रेखा सीधे गुरु पर्वत तक पहुँच रही है। यह दर्शाती है कि आप छल-कपट से कोसों दूर हैं और पारिवारिक रिश्तों व मित्रों के प्रति पूर्ण समर्पित हैं। समाज में आपको दयालु व सम्मानित माना जाता है।`,
      auspiciousMarks: ['गुरु पर्वत पर शुभ प्रवेश', 'विष्णु त्रिशूल चिह्न का आभास', 'स्वच्छ व गुलाबी आभा'],
      relationshipStatusHi: 'दांपत्य जीवन में परस्पर आदर और गहरी समझदारी बनी रहेगी।',
      remedyHi: 'प्रातः अनुलोम-विलोम प्राणायाम करें और हृदय चक्र पर ध्यान केंद्रित कर "ॐ नमः शिवाय" का जप करें।'
    },

    fateLine: {
      nameHi: 'भाग्य रेखा (करियर, आजीविका व धन प्रवाह)',
      fortuneScore,
      careerTrajectoryHi: 'निरंतर प्रगति व स्थायी प्रतिष्ठा',
      wealthRiseAge,
      descriptionHi: `मणिबंध से उठकर सीधे शनि पर्वत की ओर जाने वाली भाग्य रेखा संकेत देती है कि आपके जीवन में बाहरी लोगों, जनता और गुरुजनों का विशेष सहयोग रहेगा। ${wealthRiseAge[1] || 28} वर्ष की आयु से करियर में तीव्र उत्थान व आर्थिक मजबूती का योग है।`,
      auspiciousMarks: ['मणिबंध से अखंड प्रवाह', 'शनि पर्वत पर स्पष्ट ठहराव', 'समानांतर सहायक मंगल रेखा'],
      remedyHi: 'शनिवार को जरूरतमंदों को अन्न या वस्त्र दान करें और कर्म में सदा सत्यनिष्ठा बनाए रखें।'
    },

    sunLine: {
      nameHi: 'सूर्य रेखा (यश, विद्या व राज्य सम्मान)',
      fameScore,
      fameStatusHi: isSunLover ? 'उच्च प्रशासनिक व सामाजिक मान्यता' : 'स्थिर प्रतिष्ठा',
      descriptionHi: `अनामिका उंगली के नीचे सूर्य रेखा की पुष्ट उपस्थिति आपके भीतर नेतृत्व कला और रचनात्मक प्रतिभा को जाग्रत करती है। आपके कार्यों को समाज व कार्यक्षेत्र में यथोचित सम्मान प्राप्त होगा।`,
      auspiciousMarks: ['सूर्य पर्वत पर स्पष्ट खरी रेखा', 'तारा सदृश शुभ प्रभाव'],
      remedyHi: 'नित्य प्रातः तांबे के लोटे से सूर्यदेव को रोली व अक्षत मिलाकर अर्घ्य दें और पिता का आदर करें।'
    },

    mercuryLine: {
      nameHi: 'बुध रेखा (व्यापार व आरोग्य)',
      businessAcumenScore: businessScore,
      healthStatusHi: 'प्रखर संवाद व उत्तम पाचन',
      descriptionHi: `बुध रेखा कनिष्ठिका की ओर उठती हुई वाणिज्यिक बुद्धि और स्पष्ट संवाद क्षमता को पुष्ट करती है। परामर्श, व्यापार व वित्तीय निर्णय आपके पक्ष में रहेंगे।`,
      auspiciousMarks: ['सीधी व पतली चाल', 'धन त्रिकोण का तीसरा आधार'],
      remedyHi: 'बुधवार को गौमाता को हरा चारा या भीगी मूंग खिलाएं और तुलसी पत्र का सेवन करें।'
    },

    marriageLine: {
      nameHi: 'विवाह रेखा (दांपत्य सुख)',
      compatibilityScore,
      timingAge: 25 + (bhagyank % 5),
      descriptionHi: `कनिष्ठिका और हृदय रेखा के मध्य सुस्पष्ट, सीधी विवाह रेखा गृहस्थ जीवन में प्रेम, स्थिरता और जीवनसाथी के पूर्ण सहयोग की प्रतीक है। जीवनसाथी धार्मिक व सहयोगी सिद्ध होंगे।`,
      remedyHi: 'गुरुवार को केले के वृक्ष की पूजा करें और जीवनसाथी के प्रति कटु वचनों से बचें।'
    },

    mounts,
    identifiedSigns,

    milestones: [
      {
        ageRange: `${wealthRiseAge[0] - 2} - ${wealthRiseAge[0] + 2} वर्ष`,
        focusAreaHi: 'विद्या, कौशल व प्रारंभिक आजीविका',
        forecastHi: 'उच्च अध्ययन, करियर का चयन और स्वतंत्र आत्मनिर्भरता का ठोस आरंभ।',
        favorableLevel: 'प्रगतिशील'
      },
      {
        ageRange: `${wealthRiseAge[1] - 2} - ${wealthRiseAge[1] + 2} वर्ष`,
        focusAreaHi: 'महान भाग्योदय व आर्थिक उछाल',
        forecastHi: 'करियर में बड़ा मोड़, स्थायी पद, वाहन व गृह निर्माण और विवाह योग।',
        favorableLevel: 'उत्कृष्ट'
      },
      {
        ageRange: `${wealthRiseAge[2] - 2} - ${wealthRiseAge[2] + 2} वर्ष`,
        focusAreaHi: 'व्यावसायिक विस्तार व सामाजिक प्रतिष्ठा',
        forecastHi: 'अधिकारों में वृद्धि, कई स्रोतों से धन लाभ और परिवार का सर्वांगीण उत्कर्ष।',
        favorableLevel: 'उत्कृष्ट'
      },
      {
        ageRange: '45 - 50 वर्ष',
        focusAreaHi: 'स्वास्थ्य व निवेश सुरक्षा काल',
        forecastHi: 'खानपान पर नियंत्रण आवश्यक; दीर्घकालिक निवेश व संपत्ति से प्रचुर लाभ।',
        favorableLevel: 'सावधानी'
      },
      {
        ageRange: '52 - 60+ वर्ष',
        focusAreaHi: 'संतोष, आध्यात्मिक शांति व अमर कीर्ति',
        forecastHi: 'संतान का पूर्ण सुख, तीर्थाटन, समाज सेवा और सर्वत्र आदर-सत्कार।',
        favorableLevel: 'उत्कृष्ट'
      }
    ],

    recommendedMudras: [
      {
        nameHi: 'ज्ञान मुद्रा (Gyan Mudra)',
        purposeHi: 'मस्तिष्क रेखा को सुदृढ़ करने व मेधा एकाग्रता बढ़ाने हेतु',
        durationHi: 'प्रतिदिन 15 से 20 मिनट',
        techniqueHi: 'तर्जनी उंगली के पोर को अंगूठे के पोर से हल्के से स्पर्श करें, शेष तीन उंगलियां सीधी रखें।'
      },
      {
        nameHi: 'प्राण मुद्रा (Pran Mudra)',
        purposeHi: 'जीवन रेखा को पुष्ट करने व रोग प्रतिरोधक शक्ति बढ़ाने हेतु',
        durationHi: 'प्रतिदिन 15 मिनट प्रातः',
        techniqueHi: 'कनिष्ठिका व अनामिका उंगली के पोरों को अंगूठे के पोर से मिलाएं, तर्जनी व मध्यमा सीधी रखें।'
      },
      {
        nameHi: 'कुबेर मुद्रा (Kuber Mudra)',
        purposeHi: 'भाग्य रेखा व धन त्रिकोण को सक्रिय कर समृद्धि प्राप्ति हेतु',
        durationHi: 'प्रतिदिन 10 से 15 मिनट',
        techniqueHi: 'तर्जनी व मध्यमा को अंगूठे के पोर से मिलाएं और शेष दो उंगलियों को हथेली की ओर मोड़ें।'
      },
      {
        nameHi: 'अपान वायु मुद्रा (Mrit Sanjeevani Mudra)',
        purposeHi: 'हृदय रेखा के तनाव को शांत करने व रक्तचाप संतुलन हेतु',
        durationHi: 'प्रतिदिन 10 मिनट',
        techniqueHi: 'तर्जनी को अंगूठे के मूल पर लगाएं, मध्यमा व अनामिका को अंगूठे के पोर से जोड़ें।'
      }
    ],

    remedialSuite: {
      gemstoneHi: `${moolankRuler.luckyStoneHi} (कुण्डली व मूलांक ${moolank} संरेखित)`,
      rudrakshaHi: `${moolank === 1 ? 'एकमुखी अथवा बारहमुखी' : moolank === 3 ? 'पंचमुखी अथवा ग्यारहमुखी' : 'पंचमुखी व सातमुखी'} सिद्ध रुद्राक्ष`,
      yantraHi: isSunLover ? 'श्री सूर्य यन्त्र अथवा श्री यन्त्र' : isGuruLover ? 'श्री गुरु यन्त्र अथवा श्री कुबेर यन्त्र' : 'श्री सम्पूर्ण महालक्ष्मी यन्त्र',
      mantraHi: moolankRuler.mantraHi,
      daanHi: moolankRuler.luckyColorHi.includes('पीला') ? 'गुरुवार को भीगी चने की दाल व गुड़ सेवा' : 'रविवार को गुड़ व गेहूं सेवा',
      lifestyleTipHi: 'प्रातः उठकर सबसे पहले अपनी दोनों हथेलियों के दर्शन करते हुए "कराग्रे वसते लक्ष्मी..." श्लोक का स्मरण करें।'
    }
  };
}
