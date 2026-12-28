import { ScriptureBook } from './scriptureBase';

function makeSimpleBook(
  id: string,
  category: ScriptureBook['category'],
  titleHi: string,
  titleEn: string,
  subtitleHi: string,
  subtitleEn: string,
  descriptionHi: string,
  descriptionEn: string,
  sectionTitleHi: string,
  sectionTitleEn: string,
  chapterTitleHi: string,
  chapterTitleEn: string,
  sanskrit: string,
  hindi: string,
  english: string
): ScriptureBook {
  return {
    id,
    titleHi,
    titleEn,
    subtitleHi,
    subtitleEn,
    descriptionHi,
    descriptionEn,
    category,
    isCompleteEdition: false,
    totalChapters: 1,
    sections: [
      {
        id: `${id}_sec_1`,
        sectionTitleHi,
        sectionTitleEn,
        chapters: [
          {
            id: `${id}_ch_1`,
            chapterNumber: 1,
            chapterTitleHi,
            chapterTitleEn,
            summaryHi: descriptionHi,
            summaryEn: descriptionEn,
            verses: [{ id: `${id}_v_1`, verseNumber: 1, sanskrit, transliteration: sanskrit, hindi, english }],
          },
        ],
      },
    ],
  };
}

// Remaining Major Upanishads
export const MUNDAKA_UPANISHAD_BOOK = makeSimpleBook(
  'mundaka_upanishad',
  'upanishad',
  'मुण्डक उपनिषद',
  'Mundaka Upanishad',
  'अथर्ववेद का प्रमुख उपनिषद — "सत्यमेव जयते" का मूल स्रोत',
  'Principal Upanishad of Atharvaveda — Source of "Satyameva Jayate"',
  'मुण्डक उपनिषद में परा और अपरा विद्या का भेद तथा ब्रह्मज्ञान का अद्भुत उपदेश है।',
  'Mundaka Upanishad distinguishes between Para (higher) and Apara (lower) knowledge.',
  'तृतीय मुण्डक',
  'Third Mundaka',
  'अध्याय १: सत्य की विजय',
  'Chapter 1: Triumph of Truth',
  'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः।',
  'सत्य की ही सदा विजय होती है, असत्य की नहीं। सत्य से ही देवयान मार्ग विस्तृत होता है।',
  'Truth alone triumphs, never falsehood. Through truth the divine path is laid out.'
);

export const PRASHNA_UPANISHAD_BOOK = makeSimpleBook(
  'prashna_upanishad',
  'upanishad',
  'प्रश्न उपनिषद',
  'Prashna Upanishad',
  'छह ऋषियों द्वारा महर्षि पिप्पलाद से पूछे गए छह गूढ़ आध्यात्मिक प्रश्न',
  'Six profound spiritual questions asked to Sage Pippalada',
  'प्रश्न उपनिषद में प्राण, मन, सुषुप्ति, ओंकार और षोडश कला पुरुष का वर्णन है।',
  'Prashna Upanishad explores Prana, mind, deep sleep, Om, and the sixteen-part Purusha.',
  'षट्प्रश्न खण्ड',
  'Six Questions Section',
  'प्रश्न १: प्रजापति व प्राण की उत्पत्ति',
  'Question 1: Origin of Prana & Creation',
  'प्राणस्येदं वशं सर्वं त्रिदिवे यत्प्रतिष्ठितम्। मातेव पुत्रान् रक्षस्व श्रीश्च प्रज्ञां च विधेहि नः॥',
  'तीनों लोकों में जो कुछ है, वह सब प्राण के अधीन है। हे प्राण, माता की तरह हमारी रक्षा करें।',
  'All that exists in the three worlds is under the control of Prana. Protect us like a mother.'
);

export const AITAREYA_UPANISHAD_BOOK = makeSimpleBook(
  'aitareya_upanishad',
  'upanishad',
  'ऐतरेय उपनिषद',
  'Aitareya Upanishad',
  'ऋग्वेद का महावाक्य "प्रज्ञानं ब्रह्म" प्रतिपादक उपनिषद',
  'Rigvedic Upanishad declaring "Prajnanam Brahma"',
  'ऐतरेय उपनिषद में आत्मा से सृष्टि की उत्पत्ति और प्रज्ञानं ब्रह्म महावाक्य का विवेचन है।',
  'Aitareya Upanishad expounds creation from Atman and the Mahavakya Prajnanam Brahma.',
  'तृतीय अध्याय: प्रज्ञानं ब्रह्म',
  'Chapter 3: Consciousness is Brahman',
  'अध्याय १: प्रज्ञानं ब्रह्म महावाक्य',
  'Chapter 1: Mahavakya Prajnanam Brahma',
  'आत्मा वा इदमेक एवाग्र आसीन्नान्यत्किंचन मिषत्। प्रज्ञानं ब्रह्म॥',
  'सृष्टि के आदि में केवल एक आत्मा ही था। विशुद्ध प्रज्ञान (चैतन्य) ही ब्रह्म है।',
  'In the beginning, the Atman alone existed. Pure Consciousness is Brahman.'
);

