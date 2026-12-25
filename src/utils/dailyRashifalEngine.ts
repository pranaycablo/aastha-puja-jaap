/**
 * DAILY NEWSPAPER-STYLE RASHIFAL ENGINE (आज का राशिफल)
 *
 * Computes concise, engaging, date-sensitive daily predictions using:
 *  - Real classical Chandra Gochar (Moon transit house 1–12 relative to user's Rashi)
 *  - Today's weekday lord (Vaar) & real date variation
 *  - Zero heavy Kundali jargon (no Mahadasha/Lagna dump) — clean like a daily newspaper column.
 */

import { UserProfile } from '../types';
import { generateOfflineKundali } from './kundaliEngine';

export interface DailyNewspaperRashifal {
  dateKey: string;
  rashiNum: number;
  rashiNameHi: string;
  rashiNameEn: string;
  transitHouse: number;
  transitLabelHi: string;
  transitLabelEn: string;
  ratingStars: number; // 3 to 5
  scorePercent: number; // 65 to 96
  headlineHi: string;
  headlineEn: string;
  summaryHi: string;
  summaryEn: string;
  careerHi: string;
  careerEn: string;
  financeHi: string;
  financeEn: string;
  familyLoveHi: string;
  familyLoveEn: string;
  healthHi: string;
  healthEn: string;
  remedyHi: string;
  remedyEn: string;
}

const RASHI_NAMES: Record<number, { hi: string; en: string; lordHi: string; lordEn: string }> = {
  1: { hi: 'मेष', en: 'Aries', lordHi: 'मंगल', lordEn: 'Mars' },
  2: { hi: 'वृषभ', en: 'Taurus', lordHi: 'शुक्र', lordEn: 'Venus' },
  3: { hi: 'मिथुन', en: 'Gemini', lordHi: 'बुध', lordEn: 'Mercury' },
  4: { hi: 'कर्क', en: 'Cancer', lordHi: 'चन्द्र', lordEn: 'Moon' },
  5: { hi: 'सिंह', en: 'Leo', lordHi: 'सूर्य', lordEn: 'Sun' },
  6: { hi: 'कन्या', en: 'Virgo', lordHi: 'बुध', lordEn: 'Mercury' },
  7: { hi: 'तुला', en: 'Libra', lordHi: 'शुक्र', lordEn: 'Venus' },
  8: { hi: 'वृश्चिक', en: 'Scorpio', lordHi: 'मंगल', lordEn: 'Mars' },
  9: { hi: 'धनु', en: 'Sagittarius', lordHi: 'गुरु', lordEn: 'Jupiter' },
  10: { hi: 'मकर', en: 'Capricorn', lordHi: 'शनि', lordEn: 'Saturn' },
  11: { hi: 'कुम्भ', en: 'Aquarius', lordHi: 'शनि', lordEn: 'Saturn' },
  12: { hi: 'मीन', en: 'Pisces', lordHi: 'गुरु', lordEn: 'Jupiter' }
};

interface HouseTemplate {
  labelHi: string;
  labelEn: string;
  baseScore: number;
  headlineHi: string;
  headlineEn: string;
  summaryHi: string[];
  summaryEn: string[];
  careerHi: string;
  careerEn: string;
  financeHi: string;
  financeEn: string;
  familyLoveHi: string;
  familyLoveEn: string;
  healthHi: string;
  healthEn: string;
}

