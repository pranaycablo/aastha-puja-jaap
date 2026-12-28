import { ScriptureBook } from './scriptureBase';

function makePuranBook(
  id: string,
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
    category: 'purana',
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
            verses: [
              { id: `${id}_v_1`, verseNumber: 1, sanskrit, transliteration: sanskrit, hindi, english },
            ],
          },
        ],
      },
    ],
  };
}

export const BRAHMA_PURANA_BOOK = makePuranBook(
  'brahma_purana',
  'ब्रह्म पुराण (आदि पुराण)',
  'Brahma Purana',
  'अठारह महापुराणों में प्रथम — सृष्टि, तीर्थ व धर्म का आदि कोष',
  'First of the 18 Mahapuranas — Creation, Pilgrimages & Dharma',
  'ब्रह्म पुराण को आदि पुराण कहा जाता है, जिसमें सृष्टि उत्पत्ति, सूर्यवंश, चंद्रवंश और पुण्य तीर्थों की महिमा का वर्णन है।',
  'Brahma Purana, known as Adi Purana, describes cosmic creation, solar and lunar dynasties, and sacred pilgrimages.',
  'प्रथम खण्ड: सृष्टि एवं तीर्थ महिमा',
  'Part 1: Creation & Sacred Pilgrimages',
  'अध्याय १: सृष्टि उत्पत्ति व पुरुषोत्तम क्षेत्र महिमा',
  'Chapter 1: Origin of Creation & Purushottama Kshetra',
  'ॐ नमो भगवते वासुदेवाय। ब्रह्मा ससर्ज लोकान् वै धर्मं च सनातनम्॥',
  'भगवान वासुदेव को नमस्कार है। ब्रह्मा जी ने समस्त लोकों और सनातन धर्म की रचना की।',
  'Salutations to Lord Vasudeva. Lord Brahma created all the worlds and eternal Dharma.'
);

export const PADMA_PURANA_BOOK = makePuranBook(
  'padma_purana',
  'पद्म पुराण',
  'Padma Purana',
  'भगवान विष्णु की पद्म-लीला, सृष्टि व भक्ति का विशाल महापुराण',
  'Grand Mahapurana of Lord Vishnu, Creation & Devotion',
  'पद्म पुराण में सृष्टि, भूमि, स्वर्ग, पाताल, उत्तर और क्रियायोगसार खण्डों के माध्यम से विष्णु भक्ति व तीर्थों का वर्णन है।',
  'Padma Purana expounds Vishnu Bhakti, sacred vratas, and cosmology across its six khandas.',
  'सृष्टि खण्ड: पद्म-महिमा',
  'Srishti Khanda: Glory of the Lotus',
  'अध्याय १: श्रीहरि पद्मनाभ स्तुति',
  'Chapter 1: Praise of Shri Hari Padmanabha',
  'शान्ताकारं भुजगशयनं पद्मनाभं सुरेशम्। विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्॥',
  'जो शांत स्वरूप हैं, शेषनाग पर शयन करने वाले, नाभि में कमल धारण करने वाले और देवताओं के ईश हैं, उन श्रीहरि को प्रणाम है।',
  'Salutations to Shri Hari, who is peaceful, rests on Shesha, has a lotus in His navel, and is the Lord of all gods.'
);