export const TAITTIRIYA_UPANISHAD_BOOK = makeSimpleBook(
  'taittiriya_upanishad',
  'upanishad',
  'तैत्तिरीय उपनिषद',
  'Taittiriya Upanishad',
  'पंचकोश विवेचन व "सत्यं वद धर्मं चर" का पावन उपदेश',
  'Pancha Kosha & "Speak the Truth, Practice Dharma"',
  'तैत्तिरीय उपनिषद में शिक्षावल्ली, ब्रह्मानन्दवल्ली और भृगुवल्ली के माध्यम से पंचकोश व आनन्दमय ब्रह्म का वर्णन है।',
  'Taittiriya Upanishad teaches the five sheaths (Pancha Kosha) and the bliss of Brahman.',
  'शिक्षावल्ली',
  'Shikshavalli',
  'अनुवाक ११: दीक्षान्त उपदेश',
  'Anuvaka 11: Convocation Precepts',
  'सत्यं वद। धर्मं चर। स्वाध्यायान्मा प्रमदः। मातृदेवो भव। पितृदेवो भव। आचार्यदेवो भव॥',
  'सत्य बोलो, धर्म का आचरण करो, स्वाध्याय में आलस्य मत करो। माता, पिता और आचार्य को देवतुल्य मानो।',
  'Speak the truth. Practice Dharma. Never neglect study. Revere mother, father, and teacher as divine.'
);

export const CHANDOGYA_UPANISHAD_BOOK = makeSimpleBook(
  'chandogya_upanishad',
  'upanishad',
  'छान्दोग्य उपनिषद',
  'Chandogya Upanishad',
  'सामवेद का महावाक्य "तत्त्वमसि" (वह तुम ही हो) उपनिषद',
  'Samaveda Upanishad — Source of "Tat Tvam Asi"',
  'छान्दोग्य उपनिषद में उद्गीथ उपासना, श्वेतकेतु-उद्दालक संवाद और तत्त्वमसि महावाक्य का गहन विवेचन है।',
  'Chandogya Upanishad expounds Udgitha meditation and the Mahavakya Tat Tvam Asi.',
  'षष्ठ अध्याय: तत्त्वमसि',
  'Chapter 6: That Thou Art',
  'अध्याय १: श्वेतकेतु उपदेश',
  'Chapter 1: Instruction to Shvetaketu',
  'स य एषोऽणिमैतदात्म्यमिदं सर्वं तत्सत्यं स आत्मा तत्त्वमसि श्वेतकेतो॥',
  'यह संपूर्ण जगत जिस सूक्ष्म सत्य से व्याप्त है, वही आत्मा है और हे श्वेतकेतु, वह तू ही है।',
  'That subtle essence is the Self of all this universe. That is Truth. That Thou Art, O Shvetaketu.'
);

export const BRIHADARANYAKA_UPANISHAD_BOOK = makeSimpleBook(
  'brihadaranyaka_upanishad',
  'upanishad',
  'बृहदारण्यक उपनिषद',
  'Brihadaranyaka Upanishad',
  '"असतो मा सद्गमय" व "अहं ब्रह्मास्मि" का सबसे विशाल उपनिषद',
  'Largest Upanishad — "Asato Ma Sadgamaya" & "Aham Brahmasmi"',
  'बृहदारण्यक उपनिषद में याज्ञवल्क्य-मैत्रेयी संवाद, जनक सभा और अहं ब्रह्मास्मि महावाक्य का वर्णन है।',
  'Brihadaranyaka Upanishad features the Yajnavalkya-Maitreyi dialogue and Aham Brahmasmi.',
  'प्रथम अध्याय: पावमान मंत्र',
  'Chapter 1: Pavamana Mantra',
  'अध्याय १: असतो मा सद्गमय',
  'Chapter 1: Lead us from Unreal to Real',
  'असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मामृतं गमय॥',
  'हे प्रभु, हमें असत्य से सत्य की ओर, अन्धकार से प्रकाश की ओर और मृत्यु से अमरत्व की ओर ले चलें।',
  'Lead us from the unreal to the real, from darkness to light, and from mortality to immortality.'
);

