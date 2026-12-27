import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  getActiveRashiLuck,
  getDailyMicroSankalp,
  getDailyMoodScores,
  getIstEpochDay
} from '../utils/premiumRashifalBrain';

interface StructuredRashifalCardsProps {
  hasUserDetails: boolean;
  onOpenProfileSetup?: () => void;
  userName?: string;
  displayRashi: string;
  rashiNum: number;
  displayDate: string;
  weekdayNameHi: string;
  weekdayNameEn: string;
  displayShortColor: string;
  luckyNumber: number;
  luckyColorHex: string;
  defaultMoolank: number;
  dailyActionHi: string;
}

interface BilingualLine {
  hi: string;
  en: string;
}

const RASHI_INITIALS_HI: Record<number, string> = {
  1: 'चू, चे, चो, ला, ली, लू, ले, लो, अ',
  2: 'ई, ऊ, ए, ओ, वा, वी, वू, वे, वो',
  3: 'का, की, कू, घ, ङ, छ, के, को, हा',
  4: 'ही, हू, हे, हो, डा, डी, डू, डे, डो',
  5: 'मा, मी, मू, मे, मो, टा, टी, टू, टे',
  6: 'प, ठ, ण, ट, टो, पा, पी, पू, ष, पे, पो',
  7: 'रा, री, रू, रे, रो, ता, ती, तू, ते',
  8: 'तो, ना, नी, नू, ने, नो, या, यी, यू',
  9: 'ये, यो, भा, भी, भू, धा, फा, ढा, भे',
  10: 'भो, जा, जी, खी, खू, खे, खो, गा, गी',
  11: 'गू, गे, गो, सा, सी, सू, से, सो, दा',
  12: 'दी, दू, थ, झ, ञ, दे, दो, चा, ची'
};

// Independent 12-entry pools per category -> 12^5 = 248,832 unique combinations!
// No single category repeats for the same Rashi for at least 12 consecutive days.
const POSITIVE_POOL: BilingualLine[] = [
  { hi: 'कई तरह के कामों में व्यस्त रहेंगे। हर परिस्थिति में तालमेल बनाकर रखने में सफल होंगे। किसी करीबी की मदद करने से मन को खुशी मिलेगी।', en: 'You will stay busy with varied tasks and handle situations smoothly. Helping a close friend brings genuine joy.' },
  { hi: 'आज आत्मविश्वास बढ़ा हुआ रहेगा। लंबे समय से रुके काम गति पकड़ सकते हैं। घर में किसी शुभ समाचार से उत्साह बना रहेगा।', en: 'Confidence stays steady today, and pending tasks pick up pace. Encouraging news at home lifts everyone’s mood.' },
  { hi: 'व्यावहारिक सोच से काम आसान होंगे। किसी अनुभवी व्यक्ति की सलाह आपके लिए उपयोगी साबित होगी और नई योजना बनेगी।', en: 'Practical thinking simplifies tasks today. Advice from someone experienced proves valuable for your plans.' },
  { hi: 'धैर्य और समझदारी से किए गए प्रयास सफल होंगे। पुराने मित्रों या रिश्तेदारों से बातचीत मन को प्रसन्न करेगी।', en: 'Patience and thoughtful action pay off today. Catching up with an old friend or relative brightens your day.' },
  { hi: 'रचनात्मक कार्यों में मन लगेगा और कुछ नया सीखने का अवसर मिलेगा। सही समय पर उठाया गया कदम अच्छा परिणाम देगा।', en: 'Creativity flows easily today, bringing chances to learn something new. Timely action yields positive results.' },
  { hi: 'आज का दिन संतुलन और प्रगति का है। मेहनत का सही सम्मान मिलने से मन उत्साहित रहेगा और घर में शांति बनी रहेगी।', en: 'Today favors balance and steady progress. Recognition for honest effort boosts morale, and home feels peaceful.' },
  { hi: 'आर्थिक व पारिवारिक मामलों में स्पष्टता आएगी। छोटी यात्रा या नई मुलाकात लाभदायक साबित हो सकती है।', en: 'Clarity improves in financial and family matters. A short trip or new conversation may turn out helpful.' },
  { hi: 'घर के बड़ों का स्नेह और सहयोग मिलेगा। आपकी सकारात्मक छवि से आसपास के लोग प्रभावित होंगे।', en: 'Warmth and support from elders strengthen your day. Your calm, positive approach inspires those around you.' },
  { hi: 'नए विचारों को आज दिशा मिल सकती है। समय प्रबंधन बेहतर रहने से अपने लिए भी सुकून का वक्त निकाल पाएंगे।', en: 'Fresh ideas find clear direction today. Good time management leaves room for quiet personal rest.' },
  { hi: 'किसी सामाजिक या पारिवारिक कार्य में भाग लेने का अवसर मिलेगा। आपसी सहयोग से बड़ा काम आसानी से पूरा होगा।', en: 'A family or community gathering brings joy. Teamwork helps complete an important task effortlessly.' },
  { hi: 'लंबे प्रयासों के सकारात्मक संकेत दिखने लगेंगे। मन शांत रहेगा और निर्णयों में स्पष्टता बनी रहेगी।', en: 'Early signs of progress appear from steady efforts. Your mind stays calm and decisions feel clear.' },
  { hi: 'आज दिन की शुरुआत हल्के और प्रसन्न मन से होगी। घर की ज़रूरतों से जुड़ा कोई अटका काम आज पूरा हो सकता है।', en: 'The day starts on a light, cheerful note. A pending household task can be wrapped up smoothly today.' }
];

const NEGATIVE_POOL: BilingualLine[] = [
  { hi: 'किसी योजना को पूरा करने में अधिक मेहनत लग सकती है। गैर-ज़रूरी बातों में समय खराब न करें और वाणी में विनम्रता रखें।', en: 'Plans may need extra effort today. Avoid distractions and keep your tone gentle in conversations.' },
  { hi: 'जल्दबाज़ी में कोई बड़ा फ़ैसला न लें। दूसरों के मामलों में अनावश्यक दखल देने से बचें और खर्च पर नियंत्रण रखें।', en: 'Avoid rushing big decisions. Stay out of unnecessary disputes and keep spending balanced.' },
  { hi: 'किसी पर आँख मूंदकर भरोसा न करें। क्रोध और चिड़चिड़ेपन से दूरी रखें, वरना बनता काम रुक सकता है।', en: 'Verify details before trusting blindly. Keeping impatience in check avoids unnecessary setbacks.' },
  { hi: 'एक साथ बहुत से काम हाथ में लेने से उलझन बढ़ सकती है। प्राथमिकता तय करके एक-एक काम निपटाएं।', en: 'Juggling too many things at once scatters focus. Prioritize and finish one task at a time.' },
  { hi: 'दिखावे या भावुकता में आकर आर्थिक जोखिम न लें। बड़ा वादा करने से पहले सभी पहलू ध्यान से देख लें।', en: 'Avoid emotional spending or financial risks. Review every detail before making big promises.' },
  { hi: 'पुरानी बातों को लेकर चिंता न करें। अनावश्यक बहस से बचकर अपनी ऊर्जा रचनात्मक कामों में लगाएं।', en: 'Let go of past worries. Skip needless debates and channel energy into productive work.' },
  { hi: 'आलस्य या टालमटोल की आदत से ज़रूरी काम अटक सकता है। सुबह ही दिन की समय-सारिणी बना लेना बेहतर होगा।', en: 'Procrastination could delay an important task. Setting a simple morning checklist helps a lot.' },
  { hi: 'गैर-ज़रूरी यात्रा या देर रात तक बाहर रहने से बचें। महत्वपूर्ण दस्तावेज़ और सामान संभालकर रखें।', en: 'Skip unnecessary travel or late outings. Keep important documents and belongings organized.' },
  { hi: 'छोटी-छोटी बातों को मन पर न लें। काम के दबाव में धैर्य न खोएं और दूसरों की आलोचना से दूर रहें।', en: 'Don’t take small remarks personally. Stay patient under pressure and avoid criticizing others.' },
  { hi: 'बजट से बाहर जाकर खरीदारी करने की प्रवृत्ति पर रोक लगाएं। किसी भी लेन-देन को लिखकर रखना सुरक्षित रहेगा।', en: 'Watch impulse shopping outside your budget. Keep written notes for any financial transactions.' },
  { hi: 'निराशावादी लोगों की बातों में आकर आत्मविश्वास कमजोर न करें। अपने अनुभव और विवेक पर भरोसा रखें।', en: 'Don’t let negative voices shake your confidence. Rely on your own judgment and steady experience.' },
  { hi: 'अजनबियों के साथ निजी योजनाएँ साझा करने से बचें। शांत रहकर काम करने से बेहतर नतीजे मिलेंगे।', en: 'Keep personal plans private from strangers. Working quietly brings cleaner results.' }
];

