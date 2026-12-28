export type YantraCategory = 'grah' | 'devi' | 'devta' | 'tantrik' | 'daivik';

export interface SacredYantraItem {
  id: string;
  nameHi: string;
  nameEn: string;
  category: YantraCategory;
  categoryLabelHi: string;
  deityOrPlanet: string;
  associatedSigns: string[]; // Rashi names e.g. ['मेष', 'वृश्चिक']
  associatedLagnas: string[];
  associatedDoshas?: string[]; // e.g. ['मंगलिक दोष', 'कालसर्प', 'शनि साढ़ेसाती', 'राहु दोष', 'ऋण/कर्ज']
  beejMantra: string;
  gayatriMantra?: string;
  purposeHi: string;
  benefitsHi: string[];
  
  // Daily Paper Drawing Vidhi (दैनिक कागज पर यन्त्र निर्माण विधि)
  drawingPaperType: string; // e.g. 'श्वेत पत्र (सफेद कागज) अथवा भोजपत्र'
  drawingInkColor: string; // e.g. 'लाल रोली / कुमकुम', 'शुद्ध हल्दी (पीला)', 'नीली/काली स्याही'
  drawingInkColorHex: string;
  drawingDay: string; // e.g. 'रविवार प्रातःकाल सूर्योदय समय'
  drawingVidhiSteps: string[];
  dailyDrawingBenefits: string;

  // Wearing / Installation Ritual (धारण व स्थापना विधान)
  dharanMetal: string; // e.g. 'ताम्र (तांबा), स्वर्ण अथवा पंचधातु'
  dharanDay: string; // e.g. 'मंगलवार अथवा पुष्य नक्षत्र'
  installationPlacement: string; // e.g. 'पूजा घर में पूर्व दिशा, तिजोरी या गले में ताबीज रूप'
  energizationProcedure: string;

  // Geometry Description & SVG rendering helper
  geometryType: 'sri_chakra' | 'diamond_nine' | 'circle_lotus' | 'star_hex' | 'triangle_nine' | 'square_gates';
  accentColor: string;
}