export const SHVETASHVATARA_UPANISHAD_BOOK = makeSimpleBook(
  'shvetashvatara_upanishad',
  'upanishad',
  'श्वेताश्वतर उपनिषद',
  'Shvetashvatara Upanishad',
  'भक्ति, योग व रुद्र-शिव तत्त्व का अद्वितीय समन्वय',
  'Synthesis of Bhakti, Yoga & Supreme Shiva-Rudra',
  'श्वेताश्वतर उपनिषद में ध्यानयोग, ईश्वर भक्ति और माया-ब्रह्म के संबंध का सुंदर वर्णन है।',
  'Shvetashvatara Upanishad harmonizes Yoga, devotion to Rudra-Shiva, and non-dual Vedanta.',
  'षष्ठ अध्याय: गुरु-ईश्वर भक्ति',
  'Chapter 6: Devotion to Guru & Lord',
  'अध्याय १: यस्य देवे परा भक्तिः',
  'Chapter 1: Supreme Devotion',
  'यस्य देवे परा भक्तिर्यथा देवे तथा गुरौ। तस्यैते कथिता ह्यर्थाः प्रकाशन्ते महात्मनः॥',
  'जिसकी भगवान में परा भक्ति है और जैसी भगवान में वैसी ही गुरु में भक्ति है, उसी महात्मा के हृदय में ये सत्य प्रकाशित होते हैं।',
  'To that noble soul who has supreme devotion to God and equal devotion to the Guru, these truths shine forth.'
);

// Remaining 3 Vedangas
export const KALPA_VEDANGA_BOOK = makeSimpleBook(
  'kalpa_vedanga',
  'vedanga',
  'कल्प वेदांग',
  'Kalpa Vedanga',
  'वैदिक यज्ञ, सोलह संस्कार व गृह्य-धर्मसूत्रों का शास्त्र',
  'Science of Vedic Rituals, Samskaras & Dharmasutras',
  'कल्प वेदांग को वेदपुरुष के हाथ कहा गया है, जिसमें श्रौत, गृह्य और धर्मसूत्रों का वर्णन है।',
  'Kalpa Vedanga represents the hands of Veda Purusha, detailing rituals and duties.',
  'गृह्य एवं धर्मसूत्र',
  'Grihya & Dharmasutras',
  'अध्याय १: यज्ञ एवं संस्कार विधि',
  'Chapter 1: Yajna & Samskara Method',
  'अथातो गृह्यकर्माणि यथाविधि समाचरेत्।',
  'गृहस्थ आश्रम के पावन कर्मों और सोलह संस्कारों का शास्त्रोक्त विधि से आचरण करना चाहिए।',
  'One should perform the sacred household duties and samskaras according to Vedic injunctions.'
);

export const NIRUKTA_VEDANGA_BOOK = makeSimpleBook(
  'nirukta_vedanga',
  'vedanga',
  'निरुक्त वेदांग (यास्क मुनि)',
  'Nirukta Vedanga (Yaska)',
  'वैदिक शब्दों की व्युत्पत्ति व अर्थ-निर्वचन का शास्त्र (वेदों के कान)',
  'Vedic Etymology & Semantics (Ears of the Vedas)',
  'महर्षि यास्क द्वारा रचित निरुक्त वैदिक मंत्रों के वास्तविक अर्थ को समझने की कुंजी है।',
  'Composed by Sage Yaska, Nirukta is the key to understanding the etymology of Vedic words.',
  'निघण्टु व निरुक्ति खण्ड',
  'Nighantu & Etymology Section',
  'अध्याय १: शब्द-व्युत्पत्ति सिद्धांत',
  'Chapter 1: Principles of Etymology',
  'स्थाणुरयं भारहारः किलाभूदधीत्य वेदं न विजानाति योऽर्थम्।',
  'जो वेद को केवल रटता है पर उसका अर्थ नहीं जानता, वह भार ढोने वाले वृक्ष के समान है।',
  'One who merely recites the Veda without knowing its meaning is like a pillar bearing a burden.'
);

export const CHANDA_VEDANGA_BOOK = makeSimpleBook(
  'chanda_vedanga',
  'vedanga',
  'छन्द वेदांग (पिंगल मुनि)',
  'Chanda Vedanga (Pingala)',
  'गायत्री, त्रिष्टुप व अनुष्टुप आदि वैदिक छन्दों का शास्त्र (वेदों के चरण)',
  'Science of Vedic Meters (Feet of the Vedas)',
  'महर्षि पिंगल रचित छन्दशास्त्र में वैदिक मंत्रों की लय, मात्रा और छन्द-विधान का वर्णन है।',
  'Pingala’s Chanda Shastra defines the prosody and rhythmic meters of Vedic mantras.',
  'छन्दःसूत्र खण्ड',
  'Chanda Sutra Section',
  'अध्याय १: गायत्री आदि छन्द परिचय',
  'Chapter 1: Introduction to Gayatri & Meters',
  'गायत्र्युष्णिगनुष्टुब्बृहतीपङ्क्तिस्त्रिष्टुब्जगत्यः सप्त छन्दांसि।',
  'गायत्री, उष्णिक्, अनुष्टुप्, बृहती, पंक्ति, त्रिष्टुप् और जगती — ये सात प्रमुख वैदिक छन्द हैं।',
  'Gayatri, Ushnik, Anushtubh, Brihati, Pankti, Trishtubh, and Jagati are the seven principal Vedic meters.'
);