const CAREER_POOL: BilingualLine[] = [
  { hi: 'कारोबार में कोई अच्छा अवसर सामने आ सकता है। युवाओं की काम से जुड़ी उलझनें कम होंगी और कार्यक्षमता बढ़ेगी।', en: 'A promising business opportunity may appear. Work confusion eases and productivity improves.' },
  { hi: 'नौकरीपेशा लोगों को वरिष्ठों का सहयोग मिलेगा। व्यापार में नए संपर्क लाभदायक सिद्ध हो सकते हैं। कागज़ात ध्यान से जांचें।', en: 'Seniors and colleagues stay supportive. New contacts can help in business—review papers carefully.' },
  { hi: 'साझेदारी के कार्यों में पारदर्शिता रखें। मेहनत के अनुरूप परिणाम मिलने से आत्मसंतोष बढ़ेगा।', en: 'Keep partnerships transparent. Steady effort brings satisfying momentum and peace of mind.' },
  { hi: 'ऑफिस में आपकी जिम्मेदारी बढ़ सकती है, जिसे आप बेहतर ढंग से निभा पाएंगे। व्यापार में धीरे-धीरे लाभ बनेगा।', en: 'Responsibilities may grow at work, and you can handle them capably. Business shows gradual improvement.' },
  { hi: 'मार्केटिंग, शिक्षा, कला व सेवा क्षेत्र से जुड़े लोगों के लिए अच्छा दिन है। पुराने ग्राहकों से पुनः संपर्क बन सकता है।', en: 'Favorable day for teaching, creative, or service roles. Past clients may reconnect with fresh inquiries.' },
  { hi: 'टीम के साथ मिलकर काम करने से कठिन लक्ष्य भी आसान हो जाएंगे। बजट की योजना बनाकर चलना फायदेमंद होगा।', en: 'Teamwork simplifies tough targets today. Clear budgeting supports steady financial comfort.' },
  { hi: 'कहीं अटका हुआ पैसा विनम्र प्रयास से वापस मिल सकता है। नई नौकरी या बदलाव के लिए धैर्य से जानकारी जुटाएं।', en: 'Delayed payments may move with polite follow-up. Research patiently before any career move.' },
  { hi: 'मीटिंग और संवाद में आपकी स्पष्टता सराही जाएगी। तकनीकी या ऑनलाइन कार्य में अच्छी प्रगति के योग हैं।', en: 'Clarity in meetings earns appreciation. Digital, technical, and planning tasks progress smoothly.' },
  { hi: 'काम करने के तरीके में छोटा सुधार बड़ा लाभ दे सकता है। आज अधूरे प्रोजेक्ट पूरा करने पर ध्यान दें।', en: 'A small workflow improvement saves time. Focus on wrapping up pending projects first.' },
  { hi: 'प्रॉपर्टी, कृषि और बैंकिंग से जुड़े कामों में धैर्य से चलें। जल्दबाज़ी में समझौता करने से बचें।', en: 'Move patiently in property, banking, or long-term deals. Avoid rushed agreements.' },
  { hi: 'छात्रों व प्रतियोगी परीक्षा की तैयारी करने वालों के लिए एकाग्रता अच्छी रहेगी। नियमित अभ्यास लाभ देगा।', en: 'Focus stays strong for students and learners. Consistent practice brings steady progress.' },
  { hi: 'आज किसी नए कौशल को सीखने या प्रशिक्षण से भविष्य में अच्छा लाभ मिल सकता है।', en: 'Learning a new skill or sharpening an existing one adds lasting value to your work.' }
];

const LOVE_POOL: BilingualLine[] = [
  { hi: 'परिवार का माहौल सुखद रहेगा। रिश्तों में आपसी सम्मान और मर्यादा का ध्यान रखें, इससे भरोसा और गहरा होगा।', en: 'Home life feels pleasant. Mutual respect and calm conversation deepen trust.' },
  { hi: 'जीवनसाथी या साथी के साथ समय बिताने से मन हल्का रहेगा। पुरानी गलतफ़हमी शांत बातचीत से दूर हो सकती है।', en: 'Quality time together lifts your mood. Calm dialogue clears up lingering misunderstandings.' },
  { hi: 'परिवार की ज़रूरतों पर ध्यान देने से अपनापन बढ़ेगा। प्रियजनों की छोटी खुशियों का सम्मान करें।', en: 'Thoughtful care for family needs builds warmth. Celebrate small joys together.' },
  { hi: 'साथी की बातों को ध्यान से सुनें। आपसी तालमेल से घर का वातावरण शांत और प्रेमपूर्ण बना रहेगा।', en: 'Listen closely to your partner’s view. Mutual understanding keeps home peaceful.' },
  { hi: 'विवाह योग्य लोगों के लिए सकारात्मक चर्चा आगे बढ़ सकती है। रिश्तों में सरलता और विश्वास बनाए रखें।', en: 'Family discussions about future plans move ahead smoothly. Keep trust simple and strong.' },
  { hi: 'रिश्तों में मधुरता बनाए रखने के लिए अपनी बात शांत स्वर में रखें। परिवार का सहयोग आपको संबल देगा।', en: 'Speak gently to preserve warmth. Support from family gives you quiet strength.' },
  { hi: 'प्रियजन से कोई मनपसंद बात साझा करने का अच्छा दिन है। छोटी शिकायतों को बड़ा न बनने दें।', en: 'A good day to share what’s on your mind openly. Don’t let tiny complaints grow.' },
  { hi: 'घर के कार्यों में सहयोग देने से जीवनसाथी प्रसन्न रहेंगे। बच्चों या छोटे सदस्यों से स्नेह बढ़ेगा।', en: 'Helping around the house brings warmth at home. Time with younger family members cheers you up.' },
  { hi: 'मित्रों के साथ हँसी-मज़ाक और हल्का संवाद तनाव दूर करेगा। आपसी समझ में सुधार होगा।', en: 'Lighthearted time with friends melts stress and improves mutual understanding.' },
  { hi: 'अविवाहित लोगों को सही जीवनसाथी मिलने में थोड़ा धैर्य रखना होगा। जल्दबाज़ी में निर्णय न लें।', en: 'Patience serves singles well today—let meaningful connections grow naturally.' },
  { hi: 'किसी पुराने पारिवारिक विवाद का शांत समाधान निकल सकता है। क्षमा व विनम्रता से मन हल्का होगा।', en: 'An old family disagreement may soften today. Patience and kindness bring relief.' },
  { hi: 'एक-दूसरे की व्यस्तता को समझें और छोटा संदेश या कॉल करके हालचाल ज़रूर पूछें।', en: 'Respect each other’s schedule and check in with a warm call or message.' }
];

