import { ScriptureBook } from './scriptureBase';

function makeEpicOrBhaktiBook(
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

export const MAHABHARATA_BOOK = makeEpicOrBhaktiBook(
  'mahabharata',
  'epic',
  'महाभारत (पञ्चम वेद)',
  'Mahabharata',
  'महर्षि वेदव्यास रचित १८ पर्वों का विश्वकोषीय महाकाव्य',
  'The Great Epic of 18 Parvas by Sage Vedavyasa',
  'महाभारत में धर्म, अर्थ, काम, मोक्ष, भीष्म पितामह के उपदेश, विदुर नीति, विष्णु सहस्रनाम और श्रीमद्भगवद्गीता समाहित हैं।',
  'Mahabharata encompasses Dharma, Artha, Kama, Moksha, Bhagavad Gita, and Bhishma’s teachings.',
  'आदि पर्व व शान्ति पर्व',
  'Adi Parva & Shanti Parva',
  'अध्याय १: महाभारत महात्म्य एवं जयाख्य',
  'Chapter 1: Glory of Mahabharata',
  'धर्मे चार्थे च कामे च मोक्षे च भरतर्षभ। यदिहास्ति तदन्यत्र यन्नेहास्ति न तत्क्वचित्॥',
  'धर्म, अर्थ, काम और मोक्ष के विषय में जो कुछ इस महाभारत में है, वही अन्यत्र है; जो इसमें नहीं है, वह कहीं नहीं है।',
  'Whatever is found here regarding Dharma, Artha, Kama, and Moksha is found elsewhere; what is not here is nowhere else.'
);

export const HARIVAMSHA_PURANA_BOOK = makeEpicOrBhaktiBook(
  'harivamsha_purana',
  'epic',
  'हरिवंश पुराण',
  'Harivamsha Purana',
  'महाभारत का खिल पर्व — भगवान श्रीकृष्ण की दिव्य लीलाओं का इतिहास',
  'Supplement to Mahabharata — Divine Life of Lord Krishna',
  'हरिवंश पुराण में यदुवंश, भगवान श्रीकृष्ण के जन्म से लेकर द्वारका लीलाओं और भविष्य पर्व का वर्णन है।',
  'Harivamsha Purana narrates the Yadava dynasty and the complete life and leelas of Lord Krishna.',
  'विष्णु पर्व: श्रीकृष्ण चरित्र',
  'Vishnu Parva: Life of Shri Krishna',
  'अध्याय १: श्रीहरि वन्दना',
  'Chapter 1: Salutations to Shri Hari',
  'जयति पराशरसूनुः सत्यवतीहृदयनन्दनो व्यासः। यस्यास्यकमलगलितं वाङ्मयममृतं जगत्पिबति॥',
  'सत्यवती के हृदय को आनंदित करने वाले महर्षि व्यास की जय हो, जिनके मुखकमल से निकली वाणी का अमृत सारा जगत पीता है।',
  'Victory to Sage Vyasa, whose ambrosial words are drunk by the entire world.'
);

export const ADHYATMA_RAMAYANA_BOOK = makeEpicOrBhaktiBook(
  'adhyatma_ramayana',
  'epic',
  'अध्यात्म रामायण',
  'Adhyatma Ramayana',
  'शिव-पार्वती संवाद के रूप में श्रीराम का अद्वैत-भक्तिमय चरित्र',
  'Spiritual Ramayana narrated by Lord Shiva to Parvati',
  'अध्यात्म रामायण ब्रह्माण्ड पुराण का अंश है, जिसमें श्रीराम को साक्षात् परब्रह्म के रूप में दर्शाया गया है (राम गीता सहित)।',
  'Part of Brahmanda Purana, Adhyatma Ramayana presents Shri Rama as Supreme Brahman, including Rama Gita.',
  'बालकाण्ड: श्रीराम हृदय',
  'Bala Kanda: Shri Rama Hridaya',
  'अध्याय १: शिव-पार्वती संवाद',
  'Chapter 1: Dialogue of Shiva & Parvati',
  'यः पृथ्वीभरवारणाय दिविजैः सम्प्रार्थितश्चिन्मयः। सञ्जातः पृथिवीतले रविकुले मायामनुष्योऽव्ययः॥',
  'देवताओं की प्रार्थना पर पृथ्वी का भार हरने के लिए जो चिन्मय परब्रह्म रघुकुल में प्रकट हुए, उन श्रीराम को प्रणाम है।',
  'Salutations to the Supreme Consciousness Shri Rama, who appeared in the solar dynasty to relieve the Earth’s burden.'
);

export const ASHTAVAKRA_GITA_BOOK = makeEpicOrBhaktiBook(
  'ashtavakra_gita',
  'stotra',
  'अष्टावक्र गीता',
  'Ashtavakra Gita',
  'महर्षि अष्टावक्र और राजा जनक का अद्वैत वेदान्त संवाद',
  'Advaita Vedanta Dialogue between Ashtavakra & King Janaka',
  'अष्टावक्र गीता में २० प्रकरणों के माध्यम से तत्काल आत्मज्ञान, साक्षी भाव और बंधन-मुक्ति का अद्भुत उपदेश है।',
  'Ashtavakra Gita teaches immediate self-realization, witness consciousness, and inner freedom.',
  'प्रथम प्रकरण: आत्म-अनुभव',
  'Chapter 1: Experience of the Self',
  'अध्याय १: मुक्ति का सीधा मार्ग',
  'Chapter 1: Direct Path to Liberation',
  'मुक्तिमिच्छसि चेत्तात विषयान् विषवत्त्यज। क्षमार्जवदयातोषसत्यं पीयूषवद्भज॥',
  'हे तात! यदि तुम मुक्ति चाहते हो तो विषयों को विष के समान त्याग दो और क्षमा, सरलता, दया, संतोष तथा सत्य का अमृत के समान सेवन करो।',
  'If you desire liberation, shun sense-objects like poison, and drink forgiveness, simplicity, compassion, contentment, and truth like nectar.'
);

export const AVADHUTA_GITA_BOOK = makeEpicOrBhaktiBook(
  'avadhuta_gita',
  'stotra',
  'अवधूत गीता (भगवान दत्तात्रेय)',
  'Avadhuta Gita (Dattatreya)',
  'भगवान दत्तात्रेय द्वारा उपदिष्ट परम अद्वैत एवं समत्व का ग्रन्थ',
  'Supreme Non-Dual Teachings of Lord Dattatreya',
  'अवधूत गीता में भगवान दत्तात्रेय ने शुद्ध आत्म-स्वरूप और सर्वत्र समत्व दृष्टि का वर्णन किया है।',
  'In Avadhuta Gita, Lord Dattatreya expounds pure non-dual awareness and equanimity.',
  'प्रथम अध्याय: समत्व दर्शन',
  'Chapter 1: Vision of Equanimity',
  'अध्याय १: ईश्वरानुग्रह',
  'Chapter 1: Grace of the Supreme',
  'ईश्वरानुग्रहादेव पुंसामद्वैतवासना। महाभयपरित्राणा द्वित्राणामुपजायते॥',
  'ईश्वर की कृपा से ही विरले मनुष्यों के हृदय में अद्वैत-ज्ञान की भावना उत्पन्न होती है जो महाभय से रक्षा करती है।',
  'By the grace of the Supreme alone does the aspiration for non-duality arise, protecting from all fear.'
);

export const NARADA_BHAKTI_SUTRA_BOOK = makeEpicOrBhaktiBook(
  'narada_bhakti_sutra',
  'stotra',
  'नारद भक्ति सूत्र',
  'Narada Bhakti Sutra',
  'देवर्षि नारद द्वारा रचित ८४ दिव्य प्रेम-भक्ति सूत्र',
  '84 Divine Aphorisms on Supreme Devotion by Sage Narada',
  'नारद भक्ति सूत्र में पराभक्ति के लक्षण, भक्ति की महिमा और भक्त के जीवन के सरल नियम वर्णित हैं।',
  'Narada Bhakti Sutra defines supreme love for God (Para Bhakti) and the path of a true devotee.',
  'पराभक्ति निरूपण',
  'Exposition of Supreme Devotion',
  'सूत्र १-३: भक्ति का स्वरूप',
  'Sutras 1-3: Nature of Bhakti',
  'अथातो भक्तिं व्याख्यास्यामः। सा त्वस्मिन् परमप्रेमरूपा। अमृतस्वरूपा च॥',
  'अब हम भक्ति की व्याख्या करते हैं। वह भक्ति ईश्वर के प्रति परम प्रेम रूप और अमृत स्वरूप है।',
  'Now we shall expound Bhakti. It is of the nature of supreme love toward God, and is immortal nectar.'
);

export const GARGA_SAMHITA_BOOK = makeEpicOrBhaktiBook(
  'garga_samhita',
  'purana',
  'गर्ग संहिता',
  'Garga Samhita',
  'महर्षि गर्गाचार्य रचित श्रीराधा-कृष्ण मधुर लीला ग्रन्थ',
  'Sweet Leelas of Shri Radha-Krishna by Sage Garga',
  'गर्ग संहिता में गोलोक खण्ड, वृन्दावन खण्ड, गिरिराज खण्ड और श्रीराधा-कृष्ण की दिव्य रासलीला का वर्णन है।',
  'Garga Samhita narrates Goloka, Vrindavana, Giriraja Govardhana, and the divine Rasa Leela.',
  'गोलोक व वृन्दावन खण्ड',
  'Goloka & Vrindavana Section',
  'अध्याय १: श्रीकृष्ण-राधा स्तवन',
  'Chapter 1: Praise of Radha-Krishna',
  'राधाकृष्णौ नमाम्यहं गोलोकधामवासिनौ।',
  'गोलोक धाम में निवास करने वाले श्रीराधा और श्रीकृष्ण को मैं प्रणाम करता हूँ।',
  'I bow to Shri Radha and Shri Krishna, eternal dwellers of Goloka Dhama.'
);

export const BHAKTAMAL_BOOK = makeEpicOrBhaktiBook(
  'bhaktamal',
  'stotra',
  'श्रीभक्तमाल',
  'Shri Bhaktamal',
  'नाभादास जी रचित संतों व भक्तों की पावन जीवन-गाथा',
  'Sacred Chronicles of Saints & Devotees by Nabhadas Ji',
  'भक्तमाल में कबीर, सूरदास, मीराबाई, तुलसीदास, नरसी मेहता व प्रह्लाद आदि अनन्य भक्तों के चरित्र का संकलन है।',
  'Bhaktamal celebrates the inspiring lives of great devotees like Meera, Surdas, Tulsidas, and Prahlada.',
  'भक्त चरित्र खण्ड',
  'Chronicles of Devotees',
  'अध्याय १: भक्त-भगवंत वन्दना',
  'Chapter 1: Salutations to Devotees & God',
  'भक्त भक्ति भगवन्त गुरु चतुर नाम वपु एक। इनके पद बन्दन किए नाशै विघ्न अनेक॥',
  'भक्त, भक्ति, भगवान और गुरु — ये चारों नाम से अलग हैं पर स्वरूप से एक हैं; इनके चरणों की वन्दना से समस्त विघ्न नष्ट होते हैं।',
  'Devotee, Devotion, God, and Guru are four in name yet one in essence; bowing to their feet removes all obstacles.'
);
