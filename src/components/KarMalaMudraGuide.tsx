import React, { useState } from 'react';
import { X, Sparkles, Hand, Compass, Heart, AlertTriangle, ShieldCheck, CheckCircle2, Info, Flame, Eye, Sun, Moon } from 'lucide-react';
import { LanguageCode } from '../types';
import { AdMobNativeCard } from './AdMobNativeCard';

interface KarMalaMudraGuideProps {
  isOpen?: boolean;
  onClose?: () => void;
  language?: LanguageCode;
  initialTab?: 'kar_mala' | 'mudra' | 'asan' | 'chakra' | 'mala_rules';
}

export const KarMalaMudraGuide: React.FC<KarMalaMudraGuideProps> = ({
  isOpen = true,
  onClose,
  language = 'hi',
  initialTab = 'kar_mala'
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<'kar_mala' | 'mudra' | 'asan' | 'chakra' | 'mala_rules'>(initialTab);
  const [activePoint, setActivePoint] = useState<number>(1);
  const [selectedMudra, setSelectedMudra] = useState<number>(0);
  const [selectedAsan, setSelectedAsan] = useState<number>(0);
  const [selectedChakra, setSelectedChakra] = useState<number>(0);

  if (!isOpen) return null;

  // 10 Kar-Mala Stations Data
  const karMalaPoints = [
    {
      num: 1,
      name: isHi ? '1. अनामिका का मध्य पोर' : '1. Ring Finger Middle Joint',
      finger: isHi ? 'अनामिका (Ring Finger)' : 'Ring Finger',
      shastraRule: isHi ? 'आरंभ यहीं से होता है: "अनामिका मध्यमारभ्य"' : 'Chanting starts here',
      x: 185,
      y: 155,
      desc: isHi
        ? 'अपने दाहिने हाथ के अंगूठे के पोर से अनामिका (तीसरी उंगली) के बीच वाले भाग को स्पर्श करते हुए पहला मंत्र जपें।'
        : 'Touch the middle joint of your right ring finger with your thumb.'
    },
    {
      num: 2,
      name: isHi ? '2. अनामिका का मूल (जड़)' : '2. Ring Finger Root (Base)',
      finger: isHi ? 'अनामिका (Ring Finger)' : 'Ring Finger',
      shastraRule: isHi ? 'नीचे की ओर आएं' : 'Move downwards to base',
      x: 185,
      y: 195,
      desc: isHi
        ? 'अंगूठे को नीचे अनामिका की जड़ (मूल) पर लाएं और दूसरा मंत्र जपें।'
        : 'Slide thumb to the root joint of the ring finger.'
    },
    {
      num: 3,
      name: isHi ? '3. कनिष्ठिका का मूल (जड़)' : '3. Little Finger Root (Base)',
      finger: isHi ? 'कनिष्ठिका (Little Finger)' : 'Little Finger',
      shastraRule: isHi ? 'कनिष्ठिका की ओर बढ़ें' : 'Move across to little finger root',
      x: 235,
      y: 205,
      desc: isHi
        ? 'अंगूठे को सबसे छोटी उंगली (कनिष्ठिका) के निचले मूल भाग पर रखें।'
        : 'Place thumb on the base joint of the little finger.'
    },
    {
      num: 4,
      name: isHi ? '4. कनिष्ठिका का मध्य पोर' : '4. Little Finger Middle Joint',
      finger: isHi ? 'कनिष्ठिका (Little Finger)' : 'Little Finger',
      shastraRule: isHi ? 'ऊपर की ओर बढ़ें' : 'Move upwards',
      x: 238,
      y: 165,
      desc: isHi
        ? 'अंगूठे को कनिष्ठिका के बीच वाले पोर पर लाएं।'
        : 'Move thumb to the middle joint of the little finger.'
    },
    {
      num: 5,
      name: isHi ? '5. कनिष्ठिका का अग्र भाग (शीर्ष)' : '5. Little Finger Top Joint',
      finger: isHi ? 'कनिष्ठिका (Little Finger)' : 'Little Finger',
      shastraRule: isHi ? 'कनिष्ठिका का शिखर' : 'Tip of little finger',
      x: 240,
      y: 125,
      desc: isHi
        ? 'कनिष्ठिका के सबसे ऊपरी पोर (अग्र भाग) को स्पर्श करें।'
        : 'Touch top joint of little finger.'
    },
    {
      num: 6,
      name: isHi ? '6. अनामिका का अग्र भाग (शीर्ष)' : '6. Ring Finger Top Joint',
      finger: isHi ? 'अनामिका (Ring Finger)' : 'Ring Finger',
      shastraRule: isHi ? 'अनामिका के शिखर पर लौटें' : 'Top joint of ring finger',
      x: 185,
      y: 95,
      desc: isHi
        ? 'अंगूठे को अनामिका के सबसे ऊपरी पोर पर स्पर्श करें।'
        : 'Touch the top joint of ring finger.'
    },
    {
      num: 7,
      name: isHi ? '7. मध्यमा का अग्र भाग (शीर्ष)' : '7. Middle Finger Top Joint',
      finger: isHi ? 'मध्यमा (Middle Finger)' : 'Middle Finger',
      shastraRule: isHi ? 'केवल अग्र भाग स्पर्श, मध्य व मूल छोड़ें' : 'Top joint only (Root is Meru)',
      x: 135,
      y: 75,
      desc: isHi
        ? 'अंगूठे को केवल मध्यमा (बड़ी उंगली) के सबसे ऊपरी पोर पर स्पर्श करें। मध्यमा का बीच और जड़ मेरु पर्वत है, उसे स्पर्श न करें।'
        : 'Touch only the topmost tip of the middle finger. The base and middle are the sacred Sumeru and must never be touched.'
    },
    {
      num: 8,
      name: isHi ? '8. तर्जनी का अग्र भाग (शीर्ष)' : '8. Index Finger Top Joint',
      finger: isHi ? 'तर्जनी (Index Finger)' : 'Index Finger',
      shastraRule: isHi ? 'तर्जनी के शिखर पर आएं' : 'Top joint of index finger',
      x: 82,
      y: 95,
      desc: isHi
        ? 'अंगूठे को तर्जनी (पहली उंगली) के सबसे ऊपरी पोर पर लाएं।'
        : 'Touch top joint of index finger.'
    },
    {
      num: 9,
      name: isHi ? '9. तर्जनी का मध्य पोर' : '9. Index Finger Middle Joint',
      finger: isHi ? 'तर्जनी (Index Finger)' : 'Index Finger',
      shastraRule: isHi ? 'नीचे की ओर आएं' : 'Move down to middle joint',
      x: 85,
      y: 145,
      desc: isHi
        ? 'अंगूठे को तर्जनी के बीच वाले पोर पर लाएं और नौवां मंत्र जपें।'
        : 'Touch the middle joint of index finger.'
    },
    {
      num: 10,
      name: isHi ? '10. तर्जनी का मूल (जड़)' : '10. Index Finger Root (Base)',
      finger: isHi ? 'तर्जनी (Index Finger)' : 'Index Finger',
      shastraRule: isHi ? 'पूर्ण चक्र: "तर्जनी मूलपर्यन्तम्"' : 'Cycle complete at index base',
      x: 88,
      y: 195,
      desc: isHi
        ? 'अंगूठे को तर्जनी की जड़ (मूल) पर लाएं। यह 1 चक्र (10 जप) पूर्ण हुआ। ऐसे 10 चक्र = 100 जप, और फिर 8 पोर = 108 जप की पूर्ण 1 माला सिद्ध होती है।'
        : 'Touch base of index finger. This completes 1 full cycle of 10 counts. 10 rounds + 8 steps = 108 chants.'
    }
  ];

  // 8 Sacred Hasta Mudras Detailed Data
  const mudrasList = [
    {
      id: 'gyan',
      name: isHi ? '1. ज्ञान मुद्रा / चिन्मुद्रा' : '1. Gyan / Chin Mudra',
      tag: isHi ? 'बुद्धि, एकाग्रता व परम ज्ञान' : 'Wisdom & Neural Clarity',
      element: isHi ? 'वायु + अग्नि तत्व मिलन' : 'Air + Fire Nexus',
      fingerTouch: isHi ? 'तर्जनी का पोर + अंगूठे का पोर' : 'Index tip + Thumb tip',
      otherFingers: isHi ? 'मध्यमा, अनामिका, कनिष्ठिका तीनों सीधी व सहज' : 'Middle, Ring, Little straight',
      whyPractice: isHi
        ? 'तर्जनी व्यक्ति की जीवात्मा (अहंकार) का प्रतीक है और अंगूठा परमात्मा (परम चेतना) का। दोनों का मिलन मन के भटकने को रोककर मस्तिष्क में अल्फा तरंगें उत्पन्न करता है।'
        : 'Index finger represents individual soul; thumb represents supreme consciousness. Joining them creates an electrical circuit that stimulates the pituitary and pineal glands.',
      benefits: isHi
        ? 'क्रोध, चिंता, अनिद्रा और डिप्रेशन का शमन। स्मरण शक्ति (मेमोरी) और आध्यात्मिक ज्ञान का तीव्र विकास। आज्ञा चक्र को जाग्रत करती है।'
        : 'Eliminates anger, insomnia, and stress. Sharply boosts memory, concentration, and spiritual insight.',
      timing: isHi ? 'प्रातः ब्रह्ममुहूर्त या संध्या समय; जप व ध्यान के समय 30-45 मिनट।' : 'Early morning Brahma Muhurta or sunset during meditation; 30-45 mins.',
      technique: isHi
        ? 'तर्जनी (पहली उंगली) के अग्रभाग को अंगूठे के अग्रभाग से हल्के से मिलाकर चक्र बनाएं। बाकी तीनों उंगलियां सीधी रखें। हथेली आकाश की ओर घुटनों पर रखें।'
        : 'Join the tip of index finger with tip of thumb forming a gentle circle. Keep other three fingers extended. Rest on knees facing upwards.',
      precautions: isHi ? 'कोई दुष्प्रभाव नहीं, सभी साधक किसी भी अवस्था में कर सकते हैं।' : 'Universal safety. Anyone can practice anytime.'
    },
    {
      id: 'dhyan',
      name: isHi ? '2. ध्यान / भैरव मुद्रा' : '2. Dhyana / Bhairava Mudra',
      tag: isHi ? 'चित्त की एकाग्रता व विचारशून्यता' : 'Supreme Meditative Focus',
      element: isHi ? 'ईड़ा व पिंगला नाड़ी संतुलन' : 'Nadi Balancing',
      fingerTouch: isHi ? 'बाएं हाथ पर दाहिना हाथ + दोनों अंगूठे मिले हुए' : 'Right palm on Left palm, thumb tips touching',
      otherFingers: isHi ? 'उंगलियां एक-दूसरे पर विश्राम अवस्था में' : 'Fingers relaxed and naturally curved',
      whyPractice: isHi
        ? 'भगवान शिव और बुद्ध की पारंपरिक ध्यान मुद्रा। दोनों हाथों का मिलन मस्तिष्क के दोनों गोलार्धों (Left & Right Hemispheres) को तुरंत संतुलित करता है।'
        : 'Synchronizes solar (Pingala) and lunar (Ida) channels, halting internal dialogue and stabilizing autonomic nervous system.',
      benefits: isHi
        ? 'मन तुरंत शांत होकर विचारशून्य हो जाता है। भय, चंचलता और अनिश्चितता का पूर्ण नाश। गहन समाधि व मंत्र जप का फल कई गुना बढ़ता है।'
        : 'Induces effortless mental stillness and eliminates wandering thoughts. Accelerates entrance into deep samadhi.',
      timing: isHi ? 'प्रतिदिन मंत्र जप व ध्यान के समय कम से कम 20 से 40 मिनट।' : 'Daily during japa and meditation; 20-40 minutes.',
      technique: isHi
        ? 'गोदी (lap) में नाभि के नीचे बाएं हाथ की हथेली पर दाहिने हाथ की हथेली ऊपर की ओर रखें। दोनों अंगूठों के पोर आपस में मिलाकर त्रिकोण का रूप दें।'
        : 'Rest right palm over left palm in lap facing upwards, gently joining both thumb tips to form a bowl/triangle.',
      precautions: isHi ? 'रीढ़ की हड्डी सीधी रखें, गर्दन झुकाकर न बैठें।' : 'Keep spine straight; do not slouch.'
    },
    {
      id: 'pran',
      name: isHi ? '3. प्राण मुद्रा (जीवन शक्ति)' : '3. Prana Mudra (Vital Force)',
      tag: isHi ? 'आलस्य नाश, प्रचंड ऊर्जा व ओज' : 'Vitality & Divine Radiance',
      element: isHi ? 'पृथ्वी + जल + अग्नि' : 'Earth + Water + Fire',
      fingerTouch: isHi ? 'अनामिका + कनिष्ठिका + अंगूठे का अग्रभाग' : 'Ring tip + Little tip + Thumb tip',
      otherFingers: isHi ? 'तर्जनी व मध्यमा पूर्णतः सीधी' : 'Index & Middle fingers held upright',
      whyPractice: isHi
        ? 'शरीर में प्राण वायु का प्रवाह क्षीण होने पर थकान, आलस्य और रोग पनपते हैं। यह मुद्रा तीनों ऊर्जा केंद्रों को एक साथ जाग्रत कर प्राण का संचार करती है।'
        : 'Activates dormant vital life force by unifying earth, water, and fire elements, charging the biological battery of the body.',
      benefits: isHi
        ? 'जप के दौरान नींद व तंद्रा तुरंत दूर होती है। आंखों की रोशनी तेज होती है। रोग प्रतिरोधक क्षमता (Immunity) कई गुना बढ़ जाती है।'
        : 'Eliminates drowsiness during chanting, sharply enhances eyesight, and charges aura with radiant bio-energy.',
      timing: isHi ? 'प्रातः अथवा जप में सुस्ती आने पर 15-30 मिनट। रात्रि में सोने से ठीक पहले न करें।' : 'Morning or whenever lethargic; 15-30 mins. Avoid immediately before bedtime.',
      technique: isHi
        ? 'अनामिका और कनिष्ठिका दोनों उंगलियों के पोरों को अंगूठे के पोर से जोड़ें। तर्जनी और मध्यमा दोनों उंगलियों को सीधा आकाश की ओर रखें।'
        : 'Touch tips of ring and little finger to thumb tip. Keep index and middle fingers straight.',
      precautions: isHi ? 'कफ विकार अधिक होने पर समय सीमा 30 मिनट से अधिक न बढ़ाएं।' : 'In severe cough/phlegm, limit duration to 30 mins.'
    },
    {
      id: 'chinmaya',
      name: isHi ? '4. चिन्मय मुद्रा' : '4. Chinmaya Mudra',
      tag: isHi ? 'ऊर्जा का अंतर्मुखीकरण व संचय' : 'Directing Prana Inward',
      element: isHi ? 'प्राण संचय चक्र' : 'Pranic Containment',
      fingerTouch: isHi ? 'ज्ञान चक्र (तर्जनी + अंगूठा)' : 'Index + Thumb circle',
      otherFingers: isHi ? 'शेष 3 उंगलियां हथेली में मुड़ी हुई मुट्ठी समान' : 'Remaining 3 fingers curled into palm',
      whyPractice: isHi
        ? 'मंत्र जप से जो दिव्य ऊर्जा उत्पन्न होती है, वह उंगलियों के पोरों से बाहर वायुमंडल में विसर्जित न हो, बल्कि हृदय और मस्तिष्क में सुरक्षित रहे।'
        : 'Prevents psychic leakage of chanting vibrations, recirculating divine power back through the chest and higher chakras.',
      benefits: isHi
        ? 'जप द्वारा सिद्ध किया गया तपोबल शरीर में संचित रहता है। पाचन और फेफड़ों की कार्यक्षमता सुधरती है। चित्त अंतर्मुखी होता है।'
        : 'Locks mantra merits within personal aura, enhances thoracic breathing, and directs awareness inward.',
      timing: isHi ? 'जप पूरा करने के बाद या ध्यान सत्र के अंत में 15 मिनट।' : 'At the conclusion of japa session for 15 mins.',
      technique: isHi
        ? 'तर्जनी व अंगूठे से ज्ञान मुद्रा का चक्र बनाएं, और बाकी की तीनों उंगलियों को मोड़कर हथेली से सटाकर हल्की मुट्ठी बना लें।'
        : 'Form ring with thumb and index, curl remaining three fingers gently into palm.',
      precautions: isHi ? 'उंगलियों को बहुत अधिक कसकर न भींचें, सहज रखें।' : 'Do not squeeze fingers tightly; keep grip gentle.'
    },
    {
      id: 'vayu',
      name: isHi ? '5. वायु मुद्रा' : '5. Vayu Mudra',
      tag: isHi ? 'चंचलता व वात रोग शमन' : 'Calming Restlessness & Vata',
      element: isHi ? 'वायु तत्व संतुलन' : 'Balancing Air Element',
      fingerTouch: isHi ? 'तर्जनी मुड़कर अंगूठे की जड़ में + अंगूठे का दबाव' : 'Index folded to thumb base, thumb pressed on top',
      otherFingers: isHi ? 'मध्यमा, अनामिका, कनिष्ठिका तीनों सीधी' : 'Middle, Ring, Little fingers straight',
      whyPractice: isHi
        ? 'मन के तीव्र भटकने, बेचैनी और घबराहट का कारण शरीर में वायु तत्व का असंतुलन है। अंगूठे (अग्नि) का दबाव वायु को नियंत्रित करता है।'
        : 'Air element in excess causes hyperactivity, anxiety, and joint pain. Fire element pressing upon air grounds erratic mental currents.',
      benefits: isHi
        ? 'मन की अशांति और चंचलता 15 मिनट में शांत। गैस, जोड़ों का दर्द, साइटिका और हाथ-पैर के कंपन में चमत्कारी राहत।'
        : 'Soothes restless thoughts, relieves arthritis, joint aches, bloating, and nervous tremors.',
      timing: isHi ? 'जब भी मन अशांत हो या जोड़ों में दर्द हो; दिन में 2-3 बार 15-15 मिनट।' : 'Whenever mind wanders or during aches; 15 mins 2-3 times daily.',
      technique: isHi
        ? 'तर्जनी को पूरा मोड़कर अंगूठे की जड़ में लगाएं, और अंगूठे से तर्जनी के पहले जोड़ पर हल्का सा दबाव बनाएं।'
        : 'Fold index finger to root of thumb, apply gentle thumb pressure over the knuckle.',
      precautions: isHi ? 'रोग शांत होने के बाद इस मुद्रा को लगातार महीनों तक न करें।' : 'Discontinue prolonged practice once symptoms resolve.'
    },
    {
      id: 'apana',
      name: isHi ? '6. अपान मुद्रा (शुद्धिकरण)' : '6. Apana Mudra (Detoxification)',
      tag: isHi ? 'शरीर व नाभि चक्र शुद्धि' : 'Purification & Manipura Balance',
      element: isHi ? 'आकाश + पृथ्वी + अग्नि' : 'Ether + Earth + Fire',
      fingerTouch: isHi ? 'मध्यमा + अनामिका + अंगूठे का अग्रभाग' : 'Middle + Ring + Thumb tips joined',
      otherFingers: isHi ? 'तर्जनी व कनिष्ठिका बाहर की ओर सीधी' : 'Index and Little extended straight',
      whyPractice: isHi
        ? 'अपान वायु का कार्य शरीर और मन के समस्त मलों व विषैले तत्वों को बाहर निकालना है। यह मुद्रा ऊर्जा का शुद्धिकरण करती है।'
        : 'Governs downward-moving prana, expelling physical toxins, emotional baggage, and psychic impurities.',
      benefits: isHi
        ? 'कब्ज, गैस व पाचन विकार दूर। नाभि चक्र (मणिपूर) संतुलित होकर आत्मविश्वास बढ़ता है। हृदय रोगों से रक्षा होती है।'
        : 'Detoxifies liver and intestines, stabilizes solar plexus chakra, and protects heart health.',
      timing: isHi ? 'प्रातः खाली पेट अथवा भोजन के 2 घंटे बाद 30-45 मिनट।' : 'Morning on empty stomach or 2 hours post meals; 30-45 mins.',
      technique: isHi
        ? 'बीच की दोनों उंगलियों (मध्यमा और अनामिका) के अग्रभाग को अंगूठे के अग्रभाग से मिलाएं। तर्जनी और कनिष्ठिका सीधी रखें।'
        : 'Touch tips of middle and ring fingers to thumb tip. Keep index and pinky extended.',
      precautions: isHi ? 'गर्भवती महिलाएं अंतिम महीनों से पहले अत्यधिक अभ्यास न करें।' : 'Avoid prolonged use during early pregnancy.'
    },
    {
      id: 'prithvi',
      name: isHi ? '7. पृथ्वी मुद्रा' : '7. Prithvi Mudra (Grounding)',
      tag: isHi ? 'शारीरिक दुर्बलता व मूलाधार शुद्धि' : 'Strength, Stamina & Grounding',
      element: isHi ? 'पृथ्वी तत्व संवर्धन' : 'Earth Element Enhancement',
      fingerTouch: isHi ? 'अनामिका का पोर + अंगूठे का पोर' : 'Ring finger tip + Thumb tip',
      otherFingers: isHi ? 'तर्जनी, मध्यमा, कनिष्ठिका तीनों सीधी' : 'Index, Middle, Little straight',
      whyPractice: isHi
        ? 'पृथ्वी तत्व शरीर को भार, स्थिरता और सहनशक्ति देता है। जिनका मन अस्थिर या शरीर कमजोर हो, उनके लिए यह अमृत समान है।'
        : 'Reinforces earth element, curing chronic weakness, emotional instability, and deficiency in grounding vitality.',
      benefits: isHi
        ? 'शारीरिक दुर्बलता दूर होती है। वजन संतुलित होता है, चेहरे पर दिव्य सात्विक तेज चमकता है और मूलाधार चक्र पुष्ट होता है।'
        : 'Cures fatigue, optimizes body weight, induces radiant complexion, and roots awareness firmly.',
      timing: isHi ? 'प्रातः सूर्योदय के समय 30-45 मिनट।' : 'Morning at sunrise for 30-45 minutes.',
      technique: isHi
        ? 'अनामिका (तीसरी उंगली) के अग्रभाग को अंगूठे के अग्रभाग से हल्के दबाव के साथ मिलाएं। बाकी तीनों उंगलियां सीधी रखें।'
        : 'Join the tip of ring finger to thumb tip with gentle pressure. Keep other fingers straight.',
      precautions: isHi ? 'कफ अधिक होने पर बहुत देर तक न करें।' : 'Reduce duration if body produces excess mucus.'
    },
    {
      id: 'shunya',
      name: isHi ? '8. शून्य मुद्रा' : '8. Shunya Mudra (Space Balance)',
      tag: isHi ? 'कान विकार व आंतरिक मौन' : 'Inner Silence & Ether Harmony',
      element: isHi ? 'आकाश तत्व नियमन' : 'Space Element Regulation',
      fingerTouch: isHi ? 'मध्यमा मुड़कर अंगूठे की जड़ में + अंगूठे का दबाव' : 'Middle folded to thumb base, thumb on top',
      otherFingers: isHi ? 'तर्जनी, अनामिका, कनिष्ठिका सीधी' : 'Index, Ring, Little straight',
      whyPractice: isHi
        ? 'आकाश तत्व का असंतुलन सिर में भारीपन और कानों में सीटी जैसी आवाज करता है। यह मुद्रा शून्य (परम शांति) की स्थिति लाती है।'
        : 'Regulates ether element, reducing pressure in the cranium and clearing blockages in sensory pathways.',
      benefits: isHi
        ? 'कान का दर्द, बहरापन और चक्कर आना ठीक होता है। साधक को दिव्य आंतरिक नाद (ओंकार ध्वनि) स्पष्ट सुनाई देने लगता है।'
        : 'Relieves tinnitus and vertigo, clears inner ear blockages, and opens awareness to celestial inner sounds.',
      timing: isHi ? 'समस्या होने पर दिन में 3 बार 15-15 मिनट; ठीक होने पर बंद करें।' : '15 mins 3 times daily when required; discontinue when healed.',
      technique: isHi
        ? 'मध्यमा (बीच की बड़ी उंगली) को मोड़कर अंगूठे की जड़ पर लगाएं, और अंगूठे से उस पर हल्का दबाव दें।'
        : 'Fold middle finger to base of thumb, apply gentle thumb pressure.',
      precautions: isHi ? 'पूर्ण स्वस्थ होने के बाद इसे लगातार अभ्यास में न रखें।' : 'Do not practice continuously when completely healthy.'
    }
  ];

  // 4 Classical Asana Postures
  const asanasList = [
    {
      id: 'padmasana',
      name: isHi ? '1. पद्मासन (कमलासन)' : '1. Padmasana (Lotus Pose)',
      subtitle: isHi ? 'आसनों का राजा - सर्वोच्च स्थिरता व समाधि' : 'King of Asanas - Supreme Stillness',
      icon: '🪷',
      whyPractice: isHi
        ? 'पद्मासन में दोनों पैर एक-दूसरे पर बंध जाने से निचले शरीर में रक्त का प्रवाह कम होकर रीढ़, मस्तिष्क और हृदय की ओर बढ़ जाता है। इससे मन तुरंत एकाग्र होता है।'
        : 'Locks lower extremity circulation, redirecting arterial blood flow upwards to cerebral cortex and spinal chakras.',
      benefits: isHi
        ? 'रीढ़ की हड्डी 90 डिग्री स्वतः सीधी रहती है। मूलाधार से सहस्रार तक प्राण ऊर्जा का निरंतर ऊर्ध्वगमन होता है। समाधि में प्रवेश सुगम होता है।'
        : 'Maintains flawless erect spine without muscular strain, channels kundalini upwards, and stabilizes heart rate.',
      timing: isHi ? 'प्रातः संध्या जप, प्राणायाम व ध्यान के समय; सामर्थ्यानुसार 15 मिनट से 1 घंटा।' : 'Morning or evening japa; 15 mins to 1 hour based on capacity.',
      vidhi: isHi
        ? 'दाहिने पैर को मोड़कर बाईं जांघ पर और बाएं पैर को मोड़कर दाईं जांघ पर रखें। दोनों हथेलियां घुटनों पर ज्ञान मुद्रा में स्थापित करें। मेरुदंड सीधा रहे।'
        : 'Place right foot on left thigh, left foot on right thigh. Rest hands on knees in Gyan Mudra with upright spine.',
      precautions: isHi ? 'गंभीर घुटनों के दर्द या साइटिका में जबरदस्ती न करें।' : 'Do not force if having severe knee trauma or acute sciatica.'
    },
    {
      id: 'siddhasana',
      name: isHi ? '2. सिद्धासन (सिद्ध पुरुषों का प्रिय)' : '2. Siddhasana (Adept Pose)',
      subtitle: isHi ? 'ब्रह्मचर्य व 72,000 नाड़ियों की शुद्धि' : 'Awakens Kundalini & 72,000 Nadis',
      icon: '🧘‍♂️',
      whyPractice: isHi
        ? 'हठयोग प्रदीपिका के अनुसार: "सिद्धासनं समं नास्ति" - सिद्धासन के समान कोई आसन नहीं। यह सुषुम्ना नाड़ी के द्वार को तुरंत खोल देता है।'
        : 'Hatha Yoga Pradipika declares Siddhasana as unmatched. It exerts direct pressure on the perineum, triggering Muladhara stimulation.',
      benefits: isHi
        ? 'काम-वासना पर विजय, वीर्य रक्षा (ब्रह्मचर्य), 72,000 नाड़ियों की शुद्धि और मंत्र सिद्धि में सबसे तीव्र फलदायी आसन।'
        : 'Mastery over sexual vitality, purification of 72,000 nadis, and rapid awakening of central sushumna channel.',
      timing: isHi ? 'ब्रह्ममुहूर्त या अर्धरात्रि साधना में 30 से 60 मिनट।' : 'Brahma Muhurta or late evening; 30 to 60 minutes.',
      vidhi: isHi
        ? 'बाईं एड़ी को गुदा व जननेंद्रिय के मध्य (सियोनी नाड़ी) पर दबाकर रखें। दाईं एड़ी को जननेंद्रिय के ठीक ऊपर स्थापित करें। दृष्टि नासिकाग्र या आज्ञा चक्र पर रखें।'
        : 'Press left heel firmly against perineum; place right heel above reproductive organ. Focus gaze at tip of nose or third eye.',
      precautions: isHi ? 'सियोनी नाड़ी पर दबाव सहज रखें, दर्द होने पर स्थिति बदलें।' : 'Pressure at perineum must be comfortable, never painful.'
    },
    {
      id: 'sukhasana',
      name: isHi ? '3. सुखासन (सहज आलती-पालती)' : '3. Sukhasana (Easy / Joyful Pose)',
      subtitle: isHi ? 'दीर्घकालीन जप हेतु अत्यंत सुगम' : 'Comfortable for Long Chanting',
      icon: '🌿',
      whyPractice: isHi
        ? 'जब साधक को कई घंटों तक लगातार अखंड जप करना हो, तब शरीर में कोई दर्द या अकड़न न हो, इसके लिए सुखासन सर्वश्रेष्ठ है।'
        : 'Provides effortless physical ease, ensuring no physical discomfort distracts the mind during lengthy chanting sessions.',
      benefits: isHi
        ? 'घुटनों पर शून्य दबाव। वृद्ध, रोगी अथवा नए साधक भी घंटों जप कर सकते हैं। रक्तचाप सामान्य रहता है और मानसिक शांति मिलती है।'
        : 'Zero strain on knee joints; allows elderly and beginners to chant for hours peacefully without distraction.',
      timing: isHi ? 'किसी भी समय, विशेषकर 1 से 3 घंटे के लंबे नाम जप या अखंड पाठ में।' : 'Anytime, particularly during long multi-hour Naam Jaap sankirtan.',
      vidhi: isHi
        ? 'सामान्य रूप से दोनों पैरों को मोड़कर आलती-पालती लगाकर बैठें। यदि कमर में दर्द हो तो नितंब के नीचे कंबल या तकिया रखें ताकि रीढ़ सीधी रहे।'
        : 'Sit cross-legged naturally. Place folded blanket under sit bones to keep spine naturally upright.',
      precautions: isHi ? 'पीठ को कूबड़ (झुकाकर) न रखें, मेरुदंड सीधा रहना अनिवार्य है।' : 'Do not slouch; keep spine straight.'
    },
    {
      id: 'vajrasana',
      name: isHi ? '4. वज्रासन (वज्र शक्ति मुद्रा)' : '4. Vajrasana (Thunderbolt Pose)',
      subtitle: isHi ? 'जठराग्नि प्रदीप्त व मानसिक दृढ़ता' : 'Enhances Digestion & Pranic Strength',
      icon: '⚡',
      whyPractice: isHi
        ? 'एकमात्र आसन जिसे भोजन के तुरंत बाद भी किया जा सकता है। यह अपान वायु और जठराग्नि को जाग्रत कर शरीर को वज्र जैसा बनाता है।'
        : 'The only posture safe immediately after eating. Activates digestive fire and eliminates lethargy completely.',
      benefits: isHi
        ? 'पाचन तंत्र लोहे की तरह मजबूत। आलस्य, तंद्रा और गैस का नाश। मन में वज्र के समान संकल्प शक्ति और एकाग्रता आती है।'
        : 'Fortifies digestive fire, dispels sluggishness, and instills unbreakable willpower and concentration.',
      timing: isHi ? 'भोजन के तुरंत बाद 10-15 मिनट अथवा ध्यान के समय 20 मिनट।' : '10-15 mins immediately post meal or 20 mins during meditation.',
      vidhi: isHi
        ? 'घुटनों को मोड़कर अपनी एड़ियों पर बैठें। पैरों के दोनों अंगूठे आपस में मिले हों और एड़ियां बाहर की ओर फैली हों। हथेलियां घुटनों पर रखें।'
        : 'Kneel and sit back between heels with big toes touching. Rest palms gently on knees with straight posture.',
      precautions: isHi ? 'घुटनों में गंभीर सूजन या चोट होने पर न करें।' : 'Avoid if suffering from severe knee ligament damage.'
    }
  ];

  // 7 Kundalini Chakra Awakening Mudras Data
  const chakrasList = [
    {
      id: 'muladhara',
      name: isHi ? '1. मूलाधार चक्र (Root Chakra)' : '1. Muladhara Chakra (Root)',
      petals: isHi ? '4 दल कमल' : '4 Petals',
      location: isHi ? 'रीढ़ की हड्डी का सबसे निचला छोर (गुदा व जननेंद्रिय मध्य)' : 'Base of spine, perineum',
      color: isHi ? 'रक्त लाल (Deep Crimson Red)' : 'Deep Crimson Red',
      bijaMantra: 'लं (LAM)',
      deity: isHi ? 'भगवान श्री गणेश' : 'Lord Ganesha',
      mudraName: isHi ? 'भू-स्पर्श / पृथ्वी मुद्रा' : 'Bhumisparsha / Prithvi Mudra',
      element: isHi ? 'पृथ्वी तत्व (Earth)' : 'Earth Element',
      whyPractice: isHi
        ? 'मूलाधार समस्त आध्यात्मिक ऊर्जा (कुंडलिनी शक्ति) का आधार है। जब तक मूलाधार स्थिर नहीं होता, तब तक व्यक्ति में भय, असुरक्षा और गरीबी का भाव बना रहता है।'
        : 'Foundation of the entire subtle energy system. Houses dormant Kundalini Shakti. When blocked, causes chronic fear and instability.',
      benefits: isHi
        ? 'भय, असुरक्षा, चिंता का समूल नाश। असीम शारीरिक ऊर्जा, आत्मविश्वास, रीढ़ व हड्डियों की मजबूती। धन व भौतिक समृद्धि में स्थिरता।'
        : 'Eliminates irrational fears, roots financial stability, fortifies skeletal system, and anchors supreme confidence.',
      timing: isHi ? 'प्रातः सूर्योदय के समय पूर्व दिशा की ओर मुख करके 15-20 मिनट "लं" मंत्र जप के साथ।' : 'Sunrise facing East with "LAM" chanting for 15-20 mins.',
      technique: isHi
        ? 'पृथ्वी मुद्रा लगाएं (अनामिका + अंगूठे का पोर मिलाएं) अथवा दाहिने हाथ से भूमि का स्पर्श करें। रीढ़ के आधार पर रक्त लाल प्रकाश का ध्यान करते हुए "लं" का गूंजन करें।'
        : 'Form Prithvi mudra (ring + thumb) or touch ground. Visualize crimson red glow at spine base and chant "LAM".'
    },
    {
      id: 'swadhisthana',
      name: isHi ? '2. स्वाधिष्ठान चक्र (Sacral Chakra)' : '2. Swadhisthana Chakra (Sacral)',
      petals: isHi ? '6 दल कमल' : '6 Petals',
      location: isHi ? 'नाभि से 2 इंच नीचे (जननेंद्रिय स्तर)' : '2 inches below navel, pubic bone',
      color: isHi ? 'चमकीला नारंगी (Radiant Orange)' : 'Radiant Orange',
      bijaMantra: 'वं (VAM)',
      deity: isHi ? 'भगवान ब्रह्मा व देवी सरस्वती' : 'Lord Brahma & Saraswati',
      mudraName: isHi ? 'योनि / शक्ति मुद्रा' : 'Yoni / Shakti Mudra',
      element: isHi ? 'जल तत्व (Water)' : 'Water Element',
      whyPractice: isHi
        ? 'यह चक्र काम, वासना, भावना और रचनात्मकता का केंद्र है। इसका जागरण काम ऊर्जा को ओज और दिव्य तेज में रूपांतरित कर देता है।'
        : 'Controls emotional flow, creativity, and primal desires. Its awakening transmutes raw sexual energy into sublime spiritual ojas.',
      benefits: isHi
        ? 'कामुकता और व्यसनों पर पूर्ण नियंत्रण। अद्भुत आकर्षण, वाकपटुता, रचनात्मक प्रतिभा और प्रजनन अंगों का पूर्ण स्वास्थ्य।'
        : 'Transmutes desires into creative genius, enhances magnetic personal aura, and heals reproductive imbalances.',
      timing: isHi ? 'प्रातः अथवा संध्या समय 15 मिनट "वं" बीज मंत्र के साथ।' : 'Morning or evening for 15 mins with "VAM" chanting.',
      technique: isHi
        ? 'दोनों हाथों की उंगलियों को आपस में फंसाएं, तर्जनी को तानकर सीधा जोड़ें और अंगूठों को पीछे की ओर जोड़कर त्रिकोण बनाएं। नाभि के नीचे नारंगी प्रकाश का ध्यान करें।'
        : 'Interlace middle, ring, pinky fingers; extend index fingers touching upwards, join thumbs pointing backwards.',
      precautions: isHi ? 'क्रोध की अवस्था में न करें, शांत मन से बैठें।' : 'Do not practice in agitated mental state.'
    },
    {
      id: 'manipura',
      name: isHi ? '3. मणिपूर चक्र (Solar Plexus)' : '3. Manipura Chakra (Navel)',
      petals: isHi ? '10 दल कमल' : '10 Petals',
      location: isHi ? 'नाभि केंद्र (Navel / Solar Plexus)' : 'Navel center',
      color: isHi ? 'स्वर्णिम सूर्य पीला (Golden Sun Yellow)' : 'Golden Sun Yellow',
      bijaMantra: 'रं (RAM)',
      deity: isHi ? 'रुद्र शिव व देवी लाकिनी' : 'Rudra Shiva & Lakini',
      mudraName: isHi ? 'मातंगी / सूर्य मुद्रा' : 'Matangi / Surya Mudra',
      element: isHi ? 'अग्नि तत्व (Fire)' : 'Fire Element',
      whyPractice: isHi
        ? 'यह शरीर का ऊर्जा पावरहाउस है। यह जठराग्नि और इच्छाशक्ति (Willpower) को नियंत्रित करता है। दुर्बल मणिपूर व्यक्ति को आलसी और डरपोक बनाता है।'
        : 'The biological power plant of the body. Fuels willpower, ambition, and digestion. Awakening it gives heroic courage.',
      benefits: isHi
        ? 'अतुलनीय आत्म-विश्वास, नेतृत्व क्षमता और विजय। पाचन तंत्र शक्तिशाली बनता है। मधुमेह (Diabetes) व पेट के रोगों में लाभ।'
        : 'Bestows heroic determination, cures diabetes and digestive weaknesses, and burns lethargy away.',
      timing: isHi ? 'प्रातः खाली पेट 15 मिनट "रं" बीज मंत्र के साथ।' : 'Morning on empty stomach for 15 mins with "RAM" chanting.',
      technique: isHi
        ? 'दोनों हाथों की उंगलियों को फंसाकर मध्यमा (दोनों बीच की उंगलियों) को सीधा जोड़कर छाती के सामने रखें। नाभि में प्रचंड सूर्य का ध्यान करें।'
        : 'Clasp fingers at solar plexus; extend both middle fingers straight together pointing outward.',
      precautions: isHi ? 'पेट में अल्सर या अत्यधिक पित्त होने पर 10 मिनट से अधिक न करें।' : 'Limit to 10 mins if suffering from gastric ulcers.'
    },
    {
      id: 'anahata',
      name: isHi ? '4. अनाहत चक्र (Heart Chakra)' : '4. Anahata Chakra (Heart)',
      petals: isHi ? '12 दल कमल' : '12 Petals',
      location: isHi ? 'छाती के मध्य (हृदय प्रदेश)' : 'Center of chest, heart',
      color: isHi ? 'तेजस्वी पन्ना हरा / स्वर्णिम' : 'Emerald Green / Gold',
      bijaMantra: 'यं (YAM)',
      deity: isHi ? 'भगवान श्री हरि विष्णु व लक्ष्मी' : 'Lord Vishnu & Lakshmi',
      mudraName: isHi ? 'पद्म मुद्रा (कमल मुद्रा)' : 'Padma / Lotus Mudra',
      element: isHi ? 'वायु तत्व (Air)' : 'Air Element',
      whyPractice: isHi
        ? 'हृदय चक्र दिव्य प्रेम, करुणा और ईश्वर भक्ति का द्वार है। यहीं पर अनाहत नाद (अखंड दैवीय ध्वनि) गूंजती है।'
        : 'Gateway to unconditional divine love, compassion, and bhakti. Resonates with the unstruck cosmic sound (Anahata Naad).',
      benefits: isHi
        ? 'घृणा, ईर्ष्या, अवसाद और अकेलापन समाप्त। उच्च रक्तचाप व हृदय रोग दूर। सर्वजन वशीकरण व सात्विक आकर्षण प्राप्त होता है।'
        : 'Dissolves grief and resentment, regulates blood pressure, heals cardiac distress, and radiates irresistible divine love.',
      timing: isHi ? 'प्रातः सूर्योदय अथवा सायं गोधूलि वेला में 20 मिनट "यं" मंत्र के साथ।' : 'Sunrise or twilight for 20 mins with "YAM" chanting.',
      technique: isHi
        ? 'हृदय के सामने दोनों हथेलियों की कलाई और कनिष्ठिका व अंगूठे को जोड़े रखें, बाकी तीनों उंगलियों को कमल के फूल की तरह खोल दें।'
        : 'Touch wrists, thumbs, and little finger tips together; spread index, middle, and ring fingers like a blooming lotus.',
      precautions: isHi ? 'अति-भावुक होने पर मन को शांत रखें।' : 'Breathe gently; remain balanced.'
    },
    {
      id: 'vishuddha',
      name: isHi ? '5. विशुद्ध चक्र (Throat Chakra)' : '5. Vishuddha Chakra (Throat)',
      petals: isHi ? '16 दल कमल' : '16 Petals',
      location: isHi ? 'कंठ कूप (गले का मध्य भाग)' : 'Throat hollow, thyroid',
      color: isHi ? 'आकाशीय नीला (Sky Blue / Cyan)' : 'Sky Blue / Cyan',
      bijaMantra: 'हं (HAM)',
      deity: isHi ? 'सदाशिव व देवी शाकम्भरी' : 'Sadashiva & Shakambhari',
      mudraName: isHi ? 'शंख मुद्रा / आकाश मुद्रा' : 'Shankh / Akash Mudra',
      element: isHi ? 'आकाश तत्व (Ether / Space)' : 'Ether Element',
      whyPractice: isHi
        ? 'यह चक्र वाणी की सिद्धि (वाक्-सिद्धि) और सत्य अभिव्यक्ति का केंद्र है। इसका जागरण व्यक्ति के शब्दों को ब्रह्म वाक्य बना देता है।'
        : 'Center of truth, articulation, and Vaak Siddhi (prophetic speech). Transforms normal speech into hypnotic divine frequency.',
      benefits: isHi
        ? 'वाणी में सम्मोहन व प्रभाव। थायरॉइड, टॉन्सिल और गले के रोग समूल नष्ट। साधक जो कहता है वह सत्य होने लगता है।'
        : 'Bestows enchanting eloquence, cures thyroid and vocal disorders, and manifests truthful speech (Vaak Siddhi).',
      timing: isHi ? 'जप करने से ठीक पूर्व अथवा प्रातः 15 मिनट "हं" बीज मंत्र के साथ।' : 'Immediately prior to chanting for 15 mins with "HAM" sound.',
      technique: isHi
        ? 'बाएं हाथ के अंगूठे को दाहिने हाथ की चार उंगलियों में पकड़ें, और दाहिने अंगूठे को बाईं मध्यमा से स्पर्श कराकर शंख का रूप दें।'
        : 'Wrap right hand fingers around left thumb; touch right thumb to left middle finger forming a conch shape.',
      precautions: isHi ? 'गले में गंभीर संक्रमण हो तो जोर से न बोलें।' : 'Do not vocalize loudly if experiencing acute throat infection.'
    },
    {
      id: 'ajna',
      name: isHi ? '6. आज्ञा चक्र (Third Eye Chakra)' : '6. Ajna Chakra (Third Eye)',
      petals: isHi ? '2 दल कमल (हं व क्षं)' : '2 Petals (Ham & Ksham)',
      location: isHi ? 'दोनों भौंहों के मध्य (भ्रूमध्य / त्रिकूट)' : 'Between eyebrows, Pineal gland',
      color: isHi ? 'नील वर्ण / दिव्य श्वेत ज्योति' : 'Indigo / Radiant White Light',
      bijaMantra: 'ॐ (OM)',
      deity: isHi ? 'परम गुरु / अर्धनारीश्वर' : 'Supreme Guru / Ardhanarishvara',
      mudraName: isHi ? 'हाकिनी मुद्रा / ज्ञान चक्र' : 'Hakini Mudra',
      element: isHi ? 'महत्तत्व / प्रज्ञा (Pure Consciousness)' : 'Pure Intuition / Intellect',
      whyPractice: isHi
        ? 'यह त्रिनेत्र है - भूत, भविष्य और वर्तमान का दर्शन कराने वाली अंतःप्रज्ञा (Intuition)। इसे जाग्रत करने से गुरु का सीधा मार्गदर्शन मिलता है।'
        : 'The sacred Third Eye. Seat of clairvoyance, intuition, and telepathy. Governs the pineal and master pituitary glands.',
      benefits: isHi
        ? 'पूर्वाभास (भविष्य का ज्ञान), टेलीपैथी, सूक्ष्म जगत की अनुभूति, असीम स्मरण शक्ति और एकाग्रता। सिरदर्द व अनिद्रा का नाश।'
        : 'Awakens clairvoyance, psychic foresight, photographic memory, and eliminates mental illusions.',
      timing: isHi ? 'ब्रह्ममुहूर्त अथवा अर्धरात्रि में 20 से 30 मिनट "ॐ" की गूंज के साथ।' : 'Brahma Muhurta or midnight for 20-30 mins with "OM" vibration.',
      technique: isHi
        ? 'दोनों हाथों की दसों उंगलियों के पोरों को आमने-सामने एक-दूसरे से हल्के से स्पर्श कराएं। भ्रूमध्य में दिव्य ज्योति का ध्यान करें।'
        : 'Touch fingertips of both hands together, forming an open cage. Gaze softly inward at the space between eyebrows.',
      precautions: isHi ? 'आंखों पर जोर न डालें, ध्यान को सहज और सौम्य रखें।' : 'Do not strain eyes; keep inner gaze relaxed.'
    },
    {
      id: 'sahasrara',
      name: isHi ? '7. सहस्रार चक्र (Crown Chakra)' : '7. Sahasrara Chakra (Crown)',
      petals: isHi ? '1000 दल कमल (सहस्रदल)' : '1000 Petals',
      location: isHi ? 'सिर का शीर्ष भाग (ब्रह्मरंध्र / तालु)' : 'Crown of head, Brahma Randhra',
      color: isHi ? 'सहस्र दल ज्योति / जामुनी-स्वर्ण-श्वेत' : 'Violet, Gold & Diamond Light',
      bijaMantra: 'अखंड ओंकार (SILENT AUM)',
      deity: isHi ? 'परब्रह्म परमेश्वर (साक्षात् परमात्मा)' : 'Parabrahma / Supreme Cosmos',
      mudraName: isHi ? 'उत्तरबोधि / महामुद्रा' : 'Uttarabodhi Mudra',
      element: isHi ? 'परम चैतन्य (Cosmic Consciousness)' : 'Cosmic Consciousness',
      whyPractice: isHi
        ? 'यह मानव चेतना का सर्वोच्च शिखर है। यहाँ पहुँचकर जीवात्मा परमात्मा में लीन हो जाती है। यह मोक्ष और कैवल्य का परम धाम है।'
        : 'Apex of spiritual evolution. Where individual jiva dissolves into infinite universal awareness. The state of eternal bliss and liberation (Moksha).',
      benefits: isHi
        ? 'अद्वैत की अनुभूति, जन्म-मृत्यु के चक्र से मुक्ति, असीम आनंद, समस्त भयों व बंधनों का पूर्ण नाश और जीवन्मुक्ति।'
        : 'Experience of non-dual cosmic oneness, complete liberation from karmic cycles, and unending divine bliss.',
      timing: isHi ? 'ध्यान के शिखर पर अथवा प्रातः 20-40 मिनट मौन ध्यान में।' : 'Peak of meditation or dawn; 20-40 mins in silent contemplation.',
      technique: isHi
        ? 'दोनों हाथों की तर्जनी उंगलियों को ऊपर की ओर जोड़ें, अंगूठों को नीचे की ओर जोड़ें और बाकी उंगलियों को आपस में फंसा लें। सिर के ऊपर अनंत प्रकाश का ध्यान करें।'
        : 'Interlock all fingers except index and thumbs; point index fingers straight upward and thumbs pointing downward.',
      precautions: isHi ? 'यह सर्वोच्च अवस्था है, इसे बिना मूलाधार स्थिर किए जल्दबाजी में न करें।' : 'Ground lower chakras first before extensive crown meditation.'
    }
  ];

  // Shastric Rosary Rules Data (माला पकड़ने की शास्त्रोक्त विधि)
  const malaHoldingRules = [
    {
      id: 'finger_rule',
      title: isHi ? '1. मध्यमा व अंगूठे का नियम (तर्जनी वर्जित)' : '1. Middle Finger & Thumb Rule',
      icon: '🚫',
      status: 'critical',
      heading: isHi ? 'तर्जनी (पहली उंगली) का स्पर्श महादोष है' : 'Index Finger Must Never Touch',
      shloka: '"तर्जन्या न स्पृशेत् सूत्रं न चालयेत् कदाचन । तर्जनी स्पर्शात् सर्वं कर्म निष्फलं भवति ॥"',
      detail: isHi
        ? 'शास्त्रों के अनुसार तर्जनी उंगली अहंकार व क्रोध की द्योतक है। जप करते समय माला केवल मध्यमा (बड़ी उंगली) के तीसरे पोर पर रखी जाती है और अंगूठे से मणके को अपनी ओर (हृदय की दिशा में) खींचा जाता है। तर्जनी को माला से अलग, ऊपर उठाकर रखें।'
        : 'The index finger represents ego and anger. Rest the rosary on the middle finger and pull beads toward your heart using your thumb. Keep index finger strictly isolated.'
    },
    {
      id: 'sumeru_rule',
      title: isHi ? '2. सुमेरु उल्लंघन निषेध' : '2. Sumeru (Meru Bead) Rule',
      icon: '⛰️',
      status: 'critical',
      heading: isHi ? 'सुमेरु को कभी लांघा नहीं जाता' : 'Never Cross The Meru Bead',
      shloka: '"आवर्त्य तु जपेद् देवि सुमेरुं न च लङ्घयेत् । सुमेरुं लङ्घयेद्यस्तु स पापभाग् भवेत् ॥"',
      detail: isHi
        ? 'माला का 108वां सबसे बड़ा मणका "सुमेरु" कहलाता है, जो साक्षात् परब्रह्म व गुरु का प्रतीक है। जब जप करते हुए 108वां मणका आ जाए, तो सुमेरु को पार न करें; बल्कि माला को वहीं से 180 डिग्री घुमाकर उल्टी दिशा में अगली माला आरंभ करें।'
        : 'The 108th head bead is Sumeru (representing the Guru/Divine). Never cross over it. Rotate the rosary 180 degrees and chant backwards for the next round.'
    },
    {
      id: 'gaumukhi_rule',
      title: isHi ? '3. गौमुखी थैली का विधान' : '3. Gaumukhi Cloth Bag Rule',
      icon: '👜',
      status: 'important',
      heading: isHi ? 'माला को सदैव गुप्त रखकर जपें' : 'Keep Rosary Concealed',
      shloka: '"गोपयेत् देवतां मन्त्रं गोपयेत् जपमालिकाम् । प्रकाशनात् सिद्धिक्षयो भवति ॥"',
      detail: isHi
        ? 'जप करते समय माला को खुला नहीं रखना चाहिए। किसी की दृष्टि माला पर न पड़े, इसलिए माला को "गौमुखी थैली" के भीतर रखकर जपें अथवा एक स्वच्छ सूती वस्त्र से हाथ को ढंक लें। गुप्त जप का फल सहस्र गुना होता है।'
        : 'Never expose your japa mala to public view. Enclose your hand and mala inside a Gaumukhi bag or cover with a clean white cloth.'
    },
    {
      id: 'height_rule',
      title: isHi ? '4. माला की ऊंचाई (हृदय चक्र स्तर)' : '4. Elevation at Heart Level',
      icon: '❤️',
      status: 'important',
      heading: isHi ? 'नाभि से नीचे या नाक से ऊपर न रखें' : 'Keep Level with Heart',
      shloka: '"हृत्प्रदेशे तु माला स्यात् नाभौ वा न तु पादयोः ॥"',
      detail: isHi
        ? 'जप करते समय हाथ को हृदय चक्र (छाती के मध्य) के समकक्ष रखना चाहिए। हाथ को कभी भी नाभि से नीचे न लटकाएं और न ही मुख के बहुत ऊपर ले जाएं। माला को जमीन पर स्पर्श न होने दें।'
        : 'Hold the rosary comfortably at chest level opposite your heart. Never let the mala drop below the navel or touch the floor.'
    }
  ];

  // =========================================================================
  // DEDICATED REALISTIC INLINE VECTOR RENDERERS (ZERO MISSING ASSETS)
  // =========================================================================

  // 1. ANATOMICALLY DETAILED HASTA MUDRA SVG VISUALIZER
  const renderMudraVisual = (mudraId: string) => {
    switch (mudraId) {
      case 'gyan':
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="gyanGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="1" />
                <stop offset="70%" stopColor="#EA580C" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="mudraSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FED7AA" />
                <stop offset="50%" stopColor="#FDBA74" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>
            <rect width="240" height="200" rx="20" fill="#130722" />
            <circle cx="120" cy="90" r="75" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
            {/* Extended 3 Fingers (Middle, Ring, Pinky) */}
            <path d="M 120 180 L 140 100 C 142 80, 160 80, 162 100 L 160 180" fill="url(#mudraSkin)" stroke="#9A3412" strokeWidth="2" />
            <path d="M 145 180 L 170 110 C 172 90, 190 90, 192 110 L 180 180" fill="url(#mudraSkin)" stroke="#9A3412" strokeWidth="2" />
            <path d="M 165 180 L 195 130 C 197 115, 215 115, 216 130 L 195 185" fill="url(#mudraSkin)" stroke="#9A3412" strokeWidth="2" />
            {/* Gyan Mudra Circular Nexus (Thumb & Index) */}
            <path d="M 85 180 C 85 150, 75 115, 85 95 C 95 75, 115 80, 115 95 C 115 110, 110 130, 125 180" fill="url(#mudraSkin)" stroke="#9A3412" strokeWidth="2" />
            <path d="M 60 180 C 55 155, 55 120, 75 95 C 90 75, 110 80, 110 95 C 95 115, 80 150, 75 185" fill="url(#mudraSkin)" stroke="#9A3412" strokeWidth="2" />
            {/* Glowing Consciousness Touchpoint */}
            <circle cx="102" cy="88" r="16" fill="url(#gyanGlow)" />
            <circle cx="102" cy="88" r="6" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Badges */}
            <text x="120" y="28" fill="#FDE047" fontSize="12" fontWeight="900" textAnchor="middle">ज्ञान मुद्रा (GYAN MUDRA)</text>
            <text x="102" y="125" fill="#FEF08A" fontSize="9" fontWeight="bold" textAnchor="middle">वायु + अग्नि स्पर्श</text>
          </svg>
        );

      case 'dhyan':
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <defs>
              <linearGradient id="dhyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FED7AA" />
                <stop offset="60%" stopColor="#FDBA74" />
                <stop offset="100%" stopColor="#C2410C" />
              </linearGradient>
            </defs>
            <rect width="240" height="200" rx="20" fill="#130722" />
            <text x="120" y="28" fill="#FDE047" fontSize="12" fontWeight="900" textAnchor="middle">ध्यान मुद्रा (DHYANA MUDRA)</text>
            {/* Left Lower Palm (Base Bowl) */}
            <path d="M 50 145 C 70 165, 170 165, 190 145 C 180 125, 60 125, 50 145 Z" fill="url(#dhyanGrad)" stroke="#9A3412" strokeWidth="2" />
            {/* Right Upper Palm Resting In Left */}
            <path d="M 60 135 C 80 155, 160 155, 180 135 C 170 115, 70 115, 60 135 Z" fill="url(#dhyanGrad)" stroke="#9A3412" strokeWidth="2" />
            {/* Touching Thumbs forming Cosmic Triangle */}
            <path d="M 85 125 C 95 90, 115 85, 120 85 C 125 85, 145 90, 155 125 Z" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            <circle cx="120" cy="85" r="14" fill="#F59E0B" fillOpacity="0.4" />
            <circle cx="120" cy="85" r="5" fill="#FDE047" stroke="#FFF" strokeWidth="1.5" />
            <text x="120" y="112" fill="#FEF08A" fontSize="9" fontWeight="bold" textAnchor="middle">अंगूठों का पावन मिलन</text>
            <text x="120" y="182" fill="#FDBA74" fontSize="9" textAnchor="middle">ईड़ा व पिंगला संतुलन (नाभि स्तर)</text>
          </svg>
        );

      case 'pran':
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="pranGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="1" />
                <stop offset="70%" stopColor="#059669" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="240" height="200" rx="20" fill="#130722" />
            <text x="120" y="28" fill="#34D399" fontSize="12" fontWeight="900" textAnchor="middle">प्राण मुद्रा (PRANA MUDRA)</text>
            {/* Straight Index and Middle Fingers */}
            <path d="M 85 180 L 85 80 C 85 65, 105 65, 105 80 L 105 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <path d="M 110 180 L 110 70 C 110 55, 130 55, 130 70 L 130 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            {/* Folded Ring & Pinky joining Thumb */}
            <path d="M 135 180 C 140 130, 160 115, 150 100 C 140 85, 115 105, 135 180" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <path d="M 60 180 C 65 140, 110 105, 140 98" fill="none" stroke="#9A3412" strokeWidth="2.5" />
            {/* Vitality Nexus Aura */}
            <circle cx="145" cy="100" r="18" fill="url(#pranGlow)" />
            <circle cx="145" cy="100" r="6" fill="#34D399" stroke="#FFF" strokeWidth="1.5" />
            <text x="120" y="182" fill="#6EE7B7" fontSize="9" fontWeight="bold" textAnchor="middle">अनामिका + कनिष्ठिका + अंगूठा (जीवन शक्ति)</text>
          </svg>
        );

      case 'vayu':
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <rect width="240" height="200" rx="20" fill="#130722" />
            <text x="120" y="28" fill="#60A5FA" fontSize="12" fontWeight="900" textAnchor="middle">वायु मुद्रा (VAYU MUDRA)</text>
            {/* 3 Straight Fingers */}
            <path d="M 110 180 L 110 70 C 110 55, 130 55, 130 70 L 130 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <path d="M 135 180 L 135 85 C 135 70, 155 70, 155 85 L 155 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <path d="M 160 180 L 160 105 C 160 90, 180 90, 180 105 L 180 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            {/* Folded Index Finger under Thumb */}
            <path d="M 85 180 C 80 135, 75 125, 95 120 C 105 115, 105 135, 85 155" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <path d="M 65 180 C 65 150, 85 125, 105 120 C 115 118, 115 135, 75 175" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <circle cx="100" cy="122" r="14" fill="#3B82F6" fillOpacity="0.4" />
            <circle cx="100" cy="122" r="5" fill="#60A5FA" stroke="#FFF" strokeWidth="1.5" />
            <text x="120" y="182" fill="#93C5FD" fontSize="9" fontWeight="bold" textAnchor="middle">तर्जनी मुड़ी हुई + अंगूठे का दबाव (वात शमन)</text>
          </svg>
        );

      case 'apana':
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <rect width="240" height="200" rx="20" fill="#130722" />
            <text x="120" y="28" fill="#F472B6" fontSize="12" fontWeight="900" textAnchor="middle">अपान मुद्रा (APANA MUDRA)</text>
            {/* Extended Index & Pinky */}
            <path d="M 75 180 L 75 80 C 75 65, 95 65, 95 80 L 95 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <path d="M 165 180 L 165 105 C 165 90, 185 90, 185 105 L 185 180" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            {/* Folded Middle & Ring joining Thumb */}
            <circle cx="120" cy="95" r="16" fill="#EC4899" fillOpacity="0.4" />
            <circle cx="120" cy="95" r="6" fill="#F472B6" stroke="#FFF" strokeWidth="1.5" />
            <text x="120" y="182" fill="#FBCFE8" fontSize="9" fontWeight="bold" textAnchor="middle">मध्यमा + अनामिका + अंगूठा (शुद्धिकरण)</text>
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
            <rect width="240" height="200" rx="20" fill="#130722" />
            <text x="120" y="30" fill="#FDE047" fontSize="12" fontWeight="900" textAnchor="middle">हस्त मुद्रा विधान</text>
            <circle cx="120" cy="100" r="45" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 5" />
            <circle cx="120" cy="100" r="20" fill="#EA580C" fillOpacity="0.5" />
            <text x="120" y="105" fill="#FFF" fontSize="24" textAnchor="middle">🖐️</text>
            <text x="120" y="175" fill="#FDBA74" fontSize="10" textAnchor="middle">प्रामाणिक वैदिक ऊर्जा परिपथ</text>
          </svg>
        );
    }
  };

  // 2. DETAILED SITTING ASAN SVG VISUALIZER
  const renderAsanVisual = (asanId: string) => {
    return (
      <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-xl">
        <defs>
          <linearGradient id="asanYogiSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FED7AA" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <radialGradient id="auraSpine" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="180" rx="20" fill="#140826" />
        
        {/* Glowing Merudand (Spinal Cord Aura Line) */}
        <line x1="120" y1="40" x2="120" y2="150" stroke="#FDE047" strokeWidth="3" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="120" cy="40" r="16" fill="url(#auraSpine)" />

        {/* Head with Meditative Aura */}
        <circle cx="120" cy="48" r="14" fill="url(#asanYogiSkin)" stroke="#9A3412" strokeWidth="1.5" />
        {/* Torso */}
        <path d="M 106 64 C 95 80, 95 120, 104 140 L 136 140 C 145 120, 145 80, 134 64 Z" fill="url(#asanYogiSkin)" stroke="#9A3412" strokeWidth="1.5" />
        
        {/* Asana Specific Leg Foldings */}
        {asanId === 'padmasana' && (
          <>
            {/* Crossed thighs & locked lotus feet */}
            <path d="M 98 135 C 70 140, 50 155, 60 165 C 80 170, 160 170, 180 165 C 190 155, 170 140, 142 135 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            {/* Arms resting on knees with Gyan Mudra */}
            <path d="M 106 75 L 75 125 L 80 145" fill="none" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
            <path d="M 134 75 L 165 125 L 160 145" fill="none" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
            <circle cx="80" cy="145" r="5" fill="#FDE047" />
            <circle cx="160" cy="145" r="5" fill="#FDE047" />
          </>
        )}

        {asanId === 'siddhasana' && (
          <>
            {/* Perineum heel lock & upper foot placement */}
            <path d="M 100 135 C 75 145, 60 160, 75 168 C 100 172, 140 172, 165 168 C 180 160, 165 145, 140 135 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            <circle cx="120" cy="158" r="6" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
            <text x="120" y="174" fill="#FCA5A5" fontSize="7.5" fontWeight="bold" textAnchor="middle">सियोनी नाड़ी तालु बंध</text>
          </>
        )}

        {asanId === 'vajrasana' && (
          <>
            {/* Kneeling folded legs backwards under buttocks */}
            <path d="M 95 130 L 90 165 L 115 165 L 112 135 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2" />
            <path d="M 145 130 L 150 165 L 125 165 L 128 135 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2" />
            <text x="120" y="174" fill="#FEF08A" fontSize="7.5" fontWeight="bold" textAnchor="middle">एड़ियों पर स्थिर मेरुदंड</text>
          </>
        )}

        {asanId === 'sukhasana' && (
          <>
            {/* Gentle natural cross-legged alignment */}
            <path d="M 95 135 C 70 145, 55 160, 68 168 C 95 170, 145 170, 172 168 C 185 160, 170 145, 145 135 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <rect x="90" y="162" width="60" height="8" rx="4" fill="#A855F7" opacity="0.8" />
            <text x="120" y="174" fill="#E9D5FF" fontSize="7.5" textAnchor="middle">सुखद आसन कुशन</text>
          </>
        )}

        <text x="120" y="24" fill="#FDE047" fontSize="11" fontWeight="900" textAnchor="middle">
          {asanId === 'padmasana' ? 'पद्मासन - 90° मेरुदंड समाधि' : asanId === 'siddhasana' ? 'सिद्धासन - सुषुम्ना जागरण' : asanId === 'vajrasana' ? 'वज्रासन - पाचक व वज्र शक्ति' : 'सुखासन - दीर्घकालीन सहज जप'}
        </text>
      </svg>
    );
  };

  // 3. DETAILED 7 KUNDALINI CHAKRA SVG VISUALIZER
  const renderChakraVisual = (chakra: typeof chakrasList[0]) => {
    return (
      <svg viewBox="0 0 240 200" className="w-full h-full drop-shadow-2xl">
        <defs>
          <radialGradient id="chakraCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="35%" stopColor="#F59E0B" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#180A2D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="200" rx="20" fill="#10051E" />
        
        {/* Outer Aura Ring with Rays */}
        <circle cx="120" cy="95" r="70" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
        <circle cx="120" cy="95" r="54" fill="none" stroke="#FDE047" strokeWidth="2" opacity="0.6" />
        
        {/* Lotus Petals Geometry */}
        <circle cx="120" cy="95" r="42" fill="#1C0938" stroke="#F59E0B" strokeWidth="2" />
        
        {/* Chakra Energy Core Glow */}
        <circle cx="120" cy="95" r="28" fill="url(#chakraCoreGlow)" />
        
        {/* Sacred Bija Mantra in Center */}
        <text x="120" y="104" fill="#1F0833" fontSize="22" fontWeight="900" textAnchor="middle" style={{ fontFamily: 'Rozha One, Mukta, serif' }}>
          {chakra.bijaMantra.split(' ')[0]}
        </text>

        {/* Chakra Metadata Tags */}
        <text x="120" y="24" fill="#FDE047" fontSize="12" fontWeight="900" textAnchor="middle">
          {chakra.name.split('(')[0]}
        </text>
        <text x="120" y="165" fill="#FEF08A" fontSize="10" fontWeight="bold" textAnchor="middle">
          मुद्रा: {chakra.mudraName}
        </text>
        <text x="120" y="182" fill="#FDBA74" fontSize="9" textAnchor="middle">
          तत्व: {chakra.element} | कमल: {chakra.petals}
        </text>
      </svg>
    );
  };

  return (
    <div role="dialog" aria-label={isHi ? 'करमाला और हस्त मुद्रा' : 'Kar-Mala and hand gestures'} className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-[#180A2D] via-[#100620] to-[#0A0414] text-white rounded-3xl border-2 border-amber-500/40 shadow-2xl overflow-hidden flex flex-col max-h-full">
        
        {/* MODAL HEADER */}
        <div className="relative px-4 sm:px-5 pt-3.5 pb-3 bg-gradient-to-r from-orange-950/70 via-amber-900/50 to-purple-950/70 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg border border-yellow-200/50 text-xl shrink-0">
              🖐️
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-amber-100 leading-snug">
                {isHi ? 'करमाला, हस्त मुद्रा, आसन व चक्र ज्ञान' : 'Kar-Mala, Hasta Mudra & Chakra Guide'}
              </h2>
              <span className="text-[11px] text-amber-300 font-semibold block leading-tight">
                {isHi ? 'शास्त्र सम्मत प्रामाणिक चित्र, विधि, लाभ व समय' : 'Authentic Diagrams, Technique, Benefits & Timings'}
              </span>
            </div>
          </div>
          <button
            aria-label={isHi ? 'बंद करें' : 'Close'}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 flex items-center justify-center text-amber-200 border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 SEGMENTED NAVIGATION PILLS */}
        <div className="p-2 bg-black/50 border-b border-white/5 grid grid-cols-5 gap-1 text-[10px] sm:text-[11px] font-bold">
          <button
            onClick={() => setActiveTab('kar_mala')}
            className={`py-1.5 px-0.5 rounded-xl transition-all flex flex-col items-center gap-0.5 text-center ${
              activeTab === 'kar_mala'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-md'
                : 'text-amber-200/70 hover:bg-white/5'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span className="leading-tight">{isHi ? 'करमाला' : 'Kar-Mala'}</span>
          </button>

          <button
            onClick={() => setActiveTab('mudra')}
            className={`py-1.5 px-0.5 rounded-xl transition-all flex flex-col items-center gap-0.5 text-center ${
              activeTab === 'mudra'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-md'
                : 'text-amber-200/70 hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="leading-tight">{isHi ? 'हस्त मुद्रा' : 'Mudras'}</span>
          </button>

          <button
            onClick={() => setActiveTab('asan')}
            className={`py-1.5 px-0.5 rounded-xl transition-all flex flex-col items-center gap-0.5 text-center ${
              activeTab === 'asan'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-md'
                : 'text-amber-200/70 hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="leading-tight">{isHi ? 'आसन' : 'Asanas'}</span>
          </button>

          <button
            onClick={() => setActiveTab('chakra')}
            className={`py-1.5 px-0.5 rounded-xl transition-all flex flex-col items-center gap-0.5 text-center ${
              activeTab === 'chakra'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-md'
                : 'text-amber-200/70 hover:bg-white/5'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="leading-tight">{isHi ? 'चक्र जागृति' : 'Chakras'}</span>
          </button>

          <button
            onClick={() => setActiveTab('mala_rules')}
            className={`py-1.5 px-0.5 rounded-xl transition-all flex flex-col items-center gap-0.5 text-center ${
              activeTab === 'mala_rules'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-md'
                : 'text-amber-200/70 hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="leading-tight">{isHi ? 'जप नियम' : 'Rules'}</span>
          </button>
        </div>

        {/* SCROLLABLE CONTENT BODY */}
        <div className="p-3.5 sm:p-4 overflow-y-auto space-y-4 flex-1 scrollbar-thin">
          
          {/* ======================================================== */}
          {/* TAB 1: 10 KAR-MALA PHALANGES */}
          {/* ======================================================== */}
          {activeTab === 'kar_mala' && (
            <div className="space-y-3.5 animate-fadeIn">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/40 to-orange-950/30 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
                <span className="font-bold text-amber-300 block mb-0.5">
                  📜 {isHi ? 'शास्त्रोक्त करमाला श्लोक:' : 'Scriptural Kar-Mala Shloka:'}
                </span>
                <p className="italic font-serif text-amber-100">
                  "अनामिका मध्यमारभ्य प्रदक्षिणक्रमेण तु । तर्जनी मूलपर्यन्तं जपमेवं समाचरेत् ॥"
                </p>
                <p className="text-xs text-amber-300/70 mt-1">
                  {isHi
                    ? 'उंगलियों के 10 पोरों पर अंगूठे को दक्षिणावर्त (Clockwise) घुमाकर बिना किसी भौतिक माला के 108 का अखंड जप सिद्ध होता है।'
                    : 'Count 108 chants precisely on the phalanges of your right hand.'}
                </p>
              </div>

              {/* Dynamic Interactive Kar-Mala Hand Component */}
              {(() => {
                const activePtObj = karMalaPoints.find((p) => p.num === activePoint) || karMalaPoints[0];
                return (
                  <div className="relative w-full max-w-[320px] mx-auto bg-gradient-to-b from-[#1C0D2E] to-[#120720] rounded-3xl p-4 border border-amber-500/30 shadow-2xl overflow-hidden">
                    <div className="text-center mb-2">
                      <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider block">
                        ✋ {isHi ? 'दाहिने हाथ की कर-माला (108 जप विधान)' : 'Right Hand Kar-Mala Counter'}
                      </span>
                      <span className="text-xs text-amber-200/70">
                        {isHi ? 'उंगलियों के पोरों पर 1 से 10 तक टैप करें' : 'Tap joints 1 to 10 to inspect movement'}
                      </span>
                    </div>

                    <svg viewBox="0 0 320 310" className="w-full h-auto drop-shadow-xl select-none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <radialGradient id="nodeActiveGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#F59E0B" stopOpacity="1" />
                          <stop offset="60%" stopColor="#EA580C" stopOpacity="0.8" />
                          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="fingerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FCE7D0" />
                          <stop offset="50%" stopColor="#F5B98A" />
                          <stop offset="100%" stopColor="#E28E50" />
                        </linearGradient>
                      </defs>

                      <text x="82" y="32" fontSize="9" fontWeight="900" fill="#FDE047" textAnchor="middle">तर्जनी</text>
                      <text x="135" y="18" fontSize="9" fontWeight="900" fill="#FDE047" textAnchor="middle">मध्यमा</text>
                      <text x="185" y="32" fontSize="9" fontWeight="900" fill="#FDE047" textAnchor="middle">अनामिका</text>
                      <text x="240" y="52" fontSize="9" fontWeight="900" fill="#FDE047" textAnchor="middle">कनिष्ठिका</text>

                      {/* PALM BASE & WRIST */}
                      <path
                        d="M 95 285 C 95 240, 75 220, 60 200 C 45 180, 20 185, 20 160 C 20 145, 35 140, 50 160 L 68 185 C 70 170, 70 140, 72 100 C 73 78, 93 78, 94 100 L 96 150 C 98 120, 115 50, 126 50 C 144 50, 144 110, 146 150 C 148 120, 168 65, 178 65 C 193 65, 194 110, 195 150 C 198 135, 222 95, 235 95 C 248 95, 250 140, 245 180 C 242 220, 225 285, 170 290 Z"
                        fill="url(#fingerGrad)"
                        stroke="#9A3412"
                        strokeWidth="2.5"
                      />

                      {/* MERU ZONE (Middle Finger Base & Center - Forbidden) */}
                      <rect x="122" y="105" width="26" height="75" rx="10" fill="#EF4444" fillOpacity="0.25" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" />
                      <text x="135" y="142" fontSize="7.5" fontWeight="900" fill="#FCA5A5" textAnchor="middle">
                        सुमेरु (त्याज्य)
                      </text>
                      <text x="135" y="152" fontSize="6.5" fontWeight="bold" fill="#FCA5A5" textAnchor="middle">
                        स्पर्श वर्जित ❌
                      </text>

                      {/* Flow Path Line */}
                      <path
                        d="M 185 155 L 185 195 L 235 205 L 238 165 L 240 125 L 185 95 L 135 75 L 82 95 L 85 145 L 88 195"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.8"
                      />

                      {/* 10 Interactive Joint Nodes */}
                      {karMalaPoints.map((pt) => {
                        const isCurrent = activePoint === pt.num;
                        return (
                          <g
                            key={pt.num}
                            onClick={() => setActivePoint(pt.num)}
                            className="cursor-pointer transition-all duration-200"
                          >
                            {isCurrent && (
                              <>
                                <circle cx={pt.x} cy={pt.y} r="20" fill="url(#nodeActiveGlow)" />
                                <circle cx={pt.x} cy={pt.y} r="14" fill="#EA580C" stroke="#FEF08A" strokeWidth="2" />
                              </>
                            )}
                            {!isCurrent && (
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="10.5"
                                fill="#1E0E35"
                                stroke="#F59E0B"
                                strokeWidth="1.8"
                              />
                            )}
                            <text
                              x={pt.x}
                              y={pt.y + (isCurrent ? 4 : 3.5)}
                              fontSize={isCurrent ? '11' : '9.5'}
                              fontWeight="900"
                              fill={isCurrent ? '#FFFFFF' : '#FDE047'}
                              textAnchor="middle"
                            >
                              {pt.num}
                            </text>
                          </g>
                        );
                      })}

                      {/* Thumb Pointer Indicator */}
                      <g transform={`translate(${activePtObj.x - 12}, ${activePtObj.y + 12})`}>
                        <circle cx="12" cy="12" r="5" fill="#EF4444" />
                        <text x="12" y="24" fontSize="7" fontWeight="bold" fill="#FDE047" textAnchor="middle">
                          अंगूठा
                        </text>
                      </g>
                    </svg>

                    {/* Joint Description Card */}
                    <div className="mt-3 p-3 rounded-2xl bg-gradient-to-r from-amber-950/60 to-purple-950/60 border border-amber-500/30 text-white">
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                        <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">
                            {activePtObj.num}
                          </span>
                          {activePtObj.name}
                        </span>
                        <span className="text-[11px] text-amber-200/80 font-bold bg-amber-900/40 px-2 py-0.5 rounded-full border border-amber-500/20">
                          {activePtObj.shastraRule}
                        </span>
                      </div>
                      <p className="text-xs text-amber-100/90 leading-relaxed mt-1.5">
                        {activePtObj.desc}
                      </p>
                    </div>

                    <div className="mt-2.5 p-2 rounded-xl bg-black/40 border border-amber-500/20 text-center">
                      <p className="text-[11px] text-amber-300 font-mono italic">
                        "10 पोर × 10 फेरे = 100 जप + 8 पोर = 108 जप की 1 पूर्ण माला"
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: 8 HASTA MUDRAS WITH REALISTIC SVG & COMPLETE INFO */}
          {/* ======================================================== */}
          {activeTab === 'mudra' && (
            <div className="space-y-3 animate-fadeIn">
              {/* Horizontal Pill Selector */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {mudrasList.map((m, idx) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMudra(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                      selectedMudra === idx
                        ? 'bg-amber-400 text-slate-950 font-black shadow-md'
                        : 'bg-white/5 text-amber-200/70 hover:bg-white/10'
                    }`}
                  >
                    {m.name.split('/')[0].replace(/^[0-9.s]+/, '')}
                  </button>
                ))}
              </div>

              {/* Selected Mudra In-Depth Details */}
              {(() => {
                const mudra = mudrasList[selectedMudra] || mudrasList[0];
                return (
                  <div className="p-3.5 sm:p-4 rounded-3xl bg-[#20103A] border-2 border-amber-500/30 space-y-3.5 shadow-xl">
                    
                    {/* Realistic SVG Illustration of the Mudra */}
                    <div className="h-48 w-full bg-gradient-to-b from-[#18082D] to-[#0E031A] rounded-2xl border border-amber-500/30 p-2 flex items-center justify-center relative overflow-hidden shadow-inner">
                      {renderMudraVisual(mudra.id)}
                    </div>

                    {/* Mudra Title & Elemental Pillar */}
                    <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div>
                        <h3 className="text-base font-black text-amber-100">{mudra.name}</h3>
                        <span className="text-xs text-amber-300 font-bold">{mudra.tag}</span>
                      </div>
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 shrink-0">
                        {mudra.element}
                      </span>
                    </div>

                    {/* 1. FINGER ALIGNMENT TOUCH */}
                    <div className="p-2.5 rounded-2xl bg-black/40 border border-white/10 space-y-1.5 text-xs">
                      <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{isHi ? 'उंगली संपर्क:' : 'Finger Touch:'} {mudra.fingerTouch}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-200/80">
                        <Info className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{isHi ? 'अन्य उंगलियां:' : 'Other Fingers:'} {mudra.otherFingers}</span>
                      </div>
                    </div>

                    {/* 2. WHY PRACTICE (क्यों करना चाहिए?) */}
                    <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-amber-300 font-black flex items-center gap-1 text-[11px]">
                        <span>🧠</span>
                        <span>{isHi ? 'क्यों करना चाहिए? (वैज्ञानिक व यौगिक आधार):' : 'Why Practice This Mudra:'}</span>
                      </span>
                      <p className="text-amber-100/90">{mudra.whyPractice}</p>
                    </div>

                    {/* 3. BENEFITS (क्या लाभ हैं?) */}
                    <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-emerald-300 font-black flex items-center gap-1 text-[11px]">
                        <span>✨</span>
                        <span>{isHi ? 'क्या लाभ हैं? (शारीरिक, मानसिक व आत्मिक फल):' : 'Key Benefits:'}</span>
                      </span>
                      <p className="text-emerald-100/90">{mudra.benefits}</p>
                    </div>

                    {/* 4. TIMING & DURATION (कब और कितनी देर करें?) */}
                    <div className="p-2.5 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs flex items-start gap-2">
                      <span className="text-base shrink-0">⏰</span>
                      <div>
                        <span className="text-purple-300 font-black block text-[11px]">
                          {isHi ? 'कब और कितनी देर करें:' : 'Best Timing & Duration:'}
                        </span>
                        <p className="text-purple-100/90 text-xs">{mudra.timing}</p>
                      </div>
                    </div>

                    {/* 5. TECHNIQUE & PRECAUTION */}
                    <div className="space-y-2 text-xs leading-relaxed">
                      <div>
                        <span className="text-amber-300 font-bold block mb-0.5">
                          🧘 {isHi ? 'विधि:' : 'Execution:'}
                        </span>
                        <p className="text-amber-100/80">{mudra.technique}</p>
                      </div>
                      <div>
                        <span className="text-yellow-300 font-bold block mb-0.5">
                          ⚠️ {isHi ? 'सावधानी:' : 'Precautions:'}
                        </span>
                        <p className="text-amber-200/70">{mudra.precautions}</p>
                      </div>
                    </div>

                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: 4 ASANAS WITH REALISTIC SVG & DEEP GUIDANCE */}
          {/* ======================================================== */}
          {activeTab === 'asan' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {asanasList.map((a, idx) => (
                  <button
                    key={a.id}
                    onClick={() => setSelectedAsan(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                      selectedAsan === idx
                        ? 'bg-amber-400 text-slate-950 font-black shadow-md'
                        : 'bg-white/5 text-amber-200/70 hover:bg-white/10'
                    }`}
                  >
                    {a.name.split('(')[0]?.trim()}
                  </button>
                ))}
              </div>

              {(() => {
                const asan = asanasList[selectedAsan] || asanasList[0];
                return (
                  <div className="p-3.5 sm:p-4 rounded-3xl bg-[#20103A] border-2 border-amber-500/30 space-y-3.5 shadow-xl">
                    
                    {/* Realistic Asana Illustration SVG */}
                    <div className="h-48 w-full bg-gradient-to-b from-[#18082D] to-[#0E031A] rounded-2xl border border-amber-500/30 p-2 flex items-center justify-center relative overflow-hidden shadow-inner">
                      {renderAsanVisual(asan.id)}
                    </div>

                    <div className="flex items-center gap-3 border-b border-white/10 pb-2.5">
                      <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-2xl shrink-0">
                        {asan.icon}
                      </div>
                      <div>
                        <h3 className="text-base font-black text-amber-100">{asan.name}</h3>
                        <span className="text-xs text-amber-300 font-bold">{asan.subtitle}</span>
                      </div>
                    </div>

                    {/* Why Practice Asan */}
                    <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-amber-300 font-black flex items-center gap-1 text-[11px]">
                        <span>🧘‍♂️</span>
                        <span>{isHi ? 'क्यों बैठना चाहिए? (मेरुदंड व प्राण प्रवाह):' : 'Why Practice This Posture:'}</span>
                      </span>
                      <p className="text-amber-100/90">{asan.whyPractice}</p>
                    </div>

                    {/* Asana Benefits */}
                    <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-emerald-300 font-black flex items-center gap-1 text-[11px]">
                        <span>✨</span>
                        <span>{isHi ? 'आसन के सिद्ध लाभ:' : 'Benefits:'}</span>
                      </span>
                      <p className="text-emerald-100/90">{asan.benefits}</p>
                    </div>

                    {/* Timing & Posture Execution */}
                    <div className="p-2.5 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs flex items-start gap-2">
                      <span className="text-base shrink-0">⏰</span>
                      <div>
                        <span className="text-purple-300 font-black block text-[11px]">
                          {isHi ? 'समय व अवधि:' : 'Timing & Duration:'}
                        </span>
                        <p className="text-purple-100/90 text-xs">{asan.timing}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div>
                        <span className="text-amber-300 font-bold block mb-0.5">
                          🪷 {isHi ? 'बैठने की विधि:' : 'Posture:'}
                        </span>
                        <p className="text-amber-100/80">{asan.vidhi}</p>
                      </div>
                      <div>
                        <span className="text-yellow-300 font-bold block mb-0.5">
                          ⚠️ {isHi ? 'सावधानी:' : 'Precautions:'}
                        </span>
                        <p className="text-amber-200/70">{asan.precautions}</p>
                      </div>
                    </div>

                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: 7 KUNDALINI CHAKRA JAGRITI MUDRAS & BIJA MANTRAS */}
          {/* ======================================================== */}
          {activeTab === 'chakra' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {chakrasList.map((c, idx) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedChakra(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                      selectedChakra === idx
                        ? 'bg-amber-400 text-slate-950 font-black shadow-md'
                        : 'bg-white/5 text-amber-200/70 hover:bg-white/10'
                    }`}
                  >
                    {c.name.split('(')[0]?.trim()}
                  </button>
                ))}
              </div>

              {(() => {
                const chakra = chakrasList[selectedChakra] || chakrasList[0];
                return (
                  <div className="p-3.5 sm:p-4 rounded-3xl bg-[#20103A] border-2 border-amber-500/30 space-y-3.5 shadow-xl">
                    
                    {/* Realistic Chakra Visualizer with Bija Mantra Core */}
                    <div className="h-52 w-full bg-gradient-to-b from-[#18082D] to-[#0E031A] rounded-2xl border border-amber-500/30 p-2 flex items-center justify-center relative overflow-hidden shadow-inner">
                      {renderChakraVisual(chakra)}
                    </div>

                    {/* Chakra Title & Location Header */}
                    <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div>
                        <h3 className="text-base font-black text-amber-100">{chakra.name}</h3>
                        <span className="text-xs text-amber-300 font-bold">स्थान: {chakra.location}</span>
                      </div>
                      <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-yellow-400 text-slate-950 shadow-md shrink-0">
                        बीज: {chakra.bijaMantra}
                      </span>
                    </div>

                    {/* Specific Mudra & Element Banner */}
                    <div className="p-2.5 rounded-2xl bg-black/40 border border-white/10 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-amber-400 font-bold block text-[10px] uppercase">जागरण मुद्रा</span>
                        <span className="text-amber-100 font-black">{chakra.mudraName}</span>
                      </div>
                      <div>
                        <span className="text-amber-400 font-bold block text-[10px] uppercase">रंग व अधिष्ठाता</span>
                        <span className="text-amber-100 font-black">{chakra.color.split('(')[0]} ({chakra.deity})</span>
                      </div>
                    </div>

                    {/* Why Awaken This Chakra (क्यों जागृत करना चाहिए?) */}
                    <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-amber-300 font-black flex items-center gap-1 text-[11px]">
                        <span>🔮</span>
                        <span>{isHi ? 'क्यों जागृत करना चाहिए? (यौगिक रहस्य):' : 'Why Awaken This Energy Vortex:'}</span>
                      </span>
                      <p className="text-amber-100/90">{chakra.whyPractice}</p>
                    </div>

                    {/* Benefits of Awakening (जागृति के दिव्य लाभ) */}
                    <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 text-xs leading-relaxed space-y-1">
                      <span className="text-emerald-300 font-black flex items-center gap-1 text-[11px]">
                        <span>✨</span>
                        <span>{isHi ? 'जागृति से मिलने वाले चमत्कारिक फल:' : 'Awakening Fruit:'}</span>
                      </span>
                      <p className="text-emerald-100/90">{chakra.benefits}</p>
                    </div>

                    {/* Technique & Best Timings */}
                    <div className="p-2.5 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs flex items-start gap-2">
                      <span className="text-base shrink-0">⏰</span>
                      <div>
                        <span className="text-purple-300 font-black block text-[11px]">
                          {isHi ? 'जप समय व ध्यान विधि:' : 'Chanting Timing & Meditation:'}
                        </span>
                        <p className="text-purple-100/90 text-xs">{chakra.timing}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div>
                        <span className="text-amber-300 font-bold block mb-0.5">
                          🧘 {isHi ? 'मुद्रा व ध्यान विधि:' : 'Technique:'}
                        </span>
                        <p className="text-amber-100/80">{chakra.technique}</p>
                      </div>
                      {chakra.precautions && (
                        <div>
                          <span className="text-yellow-300 font-bold block mb-0.5">
                            ⚠️ {isHi ? 'सावधानी:' : 'Precautions:'}
                          </span>
                          <p className="text-amber-200/70">{chakra.precautions}</p>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: MALA HOLDING RULES (माला पकड़ने की शास्त्रोक्त विधि) */}
          {/* ======================================================== */}
          {activeTab === 'mala_rules' && (
            <div className="space-y-3.5 animate-fadeIn">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-red-950/40 via-orange-950/30 to-amber-950/40 border border-red-500/30 text-xs text-amber-100/90 leading-relaxed">
                <span className="font-bold text-red-300 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  {isHi ? 'अति महत्वपूर्ण शास्त्रोक्त चेतावनी:' : 'Essential Scriptural Injunction:'}
                </span>
                <p>
                  {isHi
                    ? 'माला जप में तर्जनी उंगली (Index finger) का स्पर्श होने से साधना निष्फल हो जाती है। नीचे दिए गए 4 नियमों का पालन अवश्य करें।'
                    : 'Touching the index finger to beads during chanting nullifies the spiritual fruit. Follow these 4 vital rules.'}
                </p>
              </div>

              {/* 4 Rules Cards */}
              {malaHoldingRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-4 rounded-3xl bg-[#20103A] border border-amber-500/25 space-y-2 shadow-md"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{rule.icon}</span>
                    <div>
                      <h4 className="text-sm font-black text-amber-200">{rule.title}</h4>
                      <span className="text-[11px] font-bold text-amber-300/80">{rule.heading}</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/40 border border-amber-500/20 text-[11px] text-amber-300 font-serif italic text-center">
                    {rule.shloka}
                  </div>

                  <p className="text-xs text-amber-100/80 leading-relaxed pt-1">
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Integrated Compact Native Ad */}
          <div className="pt-1">
            <AdMobNativeCard variant="compact" />
          </div>

        </div>

        {/* FOOTER */}
        <div className="p-3.5 bg-gradient-to-t from-black via-black/80 to-transparent border-t border-amber-500/20">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-orange-950/60 active:scale-98 transition-all flex items-center justify-center gap-1.5"
          >
            {isHi ? 'समझ गया, साधना पर लौटें' : 'Understood, Return to Sadhana'}
          </button>
        </div>

      </div>
    </div>
  );
};