const HEALTH_POOL: BilingualLine[] = [
  { hi: 'खानपान में लापरवाही से पेट या थकान जैसी हल्की परेशानी हो सकती है। दिनचर्या संतुलित और समयबद्ध रखें।', en: 'Irregular eating habits may cause mild discomfort. Keep meals light and your routine steady.' },
  { hi: 'काम के बीच छोटा आराम ज़रूर लें और पानी पर्याप्त मात्रा में पिएं। हल्की सैर से ऊर्जा बनी रहेगी।', en: 'Take short breaks and stay hydrated. A light walk helps keep energy steady.' },
  { hi: 'तनाव से बचने के लिए नींद पूरी करें और देर रात तक जागने से बचें। संतुलित भोजन लाभदायक रहेगा।', en: 'Prioritize good sleep and avoid late-night fatigue. Balanced meals support well-being.' },
  { hi: 'मौसम के बदलाव में सावधानी रखें। सुबह हल्की स्ट्रेचिंग या प्राणायाम से ताज़गी बनी रहेगी।', en: 'Take care during weather shifts. Light morning stretching or calm breathing refreshes you.' },
  { hi: 'आँखों व गर्दन की थकान से बचने के लिए स्क्रीन से बीच-बीच में ब्रेक लें। ताज़ा व हल्का भोजन लें।', en: 'Give your eyes and posture regular breaks from screens. Fresh, simple food keeps you light.' },
  { hi: 'लगातार काम से सुस्ती महसूस हो सकती है। थोड़ा टहलें, पर्याप्त आराम करें और नियमित पानी पिएं।', en: 'Continuous work may cause mild fatigue. Walk briefly, rest well, and drink plenty of water.' },
  { hi: 'सिरदर्द या थकान से बचने के लिए समय पर भोजन करें और खाली पेट अधिक चाय-कॉफी न लें।', en: 'Eat meals on time to prevent fatigue and avoid excess tea or coffee on an empty stomach.' },
  { hi: 'मानसिक शांति के लिए शाम को कुछ मिनट ध्यान, भजन या शांत संगीत सुनना लाभकारी रहेगा।', en: 'A few quiet minutes of meditation or soothing music in the evening calms the mind.' },
  { hi: 'कमर व जोड़ों में जकड़न लगे तो सही मुद्रा में बैठें और हल्का व्यायाम अपनाएं।', en: 'Mind your sitting posture and add gentle movement if you feel stiffness.' },
  { hi: 'आज ताज़े फल और घर का सादा भोजन शरीर को हल्का और सक्रिय बनाए रखेगा।', en: 'Fresh fruit and simple home-cooked meals keep you active and comfortable today.' },
  { hi: 'वाहन चलाते समय या सीढ़ियों पर चलते हुए पूरी सावधानी रखें। जल्दबाज़ी से बचें।', en: 'Stay attentive while driving or moving quickly—calm focus keeps you safe.' },
  { hi: 'सुबह की धूप में कुछ मिनट बैठने और गहरी साँस लेने से दिनभर सकारात्मक ऊर्जा बनी रहेगी।', en: 'A few minutes of morning sunlight and deep breathing boost steady positivity.' }
];

interface MoolankMeta {
  dates: string;
  colorHi: string;
  colorEn: string;
  colorHex: string;
  luckyNums: number[];
  morning: BilingualLine[];
  afternoon: BilingualLine[];
  evening: BilingualLine[];
  profession: BilingualLine[];
  love: BilingualLine[];
  action: BilingualLine[];
}

const MOOLANK_COMMON_MORNING: BilingualLine[] = [
  { hi: 'सुबह का समय सुखद रहेगा। योजनाबद्ध तरीके से काम होंगे।', en: 'Morning feels smooth and organized; planned tasks progress well.' },
  { hi: 'सुबह ऊर्जा और आत्मविश्वास अच्छा रहेगा। ज़रूरी काम पहले निपटाएं।', en: 'Morning brings strong energy—finish key priorities early.' },
  { hi: 'सुबह सकारात्मक सोच और शांत मन से दिन की अच्छी शुरुआत होगी।', en: 'A calm mind and positive outlook give your day a great start.' },
  { hi: 'सुबह अधूरे काम पूरे करने और नए विचार लिखने के लिए समय उत्तम है।', en: 'Morning is ideal for clearing pending work and organizing ideas.' },
  { hi: 'सुबह किसी शुभ समाचार या अच्छे संवाद से उत्साह बढ़ सकता है।', en: 'An encouraging call or update may lift your mood this morning.' },
  { hi: 'सुबह ध्यान व शांत दिनचर्या से पूरा दिन संतुलित बना रहेगा।', en: 'A calm morning routine keeps your entire day grounded.' }
];

const MOOLANK_COMMON_AFTERNOON: BilingualLine[] = [
  { hi: 'दोपहर में चिंता बढ़ सकती है। ज़रूरी काम सावधानी से करें और किसी पर निर्भर न रहें।', en: 'Afternoon may feel slightly restless—handle key work carefully and independently.' },
  { hi: 'दोपहर में काम की गति तेज़ होगी। दूसरों से शांत स्वर में संवाद करें।', en: 'Work picks up pace in the afternoon; keep discussions calm.' },
  { hi: 'दोपहर में एक साथ कई काम न फैलाएं; प्राथमिकता तय करके चलें।', en: 'Avoid juggling too many tasks at once during the afternoon.' },
  { hi: 'दोपहर में खर्च व कागज़ात ध्यान से जांचें, जल्दबाज़ी से बचें।', en: 'Review papers and spending carefully rather than rushing.' },
  { hi: 'दोपहर में हल्की थकान लगे तो कुछ मिनट रुककर पानी पिएं।', en: 'If energy dips in the afternoon, pause briefly and hydrate.' },
  { hi: 'दोपहर में किसी की अनसुनी बात से उलझने के बजाय अपने काम पर ध्यान दें।', en: 'Stay focused on your own priorities and skip small distractions.' }
];

const MOOLANK_COMMON_EVENING: BilingualLine[] = [
  { hi: 'शाम को सहयोग मिलेगा और किए गए काम की प्रशंसा होगी।', en: 'Evening brings helpful support and appreciation for your work.' },
  { hi: 'शाम को रुके काम आगे बढ़ेंगे और मन हल्का रहेगा।', en: 'Pending tasks ease up by evening, leaving you relaxed.' },
  { hi: 'शाम को परिवार व मित्रों के साथ समय अच्छा बीतेगा।', en: 'Evening brings pleasant time with family or friends.' },
  { hi: 'शाम को किसी अनुभवी व्यक्ति से उपयोगी सलाह मिल सकती है।', en: 'Helpful advice from someone experienced may arrive this evening.' },
  { hi: 'शाम को आत्मसंतोष और शांत नींद के लिए अच्छा माहौल रहेगा।', en: 'Evening brings calm satisfaction and restful energy.' },
  { hi: 'शाम को कल की हल्की योजना बनाने से तनाव कम रहेगा।', en: 'A quick plan for tomorrow keeps your mind clear tonight.' }
];