// Remaining 3 Darshanas (Shad-Darshana)
export const NYAYA_DARSHANA_BOOK = makeSimpleBook(
  'nyaya_darshana',
  'darshana',
  'न्याय दर्शन (महर्षि गौतम)',
  'Nyaya Darshana (Gautama)',
  'तर्कशास्त्र, प्रमाण मीमांसा व यथार्थ ज्ञान का भारतीय दर्शन',
  'Indian Logic, Epistemology & Valid Reasoning',
  'महर्षि गौतम प्रणीत न्याय दर्शन में प्रत्यक्ष, अनुमान, उपमान और शब्द — इन चार प्रमाणों द्वारा सत्य की खोज की जाती है।',
  'Nyaya Darshana by Sage Gautama establishes truth through four valid means of knowledge.',
  'प्रथम अध्याय: प्रमाण विवेचन',
  'Chapter 1: Means of Valid Knowledge',
  'सूत्र १: सोलह पदार्थ व मोक्ष प्राप्ति',
  'Sutra 1: Sixteen Categories & Liberation',
  'प्रमाणप्रमेयसंशयप्रयोजनदृष्टान्तसिद्धान्तावयवतर्कनिर्णयवादजल्पवितण्डाहेत्वाभासच्छलजातिनिग्रहस्थानानां तत्त्वज्ञानान्निःश्रेयसाधिगमः॥',
  'प्रमाण आदि सोलह पदार्थों के तत्त्वज्ञान से मनुष्य को परम कल्याण (मोक्ष) की प्राप्ति होती है।',
  'Supreme felicity (Moksha) is attained by true knowledge of the sixteen philosophical categories.'
);

export const VAISHESHIKA_DARSHANA_BOOK = makeSimpleBook(
  'vaisheshika_darshana',
  'darshana',
  'वैशेषिक दर्शन (महर्षि कणाद)',
  'Vaisheshika Darshana (Kanada)',
  'परमाणुवाद, सप्त पदार्थ व धर्म की व्याख्या करने वाला दर्शन',
  'Atomic Theory & Seven Categories of Reality',
  'महर्षि कणाद प्रणीत वैशेषिक दर्शन में द्रव्य, गुण, कर्म, सामान्य, विशेष, समवाय और अभाव का वैज्ञानिक विश्लेषण है।',
  'Vaisheshika by Sage Kanada analyzes physical reality, atoms, and the definition of Dharma.',
  'प्रथम अध्याय: धर्म एवं पदार्थ',
  'Chapter 1: Dharma & Categories',
  'सूत्र १-२: धर्म की परिभाषा',
  'Sutras 1-2: Definition of Dharma',
  'अथातो धर्मं व्याख्यास्यामः। यतोऽभ्युदयनिःश्रेयससिद्धिः स धर्मः॥',
  'जिससे इस लोक में अभ्युदय (उन्नति) और परलोक में निःश्रेयस (मोक्ष) की सिद्धि हो, वही धर्म है।',
  'Dharma is that from which results both worldly prosperity and supreme spiritual liberation.'
);

export const PURVA_MIMAMSA_BOOK = makeSimpleBook(
  'purva_mimamsa',
  'darshana',
  'पूर्व मीमांसा दर्शन (महर्षि जैमिनि)',
  'Purva Mimamsa (Jaimini)',
  'वैदिक कर्मकाण्ड, धर्म-जिज्ञासा व वाक्य-व्याख्या का दर्शन',
  'Philosophy of Vedic Dharma, Karma & Interpretation',
  'महर्षि जैमिनि प्रणीत पूर्व मीमांसा में वेद वाक्यों के अर्थ, यज्ञ-धर्म और कर्तव्य का गहन प्रतिपादन है।',
  'Purva Mimamsa by Sage Jaimini investigates the nature of Dharma and Vedic injunctions.',
  'प्रथम अध्याय: धर्म जिज्ञासा',
  'Chapter 1: Inquiry into Dharma',
  'सूत्र १-२: अथातो धर्मजिज्ञासा',
  'Sutras 1-2: Inquiry into Dharma',
  'अथातो धर्मजिज्ञासा। चोदनालक्षणोऽर्थो धर्मः॥',
  'अब धर्म की जिज्ञासा करते हैं। वेद की प्रेरणा (चोदना) से जो कल्याणकारी कर्म विहित है, वही धर्म है।',
  'Now therefore, the inquiry into Dharma. Dharma is that good which is indicated by Vedic injunction.'
);