export const NARADA_PURANA_BOOK = makePuranBook(
  'narada_purana',
  'नारद पुराण',
  'Narada Purana',
  'देवर्षि नारद द्वारा उपदिष्ट भक्ति, वेद-वेदांग व एकादशी महात्म्य',
  'Devotion, Vedangas & Ekadashi Glory taught by Sage Narada',
  'नारद पुराण में निष्काम भक्ति, अठारह पुराणों का सार, ज्योतिष, मंत्र-शास्त्र और एकादशी व्रत का महत्व वर्णित है।',
  'Narada Purana teaches selfless devotion, the essence of all 18 Puranas, Jyotisha, and Ekadashi Vrata.',
  'पूर्व भाग: भक्ति एवं सदाचार',
  'Purva Bhaga: Devotion & Righteousness',
  'अध्याय १: नारद-सनत्कुमार संवाद',
  'Chapter 1: Dialogue of Narada & Sanatkumara',
  'नारायणं नमस्कृत्य नरं चैव नरोत्तमम्। देवीं सरस्वतीं व्यासं ततो जयमुदीरयेत्॥',
  'भगवान नारायण, नरश्रेष्ठ नर, देवी सरस्वती और महर्षि व्यास को प्रणाम करके जय (पुराण) का पाठ करना चाहिए।',
  'Bowing to Narayana, Nara, Goddess Saraswati, and Sage Vyasa, one should recite the sacred Purana.'
);

export const MARKANDEYA_PURANA_BOOK = makePuranBook(
  'markandeya_purana',
  'मार्कण्डेय पुराण',
  'Markandeya Purana',
  'दुर्गा सप्तशती (देवी महात्म्य) का मूल स्रोत एवं महर्षि मार्कण्डेय संवाद',
  'Source of Durga Saptashati & Teachings of Sage Markandeya',
  'मार्कण्डेय पुराण में धर्म, पक्षी-संवाद, मन्वन्तर कथाएँ और जगतजननी माँ दुर्गा का पावन देवी महात्म्य (चण्डी पाठ) निहित है।',
  'Markandeya Purana contains timeless teachings on Dharma, Manvantaras, and the sacred Devi Mahatmya.',
  'देवी महात्म्य व धर्म खण्ड',
  'Devi Mahatmya & Dharma Section',
  'अध्याय १: जैमिनि-मार्कण्डेय संवाद',
  'Chapter 1: Jaimini and Markandeya Dialogue',
  'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता। नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥',
  'जो देवी समस्त प्राणियों में शक्ति रूप से विराजमान हैं, उन्हें बारंबार नमस्कार है।',
  'Salutations again and again to the Goddess who abides in all beings in the form of Shakti.'
);

export const AGNI_PURANA_BOOK = makePuranBook(
  'agni_purana',
  'अग्नि पुराण',
  'Agni Purana',
  'अग्निदेव द्वारा वसिष्ठ जी को प्रदत्त भारतीय विद्याओं का विश्वकोष',
  'Encyclopedia of Vedic Sciences taught by Agni to Vasistha',
  'अग्नि पुराण में पूजा-विधि, वास्तु, आयुर्वेद, धनुर्वेद, ज्योतिष, व्याकरण, काव्यशास्त्र और राजधर्म का अद्भुत संग्रह है।',
  'Agni Purana is an encyclopedia covering worship rituals, Vastu, Ayurveda, Dhanurveda, Jyotisha, and statecraft.',
  'विद्या एवं आचार खण्ड',
  'Knowledge & Rituals Section',
  'अध्याय १: अग्नि-वसिष्ठ संवाद',
  'Chapter 1: Dialogue of Agni & Vasistha',
  'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम्। होतारं रत्नधातमम्॥',
  'यज्ञ के पुरोहित, देवताओं का आवाहन करने वाले और रत्नों को धारण करने वाले अग्निदेव की हम स्तुति करते हैं।',
  'We praise Agni, the sacred priest of the yajna, the invoker of the gods and bestower of treasures.'
);