const MOOLANK_META: Record<number, Omit<MoolankMeta, 'morning' | 'afternoon' | 'evening'>> = {
  1: { dates: '1, 10, 19, 28', colorHi: 'केसरिया', colorEn: 'Saffron', colorHex: '#EA580C', luckyNums: [1, 3, 5],
    profession: [{ hi: 'नेतृत्व व नई ज़िम्मेदारियों में सफलता मिलेगी। वरिष्ठों का सहयोग बना रहेगा।', en: 'Initiative and leadership go well with support from seniors.' }, { hi: 'नए अवसर पर शांत दिमाग से निर्णय लें, प्रगति अच्छी रहेगी।', en: 'Evaluate new openings calmly for steady progress.' }],
    love: [{ hi: 'परिवार में तालमेल अच्छा रहेगा। छोटी बातों पर ज़िद से बचें।', en: 'Family harmony stays steady; stay flexible over small matters.' }, { hi: 'अपनों की बात ध्यान से सुनने से सम्मान व अपनापन बढ़ेगा।', en: 'Listening closely builds warmth and respect.' }],
    action: [{ hi: 'प्रातः सूर्य देव को जल अर्पित करें।', en: 'Offer water to the morning Sun with gratitude.' }, { hi: 'बड़ों का अभिवादन कर दिन शुरू करें।', en: 'Start your day by greeting elders warmly.' }] },
  2: { dates: '2, 11, 20, 29', colorHi: 'पीला', colorEn: 'Yellow', colorHex: '#D97706', luckyNums: [2, 5, 7],
    profession: [{ hi: 'व्यापार में नए अवसर व पुराने संपर्कों से लाभ के योग हैं। नौकरी में सहयोग मिलेगा।', en: 'Past contacts may help in business; teamwork feels supportive.' }, { hi: 'टीम के साथ मिलकर काम करने से कठिन लक्ष्य भी पूरे होंगे।', en: 'Collaboration helps you finish demanding tasks smoothly.' }],
    love: [{ hi: 'साथी की भावनाओं को समझें और बातचीत में संयम रखें। रिश्तों में मधुरता रहेगी।', en: 'Listen patiently to your partner for lasting harmony.' }, { hi: 'परिवार के साथ बैठकर सुख-दुख साझा करना मन हल्का करेगा।', en: 'Sharing openly with family brings comfort.' }],
    action: [{ hi: 'माता-पिता व बुज़ुर्गों का आशीर्वाद लें।', en: 'Seek blessings from parents or elders today.' }, { hi: 'किसी ज़रूरतमंद को पानी या भोजन दें।', en: 'Offer water or a kind meal to someone in need.' }] },
  3: { dates: '3, 12, 21, 30', colorHi: 'हल्दी पीला', colorEn: 'Turmeric Yellow', colorHex: '#CA8A04', luckyNums: [3, 6, 9],
    profession: [{ hi: 'शिक्षा, सलाहकार और प्रबंधन से जुड़े लोगों के लिए अच्छा दिन है।', en: 'Strong momentum for teaching, consulting, and planning.' }, { hi: 'आपकी रचनात्मक सलाह कार्यक्षेत्र में काम आएगी।', en: 'Your constructive ideas earn respect at work.' }],
    love: [{ hi: 'घर में सुखद बातचीत रहेगी। अपनों के लिए थोड़ा समय निकालें।', en: 'Pleasant conversations at home—make time for loved ones.' }, { hi: 'छोटे उपहार या प्रशंसा से रिश्तों में ताज़गी आएगी।', en: 'A kind compliment brings fresh warmth.' }],
    action: [{ hi: 'श्री हरि का स्मरण करें और किसी की मदद करें।', en: 'Pause for gratitude and offer quiet help.' }, { hi: 'थोड़ा समय अच्छी पुस्तक पढ़ने में लगाएं।', en: 'Spend a few minutes reading something uplifting.' }] },
  4: { dates: '4, 13, 22, 31', colorHi: 'नीला', colorEn: 'Blue', colorHex: '#4338CA', luckyNums: [1, 4, 6],
    profession: [{ hi: 'तकनीकी व ऑनलाइन कार्य करने वालों के लिए दिन ठीक रहेगा।', en: 'Steady progress in technical, research, or digital work.' }, { hi: 'पुरानी योजनाओं में व्यावहारिक सुधार से लाभ होगा।', en: 'Practical tweaks improve older plans.' }],
    love: [{ hi: 'गलतफ़हमियां शांत और सीधी बातचीत से दूर होंगी।', en: 'Calm, direct dialogue clears up misunderstandings.' }, { hi: 'परिवार की सलाह पर शांत मन से विचार करें।', en: 'Consider family advice with an open mind.' }],
    action: [{ hi: 'किसी ज़रूरतमंद की छोटी सहायता करें।', en: 'Offer a small, quiet act of help today.' }, { hi: 'अपने काम की जगह साफ़-सुथरी रखें।', en: 'Keep your workspace tidy and calm.' }] },
  5: { dates: '5, 14, 23', colorHi: 'हरा', colorEn: 'Green', colorHex: '#059669', luckyNums: [3, 5, 6],
    profession: [{ hi: 'व्यापार, मार्केटिंग व मीडिया में नए अवसर सामने आ सकते हैं।', en: 'Fresh openings may appear in business, sales, or media.' }, { hi: 'स्पष्ट संवाद से अटकी बातचीत आगे बढ़ेगी।', en: 'Clear communication moves stalled talks forward.' }],
    love: [{ hi: 'खुलेपन और हल्के व्यवहार से रिश्तों में अपनापन रहेगा।', en: 'Openness and warmth bring ease to relationships.' }, { hi: 'मित्रों के साथ बातचीत से उत्साह बना रहेगा।', en: 'A friendly chat lifts your spirits.' }],
    action: [{ hi: 'श्री गणेश जी का स्मरण करें।', en: 'Pause for a short prayer to Lord Ganesha.' }, { hi: 'किसी पक्षी को दाना या पानी दें।', en: 'Set out water or grains for birds.' }] },
  6: { dates: '6, 15, 24', colorHi: 'सफेद', colorEn: 'White', colorHex: '#64748B', luckyNums: [2, 6, 9],
    profession: [{ hi: 'कला, डिज़ाइन और सेवा क्षेत्र में ग्राहक संतुष्टि से लाभ होगा।', en: 'Design, arts, and service roles benefit from thoughtful care.' }, { hi: 'टीम में सौहार्द रखने से काम समय पर पूरा होगा।', en: 'Harmony within the team helps finish work on time.' }],
    love: [{ hi: 'दांपत्य व प्रेम जीवन में मधुरता बनी रहेगी।', en: 'Warmth and ease stay strong in close relationships.' }, { hi: 'परिवार संग भोजन या बातचीत सुखद रहेगी।', en: 'A calm meal with family feels comforting.' }],
    action: [{ hi: 'आसपास स्वच्छता रखें और मीठा साझा करें।', en: 'Keep your space clean and share something sweet.' }, { hi: 'किसी प्रियजन को धन्यवाद कहें।', en: 'Express genuine thanks to someone close.' }] },
  7: { dates: '7, 16, 25', colorHi: 'सफेद', colorEn: 'White', colorHex: '#64748B', luckyNums: [2, 5, 7],
    profession: [{ hi: 'रिसर्च, समीक्षा और गुणवत्ता सुधार के काम अच्छे होंगे।', en: 'Strong day for review, research, and careful refinement.' }, { hi: 'शांत रहकर विश्लेषण करने से सही निर्णय निकलेगा।', en: 'Quiet analysis leads to smarter decisions.' }],
    love: [{ hi: 'ईमानदार और शांत संवाद रिश्तों को मज़बूत करेगा।', en: 'Honest, gentle dialogue deepens trust.' }, { hi: 'प्रियजन को अपना थोड़ा समय व ध्यान दें।', en: 'Give undivided attention to someone dear.' }],
    action: [{ hi: 'पाँच मिनट मौन ध्यान करें।', en: 'Take five quiet minutes for calm breathing.' }, { hi: 'प्रकृति या खुली हवा में थोड़ा समय बिताएं।', en: 'Spend a short break in fresh air.' }] },
  8: { dates: '8, 17, 26', colorHi: 'गहरा नीला', colorEn: 'Deep Blue', colorHex: '#3730A3', luckyNums: [4, 6, 8],
    profession: [{ hi: 'मेहनत का परिणाम धीरे-धीरे लेकिन ठोस मिलेगा। बड़े निवेश में सोचकर चलें।', en: 'Steady effort yields lasting progress; review big choices carefully.' }, { hi: 'अनुशासन से रुके हुए काम पूरे होने लगेंगे।', en: 'Discipline helps clear pending tasks.' }],
    love: [{ hi: 'व्यस्तता के बीच परिवार के लिए समय ज़रूर निकालें।', en: 'Save quiet time for family even on a busy day.' }, { hi: 'साथी के प्रयासों की सराहना करें।', en: 'Acknowledge your partner’s steady support.' }],
    action: [{ hi: 'किसी मेहनती व्यक्ति की सराहना या मदद करें।', en: 'Show gratitude to someone working hard.' }, { hi: 'आज का एक छोटा काम पूरी निष्ठा से पूरा करें।', en: 'Finish one pending task wholeheartedly.' }] },
  9: { dates: '9, 18, 27', colorHi: 'लाल', colorEn: 'Red', colorHex: '#DC2626', luckyNums: [1, 3, 9],
    profession: [{ hi: 'लक्ष्य पूरा करने के लिए अनुकूल दिन है। आपसी स्पष्टता रखें।', en: 'Favorable for meeting goals with clear teamwork.' }, { hi: 'ऊर्जा को सही दिशा में लगाने से अच्छा परिणाम मिलेगा।', en: 'Focused energy brings crisp progress.' }],
    love: [{ hi: 'वाणी में सौम्यता बनाए रखें, इससे अपनापन बढ़ेगा।', en: 'Gentle speech deepens closeness and trust.' }, { hi: 'जल्दबाज़ी की प्रतिक्रिया से बचें।', en: 'Pause before reacting in sensitive moments.' }],
    action: [{ hi: 'हनुमान जी को चमेली का तेल या प्रणाम अर्पित करें।', en: 'Offer a calm prayer to Lord Hanuman today.' }, { hi: 'जरूरतमंद मित्र की हौसला-अफजाई करें।', en: 'Encourage a friend who needs support.' }] }
};