const GOCHAR_HOUSE_TEMPLATES: Record<number, HouseTemplate> = {
  1: {
    labelHi: '1ला भाव (तन व आत्मबल)',
    labelEn: '1st House (Self & Energy)',
    baseScore: 86,
    headlineHi: 'आत्मविश्वास से भरा दिन — नई शुरुआत के लिए उत्तम अवसर',
    headlineEn: 'Confident Day — Great Moment for a Fresh Start',
    summaryHi: [
      'आज आपका आत्मबल व सकारात्मक सोच आपको आगे बढ़ाएगी। अधूरे काम फिर से गति पकड़ेंगे और लोग आपकी बात को महत्व देंगे।',
      'मन में उत्साह रहेगा। अपनी प्राथमिकता तय करके दिन की शुरुआत करें, छोटे प्रयास भी अच्छा परिणाम देंगे।'
    ],
    summaryEn: [
      'Your confidence and clear thinking will guide the day well. Pending tasks gain momentum and people value your perspective.',
      'Start the day with one clear priority — steady effort will bring gratifying results.'
    ],
    careerHi: 'नेतृत्व व नए प्रस्तावों के लिए अच्छा समय है। वरिष्ठों का सहयोग मिलेगा।',
    careerEn: 'Good time to take initiative or present new ideas; seniors stay supportive.',
    financeHi: 'आर्थिक स्थिति संतुलित रहेगी। अनावश्यक दिखावे वाले खर्च से बचें।',
    financeEn: 'Finances stay steady; avoid impulsive or show-off spending.',
    familyLoveHi: 'परिवार में खुशी का माहौल रहेगा। जीवनसाथी के साथ समय बिताएँ।',
    familyLoveEn: 'Warm atmosphere at home; spend quality time with loved ones.',
    healthHi: 'ऊर्जा अच्छी रहेगी। सुबह हल्का व्यायाम और पर्याप्त पानी लाभ देगा।',
    healthEn: 'Energy feels strong; morning stretch and hydration keep you fresh.'
  },
  2: {
    labelHi: '2रा भाव (धन व कुटुम्ब)',
    labelEn: '2nd House (Wealth & Family)',
    baseScore: 84,
    headlineHi: 'वाणी में मिठास से बनेगा काम — धन संचय के संकेत',
    headlineEn: 'Sweet Speech Opens Doors — Positive Savings Flow',
    summaryHi: [
      'आज आपकी मधुर वाणी और समझदारी से रुके हुए काम आसानी से पूरे होंगे। परिवार व आर्थिक मामलों में सुखद समाचार मिल सकता है।',
      'बचत और परिवार के भविष्य की योजना बनाने के लिए आज का दिन बहुत अनुकूल है।'
    ],
    summaryEn: [
      'Calm, thoughtful communication helps resolve pending matters smoothly. Pleasant news may arrive on family or money fronts.',
      'A strong day for budgeting, saving, and planning ahead with family.'
    ],
    careerHi: 'मीटिंग, इंटरव्यू व ग्राहकों से बातचीत में सफलता मिलेगी।',
    careerEn: 'Meetings, interviews, and client conversations go smoothly.',
    financeHi: 'अटका धन मिलने या अतिरिक्त आय का योग बन सकता है।',
    financeEn: 'Pending payments or small extra gains look promising.',
    familyLoveHi: 'परिजनों से सहयोग मिलेगा; कड़वे शब्दों से दूरी रखें।',
    familyLoveEn: 'Family supports you warmly; keep speech gentle.',
    healthHi: 'खानपान संतुलित रखें। बहुत ठंडा या तला भोजन न करें।',
    healthEn: 'Eat light and balanced meals; avoid overly cold or fried food.'
  },
  3: {
    labelHi: '3रा भाव (पराक्रम व संवाद)',
    labelEn: '3rd House (Courage & Effort)',
    baseScore: 88,
    headlineHi: 'मेहनत रंग लाएगी — छोटी यात्रा व नए संपर्क लाभकारी',
    headlineEn: 'Effort Pays Off — Short Trips & Contacts Help',
    summaryHi: [
      'आज आपके साहस और लगन से कठिन काम भी आसान हो जाएँगे। भाई-बहनों व मित्रों का पूरा साथ मिलेगा।',
      'नए संदेश, फ़ोन कॉल या संपर्क आपके आने वाले दिनों के लिए नया रास्ता खोल सकते हैं।'
    ],
    summaryEn: [
      'Courage and persistence help turn tough tasks into quick wins. Friends and siblings lend solid support.',
      'A timely call, message, or introduction may open fresh opportunities.'
    ],
    careerHi: 'बिक्री, संचार, लेखन और तकनीकी कार्यों में तेजी आएगी।',
    careerEn: 'Great day for sales, communication, writing, and technical work.',
    financeHi: 'परिश्रम के अनुरूप लाभ होगा। निवेश से पहले पूरी जाँच करें।',
    financeEn: 'Gains match your effort; review details before investing.',
    familyLoveHi: 'मित्रों व भाई-बहनों से बातचीत मन प्रसन्न करेगी।',
    familyLoveEn: 'Catching up with siblings or close friends lifts your mood.',
    healthHi: 'तनाव दूर रखने के लिए शाम को थोड़ी देर टहलें।',
    healthEn: 'An evening walk clears the mind and relaxes shoulders.'
  },
  4: {
    labelHi: '4था भाव (सुख व गृह)',
    labelEn: '4th House (Home & Peace)',
    baseScore: 76,
    headlineHi: 'शांति व धैर्य रखें — घर-परिवार पर ध्यान देने का दिन',
    headlineEn: 'Stay Calm & Steady — Focus on Home and Comfort',
    summaryHi: [
      'आज काम की भागदौड़ के बीच मन को शांत रखना ज़रूरी है। जल्दबाजी में कोई बड़ा फैसला न लें और परिवार के साथ संतुलन रखें।',
      'घर की साफ़-सफ़ाई, माता का आशीर्वाद और सात्विक भोजन आज आपका मन प्रसन्न रखेंगे।'
    ],
    summaryEn: [
      'Keep pace calm amid busy duties and avoid rushing big decisions. Balance work with quiet home time.',
      'Tidying your space, elders’ blessings, and wholesome food bring peace.'
    ],
    careerHi: 'दफ़्तर में बहस से बचें और अपने काम पर फोकस रखें।',
    careerEn: 'Avoid workplace arguments; stay focused on core deliverables.',
    financeHi: 'घर या वाहन से जुड़े छोटे खर्च बढ़ सकते हैं — बजट बनाए रखें।',
    financeEn: 'Minor home or vehicle expenses may arise; stick to your budget.',
    familyLoveHi: 'माता-पिता की सेहत व भावनाओं का ख्याल रखें।',
    familyLoveEn: 'Check in on parents and listen patiently to loved ones.',
    healthHi: 'नींद पूरी लें और अनावश्यक चिंता से मन को बचाएँ।',
    healthEn: 'Prioritize restful sleep and avoid overthinking.'
  },
  5: {
    labelHi: '5वाँ भाव (बुद्धि व रचनात्मकता)',
    labelEn: '5th House (Creativity & Wisdom)',
    baseScore: 90,
    headlineHi: 'रचनात्मक विचारों की चमक — पढ़ाई व संतान पक्ष से खुशी',
    headlineEn: 'Bright Ideas Shine — Joy in Learning & Loved Ones',
    summaryHi: [
      'आज आपकी सोच और समझदारी की सराहना होगी। विद्यार्थियों, कलाकारों और नई योजनाएँ बनाने वालों के लिए बहुत शुभ दिन है।',
      'मन में खुशी और उत्साह रहेगा; किसी अच्छी खबर से दिन यादगार बन सकता है।'
    ],
    summaryEn: [
      'Your creativity and smart judgment win appreciation today. Excellent for students, creators, and planners.',
      'Expect upbeat energy and possibly joyful news from loved ones.'
    ],
    careerHi: 'नए आइडिया साझा करें — सहकर्मियों व बॉस से सराहना मिलेगी।',
    careerEn: 'Share fresh proposals; colleagues and leaders respond positively.',
    financeHi: 'सोच-समझकर किए गए प्रयास लाभ देंगे; जल्दबाजी वाले जोखिम से बचें।',
    financeEn: 'Measured choices bring returns; steer clear of risky shortcuts.',
    familyLoveHi: 'प्रेम संबंधों में मिठास बढ़ेगी और बच्चों से सुख मिलेगा।',
    familyLoveEn: 'Romance feels warmer; joyful moments with children or family.',
    healthHi: 'मन प्रसन्न रहेगा। हल्का भोजन और गहरी श्वास लाभकारी है।',
    healthEn: 'Mood stays light; mindful breathing keeps focus sharp.'
  },
  6: {
    labelHi: '6ठा भाव (विजय व अनुशासन)',
    labelEn: '6th House (Victory & Routine)',
    baseScore: 87,
    headlineHi: 'रुके काम बनेंगे — विरोधियों पर जीत और बेहतर अनुशासन',
    headlineEn: 'Obstacles Clear — Progress Through Discipline',
    summaryHi: [
      'आज आपकी मेहनत और अनुशासन से पुराने अटके काम सुलझ जाएँगे। किसी विवाद या उलझन में आपका पक्ष मजबूत रहेगा।',
      'दिनचर्या को व्यवस्थित रखने से शाम तक खुद को काफी हल्का और संतुष्ट महसूस करेंगे।'
    ],
    summaryEn: [
      'Consistent discipline helps clear nagging bottlenecks today. Ongoing disputes tilt in your favor.',
      'Keeping a tidy schedule leaves you accomplished by evening.'
    ],
    careerHi: 'प्रतियोगी परीक्षा, इंटरव्यू और कठिन लक्ष्यों में सफलता मिलेगी।',
    careerEn: 'Strong day for exams, tough deadlines, and competitive goals.',
    financeHi: 'पुराने कर्ज़ या बिल निपटाने के लिए अच्छा दिन है।',
    financeEn: 'Ideal day to settle pending bills or organize debts.',
    familyLoveHi: 'छोटी बातों को बड़ा न बनाएँ, संयम से रिश्ते मजबूत रहेंगे।',
    familyLoveEn: 'Skip minor disagreements; patience protects harmony.',
    healthHi: 'पाचन का ध्यान रखें; गुनगुना पानी और नियमित भोजन करें।',
    healthEn: 'Support digestion with warm water and timely meals.'
  },
  7: {
    labelHi: '7वाँ भाव (साझेदारी व दाम्पत्य)',
    labelEn: '7th House (Partnerships & Love)',
    baseScore: 85,
    headlineHi: 'रिश्तों में अपनापन — साझेदारी के कामों में सफलता',
    headlineEn: 'Warm Partnerships — Cooperation Brings Success',
    summaryHi: [
      'आज जीवनसाथी या व्यापारिक साझेदार के साथ तालमेल बहुत अच्छा रहेगा। मिलकर किए गए काम जल्दी पूरे होंगे।',
      'सामाजिक मान-सम्मान बढ़ेगा और किसी शुभ अवसर में शामिल होने का मौका मिल सकता है।'
    ],
    summaryEn: [
      'Harmony with your spouse or business partner boosts outcomes. Teamwork moves faster than solo effort.',
      'Social goodwill grows; a pleasant gathering or meeting may brighten the day.'
    ],
    careerHi: 'टीमवर्क और नई साझेदारी की बातचीत के लिए अनुकूल दिन है।',
    careerEn: 'Favorable for teamwork, collaborations, and new partnerships.',
    financeHi: 'संयुक्त निर्णयों से आर्थिक स्थिरता व लाभ होगा।',
    financeEn: 'Shared planning strengthens financial stability.',
    familyLoveHi: 'दाम्पत्य जीवन में मधुरता और आपसी समझ बढ़ेगी।',
    familyLoveEn: 'Mutual understanding and warmth deepen in close relationships.',
    healthHi: 'मानसिक शांति अच्छी रहेगी; पर्याप्त विश्राम लें।',
    healthEn: 'Balanced spirits; keep time for light relaxation.'
  },
  8: {
    labelHi: '8वाँ भाव (सतर्कता व धैर्य)',
    labelEn: '8th House (Caution & Reflection)',
    baseScore: 72,
    headlineHi: 'धीमी गति से चलें — जोखिम व जल्दबाजी से बचें',
    headlineEn: 'Take It Slow — Avoid Risk & Hasty Choices',
    summaryHi: [
      'आज बड़े या जोखिम भरे फैसलों को टाल देना ही बुद्धिमानी होगी। शांति, धैर्य और अपने काम से काम रखना आपको हर उलझन से बचाएगा।',
      'आत्मचिंतन, मंत्र जाप और बड़ों की सलाह से आज मन शांत व सुरक्षित रहेगा।'
    ],
    summaryEn: [
      'Postpone high-risk moves today. Calm patience and focusing on routine tasks keep everything smooth.',
      'Quiet reflection, prayer, and elders’ advice offer great stability.'
    ],
    careerHi: 'दस्तावेज़ ध्यान से पढ़ें और अनावश्यक विवाद से दूर रहें।',
    careerEn: 'Double-check paperwork and steer clear of office friction.',
    financeHi: 'किसी को बड़ा उधार देने या नया जोखिम लेने से बचें।',
    financeEn: 'Avoid lending large sums or taking speculative risks.',
    familyLoveHi: 'भावनाओं में बहकर प्रतिक्रिया न दें; शांत संवाद रखें।',
    familyLoveEn: 'Pause before reacting emotionally; gentle talk helps.',
    healthHi: 'वाहन सावधानी से चलाएँ और थकान से बचें।',
    healthEn: 'Drive carefully and avoid overexertion.'
  },
  9: {
    labelHi: '9वाँ भाव (भाग्य व धर्म)',
    labelEn: '9th House (Luck & Blessings)',
    baseScore: 93,
    headlineHi: 'भाग्य का साथ — बड़ों के आशीर्वाद से बनेंगे बिगड़े काम',
    headlineEn: 'Fortune Favors You — Elders’ Blessings Bring Ease',
    summaryHi: [
      'आज किस्मत आपका पूरा साथ दे रही है। लंबे समय से रुका कोई काम अचानक बन सकता है और मन में गहरी शांति रहेगी।',
      'धार्मिक कार्यों, दान और गुरुजन/बड़ों के आशीर्वाद से सकारात्मक ऊर्जा कई गुना बढ़ेगी।'
    ],
    summaryEn: [
      'Fortune supports you strongly today. A long-delayed matter may move forward unexpectedly.',
      'Gratitude, charity, and elders’ blessings amplify your positive momentum.'
    ],
    careerHi: 'उच्च शिक्षा, लंबी यात्रा या पदोन्नति से जुड़े काम अनुकूल रहेंगे।',
    careerEn: 'Great for learning, career growth, travel, or mentoring.',
    financeHi: 'नए अवसर व शुभ समाचार से आर्थिक आत्मविश्वास बढ़ेगा।',
    financeEn: 'Promising news or opportunities boost financial confidence.',
    familyLoveHi: 'परिवार में आध्यात्मिक व प्रसन्नता भरा माहौल रहेगा।',
    familyLoveEn: 'Uplifting, peaceful energy spreads across the household.',
    healthHi: 'मन व तन दोनों हल्के व ऊर्जावान महसूस करेंगे।',
    healthEn: 'Both mind and body feel energized and calm.'
  },
  10: {
    labelHi: '10वाँ भाव (कर्म व प्रतिष्ठा)',
    labelEn: '10th House (Career & Status)',
    baseScore: 92,
    headlineHi: 'कार्यक्षेत्र में सम्मान — मेहनत का बड़ा फल मिलने का दिन',
    headlineEn: 'Career Recognition — Hard Work Gets Noticed',
    summaryHi: [
      'आज कामकाज में आपकी पकड़ और जिम्मेदारी की खूब तारीफ होगी। नई ज़िम्मेदारी या आगे बढ़ने का अवसर मिल सकता है।',
      'समय का सही प्रबंधन करें — आज की गई मेहनत आने वाले हफ्तों में बड़ा लाभ देगी।'
    ],
    summaryEn: [
      'Your dedication stands out professionally today. New responsibility or recognition may come your way.',
      'Manage time well — effort invested today pays off in the weeks ahead.'
    ],
    careerHi: 'बॉस/अधिकारियों का पूरा समर्थन व मान-सम्मान बढ़ेगा।',
    careerEn: 'Strong backing from seniors and elevated respect at work.',
    financeHi: 'व्यापार व नौकरी से आय बढ़ने के शुभ संकेत हैं।',
    financeEn: 'Steady business or salary momentum looks encouraging.',
    familyLoveHi: 'काम के साथ शाम को परिवार को भी समय ज़रूर दें।',
    familyLoveEn: 'Save some unrushed evening time for family.',
    healthHi: 'काम के बीच छोटे ब्रेक लें और आँखों को आराम दें।',
    healthEn: 'Take short breaks between tasks to rest your eyes.'
  },
  11: {
    labelHi: '11वाँ भाव (लाभ व इच्छापूर्ति)',
    labelEn: '11th House (Gains & Wishes)',
    baseScore: 95,
    headlineHi: 'लाभकारी दिन — मित्रों के सहयोग से पूरे होंगे मनोवांछित काम',
    headlineEn: 'Rewarding Day — Gains & Support Flow Your Way',
    summaryHi: [
      'आज दिनभर शुभ संकेत बने रहेंगे। आर्थिक लाभ, शुभ समाचार या किसी पुराने मित्र से मुलाकात मन खुश कर देगी।',
      'लंबे समय से सोची गई योजना पर कदम बढ़ाने का यह बेहतरीन समय है।'
    ],
    summaryEn: [
      'Today brings strong positivity. Financial gains, welcome news, or reconnecting with a friend brighten your day.',
      'An ideal moment to take a concrete step on a long-held goal.'
    ],
    careerHi: 'नेटवर्किंग व पुराने संपर्कों से शानदार अवसर मिलेंगे।',
    careerEn: 'Networking and past contacts open exciting doors.',
    financeHi: 'आय में वृद्धि व अच्छे लाभ के प्रबल योग हैं।',
    financeEn: 'Strong potential for extra income or rewarding outcomes.',
    familyLoveHi: 'सामाजिक व पारिवारिक मेलजोल से खुशियाँ बढ़ेंगी।',
    familyLoveEn: 'Joyful conversations with loved ones and friends.',
    healthHi: 'उत्साह व स्फूर्ति पूरे दिन बनी रहेगी।',
    healthEn: 'High enthusiasm and steady vitality all day.'
  },
  12: {
    labelHi: '12वाँ भाव (विश्राम व संयम)',
    labelEn: '12th House (Rest & Mindful Spend)',
    baseScore: 74,
    headlineHi: 'खर्च पर नियंत्रण रखें — मन को शांत और तरोताजा करने का दिन',
    headlineEn: 'Watch Expenses — Unwind and Recharge Quietly',
    summaryHi: [
      'आज भागदौड़ कम रखें और खर्चों पर ध्यान दें। बहुत ज़रूरी न हो तो बड़े सौदे या महँगी खरीदारी कल के लिए टाल दें।',
      'ध्यान, दान और शांत संगीत से मानसिक थकान दूर होगी और नई ऊर्जा मिलेगी।'
    ],
    summaryEn: [
      'Keep pace gentle and monitor spending closely. Delay non-essential big purchases if possible.',
      'Meditation, small charity, and quiet rest recharge your energy.'
    ],
    careerHi: 'योजना बनाने व अधूरे काम निपटाने के लिए शांत दिन है।',
    careerEn: 'Good day for quiet planning and wrapping up loose ends.',
    financeHi: 'अचानक छोटे खर्च हो सकते हैं — ऑनलाइन शॉपिंग में संयम रखें।',
    financeEn: 'Unexpected small expenses possible; skip impulse buys.',
    familyLoveHi: 'गलतफ़हमी से बचने के लिए खुलकर और शांत भाव से बात करें।',
    familyLoveEn: 'Speak clearly and gently to prevent misunderstandings.',
    healthHi: 'आँखों और नींद का पूरा ख्याल रखें; रात को जल्दी सोएँ।',
    healthEn: 'Protect your sleep schedule and rest your eyes early.'
  }
};