export const SACRED_YANTRAS_COLLECTION: SacredYantraItem[] = [
  // =========================================================================
  // 1. NAVAGRAHA YANTRAS (नवग्रह यन्त्र)
  // =========================================================================
  {
    id: 'surya_yantra',
    nameHi: 'श्री सूर्य यन्त्र (तेज व आरोग्यता)',
    nameEn: 'Sri Surya Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'भगवान सूर्यदेव (Sun)',
    associatedSigns: ['सिंह (Leo)'],
    associatedLagnas: ['सिंह', 'मेष', 'धनु'],
    associatedDoshas: ['सूर्य दुर्बलता', 'पिता से मतभेद', 'नेत्र व हृदय कष्ट', 'आत्मविश्वास कमी'],
    beejMantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः ॥',
    gayatriMantra: 'ॐ आदित्याय विद्महे प्रभाकराय धीमहि तन्नः सूर्यः प्रचोदयात् ॥',
    purposeHi: 'आत्मविश्वास, सरकारी नौकरी, मान-प्रतिष्ठा, नेतृत्व क्षमता व नेत्र-हृदय आरोग्यता हेतु।',
    benefitsHi: [
      'पिता एवं उच्चाधिकारियों से संबंध प्रगाढ़ होते हैं।',
      'राजकीय कार्यों एवं प्रशासनिक परीक्षाओं में सफलता मिलती है।',
      'चेहरे पर दिव्य तेज, ओजस्विता और आरोग्य की प्राप्ति होती है।'
    ],
    drawingPaperType: 'श्वेत कागज (सफेद कागज) अथवा अष्टगंध लिप्त भोजपत्र',
    drawingInkColor: 'लाल कुमकुम / रोली अथवा लाल स्याही',
    drawingInkColorHex: '#DC2626',
    drawingDay: 'रविवार प्रातः सूर्योदय के प्रथम घंटे में',
    drawingVidhiSteps: [
      'स्नान कर पूर्व दिशा की ओर मुख करके लाल आसन पर बैठें।',
      'श्वेत कागज पर लाल रोली अथवा लाल स्याही से ३x३ का नवग्रह सूर्य वर्ग बनाएं (अंक: ६, १, ८, ७, ५, ३, २, ९, ४)।',
      'मध्य में "ॐ घृणिः सूर्याय नमः" लिखें और गंध-अक्षत अर्पित करें।',
      'सूर्य गायत्री अथवा सूर्य बीज मंत्र का २१ या १०८ बार जप करें।'
    ],
    dailyDrawingBenefits: 'नित्य प्रातः लाल स्याही से सूर्य यन्त्र बनाकर पूजा स्थल या कार्यस्थल पर रखने से नौकरी में पदोन्नति और असाध्य नेत्र-हृदय विकार शांत होते हैं।',
    dharanMetal: 'ताम्र (तांबा) अथवा स्वर्ण',
    dharanDay: 'रविवार, कृतिका/उत्तराफाल्गुनी/उत्तराषाढ़ा नक्षत्र',
    installationPlacement: 'पूजा घर की पूर्व दिशा में स्थापित करें अथवा लाल धागे में गले में धारण करें।',
    energizationProcedure: 'तांबे के पात्र में गंगाजल व लाल पुष्प रखकर सूर्य मंत्र का १०८ बार जप कर अभिमंत्रित करें।',
    geometryType: 'square_gates',
    accentColor: '#EA580C'
  },
  {
    id: 'chandra_yantra',
    nameHi: 'श्री चन्द्र यन्त्र (मानसिक शांति व शीतलता)',
    nameEn: 'Sri Chandra Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'चन्द्र देव (Moon)',
    associatedSigns: ['कर्क (Cancer)'],
    associatedLagnas: ['कर्क', 'मीन', 'वृश्चिक'],
    associatedDoshas: ['चन्द्र ग्रहण दोष', 'मानसिक तनाव / अवसाद', 'माता का अस्वस्थ होना', 'अनिद्रा'],
    beejMantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः ॥',
    purposeHi: 'मन की एकाग्रता, अनिद्रा, डिप्रेशन नाश, माता के सुख व अंतःप्रेरणा जागृति हेतु।',
    benefitsHi: [
      'अत्यधिक चिंता, बेचैनी व अनिद्रा का नाश होता है।',
      'कफ विकार, जल विकार एवं रक्त संबंधी असंतुलन ठीक होता है।',
      'निर्णय क्षमता में सौम्यता व परिपक्वता आती है।'
    ],
    drawingPaperType: 'श्वेत कोर कागज',
    drawingInkColor: 'श्वेत चन्दन / कपूर मिश्रित गंगाजल अथवा सफेद/हल्की नीली स्याही',
    drawingInkColorHex: '#38BDF8',
    drawingDay: 'सोमवार सायंकाल अथवा पूर्णिमा की रात्रि',
    drawingVidhiSteps: [
      'स्नान कर श्वेत वस्त्र धारण करें और उत्तर-पश्चिम दिशा की ओर बैठें।',
      'श्वेत कागज पर चन्दन से चन्द्रमा का ३x३ अंक चक्र बनाएं (अंक: ७, २, ९, ८, ६, ४, ३, १०, ५)।',
      'यन्त्र पर श्वेत पुष्प व अक्षत चढ़ाएं और "ॐ सों सोमाय नमः" का जप करें।'
    ],
    dailyDrawingBenefits: 'नित्य सोमवार को यह यन्त्र बनाकर अपने सिरहाने या जल पात्र के पास रखने से अनिद्रा, भय और मानसिक तनाव में अभूतपूर्व शांति मिलती है।',
    dharanMetal: 'शुद्ध चांदी (Silver)',
    dharanDay: 'सोमवार, रोहिणी/हस्त/श्रवण नक्षत्र',
    installationPlacement: 'पूजा घर की उत्तर-पश्चिम दिशा अथवा चांदी के ताबीज में सोमवार को धारण करें।',
    energizationProcedure: 'कच्चे गाय के दूध व गंगाजल से अभिषेक कर १०८ बार चन्द्र मंत्र जपें।',
    geometryType: 'circle_lotus',
    accentColor: '#38BDF8'
  },
  {
    id: 'mangal_yantra',
    nameHi: 'श्री मंगल यन्त्र (मांगलिक दोष निवारण)',
    nameEn: 'Sri Mangal Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'मंगल देव (Mars)',
    associatedSigns: ['मेष (Aries)', 'वृश्चिक (Scorpio)'],
    associatedLagnas: ['मेष', 'वृश्चिक', 'धनु', 'सिंह'],
    associatedDoshas: ['मांगलिक दोष', 'विवाह में विलंब', 'भूमि-भवन विवाद', 'रक्त विकार / क्रोध'],
    beejMantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः ॥',
    purposeHi: 'मांगलिक दोष की शांति, शीघ्र विवाह, भूमि-भवन लाभ, साहस व कर्ज मुक्ति हेतु।',
    benefitsHi: [
      'दाम्पत्य जीवन में मंगल दोष का कुप्रभाव समाप्त होता है।',
      'भूमि, मकान व अचल संपत्ति के सौदों में विजय मिलती है।',
      'अकारण क्रोध एवं रक्त-चाप की समस्या शांत होती है।'
    ],
    drawingPaperType: 'लाल कागज अथवा भोजपत्र',
    drawingInkColor: 'रक्त चन्दन / नारंगी सिन्दूर अथवा लाल स्याही',
    drawingInkColorHex: '#DC2626',
    drawingDay: 'मंगलवार दोपहर पूर्व',
    drawingVidhiSteps: [
      'लाल वस्त्र पहनकर दक्षिण दिशा की ओर मुख करके बैठें।',
      'लाल कागज पर सिन्दूर या लाल स्याही से ३x३ मंगल अंक चक्र बनाएं (अंक: ८, ३, १०, ९, ७, ५, ४, ११, ६)।',
      'मध्य में त्रिकोण बनाकर "ॐ अं अंगारकाय नमः" लिखें।',
      'गुड़ व लाल मसूर की दाल यन्त्र के सम्मुख रखें।'
    ],
    dailyDrawingBenefits: 'दैनिक रूप से लाल स्याही से मंगल यन्त्र बनाकर पूजन करने से भारी से भारी मांगलिक दोष का शमन होता है और कर्ज से त्वरित मुक्ति मिलती है।',
    dharanMetal: 'ताम्र (तांबा) अथवा पंचधातु',
    dharanDay: 'मंगलवार, मृगशिरा/चित्रा/धनिष्ठा नक्षत्र',
    installationPlacement: 'पूजा स्थल के दक्षिण कोने में या पर्स/तिजोरी में रखें।',
    energizationProcedure: 'यन्त्र पर सिन्दूर व चमेली का तेल अर्पित कर २१ बार हनुमान चालीसा या मंगल बीज मंत्र जपें।',
    geometryType: 'triangle_nine',
    accentColor: '#EF4444'
  },
  {
    id: 'budh_yantra',
    nameHi: 'श्री बुध यन्त्र (व्यापार, बुद्धि व वाणी)',
    nameEn: 'Sri Budh Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'बुध देव (Mercury)',
    associatedSigns: ['मिथुन (Gemini)', 'कन्या (Virgo)'],
    associatedLagnas: ['मिथुन', 'कन्या', 'वृषभ', 'तुला'],
    associatedDoshas: ['बुध दुर्बलता', 'व्यापार में घाटा', 'हकलाना / वाणी दोष', 'याददाश्त कमजोरी'],
    beejMantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः ॥',
    purposeHi: 'व्यापार में भारी मुनाफा, तीव्र स्मरण शक्ति, परीक्षा में सफलता व वाकपटुता सिद्धि हेतु।',
    benefitsHi: [
      'गणित, वाणिज्य, एकाउंट्स व व्यापारिक सौदों में चमत्कारी सफलता।',
      'त्वचा रोग, तंत्रिका तंत्र (Nervous System) की शिथिलता दूर होती है।',
      'वाणी में ऐसा आकर्षण आता है कि श्रोता सम्मोहित हो जाते हैं।'
    ],
    drawingPaperType: 'हल्का हरा कागज अथवा श्वेत पत्र',
    drawingInkColor: 'हरी स्याही (Green Ink) अथवा तुलसी पत्र रस व अष्टगंध',
    drawingInkColorHex: '#16A34A',
    drawingDay: 'बुधवार प्रातःकाल',
    drawingVidhiSteps: [
      'हरे वस्त्र पहनकर उत्तर दिशा की ओर बैठें।',
      'हरी स्याही से ३x३ का बुध अंक चक्र बनाएं (अंक: ९, ४, ११, १०, ८, ६, ५, १२, ७)।',
      'मध्य में "ॐ बुं बुधाय नमः" अंकित करें और दूर्वा (हरी घास) अर्पित करें।',
      'बुध गायत्री अथवा बीज मंत्र का १०८ बार जप करें।'
    ],
    dailyDrawingBenefits: 'दुकानदार, व्यापारी व विद्यार्थी यदि रोज हरी स्याही से बुध यन्त्र कागज पर बनाएं, तो बिक्री में निरंतर वृद्धि और परीक्षाओं में सर्वोच्च अंक आते हैं।',
    dharanMetal: 'कांसा (Bronze), चांदी अथवा पंचधातु',
    dharanDay: 'बुधवार, आश्लेषा/ज्येष्ठा/रेवती नक्षत्र',
    installationPlacement: 'व्यापार स्थल के गल्ले/कैश बॉक्स में या अध्ययन मेज (Study Table) पर रखें।',
    energizationProcedure: 'गंगाजल से धोकर हरी दूर्वा चढ़ाएं और १०८ बार बुध मंत्र जपें।',
    geometryType: 'square_gates',
    accentColor: '#10B981'
  },
  {
    id: 'guru_yantra',
    nameHi: 'श्री बृहस्पति यन्त्र (ज्ञान, धन व गुरु कृपा)',
    nameEn: 'Sri Brihaspati / Guru Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'देवगुरु बृहस्पति (Jupiter)',
    associatedSigns: ['धनु (Sagittarius)', 'मीन (Pisces)'],
    associatedLagnas: ['धनु', 'मीन', 'मेष', 'कर्क'],
    associatedDoshas: ['गुरु चांडाल दोष', 'विवाह में रुकावट', 'संतान प्राप्ति में बाधा', 'आर्थिक तंगी'],
    beejMantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः ॥',
    purposeHi: 'उच्च शिक्षा, विवाह योग, संतान सुख, आध्यात्मिक ज्ञान, न्याय व धन वृद्धि हेतु।',
    benefitsHi: [
      'कन्याओं के विवाह में आ रही समस्त अड़चनें तुरंत दूर होती हैं।',
      'घर में सात्विक समृद्धि और संतान का भाग्योदय होता है।',
      'गुरु चांडाल दोष का दुष्प्रभाव पूरी तरह निष्फल हो जाता है।'
    ],
    drawingPaperType: 'पीला कागज अथवा भोजपत्र',
    drawingInkColor: 'शुद्ध पिसी हल्दी (Turmeric) अथवा केसरिया स्याही',
    drawingInkColorHex: '#EAB308',
    drawingDay: 'गुरुवार प्रातःकाल',
    drawingVidhiSteps: [
      'पीले वस्त्र पहनकर ईशान कोण (उत्तर-पूर्व) में बैठें।',
      'पीले कागज पर हल्दी के घोल या पीली स्याही से गुरु अंक चक्र बनाएं (अंक: १०, ५, १२, ११, ९, ७, ६, १३, ८)।',
      'मध्य में "ॐ बृं बृहस्पतये नमः" लिखें।',
      'चने की दाल व पीले पुष्प यन्त्र पर अर्पित करें।'
    ],
    dailyDrawingBenefits: 'प्रतिदिन हल्दी से गुरु यन्त्र श्वेत कागज पर बनाने से गुरु ग्रह के दोष समाप्त होकर जीवन में यश, विद्या और अटूट धन की वर्षा होती है।',
    dharanMetal: 'स्वर्ण (Gold), पीतल (Brass) अथवा अष्टधातु',
    dharanDay: 'गुरुवार, पुनर्वसु/विशाखा/पूर्वाभाद्रपद नक्षत्र',
    installationPlacement: 'पूजा घर के ईशान कोण में स्थापित करें अथवा पीले डोरे में गले में पहनें।',
    energizationProcedure: 'हल्दी, केसर व चन्दन से पूजन कर १०८ बार गुरु मंत्र से अभिमंत्रित करें।',
    geometryType: 'circle_lotus',
    accentColor: '#F59E0B'
  },
  {
    id: 'shukra_yantra',
    nameHi: 'श्री शुक्र यन्त्र (ऐश्वर्य, प्रेम व आकर्षण)',
    nameEn: 'Sri Shukra Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'शुक्राचार्य (Venus)',
    associatedSigns: ['वृषभ (Taurus)', 'तुला (Libra)'],
    associatedLagnas: ['वृषभ', 'तुला', 'मकर', 'कुम्भ'],
    associatedDoshas: ['शुक्र नीचता', 'दांपत्य क्लेश', 'गुप्त रोग', 'सुख-सुविधाओं का अभाव'],
    beejMantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः ॥',
    purposeHi: 'लक्ज़री जीवन, दांपत्य प्रेम, भौतिक वैभव, वाहन सुख, कला व सौंदर्य सिद्धि हेतु।',
    benefitsHi: [
      'पति-पत्नी के मध्य आपसी प्रेम, आकर्षण और विश्वास में वृद्धि होती है।',
      'ब्रांडेड वस्तुएं, वाहन एवं सुंदर मकान के योग बनते हैं।',
      'संगीत, फैशन, सिनेमा एवं कला क्षेत्र में ख्याति मिलती है।'
    ],
    drawingPaperType: 'चमकदार श्वेत कागज',
    drawingInkColor: 'श्वेत चन्दन का लेप अथवा चांदी की स्याही (Silver/White Ink)',
    drawingInkColorHex: '#E2E8F0',
    drawingDay: 'शुक्रवार प्रातः अथवा संध्या समय',
    drawingVidhiSteps: [
      'श्वेत या रेशमी वस्त्र पहनकर आग्नेय कोण (दक्षिण-पूर्व) की ओर बैठें।',
      'श्वेत कागज पर चन्दन से शुक्र अंक चक्र बनाएं (अंक: ११, ६, १३, १२, १०, ८, ७, १४, ९)।',
      'मध्य में "ॐ शुं शुक्राय नमः" लिखें।',
      'मिश्री और श्वेत सुगंधित पुष्प अर्पित करें।'
    ],
    dailyDrawingBenefits: 'नित्य सफेद कागज पर शुक्र यन्त्र बनाने से दांपत्य विवाद समाप्त होते हैं और घर में भौतिक ऐश्वर्य व धन का आगमन तीव्र होता है।',
    dharanMetal: 'चांदी (Silver) अथवा प्लैटिनम',
    dharanDay: 'शुक्रवार, भरणी/पूर्वाफाल्गुनी/पूर्वाषाढ़ा नक्षत्र',
    installationPlacement: 'शयनकक्ष (Bedroom) अथवा पूजा घर में स्थापित करें।',
    energizationProcedure: 'इत्र व श्वेत पुष्प चढ़ाकर १०८ बार शुक्र बीज मंत्र जपें।',
    geometryType: 'star_hex',
    accentColor: '#EC4899'
  },
  {
    id: 'shani_yantra',
    nameHi: 'श्री शनि यन्त्र (साढ़ेसाती व ढैय्या शांति)',
    nameEn: 'Sri Shani Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'भगवान श्री शनिदेव (Saturn)',
    associatedSigns: ['मकर (Capricorn)', 'कुम्भ (Aquarius)'],
    associatedLagnas: ['मकर', 'कुम्भ', 'वृषभ', 'तुला'],
    associatedDoshas: ['शनि साढ़ेसाती', 'शनि ढैय्या', 'शनि महादशा', 'न्यायालय विवाद', 'दीर्घकालीन रोग'],
    beejMantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः ॥',
    purposeHi: 'शनि की साढ़ेसाती, ढैय्या, दुर्घटनाओं से रक्षा, असाध्य रोगों का शमन व न्याय में विजय हेतु।',
    benefitsHi: [
      'शनि की क्रूर दृष्टि शांत होकर वरदान में बदल जाती है।',
      'कठिन परिश्रम का पूर्ण फल मिलता है और अचानक होने वाली हानियां रुकती हैं।',
      'जोड़ों के दर्द, वायु विकार और अवसाद से मुक्ति मिलती है।'
    ],
    drawingPaperType: 'नीला अथवा सादा श्वेत कागज',
    drawingInkColor: 'नीली या काली स्याही (Dark Blue/Black Ink)',
    drawingInkColorHex: '#1E3A8A',
    drawingDay: 'शनिवार सूर्यास्त के पश्चात',
    drawingVidhiSteps: [
      'काले या नीले वस्त्र पहनकर पश्चिम दिशा की ओर मुख करके बैठें।',
      'काली/नीली स्याही से शनि अंक चक्र बनाएं (अंक: १२, ७, १४, १३, ११, ९, ८, १५, १०)।',
      'मध्य में "ॐ शं शनैश्चराय नमः" लिखें।',
      'सरसों के तेल का दीपक प्रज्वलित करें और काले तिल अर्पित करें।'
    ],
    dailyDrawingBenefits: 'साढ़ेसाती या ढैय्या से पीड़ित व्यक्ति यदि नित्य नीली स्याही से शनि यन्त्र बनाए, तो भारी कष्टों और आर्थिक संकटों से तुरंत रक्षा होती है।',
    dharanMetal: 'अष्टधातु, पंचधातु अथवा लोहे का छल्ला/पत्र',
    dharanDay: 'शनिवार, पुष्य/अनुराधा/उत्तराभाद्रपद नक्षत्र',
    installationPlacement: 'घर की पश्चिम दिशा में अथवा नीले कपड़े में लपेटकर रखें।',
    energizationProcedure: 'सरसों के तेल व काले तिल चढ़ाकर १०८ बार शनि महामंत्र या दशरथकृत शनि स्तोत्र पाठ करें।',
    geometryType: 'square_gates',
    accentColor: '#1E40AF'
  },
  {
    id: 'rahu_yantra',
    nameHi: 'श्री राहु यन्त्र (भ्रम, षड्यंत्र व भय मुक्ति)',
    nameEn: 'Sri Rahu Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'राहु देव (North Node)',
    associatedSigns: ['कन्या (Virgo)', 'मिथुन (Gemini)'],
    associatedLagnas: ['मिथुन', 'कन्या', 'वृषभ', 'तुला'],
    associatedDoshas: ['राहु महादशा', 'कालसर्प दोष', 'अचानक नुकसान', 'अज्ञात भय / भूत-बाधा भ्रम'],
    beejMantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः ॥',
    purposeHi: 'राहु की काली छाया से मुक्ति, षड्यंत्रों का नाश, सट्टा-शेयर बाजार में बुद्धि व स्थिरता हेतु।',
    benefitsHi: [
      'अचानक होने वाले धन नुकसान और अनजानी बीमारियों से रक्षा।',
      'विरोधी और शत्रु षड्यंत्र रचकर भी बाल बांका नहीं कर पाते।',
      'अति-विचार (Overthinking) और वहम की बीमारी दूर होती है।'
    ],
    drawingPaperType: 'धूमिल (Grey) अथवा श्वेत कागज',
    drawingInkColor: 'नीली या स्लेटी स्याही',
    drawingInkColorHex: '#475569',
    drawingDay: 'शनिवार अथवा बुधवार रात्रि समय',
    drawingVidhiSteps: [
      'साफ-सुथरे स्थान पर दक्षिण-पश्चिम (नैऋत्य) दिशा में बैठें।',
      'स्लेटी या नीली स्याही से राहु अंक चक्र बनाएं (अंक: १३, ८, १५, १४, १२, १०, ९, १६, ११)।',
      'मध्य में "ॐ रां राहवे नमः" अंकित करें।',
      'उड़द की दाल व काले पुष्प समर्पित करें।'
    ],
    dailyDrawingBenefits: 'राहु की दशा में प्रतिदिन इस यन्त्र को बनाने से जीवन में अचानक होने वाली दुर्घटनाएं और कानूनी संकट टल जाते हैं।',
    dharanMetal: 'सीसा (Lead), चांदी अथवा अष्टधातु',
    dharanDay: 'शनिवार, आर्द्रा/स्वाति/शतभिषा नक्षत्र',
    installationPlacement: 'पूजा घर के नैऋत्य कोण (दक्षिण-पश्चिम) में स्थापित करें।',
    energizationProcedure: 'कपूर व अगरबत्ती जलाकर १०८ बार राहु बीज मंत्र का जप करें।',
    geometryType: 'square_gates',
    accentColor: '#475569'
  },
  {
    id: 'ketu_yantra',
    nameHi: 'श्री केतु यन्त्र (अध्यात्म, मोक्ष व शत्रु विजय)',
    nameEn: 'Sri Ketu Yantra',
    category: 'grah',
    categoryLabelHi: 'नवग्रह यन्त्र',
    deityOrPlanet: 'केतु देव (South Node)',
    associatedSigns: ['धनु (Sagittarius)', 'मीन (Pisces)'],
    associatedLagnas: ['धनु', 'मीन', 'वृश्चिक'],
    associatedDoshas: ['केतु महादशा', 'चर्म रोग', 'नसों की कमजोरी', 'अलगाव / धोखे की स्थिति'],
    beejMantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः ॥',
    purposeHi: 'अध्यात्म साधना में सफलता, गूढ़ विद्या ज्ञान, चर्म रोगों से मुक्ति व शत्रु स्तम्भन हेतु।',
    benefitsHi: [
      'अदृश्य बाधाओं, तंत्र-मंत्र और बुरी नजर का तुरंत नाश।',
      'कुण्डलिनी जागरण और ध्यान में मन सहजता से टिकने लगता है।',
      'नसों, जोड़ों व रीढ़ की हड्डी के रहस्यमयी दर्दों में राहत।'
    ],
    drawingPaperType: 'श्वेत कागज',
    drawingInkColor: 'केसरिया (Saffron) अथवा मिश्रित भूरी स्याही',
    drawingInkColorHex: '#B45309',
    drawingDay: 'मंगलवार अथवा गुरुवार प्रातः',
    drawingVidhiSteps: [
      'उत्तर-पश्चिम दिशा की ओर मुख करके बैठें।',
      'केसरिया स्याही से केतु अंक चक्र बनाएं (अंक: १४, ९, १६, १५, १३, ११, १०, १७, १२)।',
      'मध्य में "ॐ कें केतवे नमः" लिखें।',
      'यन्त्र पर तिल और दुर्वा चढ़ाएं।'
    ],
    dailyDrawingBenefits: 'नित्य केतु यन्त्र बनाने से धोखा खाने का भय समाप्त होता है और आध्यात्मिक शक्तियों का तेजी से विकास होता है।',
    dharanMetal: 'चांदी, पंचधातु अथवा लहसुनिया रत्न जड़ित ताबीज',
    dharanDay: 'मंगलवार, अश्विनी/मघा/मूल नक्षत्र',
    installationPlacement: 'पूजा घर में रखें अथवा दाहिनी भुजा पर बांधें।',
    energizationProcedure: '१०८ बार केतु बीज मंत्र पढ़कर पंचोपचार पूजन करें।',
    geometryType: 'triangle_nine',
    accentColor: '#78350F'
  },

  // =========================================================================
  // 2. MAHAVIDYA & DEVI YANTRAS (महाविद्या व देवी यन्त्र)
  // =========================================================================
  {
    id: 'sri_yantra',
    nameHi: 'श्री यन्त्र (महा मेरु - समस्त यन्त्रों का सम्राट)',
    nameEn: 'Sri Yantra (King of all Yantras)',
    category: 'devi',
    categoryLabelHi: 'देवी यन्त्र (सर्वोच्च श्री चक्र)',
    deityOrPlanet: 'भगवती महात्रिपुरसुन्दरी व माँ महालक्ष्मी',
    associatedSigns: ['सर्व राशियां (All Zodiacs)'],
    associatedLagnas: ['सर्व लग्न'],
    associatedDoshas: ['दरिद्रता', 'लक्ष्मी रुष्टता', 'व्यापार मंदी', 'घर में अशांति'],
    beejMantra: 'ॐ श्रीं ह्रीं क्लीं श्रीं महालक्ष्म्यै नमः ॥ (वाग्भव कूट मंत्र)',
    gayatriMantra: 'ॐ त्रिपुरायै विद्महे भैरव्यै धीमहि तन्नो देवी प्रचोदयात् ॥',
    purposeHi: 'अखंड लक्ष्मी प्राप्ति, राजयोग, आध्यात्मिक मोक्ष, समस्त वास्तु दोषों का निवारण व ऐश्वर्य सिद्धि।',
    benefitsHi: [
      '९ अंतर्ग्रथित त्रिकोणों से ४३ दिव्य त्रिकोणों की रचना समस्त ब्रह्मांडीय ऊर्जा को आकर्षित करती है।',
      'जिस घर में श्रीयन्त्र प्राण-प्रतिष्ठित होता है, वहां कभी दरिद्रता और अकाल मृत्यु का वास नहीं होता।',
      'परिवार में परस्पर प्रेम, ऐश्वर्य और मान-सम्मान आकाश की ऊंचाइयों को छूता है।'
    ],
    drawingPaperType: 'शुद्ध भोजपत्र अथवा स्वर्ण/पीला कागज',
    drawingInkColor: 'लाल कुमकुम + केसर + गंगाजल का घोल अथवा लाल/पीली स्याही',
    drawingInkColorHex: '#DC2626',
    drawingDay: 'शुक्रवार अथवा पूर्णिमा की रात्रि',
    drawingVidhiSteps: [
      'स्नान कर श्वेत या लाल रेशमी वस्त्र धारण करें।',
      'सर्वप्रथम मध्य में बिंदु बनाएं, फिर ४ ऊर्ध्वगामी (शिव) और ५ अधोगामी (शक्ति) त्रिकोणों का सम्मिश्रण करें।',
      'बाहर ८ कमल दल और उसके बाहर १६ कमल दल बनाएं, अंत में चारों दिशाओं में भूपुर (४ द्वार) बनाएं।',
      'मध्य बिंदु पर केसरिया टीका लगाएं और "श्रीं" बीज मंत्र का १०८ बार ध्यान करें।'
    ],
    dailyDrawingBenefits: 'नित्य श्रीयन्त्र की ज्यामिति को कागज पर उकेरने और देखने (त्राटक) मात्र से मस्तिष्क के न्यूरॉन्स जाग्रत होते हैं और धन के गुप्त स्रोत खुलने लगते हैं।',
    dharanMetal: 'स्फटिक (Crystal), अष्टधातु, स्वर्ण अथवा शुद्ध चांदी',
    dharanDay: 'शुक्रवार, पुष्य अथवा रवि-पुष्य योग',
    installationPlacement: 'पूजा घर के केंद्र में पूर्व दिशा की ओर मुंह करके स्थापित करें।',
    energizationProcedure: 'श्री सूक्त एवं कनकधारा स्तोत्र के १६ पाठों द्वारा पंचामृत अभिषेक कर सिद्ध करें।',
    geometryType: 'sri_chakra',
    accentColor: '#DC2626'
  },
  {
    id: 'durga_bisa_yantra',
    nameHi: 'श्री दुर्गा बीसा यन्त्र (बीस संकट नाशक कवच)',
    nameEn: 'Sri Durga Bisa Yantra',
    category: 'devi',
    categoryLabelHi: 'देवी यन्त्र',
    deityOrPlanet: 'माँ जगदम्बा दुर्गा',
    associatedSigns: ['मेष', 'सिंह', 'वृश्चिक'],
    associatedLagnas: ['मेष', 'सिंह', 'धनु'],
    associatedDoshas: ['शत्रु बाधा', 'नजर दोष', 'व्यापार में अचानक रुकावट', 'दुर्घटना भय'],
    beejMantra: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥',
    purposeHi: 'बीस प्रकार की विपत्तियों का एक साथ नाश, अष्टसिद्धि रक्षा एवं व्यापार वृद्धि हेतु।',
    benefitsHi: [
      'कहावत है: "जिसके पास हो बीसा, उसका क्या करे जगदीशा" अर्थात् समस्त संकट स्वतः भस्म होते हैं।',
      'शत्रु, विरोधी और बुरी नजर वाले लोग सामने टिक नहीं पाते।',
      'व्यापार में ग्राहकों की निरंतर भीड़ और धन आवक बनी रहती है।'
    ],
    drawingPaperType: 'भोजपत्र अथवा लाल कागज',
    drawingInkColor: 'अनार की कलम से अष्टगंध व रक्त चन्दन',
    drawingInkColorHex: '#B91C1C',
    drawingDay: 'नवरात्रि, अष्टमी, नवमी अथवा मंगलवार/शुक्रवार',
    drawingVidhiSteps: [
      'लाल वस्त्र पहनकर पूर्व दिशा की ओर मुख करें।',
      'अनार की कलम से त्रिकोण और उसके भीतर बीसा अंक चक्र अंकित करें।',
      'मध्य में "दुं दुर्गायै नमः" लिखें।',
      'लौंग, कपूर और लाल गुड़हल का पुष्प अर्पित करें।'
    ],
    dailyDrawingBenefits: 'नित्य कागज पर दुर्गा बीसा यन्त्र बनाकर अपने पास रखने से मार्ग के सभी कांटे दूर हो जाते हैं और यात्रा व व्यापार में शत-प्रतिशत विजय मिलती है।',
    dharanMetal: 'ताम्र (तांबा), चांदी अथवा अष्टधातु',
    dharanDay: 'शुक्ल पक्ष की अष्टमी अथवा नवमी',
    installationPlacement: 'दुकान के मुख्य द्वार पर, तिजोरी में अथवा जेब/पर्स में रखें।',
    energizationProcedure: 'दुर्गा सप्तशती के सिद्ध कुंजिका स्तोत्र अथवा अर्गला स्तोत्र के २१ पाठों से सिद्ध करें।',
    geometryType: 'triangle_nine',
    accentColor: '#B91C1C'
  },
  {
    id: 'baglamukhi_yantra',
    nameHi: 'माँ बगलामुखी यन्त्र (शत्रु स्तम्भन व कोर्ट विजय)',
    nameEn: 'Maa Baglamukhi Yantra',
    category: 'devi',
    categoryLabelHi: 'दशमहाविद्या यन्त्र',
    deityOrPlanet: 'माँ पीताम्बरा बगलामुखी (ब्रह्मास्त्र विद्या)',
    associatedSigns: ['वृश्चिक', 'धनु', 'मकर'],
    associatedLagnas: ['वृश्चिक', 'मेष', 'कुम्भ'],
    associatedDoshas: ['कोर्ट-कचहरी मुकदमा', 'झूठे आरोप', 'प्रचंड गुप्त शत्रु', 'राजनीतिक षड्यंत्र'],
    beejMantra: 'ॐ ह्लीं बगलामुखि सर्वदुष्टानां वाचं मुखं पदं स्तम्भय जिह्वां कीलय बुद्धिं विनाशय ह्लीं ॐ स्वाहा ॥',
    purposeHi: 'शत्रुओं की वाणी व बुद्धि का स्तम्भन, कानूनी मुकदमों में शत-प्रतिशत विजय व सर्व संकट नाश।',
    benefitsHi: [
      'झूठे मुकदमों और पुलिसिया/प्रशासनिक विवादों में तुरंत विजय मिलती है।',
      'विरोधी सामने आते ही अपनी जुबान और बुद्धि खो बैठते हैं।',
      'प्रतियोगिता और चुनावों में विरोधी पक्ष का पूर्ण स्तम्भन होता है।'
    ],
    drawingPaperType: 'पीला कागज (हल्दी रंजित पत्र)',
    drawingInkColor: 'शुद्ध पिसी हल्दी + गोरोचन + पीले कनेर का रस (अथवा शुद्ध पीली स्याही)',
    drawingInkColorHex: '#EAB308',
    drawingDay: 'गुरुवार रात्रि अथवा बगलामुखी जयंती',
    drawingVidhiSteps: [
      'पीले वस्त्र, पीला आसन और हल्दी की माला धारण करें।',
      'पीले कागज पर हल्दी से षट्कोण (दो उलटे-सुलटे त्रिकोण) बनाएं।',
      'मध्य में शत्रु का नाम या "सर्वदुष्ट" लिखकर उसके ऊपर "ह्लीं" बीज मंत्र लिखें।',
      'पीले पुष्प और हल्दी की गांठ यन्त्र पर अर्पित करें।'
    ],
    dailyDrawingBenefits: 'जब भी कोर्ट कचहरी या किसी विरोधी के समक्ष जाना हो, उस दिन सुबह यह यन्त्र हल्दी से बनाकर जेब में रखकर जाएं; विरोधी का मुख स्तम्भित हो जाएगा।',
    dharanMetal: 'पीतल (Brass), अष्टधातु अथवा स्वर्ण',
    dharanDay: 'गुरुवार, पुष्य अथवा अनुराधा नक्षत्र',
    installationPlacement: 'पूजा घर में गुप्त रूप से रखें (इसे खुले में सबको नहीं दिखाया जाता)।',
    energizationProcedure: 'हल्दी की माला से १०८ या १००० बार बगलामुखी महामंत्र का जप करके प्राण-प्रतिष्ठा करें।',
    geometryType: 'star_hex',
    accentColor: '#FACC15'
  },
  {
    id: 'mahamrityunjaya_yantra',
    nameHi: 'श्री महामृत्युंजय यन्त्र (अकाल मृत्यु व रोग नाशक)',
    nameEn: 'Sri Mahamrityunjaya Yantra',
    category: 'devta',
    categoryLabelHi: 'देवता यन्त्र (महादेव)',
    deityOrPlanet: 'देवाधिदेव महादेव शिव',
    associatedSigns: ['सर्व राशियां'],
    associatedLagnas: ['सर्व लग्न'],
    associatedDoshas: ['अकाल मृत्यु भय', 'मारकेश दशा', 'गंभीर असाध्य रोग', 'सर्जरी भय'],
    beejMantra: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्यlineोर्मुक्षीय मामृतात् ॥',
    purposeHi: 'दीर्घायु, असाध्य रोगों का समूल नाश, अकाल मृत्यु से अभय दान व मोक्ष प्राप्ति।',
    benefitsHi: [
      'आईसीयू या गंभीर बीमारी में पड़े रोगी के सिरहाने रखने से प्राण रक्षा होती है।',
      'महामारी, दुर्घटना और अकाल मृत्यु का भय सदा के लिए समाप्त हो जाता है।',
      'मानसिक अवसाद मिटकर चेहरे पर शिव कृपा की शांति छा जाती है।'
    ],
    drawingPaperType: 'श्वेत कागज अथवा भोजपत्र',
    drawingInkColor: 'सफेद चन्दन अथवा हल्की नीली/लाल स्याही',
    drawingInkColorHex: '#0284C7',
    drawingDay: 'सोमवार प्रातः अथवा महाशिवरात्रि/प्रदोष व्रत',
    drawingVidhiSteps: [
      'स्नान कर सफेद वस्त्र पहनें और उत्तर दिशा की ओर बैठें।',
      'अष्टदल कमल बनाएं और मध्य में त्रिशूल व शिवलिंग का प्रतीक रूप बिंदु रखें।',
      'मध्य में "हौं जूं सः" महामृत्युंजय बीज मंत्र अंकित करें।',
      'यन्त्र पर बेलपत्र, भस्म व गंगाजल अर्पित करें।'
    ],
    dailyDrawingBenefits: 'रोगी व्यक्ति के नाम से नित्य चन्दन से यह यन्त्र बनाकर जल में प्रवाहित करने या गले में बांधने से असाध्य रोग भी शांत होने लगते हैं।',
    dharanMetal: 'चांदी (Silver) अथवा ताम्र (तांबा)',
    dharanDay: 'सोमवार, त्रयोदशी (प्रदोष) अथवा आर्द्रा नक्षत्र',
    installationPlacement: 'पूजा घर के ईशान कोण में अथवा रोगी के कमरे में स्थापित करें।',
    energizationProcedure: 'रुद्राक्ष की माला से महामृत्युंजय मंत्र का १०८ बार जप कर भस्म का तिलक लगाएं।',
    geometryType: 'circle_lotus',
    accentColor: '#0284C7'
  },
  {
    id: 'kuber_yantra',
    nameHi: 'श्री कुबेर यन्त्र (अथाह धन व तिजोरी वृद्धि)',
    nameEn: 'Sri Kuber Yantra',
    category: 'devta',
    categoryLabelHi: 'देवता यन्त्र',
    deityOrPlanet: 'धनाधिपति भगवान यक्षराज कुबेर',
    associatedSigns: ['वृषभ', 'तुला', 'धनु', 'मीन'],
    associatedLagnas: ['वृषभ', 'तुला', 'कर्क'],
    associatedDoshas: ['धन का न टिकना', 'फिजूलखर्ची', 'आर्थिक तंगी', 'व्यापार में घाटा'],
    beejMantra: 'ॐ यक्षाय कुबेराय वैश्रवणाय धनधान्याधिपतये धनधान्यसमृद्धिं मे देहि दापय स्वाहा ॥',
    purposeHi: 'अटके हुए धन की वापसी, तिजोरी में निरंतर धन की वृद्धि, अकूत संपत्ति व कर्ज मुक्ति।',
    benefitsHi: [
      'कमाई का एक बड़ा हिस्सा बचत और स्थायी संपत्ति में परिवर्तित होने लगता है।',
      'ऋण एवं कर्जों के जाल से व्यक्ति तेजी से बाहर निकलता है।',
      'उत्तर दिशा से धन और व्यापार के नए चमत्कारी अवसर आकर्षित होते हैं।'
    ],
    drawingPaperType: 'पीला कागज अथवा स्वर्ण पत्र',
    drawingInkColor: 'केसर, चन्दन अथवा पीली/सुनहरी स्याही',
    drawingInkColorHex: '#CA8A04',
    drawingDay: 'धनतेरस, दीपावली अथवा शुक्ल पक्ष का गुरुवार',
    drawingVidhiSteps: [
      'उत्तर दिशा (कुबेर की दिशा) की ओर मुख करके बैठें।',
      'पीले कागज पर ३x३ का कुबेर अंक चक्र बनाएं (अंक: २०, २७, २२, २१, २३, २५, २४, १९, २६ - प्रत्येक पंक्ति का योग ७२ होता है)।',
      'मध्य में "ॐ वैश्रवणाय नमः" लिखें।',
      'पीले चावल और चांदी का सिक्का यन्त्र के ऊपर रखें।'
    ],
    dailyDrawingBenefits: 'नित्य प्रातः पीले कागज पर कुबेर अंक चक्र बनाकर अपनी तिजोरी, कैश बॉक्स या दुकान के गल्ले में रखने से वहां धन की निरंतर आवक बनी रहती है।',
    dharanMetal: 'ताम्र, चांदी अथवा अष्टधातु',
    dharanDay: 'गुरुवार, धनतेरस अथवा दीपावली',
    installationPlacement: 'तिजोरी, लॉकर, कैश बॉक्स अथवा घर की उत्तर दिशा में।',
    energizationProcedure: 'कुबेर अष्टोत्तर शतनामावली अथवा १०८ बार कुबेर मंत्र जपकर धूप-दीप दिखाएं।',
    geometryType: 'diamond_nine',
    accentColor: '#EAB308'
  },
  {
    id: 'hanuman_yantra',
    nameHi: 'श्री हनुमान यन्त्र (विजय, भूत-प्रेत व भय नाशक)',
    nameEn: 'Sri Hanuman Yantra',
    category: 'devta',
    categoryLabelHi: 'देवता यन्त्र',
    deityOrPlanet: 'श्री संकटमोचन हनुमान जी',
    associatedSigns: ['मेष', 'वृश्चिक', 'सिंह'],
    associatedLagnas: ['मेष', 'वृश्चिक', 'धनु'],
    associatedDoshas: ['भूत-प्रेत बाधा', 'असुरक्षा व भय', 'शनि साढ़ेसाती', 'कार्य असफलता'],
    beejMantra: 'ॐ हं हनुमते रुद्रात्मकाय हुं फट् ॥',
    purposeHi: 'शत्रु भय, भूत-पिशाच बाधा का तुरंत नाश, शारीरिक बल, साहस व पराक्रम वृद्धि।',
    benefitsHi: [
      'रात में डरने वाले बच्चों और अज्ञात भय से ग्रसित व्यक्तियों के लिए अमोघ सुरक्षा कवच।',
      'शनि की ढैय्या और साढ़ेसाती का अशुभ प्रभाव शून्य हो जाता है।',
      'खेलकूद, सेना, पुलिस एवं साहसिक कार्यों में विजय प्राप्त होती है।'
    ],
    drawingPaperType: 'नारंगी अथवा लाल कागज',
    drawingInkColor: 'चमेली का तेल + नारंगी सिन्दूर (अथवा लाल/नारंगी स्याही)',
    drawingInkColorHex: '#EA580C',
    drawingDay: 'मंगलवार अथवा शनिवार प्रातः',
    drawingVidhiSteps: [
      'लाल वस्त्र पहनकर दक्षिण या पूर्व दिशा में बैठें।',
      'नारंगी सिन्दूर से त्रिकोण और गदा का आकार बनाएं।',
      'मध्य में "हं हनुमते नमः" लिखें।',
      'यन्त्र पर तुलसी दल और बूंदी का प्रसाद अर्पित करें।'
    ],
    dailyDrawingBenefits: 'प्रतिदिन मंगलवार को नारंगी सिन्दूर से यह यन्त्र बनाकर घर के मुख्य द्वार पर लगाने से कोई भी नकारात्मक शक्ति घर में प्रवेश नहीं कर सकती।',
    dharanMetal: 'ताम्र (तांबा) अथवा पंचधातु',
    dharanDay: 'मंगलवार, पुष्य नक्षत्र अथवा हनुमान जयंती',
    installationPlacement: 'मुख्य द्वार के ऊपर, वाहन में अथवा गले में ताबीज रूप में।',
    energizationProcedure: 'हनुमान बाहुक या बजरंग बाण के ११ पाठ करके यन्त्र को सिद्ध करें।',
    geometryType: 'triangle_nine',
    accentColor: '#EA580C'
  },
  {
    id: 'vastu_dosh_yantra',
    nameHi: 'श्री वास्तु दोष निवारण यन्त्र (घर-दुकान की नकारात्मकता नाश)',
    nameEn: 'Vastu Dosh Nivaran Yantra',
    category: 'tantrik',
    categoryLabelHi: 'तांत्रिक व समाधान यन्त्र',
    deityOrPlanet: 'वास्तु पुरुष व अष्टदिक्पाल',
    associatedSigns: ['सर्व राशियां'],
    associatedLagnas: ['सर्व लग्न'],
    associatedDoshas: ['वास्तु दोष', 'घर में आए दिन बीमारी', 'दुकान में ग्राहकी न होना', 'पारिवारिक कलह'],
    beejMantra: 'ॐ वास्तुपुरुषाय नमः ॥ ॐ नमो भगवते वास्तुपुरुषाय महाबलपराक्रमाय सच्चिदानंदाय नमः ॥',
    purposeHi: 'बिना तोड़-फोड़ के घर, फ्लैट, फैक्ट्री और दुकान के समस्त वास्तु दोषों का शमन।',
    benefitsHi: [
      'गलत दिशा में बने शौचालय, रसोई या मुख्य द्वार का दोष निष्प्रभावी होता है।',
      'घर में सकारात्मक ऊर्जा (Positive Prana) का संचार होता है।',
      'परिवार के सदस्यों के बीच हो रहे अनावश्यक झगड़े शांत होते हैं।'
    ],
    drawingPaperType: 'श्वेत कागज अथवा अष्टगंध लिप्त पत्र',
    drawingInkColor: 'लाल रोली + पीली हल्दी का मिश्रण',
    drawingInkColorHex: '#F97316',
    drawingDay: 'अमावस्या उपरांत पहला मंगलवार अथवा शनिवार',
    drawingVidhiSteps: [
      'घर के केंद्र (ब्रह्म स्थान) में बैठें।',
      'कागज पर अष्टकोण (८ कोणों वाला तारा) बनाएं।',
      'प्रत्येक कोण में आठों दिशाओं के बीज मंत्र अंकित करें।',
      'मध्य में "ॐ वास्तुपुरुषाय नमः" लिखें।'
    ],
    dailyDrawingBenefits: 'नित्य प्रातः पूजा के समय वास्तु यन्त्र को धूप-दीप दिखाने से घर की भारी नकारात्मकता और नजर दोष स्वतः नष्ट हो जाते हैं।',
    dharanMetal: 'ताम्र (तांबा) अथवा पीतल',
    dharanDay: 'मंगलवार अथवा शनिवार',
    installationPlacement: 'घर के ब्रह्मस्थान (मध्य भाग) में अथवा मुख्य प्रवेश द्वार के ऊपर अंदर की तरफ।',
    energizationProcedure: 'पंचामृत से स्नान कराकर वास्तु गायत्री मंत्र का १०८ बार पाठ करें।',
    geometryType: 'square_gates',
    accentColor: '#F97316'
  },
  {
    id: 'kalsarp_yantra',
    nameHi: 'श्री कालसर्प दोष निवारण यन्त्र (अवरोध मुक्ति)',
    nameEn: 'Kalsarp Dosh Nivaran Yantra',
    category: 'tantrik',
    categoryLabelHi: 'तांत्रिक व समाधान यन्त्र',
    deityOrPlanet: 'नाग देवता व राहु-केतु',
    associatedSigns: ['सर्व राशियां'],
    associatedLagnas: ['सर्व लग्न'],
    associatedDoshas: ['कालसर्प योग (अनंत, कुलिक, वासुकि आदि १२ प्रकार)'],
    beejMantra: 'ॐ नवकुलाय विद्महे विषदन्ताय धीमहि तन्नो सर्पः प्रचोदयात् ॥',
    purposeHi: 'कालसर्प योग के कारण जीवन में आने वाले अचानक झटकों, संघर्षों व अवरोधों का नाश।',
    benefitsHi: [
      'बार-बार बनते बनते बिगड़ने वाले काम अब आसानी से पूरे होते हैं।',
      'डरावने सपने, सांपों के सपने और रात को अचानक चौंक कर उठना बंद होता है।',
      'संतान प्राप्ति और वैवाहिक जीवन की बाधाएं समाप्त होती हैं।'
    ],
    drawingPaperType: 'श्वेत पत्र',
    drawingInkColor: 'चन्दन व काजल मिश्रित स्याही',
    drawingInkColorHex: '#334155',
    drawingDay: 'नागपंचमी अथवा किसी भी मास की पंचमी तिथि/सोमवार',
    drawingVidhiSteps: [
      'भगवान शिव के सम्मुख बैठें।',
      'कागज पर परस्पर लिपटे हुए दो सर्पों का आकार बनाएं।',
      'ऊपर त्रिशूल और नीचे शिव पंचाक्षर मंत्र "ॐ नमः शिवाय" लिखें।',
      'यन्त्र पर कच्चा दूध और काले तिल चढ़ाएं।'
    ],
    dailyDrawingBenefits: 'कालसर्प योग वाले जातक यदि नित्य इस यन्त्र के सम्मुख महामृत्युंजय मंत्र जपें तो कालसर्प दोष वरदान में बदल जाता है।',
    dharanMetal: 'चांदी (Silver) अथवा रांगा/पंचधातु',
    dharanDay: 'सोमवार, पंचमी तिथि अथवा शिवरात्रि',
    installationPlacement: 'पूजा घर में शिवलिंग के समीप स्थापित करें।',
    energizationProcedure: 'दूध-दही-शहद से अभिषेक कर नाग गायत्री का १०८ बार जप करें।',
    geometryType: 'circle_lotus',
    accentColor: '#334155'
  },
  {
    id: 'sarva_karya_siddhi_yantra',
    nameHi: 'सर्व कार्य सिद्धि यन्त्र (असंभव को संभव बनाने वाला)',
    nameEn: 'Sarva Karya Siddhi Yantra',
    category: 'daivik',
    categoryLabelHi: 'दैविक समाधान यन्त्र',
    deityOrPlanet: 'समस्त इष्ट देव व नवग्रह',
    associatedSigns: ['सर्व राशियां'],
    associatedLagnas: ['सर्व लग्न'],
    associatedDoshas: ['हर कार्य में असफलता', 'भाग्य हीनता', 'रुके हुए काम'],
    beejMantra: 'ॐ ह्रीं श्रीं क्लीं नमः ध्वः ध्वः स्वाहा ॥',
    purposeHi: 'किसी भी रुके हुए विशेष कार्य, इंटरव्यू, टेंडर, डील, या असंभव लक्ष्य को सिद्ध करना।',
    benefitsHi: [
      'जो काम वर्षों से अटका पड़ा हो, वह अप्रत्याशित रूप से पूरा होता है।',
      'व्यक्ति की आकर्षण शक्ति और प्रभावशीलता में चमत्कारी वृद्धि होती है।',
      'चारों दिशाओं से सफलता के मार्ग खुल जाते हैं।'
    ],
    drawingPaperType: 'भोजपत्र अथवा श्वेत कागज',
    drawingInkColor: 'केसर व लाल चन्दन की मिश्रित स्याही',
    drawingInkColorHex: '#E11D48',
    drawingDay: 'रवि-पुष्य योग अथवा गुरुवार प्रातःकाल',
    drawingVidhiSteps: [
      'पूर्व दिशा की ओर मुख करके बैठें।',
      'सर्कल और त्रिकोणों की विशेष कार्यसिद्धि ज्यामिति बनाएं।',
      'यन्त्र के चारों कोनों में "श्रीं", "ह्रीं", "क्लीं", "ऐं" अंकित करें।',
      'मध्य में अपनी विशेष मनोकामना स्पष्ट अक्षरों में लिखें।'
    ],
    dailyDrawingBenefits: 'जब भी किसी महत्वपूर्ण कार्य के लिए घर से निकलना हो, इस यन्त्र को प्रातः लाल स्याही से बनाकर अपने साथ ले जाएं; कार्य में सिद्धि निश्चित होती है।',
    dharanMetal: 'ताम्र (तांबा) अथवा स्वर्ण पत्र',
    dharanDay: 'रविवार अथवा गुरुवार',
    installationPlacement: 'कार्यस्थल के मुख्य पटल पर अथवा डायरी/पर्स में रखें।',
    energizationProcedure: '१०८ बार सर्व कार्य सिद्धि मंत्र का जप कर यन्त्र पर इत्र लगाएं।',
    geometryType: 'sri_chakra',
    accentColor: '#E11D48'
  }
];