export const BHAVISHYA_PURANA_BOOK = makePuranBook(
  'bhavishya_purana',
  'भविष्य पुराण',
  'Bhavishya Purana',
  'सूर्य उपासना, व्रत-पर्व, संस्कार व भविष्य की घटनाओं का महापुराण',
  'Mahapurana of Sun Worship, Vratas & Future Prophecies',
  'भविष्य पुराण में सूर्यदेव की उपासना, सोलह संस्कार, वर्ण-आश्रम धर्म, व्रत-त्योहार और आने वाले युगों का वर्णन है।',
  'Bhavishya Purana details Sun worship, sixteen samskaras, sacred festivals, and prophecies of future ages.',
  'ब्राह्म पर्व: सूर्य एवं धर्म महिमा',
  'Brahma Parva: Glory of Surya & Dharma',
  'अध्याय १: सूर्य नारायण स्तवन',
  'Chapter 1: Hymn to Surya Narayana',
  'आदित्यस्य नमस्कारान् ये कुर्वन्ति दिने दिने। जन्मान्तरसहस्रेषु दारिद्र्यं नोपजायते॥',
  'जो प्रतिदिन भगवान सूर्य को नमस्कार करते हैं, उन्हें हजारों जन्मों तक दरिद्रता नहीं आती।',
  'Those who offer salutations to Lord Surya daily never suffer poverty across thousands of births.'
);

export const BRAHMAVAIVARTA_PURANA_BOOK = makePuranBook(
  'brahmavaivarta_purana',
  'ब्रह्मवैवर्त पुराण',
  'Brahmavaivarta Purana',
  'श्रीराधा-कृष्ण गोलोक लीला, प्रकृति खण्ड व गणेश महिमा',
  'Goloka Leela of Radha-Krishna, Prakriti & Ganesha',
  'ब्रह्मवैवर्त पुराण में ब्रह्म, प्रकृति, गणपति और श्रीकृष्ण जन्म खण्ड के माध्यम से राधा-कृष्ण की दिव्य भक्ति का वर्णन है।',
  'Brahmavaivarta Purana glorifies Radha-Krishna in Goloka, Devi Prakriti, and Lord Ganesha.',
  'श्रीकृष्ण जन्म खण्ड',
  'Shri Krishna Janma Khanda',
  'अध्याय १: राधा-कृष्ण युगल ध्यान',
  'Chapter 1: Meditation on Radha and Krishna',
  'कृष्णाय वासुदेवाय हरये परमात्मने। प्रणतः क्लेशनाशाय गोविन्दाय नमो नमः॥',
  'कष्टों का नाश करने वाले परमात्मा श्रीकृष्ण, वासुदेव, हरि और गोविन्द को बारंबार प्रणाम है।',
  'Salutations to Lord Krishna, Vasudeva, Hari, and Govinda, the destroyer of all afflictions.'
);

export const LINGA_PURANA_BOOK = makePuranBook(
  'linga_purana',
  'लिंग पुराण',
  'Linga Purana',
  'भगवान शिव के ज्योतिर्लिंग स्वरूप, पञ्चाक्षर मंत्र व योग का ग्रन्थ',
  'Scripture of Shiva Jyotirlinga, Panchakshara & Yoga',
  'लिंग पुराण में शिवलिंग की उत्पत्ति, भगवान शिव के २८ अवतार, पञ्चाक्षर मंत्र महिमा और पाशुपत योग का वर्णन है।',
  'Linga Purana describes the origin of the Jyotirlinga, 28 avatars of Shiva, and Pashupata Yoga.',
  'पूर्व भाग: ज्योतिर्लिंग आविर्भाव',
  'Purva Bhaga: Manifestation of Jyotirlinga',
  'अध्याय १: पञ्चाक्षर महामंत्र महिमा',
  'Chapter 1: Glory of the Panchakshara Mantra',
  'नमः शिवाय शान्ताय कारणत्रयहेतवे। निवेदयामि चात्मानं त्वं गतिः परमेश्वर॥',
  'तीनों लोकों के कारण, शांत स्वरूप भगवान शिव को नमस्कार है। हे परमेश्वर, आप ही मेरी एकमात्र गति हैं।',
  'Salutations to the peaceful Lord Shiva, cause of the three worlds. O Supreme Lord, You are my sole refuge.'
);