const WEEKDAY_REMEDIES: Record<number, { hi: string; en: string }> = {
  0: { hi: 'सुबह तांबे के लोटे से सूर्य देव को जल अर्पित करें।', en: 'Offer morning water to the Sun in a copper vessel.' },
  1: { hi: 'शिवलिंग पर जल चढ़ाएँ व 11 बार "ॐ नमः शिवाय" जपें।', en: 'Offer water to Lord Shiva and chant "Om Namah Shivaya" 11 times.' },
  2: { hi: 'हनुमान चालीसा का पाठ करें या गुड़-चना अर्पित करें।', en: 'Recite Hanuman Chalisa or offer jaggery and roasted gram.' },
  3: { hi: 'श्री गणेश को दूर्वा अर्पित करें व हरी वस्तु का दान करें।', en: 'Offer durva grass to Lord Ganesha or share something green.' },
  4: { hi: 'केसर/हल्दी का तिलक लगाएँ व बड़ों का आशीर्वाद लें।', en: 'Apply a mild turmeric tilak and seek elders’ blessings.' },
  5: { hi: 'माँ लक्ष्मी को सफेद पुष्प या मिश्री अर्पित करें।', en: 'Offer white flowers or sweet mishri to Goddess Lakshmi.' },
  6: { hi: 'शाम को पीपल के नीचे या घर में सरसों तेल का दीपक जलाएँ।', en: 'Light a gentle sesame/mustard oil diya in the evening.' }
};