const normalizeRashiToken = (val?: string): string =>
  (val || '').split('(')[0].trim().replace(/कुम्भ/g, 'कुंभ');

export function getYantrasForKundali(
  lagnaSign?: string,
  moonSign?: string,
  doshas?: string[],
  activeDashaPlanet?: string,
  naamRashi?: string
): SacredYantraItem[] {
  const normalizedLagna = normalizeRashiToken(lagnaSign);
  const normalizedMoon = normalizeRashiToken(moonSign);
  const normalizedNaam = normalizeRashiToken(naamRashi);
  const joinedDoshas = (doshas || []).join(' ');
  const dasha = (activeDashaPlanet || '').trim();

  const matched: SacredYantraItem[] = [];
  const addById = (id: string) => {
    if (matched.length >= 4 || matched.some((m) => m.id === id)) return;
    const found = SACRED_YANTRAS_COLLECTION.find((y) => y.id === id);
    if (found) matched.push(found);
  };

  // 1. Dosh Based Priority (only if actually present in this user's Kundali)
  if (joinedDoshas.includes('मांगलिक') || joinedDoshas.includes('मंगल')) addById('mangal_yantra');
  if (joinedDoshas.includes('कालसर्प')) addById('kalsarp_yantra');
  if (joinedDoshas.includes('साढ़ेसाती') || joinedDoshas.includes('ढैय्या')) addById('shani_yantra');
  if (joinedDoshas.includes('गुरु चांडाल') || joinedDoshas.includes('राहु')) addById('rahu_yantra');
  if (joinedDoshas.includes('पितृ')) addById('surya_yantra');

  // 2. Active Mahadasha Planet Yantra
  const dashaYantraMap: Record<string, string> = {
    'सूर्य': 'surya_yantra',
    'चन्द्रमा': 'chandra_yantra',
    'चन्द्र': 'chandra_yantra',
    'चंद्र': 'chandra_yantra',
    'चंद्रमा': 'chandra_yantra',
    'मंगल': 'mangal_yantra',
    'बुध': 'budh_yantra',
    'गुरु': 'guru_yantra',
    'बृहस्पति': 'guru_yantra',
    'शुक्र': 'shukra_yantra',
    'शनि': 'shani_yantra',
    'राहु': 'rahu_yantra',
    'केतु': 'ketu_yantra',
  };
  if (dasha && dashaYantraMap[dasha]) {
    addById(dashaYantraMap[dasha]);
  }

  // 3. Lagna / Moon Sign / Naam Rashi based (normalized without parentheses & कुम्भ->कुंभ)
  for (const y of SACRED_YANTRAS_COLLECTION) {
    if (matched.length >= 3) break;
    if (matched.some((m) => m.id === y.id)) continue;

    const matchesLagna = y.associatedLagnas.some((l) => {
      const nl = normalizeRashiToken(l);
      return nl && (normalizedLagna === nl || normalizedLagna.includes(nl));
    });
    const matchesSign = y.associatedSigns.some((s) => {
      const ns = normalizeRashiToken(s);
      return ns && (normalizedMoon === ns || normalizedNaam === ns || normalizedMoon.includes(ns) || normalizedNaam.includes(ns));
    });

    if (matchesLagna || matchesSign) {
      matched.push(y);
    }
  }

  // Fallback defaults if none matched
  if (matched.length === 0) {
    addById('sri_yantra');
    addById('surya_yantra');
  }

  return matched.slice(0, 3);
}