interface TarotCardEntry {
  card: string;
  colorHi: string;
  colorEn: string;
  colorHex: string;
  num: number;
  summaryHi: string;
  summaryEn: string;
  careerHi: string;
  careerEn: string;
  loveHi: string;
  loveEn: string;
  healthHi: string;
  healthEn: string;
}

const TAROT_DAILY_DECK: TarotCardEntry[] = [
  { card: 'Ace of Swords', colorHi: 'ऑलिव ग्रीन', colorEn: 'Olive Green', colorHex: '#4D7C0F', num: 5,
    summaryHi: 'धैर्य रखने और पहले किए गए कामों के नतीजों का आकलन करने का दिन है। अपनी मेहनत पर पूरा भरोसा रखें।',
    summaryEn: 'A day for patience and reviewing the results of past efforts. Trust your steady work.',
    careerHi: 'बड़े प्रोजेक्ट के अंतिम परिणाम में थोड़ा इंतजार संभव है। कार्यशैली में सुधार के लिए अच्छा समय है।',
    careerEn: 'Major projects may need a little more patience. A good time to refine your workflow.',
    loveHi: 'रिश्ते मजबूत बनाने के लिए साथी को समय दें और शांत मन से बातचीत करें।',
    loveEn: 'Give time and calm attention to your partner to deepen trust.',
    healthHi: 'लगातार मेहनत से थकान हो सकती है। काम के बीच आराम और पौष्टिक आहार लें।',
    healthEn: 'Continuous effort may bring fatigue. Rest between tasks and eat nourishing food.' },
  { card: 'The Sun', colorHi: 'सुनहरा पीला', colorEn: 'Golden Yellow', colorHex: '#CA8A04', num: 1,
    summaryHi: 'आज स्पष्टता और सकारात्मक ऊर्जा बनी रहेगी। रुके कामों में आत्मविश्वास से आगे बढ़ें।',
    summaryEn: 'Clarity and warm optimism stay strong today. Move ahead confidently on pending plans.',
    careerHi: 'आपकी मेहनत की सराहना हो सकती है। नई शुरुआत व प्रस्तुति के लिए अनुकूल दिन है।',
    careerEn: 'Honest effort draws appreciation. A favorable day for fresh starts and presentations.',
    loveHi: 'घर-परिवार में खुलकर हँसी-खुशी साझा होगी। आपसी अपनापन बढ़ेगा।',
    loveEn: 'Openness and warmth brighten family moments today.',
    healthHi: 'ऊर्जा अच्छी रहेगी। सुबह की ताज़ी हवा व पानी से तरोताज़ा महसूस करेंगे।',
    healthEn: 'Energy feels buoyant—fresh morning air and hydration keep you balanced.' },
  { card: 'The Star', colorHi: 'आसमानी नीला', colorEn: 'Sky Blue', colorHex: '#0284C7', num: 7,
    summaryHi: 'मन में नई आशा और शांति का संचार होगा। पुराने तनाव से बाहर निकलने के लिए अच्छा दिन है।',
    summaryEn: 'Calm hope and quiet clarity return today. Good day to release older stress.',
    careerHi: 'रचनात्मक सोच और दीर्घकालिक योजना बनाने में सफलता मिल सकती है।',
    careerEn: 'Creative thinking and long-term planning flow smoothly.',
    loveHi: 'सहयोग और कोमल शब्दों से रिश्तों में नया विश्वास जगेगा।',
    loveEn: 'Gentle words and steady support rebuild quiet trust.',
    healthHi: 'पर्याप्त नींद व हल्का ध्यान मन को संतुलित रखेगा।',
    healthEn: 'Sound sleep and calm breathing keep your mind steady.' },
  { card: 'Wheel of Fortune', colorHi: 'केसरिया', colorEn: 'Saffron', colorHex: '#EA580C', num: 3,
    summaryHi: 'बदलाव को सहज भाव से स्वीकार करें। नए अवसर सही समय पर सामने आ सकते हैं।',
    summaryEn: 'Welcome change calmly—fresh opportunities arrive at the right moment.',
    careerHi: 'लचीलापन दिखाने से नए संपर्क व अवसर लाभदायक हो सकते हैं।',
    careerEn: 'Staying adaptable helps new contacts and openings turn productive.',
    loveHi: 'पुरानी बातों को छोड़कर आज के अच्छे पलों को महत्व दें।',
    loveEn: 'Let go of yesterday and enjoy today’s shared moments.',
    healthHi: 'दिनचर्या बदलती लगे तो भोजन और आराम का समय नियमित रखें।',
    healthEn: 'Keep meal and rest times steady even on a busy schedule.' },
  { card: 'Strength', colorHi: 'लाल', colorEn: 'Red', colorHex: '#DC2626', num: 8,
    summaryHi: 'शांत आत्मविश्वास और धैर्य आपकी सबसे बड़ी ताकत है। जल्दबाज़ी से बचकर चलें।',
    summaryEn: 'Quiet confidence and patience are your greatest strengths today.',
    careerHi: 'चुनौतीपूर्ण काम को संतुलन और समझदारी से संभाल पाएंगे।',
    careerEn: 'You can navigate demanding responsibilities with calm poise.',
    loveHi: 'विनम्रता और समझदारी से संवेदनशील बातचीत आसान होगी।',
    loveEn: 'Patience and kindness make sensitive talks easier.',
    healthHi: 'हल्के व्यायाम व संतुलित आहार से सहनशक्ति बनी रहेगी।',
    healthEn: 'Gentle movement and balanced meals support steady stamina.' },
  { card: 'The Hermit', colorHi: 'सफेद', colorEn: 'White', colorHex: '#64748B', num: 9,
    summaryHi: 'थोड़ा समय एकांत में सोचकर निर्णय लेने के लिए अच्छा दिन है। अनुभव काम आएगा।',
    summaryEn: 'A thoughtful pause helps you choose wisely today. Lean on experience.',
    careerHi: 'समीक्षा, अध्ययन और बारीकी वाले कामों में उत्कृष्ट परिणाम मिलेंगे।',
    careerEn: 'Review, study, and detail-oriented tasks go especially well.',
    loveHi: 'साथी को अपनी सोच शांति से समझाएं और उनका दृष्टिकोण सुनें।',
    loveEn: 'Share your thoughts gently and listen with an open heart.',
    healthHi: 'आँखों और मन को स्क्रीन से छोटा विराम दें।',
    healthEn: 'Give your mind and eyes a quiet break from screens.' },
  { card: 'The Empress', colorHi: 'पन्ना हरा', colorEn: 'Emerald Green', colorHex: '#059669', num: 6,
    summaryHi: 'देखभाल, सृजन और घर की खुशियों से मन संतुष्ट रहेगा। स्थिर प्रगति के संकेत हैं।',
    summaryEn: 'Care, creativity, and home comfort bring deep satisfaction today.',
    careerHi: 'सेवा, डिज़ाइन और टीम प्रबंधन से जुड़े प्रयास फलदायी रहेंगे।',
    careerEn: 'Design, care, and team efforts yield steady rewards.',
    loveHi: 'परिवार और जीवनसाथी के साथ स्नेहपूर्ण समय बीतेगा।',
    loveEn: 'Warm, affectionate moments enrich home life.',
    healthHi: 'घर का सादा और ताज़ा भोजन स्वास्थ्य के लिए उत्तम रहेगा।',
    healthEn: 'Simple, fresh home-cooked meals keep you feeling light.' }
];

function getLocalDayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

export const StructuredRashifalCards: React.FC<StructuredRashifalCardsProps> = React.memo(({
  hasUserDetails,
  onOpenProfileSetup,
  userName,
  displayRashi,
  rashiNum,
  displayDate,
  weekdayNameHi,
  weekdayNameEn,
  defaultMoolank
}) => {
  const { localize } = useAppLanguage();
  const safeDefault = defaultMoolank >= 1 && defaultMoolank <= 9 ? defaultMoolank : 1;
  const [selectedNum, setSelectedNum] = useState<number>(safeDefault);
  const [isFullPageOpen, setIsFullPageOpen] = useState<boolean>(false);

  useEffect(() => {
    setSelectedNum(safeDefault);
  }, [safeDefault]);

  useEffect(() => {
    const onCloseOverlays = () => setIsFullPageOpen(false);
    window.addEventListener('aastha:close-overlays', onCloseOverlays);
    return () => window.removeEventListener('aastha:close-overlays', onCloseOverlays);
  }, []);

  useEffect(() => {
    if (!isFullPageOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullPageOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullPageOpen]);

  // Strict gate: Do not show Rashifal until user enters their name/details
  if (!hasUserDetails) {
    return (
      <div className="bg-amber-50 border-2 border-dashed border-amber-400 rounded-2xl p-4 text-center space-y-2.5 relative z-10">
        <div className="text-2xl">📝</div>
        <strong className="text-sm font-black text-amber-950 block">
          {localize('अपना नाम व विवरण दर्ज करें', 'Enter Your Name & Details')}
        </strong>
        <p className="text-xs text-amber-900 leading-relaxed max-w-sm mx-auto">
          {localize(
            'अपना नाम और जन्म विवरण भरने के बाद ही आपका व्यक्तिगत आज का राशिफल और अंक भविष्यफल दिखेगा।',
            'Your daily horoscope and numerology forecast will unlock as soon as you enter your name and details.'
          )}
        </p>
        {onOpenProfileSetup && (
          <button
            type="button"
            onClick={onOpenProfileSetup}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>✏️</span>
            <span>{localize('नाम व विवरण भरें →', 'Fill Name & Details →')}</span>
          </button>
        )}
      </div>
    );
  }

  // Monotonic IST epoch day avoids year-boundary repeats (Dec 28 -> Jan 1) and DST drift
  const istEpochDay = getIstEpochDay();
  const safeRashi = rashiNum >= 1 && rashiNum <= 12 ? Math.floor(rashiNum) : 1;
  const rIdx = safeRashi - 1;
  const activeLuck = getActiveRashiLuck(safeRashi, istEpochDay);
  const moodScores = getDailyMoodScores(safeRashi, istEpochDay);
  const microSankalp = getDailyMicroSankalp(safeRashi, userName, istEpochDay);

  // All multipliers coprime with 12 (1, 5, 7, 11) so no two Rashis share a category on the same day
  const pos = POSITIVE_POOL[(istEpochDay + rIdx * 5) % POSITIVE_POOL.length];
  const neg = NEGATIVE_POOL[(istEpochDay + rIdx * 7 + 3) % NEGATIVE_POOL.length];
  const car = CAREER_POOL[(istEpochDay + rIdx * 11 + 5) % CAREER_POOL.length];
  const lov = LOVE_POOL[(istEpochDay + rIdx * 1 + 7) % LOVE_POOL.length];
  const hlt = HEALTH_POOL[(istEpochDay * 5 + rIdx * 7 + 11) % HEALTH_POOL.length];

  const cleanRashiHi = displayRashi.split('(')[0].trim();
  const rashiInitials = RASHI_INITIALS_HI[safeRashi] || '';
  const numMeta = MOOLANK_META[selectedNum] || MOOLANK_META[1];
  const morning = MOOLANK_COMMON_MORNING[(istEpochDay + selectedNum) % MOOLANK_COMMON_MORNING.length];
  const afternoon = MOOLANK_COMMON_AFTERNOON[(istEpochDay + selectedNum * 5 + 1) % MOOLANK_COMMON_AFTERNOON.length];
  const evening = MOOLANK_COMMON_EVENING[(istEpochDay * 5 + selectedNum + 2) % MOOLANK_COMMON_EVENING.length];
  const numProf = numMeta.profession[(istEpochDay + selectedNum) % numMeta.profession.length];
  const numLove = numMeta.love[(istEpochDay + selectedNum + 1) % numMeta.love.length];
  const numAction = numMeta.action[(istEpochDay + selectedNum) % numMeta.action.length];
  const tarot = TAROT_DAILY_DECK[(istEpochDay + rIdx * 3) % TAROT_DAILY_DECK.length];

  const handleShareRashifal = async () => {
    const shareText = localize(
      `🌟 आज का ${cleanRashiHi} राशिफल (${weekdayNameHi}, ${displayDate})\n\nपॉजिटिव- ${pos.hi}\nकरियर- ${car.hi}\nभाग्यशाली रंग- ${activeLuck.colorHi} | अंक- ${activeLuck.luckyNumber}\n\n📲 आस्था : पूजा जाप\nhttps://play.google.com/store/apps/details?id=com.aasthapujajaap.app`,
      `🌟 Today's ${displayRashi} Horoscope (${weekdayNameEn}, ${displayDate})\n\nPositive - ${pos.en}\nCareer - ${car.en}\nLucky Color - ${activeLuck.colorEn} | # ${activeLuck.luckyNumber}\n\n📲 Aastha : Puja Jaap\nhttps://play.google.com/store/apps/details?id=com.aasthapujajaap.app`
    );
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ text: shareText });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div className="relative z-10 text-xs">
      {/* COMPACT HOME SCREEN PREVIEW CARD (TAP TO OPEN FULL PAGE) */}
      <button
        type="button"
        onClick={() => setIsFullPageOpen(true)}
        className="w-full text-left bg-white border border-stone-200 hover:border-orange-300 rounded-2xl p-3 space-y-2 shadow-xs active:scale-[0.99] transition-all cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-stone-950 font-black text-sm leading-snug truncate">
              {localize(`${cleanRashiHi} | ${displayRashi.includes('(') ? displayRashi.match(/\(([^)]+)\)/)?.[1] || '' : ''}`, displayRashi)}
            </h4>
            <span className="text-[11px] font-semibold text-stone-500">
              {localize(`${weekdayNameHi}, ${displayDate}`, `${weekdayNameEn}, ${displayDate}`)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-black text-stone-900">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: activeLuck.colorHex }}
              />
              {localize(activeLuck.colorHi, activeLuck.colorEn)}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-950">
              #{activeLuck.luckyNumber}
            </span>
          </div>
        </div>

        <p className="text-[12px] text-stone-700 leading-relaxed line-clamp-2">
          <strong className="text-emerald-800 font-black">{localize('पॉजिटिव- ', 'Positive - ')}</strong>
          {localize(pos.hi, pos.en)}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-100">
          <span className="text-[11px] font-bold text-stone-500">
            {localize(`टैरो: ${tarot.card} • अंक ${selectedNum}`, `Tarot: ${tarot.card} • #${selectedNum}`)}
          </span>
          <span className="text-[11px] font-black text-orange-700">
            {localize('पूरा पढ़ें →', 'Read Full →')}
          </span>
        </div>
      </button>

      {/* FULL-PAGE RASHIFAL + TAROT + ANK BHAVISHYAFAL MODAL (PORTAL TO BODY) */}
      {isFullPageOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={localize('आज का राशिफल', 'Daily Horoscope')}
          className="fixed inset-0 z-[9999] aastha-canvas-bg flex flex-col animate-fadeIn"
        >
          {/* Regal Temple Gradient Top Bar */}
          <header className="sticky top-0 z-10 aastha-chrome-top px-3.5 py-2.5 pt-[calc(0.625rem+env(safe-area-inset-top,0px))] flex items-center justify-between gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFullPageOpen(false)}
              aria-label={localize('वापस', 'Back')}
              className="min-h-[42px] min-w-[42px] rounded-full bg-white/15 hover:bg-white/25 border border-amber-300/35 text-white flex items-center justify-center font-bold text-lg cursor-pointer active:scale-95 transition-colors"
            >
              ←
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-extrabold text-white truncate leading-snug">
                {localize(`आज का ${cleanRashiHi} राशिफल`, `Today’s ${displayRashi} Horoscope`)}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200 truncate">
                {localize(`${weekdayNameHi}, ${displayDate}`, `${weekdayNameEn}, ${displayDate}`)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareRashifal}
              className="min-h-[40px] px-3.5 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 text-[#2A120A] font-bold text-xs shrink-0 cursor-pointer active:scale-95 transition-colors"
            >
              {localize('शेयर ↗', 'Share ↗')}
            </button>
          </header>

          {/* Scrollable Full Editorial Content */}
          <div className="flex-1 overflow-y-auto p-3.5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-3 max-w-2xl mx-auto w-full">
            {/* 1. EDITORIAL NEWSPAPER-STYLE DAILY RASHIFAL */}
            <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="border-b border-stone-200 pb-2.5 space-y-1">
          <div className="flex items-center justify-between flex-wrap gap-1.5">
            <h4 className="text-stone-950 font-black text-base leading-snug tracking-tight">
              {localize(`${cleanRashiHi} | ${displayRashi.includes('(') ? displayRashi.match(/\(([^)]+)\)/)?.[1] || '' : ''}`, displayRashi)}
            </h4>
            <span className="text-[11px] font-bold text-stone-600 bg-stone-100 border border-stone-200 px-2.5 py-0.5 rounded-full">
              {localize(`${weekdayNameHi}, ${displayDate}`, `${weekdayNameEn}, ${displayDate}`)}
            </span>
          </div>
          {rashiInitials && (
            <p className="text-[11px] text-stone-500 font-medium leading-snug">
              {localize(
                `(जिनका नाम ${rashiInitials} से शुरू होता है)`,
                `(For names starting with traditional ${displayRashi} letters)`
              )}
            </p>
          )}
        </div>

        <div className="space-y-2.5 text-[13px] leading-[1.68] text-stone-800">
          <p>
            <strong className="text-emerald-800 font-black">{localize('पॉजिटिव- ', 'Positive - ')}</strong>
            {localize(
              `${pos.hi} ${POSITIVE_POOL[(istEpochDay + rIdx * 5 + 4) % POSITIVE_POOL.length].hi}`,
              `${pos.en} ${POSITIVE_POOL[(istEpochDay + rIdx * 5 + 4) % POSITIVE_POOL.length].en}`
            )}
          </p>
          <p>
            <strong className="text-rose-800 font-black">{localize('नेगेटिव- ', 'Negative - ')}</strong>
            {localize(
              `${neg.hi} ${NEGATIVE_POOL[(istEpochDay + rIdx * 7 + 8) % NEGATIVE_POOL.length].hi}`,
              `${neg.en} ${NEGATIVE_POOL[(istEpochDay + rIdx * 7 + 8) % NEGATIVE_POOL.length].en}`
            )}
          </p>
          <p>
            <strong className="text-amber-900 font-black">{localize('करियर- ', 'Career - ')}</strong>
            {localize(
              `${car.hi} ${CAREER_POOL[(istEpochDay + rIdx * 11 + 10) % CAREER_POOL.length].hi}`,
              `${car.en} ${CAREER_POOL[(istEpochDay + rIdx * 11 + 10) % CAREER_POOL.length].en}`
            )}
          </p>
          <p>
            <strong className="text-pink-800 font-black">{localize('लव- ', 'Love - ')}</strong>
            {localize(
              `${lov.hi} ${LOVE_POOL[(istEpochDay + rIdx * 1 + 11) % LOVE_POOL.length].hi}`,
              `${lov.en} ${LOVE_POOL[(istEpochDay + rIdx * 1 + 11) % LOVE_POOL.length].en}`
            )}
          </p>
          <p>
            <strong className="text-blue-800 font-black">{localize('हेल्थ- ', 'Health - ')}</strong>
            {localize(
              `${hlt.hi} ${HEALTH_POOL[(istEpochDay * 5 + rIdx * 7 + 7) % HEALTH_POOL.length].hi}`,
              `${hlt.en} ${HEALTH_POOL[(istEpochDay * 5 + rIdx * 7 + 7) % HEALTH_POOL.length].en}`
            )}
          </p>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 pt-2.5 border-t border-stone-200 text-[12px] font-black text-stone-900">
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: activeLuck.colorHex }}
              />
              {localize(`भाग्यशाली रंग- ${activeLuck.colorHi},`, `Lucky Color - ${activeLuck.colorEn},`)}
            </span>
            <span>
              {localize(`भाग्यशाली अंक- ${activeLuck.luckyNumber}`, `Lucky Number - ${activeLuck.luckyNumber}`)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleShareRashifal}
            className="text-[11px] font-black text-orange-800 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-1 rounded-full cursor-pointer"
          >
            {localize('शेयर करें ↗', 'Share ↗')}
          </button>
        </div>

        {/* 1-MINUTE SANKALP (Artificial seed-based mood percentages removed) */}
        <div className="pt-2.5 border-t border-stone-100 space-y-2">
          {moodScores.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
              {moodScores.map((m) => (
                <div key={m.key} className="space-y-1">
                  <div className="text-[10px] font-bold text-stone-600 leading-tight">
                    {localize(m.labelHi, m.labelEn)}
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${m.colorClass}`}
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-black text-stone-900">{m.score}%</div>
                </div>
              ))}
            </div>
          )}
          <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[12px] text-amber-950 leading-snug">
            <strong className="font-black text-orange-900">{localize('आज का 1 मिनट संकल्प: ', 'Today’s 1-Minute Focus: ')}</strong>
            {localize(microSankalp.hi, microSankalp.en)}
          </div>
        </div>
      </div>

      {/* 2. TAROT RASHIFAL (DETAILED EDITORIAL CARD) */}
      <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="border-b border-stone-200 pb-2.5 space-y-0.5">
          <h4 className="text-stone-950 font-black text-base leading-snug tracking-tight">
            {localize('टैरो राशिफल', 'Tarot Horoscope')}
          </h4>
          <p className="text-[12px] text-amber-900 font-extrabold">
            {localize(`कार्ड - ${tarot.card}`, `Card - ${tarot.card}`)}
          </p>
        </div>

        <div className="space-y-2.5 text-[13px] leading-[1.68] text-stone-800">
          <p>
            {localize(
              `${tarot.summaryHi} कार्य और निजी जीवन दोनों में शांत रहकर योजना बनाने से दीर्घकालिक लाभ मिलेगा। जल्दबाज़ी में लिए गए निर्णय के बजाय संतुलित कदम उठाना आज ज़्यादा हितकर रहेगा।`,
              `${tarot.summaryEn} Calm planning in both work and personal life brings lasting comfort today. Balanced steps outperform rushed choices.`
            )}
          </p>
          <p>
            <strong className="text-amber-900 font-black">{localize('करियर- ', 'Career - ')}</strong>
            {localize(
              `${tarot.careerHi} सहकर्मियों के साथ स्पष्ट संवाद से अटके हुए काम आसानी से पूरे होंगे।`,
              `${tarot.careerEn} Clear dialogue with teammates keeps pending work moving smoothly.`
            )}
          </p>
          <p>
            <strong className="text-pink-800 font-black">{localize('लव- ', 'Love - ')}</strong>
            {localize(
              `${tarot.loveHi} साथी की छोटी-छोटी खुशियों का ध्यान रखने से रिश्तों में अपनापन और भरोसा गहरा होगा।`,
              `${tarot.loveEn} Thoughtful care for small moments deepens trust and warmth.`
            )}
          </p>
          <p>
            <strong className="text-blue-800 font-black">{localize('हेल्थ- ', 'Health - ')}</strong>
            {localize(
              `${tarot.healthHi} काम के बीच पानी पर्याप्त पिएं और रात को समय से आराम करने की आदत रखें।`,
              `${tarot.healthEn} Stay well hydrated between tasks and keep a restful bedtime.`
            )}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 pt-2.5 border-t border-stone-200 text-[12px] font-black text-stone-900">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
              style={{ backgroundColor: tarot.colorHex }}
            />
            {localize(`लकी कलर- ${tarot.colorHi},`, `Lucky Color - ${tarot.colorEn},`)}
          </span>
          <span>
            {localize(`लकी नंबर- ${tarot.num}`, `Lucky Number - ${tarot.num}`)}
          </span>
        </div>
      </div>

      {/* 3. ANK BHAVISHYAFAL (DETAILED EDITORIAL 1–9) */}
      <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="border-b border-stone-200 pb-2.5 space-y-0.5">
          <h4 className="text-stone-950 font-black text-base leading-snug tracking-tight">
            {localize('अंक भविष्यफल', 'Daily Numerology')}
          </h4>
          <span className="text-[12px] text-stone-500 font-medium block">
            {localize('अपनी जन्म तारीख के अनुसार अंक चुनें', 'Choose your birth-date number')}
          </span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
            const active = selectedNum === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setSelectedNum(n)}
                className={`min-h-[42px] rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white shadow-sm ring-2 ring-orange-200'
                    : 'bg-stone-100 text-stone-800 border border-stone-200 hover:bg-orange-50'
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <strong className="text-stone-950 font-black text-sm block">
            {localize(`अंक - ${selectedNum}`, `Number - ${selectedNum}`)}
          </strong>
          <span className="text-[12px] text-stone-500 font-medium block">
            {localize(
              `(जिनका जन्म ${numMeta.dates} तारीख को हुआ है)`,
              `(Born on ${numMeta.dates})`
            )}
          </span>
        </div>

        <div className="space-y-2.5 text-[13px] leading-[1.68] text-stone-800">
          <p>
            {localize(
              `${morning.hi} ${afternoon.hi} ${evening.hi}`,
              `${morning.en} ${afternoon.en} ${evening.en}`
            )}
          </p>
          <p>
            <strong className="text-stone-950 font-black">{localize('प्रोफेशन - ', 'Profession - ')}</strong>
            {localize(
              `${numProf.hi} कार्यक्षेत्र में समयबद्धता और सहयोग से आपकी स्थिति मजबूत बनी रहेगी।`,
              `${numProf.en} Steady focus and teamwork keep your standing strong at work.`
            )}
          </p>
          <p>
            <strong className="text-pink-800 font-black">{localize('लव लाइफ - ', 'Love Life - ')}</strong>
            {localize(
              `${numLove.hi} आपसी विश्वास और शांत बातचीत से घर के वातावरण में मधुरता बनी रहेगी।`,
              `${numLove.en} Mutual trust and gentle dialogue preserve warmth at home.`
            )}
          </p>
        </div>

        <div className="space-y-1.5 pt-2.5 border-t border-stone-200 text-[12px]">
          <div className="flex items-center flex-wrap gap-2 font-black text-stone-900">
            <span>
              {localize(`शुभ अंक - ${numMeta.luckyNums.join(', ')},`, `Lucky Numbers - ${numMeta.luckyNums.join(', ')},`)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: numMeta.colorHex }}
              />
              {localize(`रंग - ${numMeta.colorHi}`, `Color - ${numMeta.colorEn}`)}
            </span>
          </div>
          <p className="text-emerald-900 font-bold leading-snug">
            {localize(
              `क्या करें - ${numAction.hi}`,
              `What to do - ${numAction.en}`
            )}
          </p>
        </div>
      </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
});