function getTodayMoonRashiNumber(now: Date): number {
  try {
    const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    const dob = `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, '0')}-${String(ist.getUTCDate()).padStart(2, '0')}`;
    const tob = `${String(ist.getUTCHours()).padStart(2, '0')}:${String(ist.getUTCMinutes()).padStart(2, '0')}`;
    const chart = generateOfflineKundali('Transit', dob, tob, 'New Delhi');
    return resolveRashiNumFromHindiName(chart.moonSign);
  } catch {
    const daysSinceRef = Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 86400000);
    return ((((Math.floor(daysSinceRef / 2.25) + 2) % 12) + 12) % 12) + 1;
  }
}

export function getTodayNewspaperRashifal(
  userRashiNum: number,
  now: Date = new Date()
): DailyNewspaperRashifal {
  const safeRashi = userRashiNum >= 1 && userRashiNum <= 12 ? Math.floor(userRashiNum) : 1;
  const rashiInfo = RASHI_NAMES[safeRashi];
  const moonRashiNum = getTodayMoonRashiNumber(now);

  // Classical Chandra Gochar house (1..12) counted from user's Moon Sign
  const transitHouse = (((moonRashiNum - safeRashi) % 12) + 12) % 12 + 1;
  const tpl = GOCHAR_HOUSE_TEMPLATES[transitHouse] || GOCHAR_HOUSE_TEMPLATES[1];

  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffsetMs);
  const dateKey = `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, '0')}-${String(ist.getUTCDate()).padStart(2, '0')}`;
  const dayOfYear = ist.getUTCDate() + ist.getUTCMonth() * 31;
  const weekdayIdx = ist.getUTCDay();

  const summaryIdx = (dayOfYear + safeRashi) % tpl.summaryHi.length;
  const scoreJitter = ((dayOfYear + safeRashi * 3) % 5) - 2;
  const scorePercent = Math.max(66, Math.min(96, tpl.baseScore + scoreJitter));
  const ratingStars = scorePercent >= 90 ? 5 : scorePercent >= 80 ? 4 : 3;

  const remedy = WEEKDAY_REMEDIES[weekdayIdx] || WEEKDAY_REMEDIES[0];

  return {
    dateKey,
    rashiNum: safeRashi,
    rashiNameHi: rashiInfo.hi,
    rashiNameEn: rashiInfo.en,
    transitHouse,
    transitLabelHi: tpl.labelHi,
    transitLabelEn: tpl.labelEn,
    ratingStars,
    scorePercent,
    headlineHi: tpl.headlineHi,
    headlineEn: tpl.headlineEn,
    summaryHi: tpl.summaryHi[summaryIdx],
    summaryEn: tpl.summaryEn[summaryIdx],
    careerHi: tpl.careerHi,
    careerEn: tpl.careerEn,
    financeHi: tpl.financeHi,
    financeEn: tpl.financeEn,
    familyLoveHi: tpl.familyLoveHi,
    familyLoveEn: tpl.familyLoveEn,
    healthHi: tpl.healthHi,
    healthEn: tpl.healthEn,
    remedyHi: remedy.hi,
    remedyEn: remedy.en
  };
}

export function resolveRashiNumFromHindiName(rashiNameHi?: string): number {
  if (!rashiNameHi) return 1;
  const first = rashiNameHi.split('(')[0].trim().replace(/कुंभ/g, 'कुम्भ');
  const lower = rashiNameHi.toLowerCase();
  const entry = Object.entries(RASHI_NAMES).find(
    ([, v]) => first.includes(v.hi) || lower.includes(v.en.toLowerCase())
  );
  return entry ? Number(entry[0]) : 1;
}

export function getUserMorningRashifal(profile: UserProfile): DailyNewspaperRashifal {
  const now = new Date();
  try {
    if (profile.dob && profile.dob.trim().length > 0) {
      const birthPlace = (profile.birthPlace || profile.address || 'New Delhi').trim();
      const birthTime = (profile.birthTime || '12:00').trim();
      const chart = generateOfflineKundali(profile.name || 'Devotee', profile.dob.trim(), birthTime, birthPlace);
      return getTodayNewspaperRashifal(resolveRashiNumFromHindiName(chart.moonSign), now);
    }
    return getTodayNewspaperRashifal(getTodayMoonRashiNumber(now), now);
  } catch {
    return getTodayNewspaperRashifal(1, now);
  }
}