export const VARAHA_PURANA_BOOK = makePuranBook(
  'varaha_purana',
  'वराह पुराण',
  'Varaha Purana',
  'भगवान वराह द्वारा भूदेवी को उपदिष्ट धर्म, मथुरा व तीर्थ महिमा',
  'Teachings of Lord Varaha to Bhudevi on Dharma & Mathura',
  'वराह पुराण में भगवान विष्णु के वराह अवतार, पृथ्वी उद्धार, मथुरा महात्म्य और श्राद्ध-दान विधि का वर्णन है।',
  'Varaha Purana recounts Lord Varaha rescuing the Earth, the glory of Mathura, and sacred charity.',
  'भू-वराह संवाद खण्ड',
  'Bhu-Varaha Dialogue Section',
  'अध्याय १: वराह स्तुति एवं पृथ्वी उद्धार',
  'Chapter 1: Praise of Varaha & Rescue of Earth',
  'नमो वराहाय धराधराय विश्वम्भरायखिलकारणाय।',
  'पृथ्वी को धारण करने वाले, विश्व का भरण-पोषण करने वाले सर्वकारण भगवान वराह को नमस्कार है।',
  'Salutations to Lord Varaha, upholder of the Earth, sustainer of the universe, and cause of all.'
);

export const SKANDA_PURANA_BOOK = makePuranBook(
  'skanda_purana',
  'स्कन्द पुराण',
  'Skanda Purana',
  'सबसे विशाल महापुराण — काशी, केदार, बद्री व सप्तपुरी महात्म्य',
  'Largest Mahapurana — Kashi, Kedarnath & Sacred Tirthas',
  'स्कन्द पुराण अठारह पुराणों में सबसे विशाल है, जिसमें भगवान कार्तिकेय (स्कन्द), काशी खण्ड, केदार खण्ड व प्रदोष व्रत की कथाएँ हैं।',
  'Skanda Purana is the largest Mahapurana, detailing Lord Kartikeya, Kashi Khanda, and sacred pilgrimages.',
  'काशी एवं केदार खण्ड',
  'Kashi & Kedara Section',
  'अध्याय १: स्कन्द व काशी विश्वनाथ वन्दना',
  'Chapter 1: Invocation of Skanda & Kashi Vishwanath',
  'काशीक्षेत्रं निवासश्च जाह्नवी चरणोदकम्। विश्वेश्वरः सखा यस्य तस्य मुक्तिर्न दुर्लभा॥',
  'जिसका काशी में निवास हो, गंगाजल का सेवन हो और भगवान विश्वनाथ सखा हों, उसके लिए मोक्ष दुर्लभ नहीं है।',
  'For one who dwells in Kashi, partakes of Ganga water, and has Lord Vishwanath as friend, liberation is assured.'
);

export const VAMANA_PURANA_BOOK = makePuranBook(
  'vamana_purana',
  'वामन पुराण',
  'Vamana Purana',
  'भगवान वामन अवतार, कुरुक्षेत्र महात्म्य व सती-शिव चरित्र',
  'Vamana Avatara, Kurukshetra Glory & Shiva-Sati Charitra',
  'वामन पुराण में भगवान विष्णु के वामन अवतार, राजा बलि की दानवीरता, कुरुक्षेत्र तीर्थ और शिव-पार्वती विवाह का वर्णन है।',
  'Vamana Purana narrates Lord Vamana’s three steps, King Bali’s charity, and the glory of Kurukshetra.',
  'वामन चरित्र खण्ड',
  'Vamana Charitra Section',
  'अध्याय १: त्रिविक्रम वामन अवतार',
  'Chapter 1: Trivikrama Vamana Avatara',
  'इदं विष्णुर्विचक्रमे त्रेधा निदधे पदम्। समूढमस्य पांसुरे॥',
  'भगवान विष्णु ने तीन पगों में समस्त ब्रह्माण्ड को नाप लिया और धरा-आकाश को अपने चरणों में समाहित कर लिया।',
  'Lord Vishnu strode across the entire universe in three cosmic steps.'
);

export const KURMA_PURANA_BOOK = makePuranBook(
  'kurma_purana',
  'कूर्म पुराण',
  'Kurma Purana',
  'भगवान कूर्म (कच्छप) द्वारा उपदिष्ट ईश्वर गीता व व्यास गीता',
  'Ishvara Gita & Vyasa Gita taught by Lord Kurma',
  'कूर्म पुराण में समुद्र मंथन, ईश्वर गीता, व्यास गीता, शिव-विष्णु की अभेद भक्ति और तीर्थों का वर्णन है।',
  'Kurma Purana contains the Churning of the Ocean, Ishvara Gita, Vyasa Gita, and unity of Shiva and Vishnu.',
  'ईश्वर गीता खण्ड',
  'Ishvara Gita Section',
  'अध्याय १: कूर्म अवतार एवं ईश्वर तत्व',
  'Chapter 1: Kurma Avatara & Supreme Truth',
  'नमोऽस्तु कूर्माय महाबलाय समुद्रमन्थनसहायकाय।',
  'समुद्र मंथन में मंदराचल को धारण करने वाले महाबली भगवान कूर्म को नमस्कार है।',
  'Salutations to the mighty Lord Kurma who supported Mount Mandara during the churning of the ocean.'
);

export const MATSYA_PURANA_BOOK = makePuranBook(
  'matsya_purana',
  'मत्स्य पुराण',
  'Matsya Purana',
  'भगवान मत्स्य द्वारा मनु को प्रदत्त वास्तु, राजधर्म व प्रलय ज्ञान',
  'Vastu, Rajadharma & Cosmic Flood teachings of Lord Matsya',
  'मत्स्य पुराण में भगवान के प्रथम अवतार (मत्स्य), जल प्रलय से वेदों की रक्षा, वास्तुशास्त्र, मूर्ति निर्माण व नर्मदा महात्म्य का वर्णन है।',
  'Matsya Purana describes the first Avatara saving the Vedas, Vastu Shastra, iconography, and Narmada’s glory.',
  'मत्स्य-मनु संवाद खण्ड',
  'Matsya-Manu Dialogue Section',
  'अध्याय १: प्रलय एवं वेद रक्षण',
  'Chapter 1: Cosmic Deluge & Protection of the Vedas',
  'प्रलयपयोधिजले धृतवानसि वेदम्। विहितवहित्रचरित्रमखेदम्। केशव धृतमीनशरीर जय जगदीश हरे॥',
  'प्रलय के जल में वेदों की रक्षा करने वाले मत्स्य रूपधारी भगवान केशव, आपकी जय हो!',
  'Victory to Lord Keshava in the form of Matsya, who protected the Vedas in the waters of the cosmic deluge!'
);

export const BRAHMANDA_PURANA_BOOK = makePuranBook(
  'brahmanda_purana',
  'ब्रह्माण्ड पुराण',
  'Brahmanda Purana',
  'ललिता सहस्रनाम एवं अध्यात्म रामायण का पावन मूल ग्रन्थ',
  'Sacred Source of Lalita Sahasranama & Adhyatma Ramayana',
  'ब्रह्माण्ड पुराण में ब्रह्माण्ड की उत्पत्ति, परशुराम चरित्र, ललिता महात्म्य (ललिता सहस्रनाम) और अध्यात्म रामायण का वर्णन है।',
  'Brahmanda Purana details cosmic origins, Parashurama, Lalita Sahasranama, and Adhyatma Ramayana.',
  'ललिता महात्म्य खण्ड',
  'Lalita Mahatmya Section',
  'अध्याय १: श्रीमाता ललिताम्बिका ध्यान',
  'Chapter 1: Meditation on Shri Mata Lalitambika',
  'श्रीमाता श्रीमहाराज्ञी श्रीमत्सिंहासनेश्वरी। चिदग्निकुण्डसम्भूता देवकार्यसमुद्यता॥',
  'जो श्रीमाता हैं, श्रीमहाराज्ञी हैं, श्रीसिंहासनेश्वरी हैं और चिदग्निकुण्ड से प्रकट हुई हैं, उन माँ ललिता को प्रणाम है।',
  'Salutations to Shri Mata Lalitambika, the supreme empress born from the fire of pure consciousness.'
);
