/**
 * grandScriptureCanonData.ts
 * Comprehensive Master Repository for all 11 Canonical Categories of Sanatan Dharma Scriptures.
 * Structured into natural 10-12 shloka "स्वाध्याय खण्ड" (Reading Sections) with
 * complete Sanskrit, Hindi, and English translations.
 */

import {
  RIGVEDA_BOOK,
  YAJURVEDA_BOOK,
  SAMAVEDA_BOOK,
  ATHARVAVEDA_BOOK
} from './canonicalScriptures/vedasCanonData';

import {
  AYURVEDA_BOOK,
  DHANURVEDA_BOOK,
  GANDHARVAVEDA_BOOK,
  STHAPATYAVEDA_BOOK,
  SHIKSHA_VEDANGA_BOOK,
  JYOTISHA_VEDANGA_BOOK,
  VYAKARANA_VEDANGA_BOOK
} from './canonicalScriptures/upavedasVedangasCanonData';

import {
  ISHA_UPANISHAD_BOOK as ISHA_UPANISHAD_CANON,
  KENA_UPANISHAD_BOOK,
  KATHA_UPANISHAD_BOOK,
  MANDUKYA_UPANISHAD_BOOK
} from './canonicalScriptures/upanishadsCanonData';

import {
  VALMIKI_RAMAYANA_BOOK,
  YOGA_VASISTHA_BOOK
} from './canonicalScriptures/epicsCanonData';

import {
  BHAGAVATA_PURANA_BOOK,
  SHIVA_PURANA_BOOK,
  VISHNU_PURANA_BOOK,
  GARUDA_PURANA_BOOK
} from './canonicalScriptures/mahapuranasCanonData';

import {
  DEVI_BHAGAVATA_PURANA_BOOK,
  GANESH_PURANA_BOOK
} from './canonicalScriptures/upapuranasCanonData';

import {
  BRAHMA_SUTRAS_BOOK,
  SAMKHYA_DARSHANA_BOOK,
  PATANJALI_YOGA_SUTRAS_BOOK
} from './canonicalScriptures/darshanasCanonData';

import {
  MANUSMRITI_BOOK,
  VIDURA_NITI_BOOK
} from './canonicalScriptures/smritisNitiCanonData';

import {
  VIJNANA_BHAIRAVA_BOOK,
  PANCHARATRA_AGAMA_BOOK
} from './canonicalScriptures/agamasTantrasCanonData';

import {
  VISHNU_SAHASRANAMA_BOOK,
  SHIVA_TANDAVA_BOOK,
  ADITYA_HRIDAYA_BOOK
} from './canonicalScriptures/stotrasCanonData';

// 100% Complete Canonical Editions (All Chapters & Sections)
import { BHAGAVAD_GITA_BOOK } from './canonicalScriptures/gitaCompleteCanonData';
import { RAMCHARITMANAS_BOOK } from './canonicalScriptures/ramcharitmanasCompleteCanonData';
import { DURGA_SAPTASHATI_BOOK } from './canonicalScriptures/durgaSaptashatiCompleteCanonData';
import {
  BRAHMA_PURANA_BOOK,
  PADMA_PURANA_BOOK,
  NARADA_PURANA_BOOK,
  MARKANDEYA_PURANA_BOOK,
  AGNI_PURANA_BOOK,
  BHAVISHYA_PURANA_BOOK,
  BRAHMAVAIVARTA_PURANA_BOOK,
  LINGA_PURANA_BOOK,
  VARAHA_PURANA_BOOK,
  SKANDA_PURANA_BOOK,
  VAMANA_PURANA_BOOK,
  KURMA_PURANA_BOOK,
  MATSYA_PURANA_BOOK,
  BRAHMANDA_PURANA_BOOK,
} from './canonicalScriptures/missingMahapuranasData';
import {
  MUNDAKA_UPANISHAD_BOOK,
  PRASHNA_UPANISHAD_BOOK,
  AITAREYA_UPANISHAD_BOOK,
  TAITTIRIYA_UPANISHAD_BOOK,
  CHANDOGYA_UPANISHAD_BOOK,
  BRIHADARANYAKA_UPANISHAD_BOOK,
  SHVETASHVATARA_UPANISHAD_BOOK,
  KALPA_VEDANGA_BOOK,
  NIRUKTA_VEDANGA_BOOK,
  CHANDA_VEDANGA_BOOK,
  NYAYA_DARSHANA_BOOK,
  VAISHESHIKA_DARSHANA_BOOK,
  PURVA_MIMAMSA_BOOK,
} from './canonicalScriptures/missingUpanishadsVedangasDarshanasData';
import {
  MAHABHARATA_BOOK,
  HARIVAMSHA_PURANA_BOOK,
  ADHYATMA_RAMAYANA_BOOK,
  ASHTAVAKRA_GITA_BOOK,
  AVADHUTA_GITA_BOOK,
  NARADA_BHAKTI_SUTRA_BOOK,
  GARGA_SAMHITA_BOOK,
  BHAKTAMAL_BOOK,
} from './canonicalScriptures/missingEpicsBhaktiData';

export { BHAGAVAD_GITA_BOOK, RAMCHARITMANAS_BOOK, DURGA_SAPTASHATI_BOOK };
export type {
  ScriptureVerseUnit,
  ScriptureSectionBlock,
  ScriptureChapter,
  ScriptureBook,
  ScriptureCategoryDef
} from './canonicalScriptures/scriptureBase';
import { createSectionBlock } from './canonicalScriptures/scriptureBase';
export { createSectionBlock };
import type { ScriptureBook, ScriptureCategoryDef } from './canonicalScriptures/scriptureBase';

export const CHANAKYA_NITI_BOOK: ScriptureBook = {
  id: 'chanakya_niti',
  titleHi: 'चाणक्य नीति',
  titleEn: 'Chanakya Niti',
  categoryKey: 'smritis',
  categoryNameHi: 'स्मृतियाँ एवं नीति ग्रंथ',
  categoryNameEn: 'Smritis & Ethics',
  icon: '⚖️',
  badge: '१५ पावन जीवन सूत्र सम्पूर्ण',
  totalChaptersCount: 1,
  totalVersesEstimate: '१५ सूत्र सम्पूर्ण',
  descriptionHi: 'महापंडित चाणक्य द्वारा रचित व्यावहारिक राजनीति, अर्थनीति, जीवन-प्रबंधन और लोक-व्यवहार के अचूक सूत्र।',
  descriptionEn: 'The celebrated ancient maxims of governance, psychology, ethics and worldly wisdom by Acharya Chanakya.',
  accentGradient: 'from-amber-700 via-orange-700 to-yellow-600',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: 'चाणक्य नीति: १५ अमर जीवन प्रबंधन सूत्र',
      chapterTitleEn: 'Chanakya Niti: 15 Immortal Wisdom Maxims',
      totalVersesText: '१५ सूत्र सम्पूर्ण',
      sections: [
        createSectionBlock(
          1, 1, 15,
          'सम्पूर्ण १५ व्यावहारिक नीति सूत्र',
          'Complete 15 Maxims',
          'महापंडित चाणक्य द्वारा रचित व्यावहारिक राजनीति, अर्थनीति, जीवन-प्रबंधन और लोक-व्यवहार के अचूक सूत्र।',
          'Celebrated maxims of ethics, practical judgment, human nature, and righteous success.',
          [
            {
              shlokaNum: 1,
              sanskrit: "प्रणम्य शिरसा विष्णुं त्रैलोक्याधिपतिं प्रभुम्।\nनानाशास्त्रोद्धृतं वक्ष्ये राजनीतिसमुच्चयम्॥१॥",
              hindi: "तीनों लोकों के स्वामी भगवान श्री विष्णु को सिर झुकाकर प्रणाम करते हुए मैं अनेक शास्त्रों से एकत्रित की गई राजनीति (नीति-शास्त्र) को कहता हूँ।",
              english: "Bowing with devotion before Lord Vishnu, Sovereign of the three worlds, I set forth these maxims of statecraft and wisdom gathered from sacred treatises."
            },
            {
              shlokaNum: 2,
              sanskrit: "यस्य नास्ति स्वयं प्रज्ञा शास्त्रं तस्य करोति किम्।\nलोचनाभ्यां विहीनस्य दर्पणः किं करिष्यति॥२॥",
              hindi: "जिस मनुष्य के पास स्वयं की विवेकबुद्धि नहीं है, शास्त्र उसका क्या भला कर सकता है? जैसे आंखों से अंधे व्यक्ति के लिए दर्पण किसी काम का नहीं होता।",
              english: "What can sacred books do for one who lacks native intelligence? What service can a mirror render to someone devoid of eyes?"
            },
            {
              shlokaNum: 3,
              sanskrit: "दुर्जनस्य च सर्पस्य वरं सर्पो न दुर्जनः।\nसर्पो दंशति कालेन दुर्जनस्तु पदे पदे॥३॥",
              hindi: "दुर्जन और सर्प में से सर्प भला है, दुर्जन नहीं। क्योंकि सर्प तो केवल समय आने पर (छेड़ने पर) ही काटता है, परन्तु दुर्जन पग-पग पर वार करता है।",
              english: "Between a malicious person and a serpent, the serpent is preferable. The snake bites only when provoked, but the wicked strikes at every step."
            },
            {
              shlokaNum: 4,
              sanskrit: "माता शत्रुः पिता वैरी येन बालो न पाठितः।\nन शोभते सभामध्ये हंसमध्ये बको यथा॥४॥",
              hindi: "वे माता-पिता शत्रु के समान हैं जिन्होंने अपनी संतान को विद्या नहीं पढ़ाई; क्योंकि अशिक्षित मनुष्य विद्वानों की सभा में वैसे ही शोभा नहीं पाता जैसे हंसों के बीच बगुला।",
              english: "Those parents are enemies who fail to educate their child; an uneducated person is out of place in a council of scholars like a heron amidst swans."
            },
            {
              shlokaNum: 5,
              sanskrit: "वरमेको गुणी पुत्रो न च मूर्खशतान्यपि।\nएकश्चन्द्रस्तमो हन्ति न च तारागणैरपि॥५॥",
              hindi: "सैकड़ों मूर्ख पुत्रों की तुलना में एक गुणवान पुत्र ही श्रेष्ठ है; जैसे अकेला चंद्रमा ही रात्रि के संपूर्ण अंधकार को मिटा देता है, जबकि असंख्य तारे भी ऐसा नहीं कर सकते।",
              english: "Better is a single virtuous child than a hundred fools; one moon dispels the darkness of night which countless stars together cannot."
            },
            {
              shlokaNum: 6,
              sanskrit: "विद्या मित्रं प्रवासेषु भार्या मित्रं गृहेषु च।\nव्याधितस्यौषधं मित्रं धर्मो मित्रं मृतस्य च॥६॥",
              hindi: "विदेश यात्रा में विद्या मित्र है, घर में गुणवती पत्नी मित्र है, रोगी के लिए औषधि मित्र है, और मृत्यु के बाद केवल धर्म ही मनुष्य का सच्चा मित्र होता है।",
              english: "Knowledge is a friend in exile, a righteous spouse at home, medicine in illness, and Dharma alone is the soul's faithful companion beyond death."
            },
            {
              shlokaNum: 7,
              sanskrit: "यस्मिन् देशे न सम्मानो न वृत्तिर्न च बान्धवाः।\nन च विद्यागमोऽप्यस्ति वासस्तत्र न कारयेत्॥७॥",
              hindi: "जिस स्थान पर न सम्मान हो, न आजीविका का साधन हो, न कोई हितैषी मित्र-बांधव हों, और न विद्या सीखने का अवसर हो—वहाँ कभी निवास नहीं करना चाहिए।",
              english: "Do not reside in a country where there is no respect, no honorable livelihood, no true kindred, and no opportunity for learning."
            },
            {
              shlokaNum: 8,
              sanskrit: "आपदर्थे धनं रक्षेद् दारान् रक्षेद् धनैरपि।\nआत्मानं सततं रक्षेद् दारैरपि धनैरपि॥८॥",
              hindi: "विपत्ति के समय के लिए धन की रक्षा करनी चाहिए; धन से भी अधिक पत्नी की रक्षा करनी चाहिए; और आत्मा (जीवन व शील) की रक्षा के लिए धन और सब कुछ समर्पित कर देना चाहिए।",
              english: "Preserve wealth for calamities; protect family even above wealth; but preserve the purity of soul and conscience above all wealth and worldly attachments."
            },
            {
              shlokaNum: 9,
              sanskrit: "अतिरूपेण वै सीता अतिगर्वेण रावणः।\nअतिदानाद् बलिर्बद्धो ह्यति सर्वत्र वर्जयेत्॥९॥",
              hindi: "अत्यधिक सुंदरता के कारण सीता जी का हरण हुआ, अत्यधिक अहंकार से रावण नष्ट हुआ, और अत्यधिक दान के कारण राजा बलि बंधे—अतः अति सर्वत्र त्याग देनी चाहिए।",
              english: "Extreme beauty led to Sita's abduction, boundless pride to Ravana's ruin, and excessive generosity bound King Bali; avoid excess in all things."
            },
            {
              shlokaNum: 10,
              sanskrit: "उद्योगे नास्ति दारिद्र्यं जपतो नास्ति पातकम्।\nमौने च कलहो नास्ति नास्ति जाग्रतो भयम्॥१०॥",
              hindi: "परिश्रम करने वाले के पास दरिद्रता नहीं रहती, प्रभु-जप करने वाले का पाप नष्ट हो जाता है, मौन रहने से विवाद नहीं होता, और सावधान रहने वाले को कभी भय नहीं होता।",
              english: "Industry banishes poverty; prayer cleanses sin; silence averts quarrel; and vigilant awareness dispels all fear."
            },
            {
              shlokaNum: 11,
              sanskrit: "गुणो भूषयते रूपं शीलं भूषयते कुलम्।\nसिद्धिर्भूषयते विद्यां भोगो भूषयते धनम्॥११॥",
              hindi: "गुण रूप की शोभा बढ़ाता है, सदाचार कुल की शोभा बढ़ाता है, सफलता विद्या की शोभा बढ़ाती है, और परोपकार में सदुपयोग ही धन की वास्तविक शोभा है।",
              english: "Virtue adorns beauty; good character adorns high lineage; attainment adorns learning; and charitable enjoyment adorns wealth."
            },
            {
              shlokaNum: 12,
              sanskrit: "कामधेनुगुणा विद्या ह्यकाले फलदायिनी।\nप्रवासे मातृसदृशी विद्या गुप्तं धनं स्मृतम्॥१२॥",
              hindi: "विद्या कामधेनु के समान सभी मनोकामनाएं पूर्ण करने वाली है; वह हर समय फल देती है, विदेश में माता के समान रक्षा करती है, और सबसे गुप्त व सुरक्षित धन है।",
              english: "Knowledge possesses the virtues of Kamadhenu (the wishing cow), yielding fruit in all seasons, protecting like a mother abroad; it is hidden, imperishable treasure."
            },
            {
              shlokaNum: 13,
              sanskrit: "सत्येन धार्यते पृथ्वी सत्येन तपते रविः।\nसत्येन वाति वायुश्च सर्वं सत्ये प्रतिष्ठितम्॥१३॥",
              hindi: "सत्य के बल पर ही यह पृथ्वी टिकी हुई है, सत्य से ही सूर्य तपता है, और सत्य से ही वायु प्रवाहित होती है—संपूर्ण सृष्टि सत्य में ही प्रतिष्ठित है।",
              english: "By truth is the earth sustained; by truth the sun blazes; by truth the winds blow; indeed, the entire cosmos is anchored upon Truth."
            },
            {
              shlokaNum: 14,
              sanskrit: "तावद् भयेषु भेतव्यं यावद् भयमनागतम्।\nआगतं तु भयं वीक्ष्य प्रहर्तव्यमशङ्कया॥१४॥",
              hindi: "भय से तभी तक सावधान रहना चाहिए जब तक वह आया न हो; किंतु जब संकट सामने आ ही जाए, तो बिना किसी संकोच के निडर होकर उस पर प्रहार करना चाहिए।",
              english: "Dread danger only so long as it is distant; but when danger stands before you, strike back courageously without hesitation."
            },
            {
              shlokaNum: 15,
              sanskrit: "रूपयौवनसम्पन्ना विशालकुलसम्भवाः।\nविद्याहीना न शोभन्ते निर्गन्धा इव किंशुकाः॥१५॥",
              hindi: "रूप और यौवन से संपन्न तथा उच्च कुल में उत्पन्न होने पर भी जो विद्या से हीन हैं, वे गंध-रहित पलाश के लाल फूलों की भांति कभी सम्मान नहीं पाते।",
              english: "Endowed with beauty, youth, and noble birth, those devoid of learning shine not, resembling the scentless crimson flowers of the palasha tree."
            },
          ]
        )
      ]
    }
  ]
};

// Cloud-loaded Vedic Expansion Books (Brahmana, Aranyaka & Muktika Upanishads)
const makeCloudVedicBook = (
  id: string,
  titleHi: string,
  titleEn: string,
  categoryKey: string,
  categoryNameHi: string,
  categoryNameEn: string,
  icon: string,
  badge: string,
  verseText: string,
  descriptionHi: string,
  descriptionEn: string
): ScriptureBook => ({
  id,
  titleHi,
  titleEn,
  categoryKey,
  categoryNameHi,
  categoryNameEn,
  icon,
  badge,
  totalChaptersCount: 1,
  totalVersesEstimate: verseText,
  descriptionHi,
  descriptionEn,
  accentGradient: 'from-amber-700 via-orange-700 to-amber-600',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: `${titleHi} — अध्याय 1`,
      chapterTitleEn: `${titleEn} — Chapter 1`,
      totalVersesText: verseText,
      sections: []
    }
  ]
});

export const SHATAPATHA_BRAHMANA_BOOK = makeCloudVedicBook(
  'shatapatha_brahmana',
  'शतपथ ब्राह्मण',
  'Shatapatha Brahmana',
  'vedas',
  'वेद व ब्राह्मण ग्रंथ',
  'Vedas & Brahmanas',
  '🔥',
  'शुक्ल यजुर्वेद ब्राह्मण (संस्कृत)',
  '५ अंश (काण्ड १०, अ. १, ब्रा. ५)',
  'शुक्ल यजुर्वेद का प्रमुख ब्राह्मण ग्रंथ (संस्कृत विकिस्रोत CC-BY-SA से)।',
  'Principal Brahmana text of the Shukla Yajurveda (Sanskrit Wikisource CC-BY-SA).'
);

export const TAITTIRIYA_ARANYAKA_BOOK = makeCloudVedicBook(
  'taittiriya_aranyaka',
  'तैत्तिरीय आरण्यक',
  'Taittiriya Aranyaka',
  'vedas',
  'वेद व आरण्यक ग्रंथ',
  'Vedas & Aranyakas',
  '📜',
  'कृष्ण यजुर्वेद आरण्यक (संस्कृत)',
  '३५ अंश (प्रपाठक १)',
  'कृष्ण यजुर्वेद की तैत्तिरीय शाखा का प्रामाणिक आरण्यक पाठ (संस्कृत विकिस्रोत CC-BY-SA)।',
  'Authentic Aranyaka text of the Krishna Yajurveda Taittiriya tradition (Sanskrit Wikisource).'
);

export const KAIVALYA_UPANISHAD_BOOK = makeCloudVedicBook(
  'kaivalya_upanishad',
  'कैवल्य उपनिषद',
  'Kaivalya Upanishad',
  'upanishads',
  'प्रमुख व मुक्तिक उपनिषद',
  'Principal & Muktika Upanishads',
  '🕉️',
  'मुक्तिक १०८ उपनिषद (संस्कृत)',
  '२७ श्लोक / मंत्र',
  'अथर्ववेद से संबद्ध पावन शैव-वेदान्त उपनिषद (संस्कृत विकिस्रोत CC-BY-SA)।',
  'Revered Shaiva-Vedanta Upanishad from the Muktika 108 canon (Sanskrit Wikisource).'
);

export const GANAPATI_ATHARVASHIRSHA_BOOK = makeCloudVedicBook(
  'ganapati_atharvashirsha',
  'श्री गणपत्यथर्वशीर्ष उपनिषद',
  'Ganapati Atharvashirsha',
  'upanishads',
  'प्रमुख व मुक्तिक उपनिषद',
  'Principal & Muktika Upanishads',
  '🐘',
  'अथर्ववेद उपनिषद (संस्कृत)',
  '१६ मंत्र',
  'प्रथम पूज्य श्री गणेश जी को समर्पित प्रामाणिक अथर्ववेदीय उपनिषद (संस्कृत विकिस्रोत CC-BY-SA)।',
  'Authentic Atharvavedic Upanishad dedicated to Lord Ganesha (Sanskrit Wikisource).'
);

// MASTER CATALOG OF ALL 11 CANONICAL CATEGORIES
// =========================================================================
export const SCRIPTURE_CANON_CATEGORIES: ScriptureCategoryDef[] = [
  // =========================================================================
  // १. चार वेद (THE FOUR VEDAS)
  // =========================================================================
  {
    key: 'vedas',
    nameHi: '१. चार वेद (अपौरुषेय श्रुति)',
    nameEn: '1. The Four Vedas',
    icon: '🔥',
    countBadge: 'ऋग्वेद • यजुर्वेद • सामवेद • अथर्ववेद',
    descriptionHi: 'सनातन धर्म के आदि-स्तंभ और सर्वोच्च प्रमाण। अग्नि, इन्द्र, वरुण, नासदीय, पुरुष व पृथ्वी सूक्तों की पावन संहिताएँ।',
    descriptionEn: 'The primordial, eternal revelations of Sanatan Dharma containing the root wisdom of existence.',
    books: [
      RIGVEDA_BOOK,
      YAJURVEDA_BOOK,
      SAMAVEDA_BOOK,
      ATHARVAVEDA_BOOK,
      SHATAPATHA_BRAHMANA_BOOK,
      TAITTIRIYA_ARANYAKA_BOOK
    ]
  },

  // =========================================================================
  // २. चार उपवेद (THE FOUR UPAVEDAS)
  // =========================================================================
  {
    key: 'upavedas',
    nameHi: '२. चार उपवेद (व्यावहारिक विज्ञान)',
    nameEn: '2. The Four Upavedas',
    icon: '🌿',
    countBadge: 'आयुर्वेद • धनुर्वेद • गन्धर्ववेद • स्थापत्यवेद',
    descriptionHi: 'वेदों के व्यावहारिक अनुप्रयोग: आरोग्य (आयुर्वेद), सुरक्षा (धनुर्वेद), संगीत (गन्धर्ववेद) और वास्तु-अर्थनीति (स्थापत्यवेद)।',
    descriptionEn: 'The applied cosmic sciences of healing, righteous defense, sublime music, and sacred architecture.',
    books: [
      AYURVEDA_BOOK,
      DHANURVEDA_BOOK,
      GANDHARVAVEDA_BOOK,
      STHAPATYAVEDA_BOOK
    ]
  },

  // =========================================================================
  // ३. छह वेदांग (THE SIX VEDANGAS)
  // =========================================================================
  {
    key: 'vedangas',
    nameHi: '३. छह वेदांग (वेद के छह अंग)',
    nameEn: '3. The Six Vedangas',
    icon: '🏛️',
    countBadge: 'शिक्षा • कल्प • व्याकरण • निरुक्त • छंद • ज्योतिष',
    descriptionHi: 'वेदों के अध्ययन, उच्चारण और काल-विधान के छह सहायक अंग: पाणिनीय शिक्षा, अष्टाध्यायी व्याकरण व वेदांग ज्योतिष।',
    descriptionEn: 'The six foundational limbs of the Vedas for flawless pronunciation, grammar, and cosmic astronomy.',
    books: [
      SHIKSHA_VEDANGA_BOOK,
      JYOTISHA_VEDANGA_BOOK,
      VYAKARANA_VEDANGA_BOOK,
      KALPA_VEDANGA_BOOK,
      NIRUKTA_VEDANGA_BOOK,
      CHANDA_VEDANGA_BOOK
    ]
  },

  // =========================================================================
  // ४. प्रमुख उपनिषद (PRINCIPAL UPANISHADS)
  // =========================================================================
  {
    key: 'upanishads',
    nameHi: '४. प्रमुख उपनिषद (ब्रह्मविद्या व आत्मज्ञान)',
    nameEn: '4. Principal Upanishads',
    icon: '🔆',
    countBadge: 'ईश • केन • कठ • माण्डूक्य • मुण्डक आदि',
    descriptionHi: 'वेदान्त का सर्वोच्च मुकुट। ब्रह्म, आत्मा, संसार और मोक्ष का साक्षात्कार कराने वाले अमर महावाक्य और संवाद।',
    descriptionEn: 'The crest-jewel of Vedanta exploring the supreme truth of the Self, consciousness, and liberation.',
    books: [
      ISHA_UPANISHAD_CANON,
      KENA_UPANISHAD_BOOK,
      KATHA_UPANISHAD_BOOK,
      MANDUKYA_UPANISHAD_BOOK,
      MUNDAKA_UPANISHAD_BOOK,
      PRASHNA_UPANISHAD_BOOK,
      AITAREYA_UPANISHAD_BOOK,
      TAITTIRIYA_UPANISHAD_BOOK,
      CHANDOGYA_UPANISHAD_BOOK,
      BRIHADARANYAKA_UPANISHAD_BOOK,
      SHVETASHVATARA_UPANISHAD_BOOK,
      KAIVALYA_UPANISHAD_BOOK,
      GANAPATI_ATHARVASHIRSHA_BOOK
    ]
  },

  // =========================================================================
  // ५. इतिहास व महाकाव्य (EPICS & ITIHASA)
  // =========================================================================
  {
    key: 'epics',
    nameHi: '५. इतिहास व महाकाव्य',
    nameEn: '5. Epics & Itihasa',
    icon: '🏹',
    countBadge: 'श्रीमद्भगवद्गीता • श्रीरामचरितमानस • वाल्मीकि रामायण • योगवासिष्ठ',
    descriptionHi: 'मर्यादा पुरुषोत्तम श्री राम और भगवान श्री कृष्ण का पावन जीवन चरित्र, गीता का कर्मयोग और योगवासिष्ठ का अद्वैत दर्शन।',
    descriptionEn: 'Timeless epics of divine descent, righteous warfare, and philosophical guidance for humanity.',
    books: [
      BHAGAVAD_GITA_BOOK,
      RAMCHARITMANAS_BOOK,
      MAHABHARATA_BOOK,
      VALMIKI_RAMAYANA_BOOK,
      ADHYATMA_RAMAYANA_BOOK,
      HARIVAMSHA_PURANA_BOOK,
      YOGA_VASISTHA_BOOK
    ]
  },

  // =========================================================================
  // ६. अठारह महापुराण (THE 18 MAHAPURANAS)
  // =========================================================================
  {
    key: 'mahapuranas',
    nameHi: '६. अठारह महापुराण',
    nameEn: '6. The 18 Mahapuranas',
    icon: '📿',
    countBadge: 'भागवत • शिव • विष्णु • गरुड़ आदि',
    descriptionHi: 'भगवान श्री कृष्ण की लीलाओं से परिपूर्ण श्रीमद्भागवत, देवाधिदेव शिव का शिवपुराण, विष्णु पुराण और गरुड़ पुराण।',
    descriptionEn: 'The profound ocean of sacred cosmology, deity pastimes, dharma, and soul liberation.',
    books: [
      BRAHMA_PURANA_BOOK,
      PADMA_PURANA_BOOK,
      VISHNU_PURANA_BOOK,
      SHIVA_PURANA_BOOK,
      BHAGAVATA_PURANA_BOOK,
      NARADA_PURANA_BOOK,
      MARKANDEYA_PURANA_BOOK,
      AGNI_PURANA_BOOK,
      BHAVISHYA_PURANA_BOOK,
      BRAHMAVAIVARTA_PURANA_BOOK,
      LINGA_PURANA_BOOK,
      VARAHA_PURANA_BOOK,
      SKANDA_PURANA_BOOK,
      VAMANA_PURANA_BOOK,
      KURMA_PURANA_BOOK,
      MATSYA_PURANA_BOOK,
      GARUDA_PURANA_BOOK,
      BRAHMANDA_PURANA_BOOK,
      GARGA_SAMHITA_BOOK
    ]
  },

  // =========================================================================
  // ७. अठारह उपपुराण (THE 18 UPAPURANAS)
  // =========================================================================
  {
    key: 'upapuranas',
    nameHi: '७. प्रमुख उपपुराण (२ ग्रंथ)',
    nameEn: '7. Major Upapuranas (2 Texts)',
    icon: '🌸',
    countBadge: 'श्रीमद्देवीभागवत • श्री गणेश पुराण आदि',
    descriptionHi: 'आदिशक्ति भगवती दुर्गा का सर्वोच्च श्रीमद्देवीभागवत पुराण एवं विघ्नहर्ता गजानन का पावन श्री गणेश पुराण।',
    descriptionEn: 'The revered secondary Puranas glorifying the Divine Mother Devi and Lord Ganesha.',
    books: [
      DEVI_BHAGAVATA_PURANA_BOOK,
      GANESH_PURANA_BOOK
    ]
  },

  // =========================================================================
  // ८. षड्दर्शन (SIX PHILOSOPHICAL SYSTEMS)
  // =========================================================================
  {
    key: 'darshanas',
    nameHi: '८. षड्दर्शन (छह भारतीय दर्शन)',
    nameEn: '8. Six Philosophical Systems',
    icon: '🧘',
    countBadge: 'पातञ्जल योगसूत्र • वेदान्त ब्रह्मसूत्र • सांख्य दर्शन',
    descriptionHi: 'चित्त-वृत्ति निरोध का योग दर्शन, बादरायण व्यास कृत ब्रह्मसूत्र, और महर्षि कपिल प्रणीत २५ तत्त्वों का सांख्य दर्शन।',
    descriptionEn: 'The six classical schools of Indian philosophy systematically examining reality and liberation.',
    books: [
      PATANJALI_YOGA_SUTRAS_BOOK,
      BRAHMA_SUTRAS_BOOK,
      SAMKHYA_DARSHANA_BOOK,
      NYAYA_DARSHANA_BOOK,
      VAISHESHIKA_DARSHANA_BOOK,
      PURVA_MIMAMSA_BOOK
    ]
  },

  // =========================================================================
  // ९. प्रमुख स्मृतियाँ एवं नीति ग्रंथ (SMRITIS & ETHICS)
  // =========================================================================
  {
    key: 'smritis',
    nameHi: '९. प्रमुख स्मृतियाँ एवं नीति ग्रंथ',
    nameEn: '9. Smritis & Ethics',
    icon: '📜',
    countBadge: 'चाणक्य नीति • महात्मा विदुर नीति • मनुस्मृति',
    descriptionHi: 'जीवन प्रबंधन, राजनीति, सदाचार, विवेक और आंतरिक शांति के अमर नीति सूत्र।',
    descriptionEn: 'Foundational treatises on statecraft, ethics, moral duty, and social righteousness.',
    books: [
      CHANAKYA_NITI_BOOK,
      VIDURA_NITI_BOOK,
      MANUSMRITI_BOOK
    ]
  },

  // =========================================================================
  // १०. आगम और तंत्र (AGAMAS & TANTRAS)
  // =========================================================================
  {
    key: 'agamas_tantras',
    nameHi: '१०. आगम और तंत्र',
    nameEn: '10. Agamas & Tantras',
    icon: '⚡',
    countBadge: 'विज्ञान भैरव तंत्र • वैष्णव पांचरात्र आगम',
    descriptionHi: 'कश्मीर शैव दर्शन का ११२ ध्यान विधियों से युक्त विज्ञान भैरव तंत्र एवं श्रीमन नारायण का पांचरात्र आगम।',
    descriptionEn: 'Direct spiritual technologies of meditation, deity consecration, and non-dual realization.',
    books: [
      VIJNANA_BHAIRAVA_BOOK,
      PANCHARATRA_AGAMA_BOOK
    ]
  },

  // =========================================================================
  // ११. प्रमुख स्तोत्र एवं नित्य पाठ (DEVOTIONAL TEXTS & STOTRAS)
  // =========================================================================
  {
    key: 'stotras',
    nameHi: '११. प्रमुख स्तोत्र एवं नित्य पाठ',
    nameEn: '11. Devotional Texts & Stotras',
    icon: '🪔',
    countBadge: 'दुर्गा सप्तशती • विष्णु सहस्रनाम • शिव ताण्डव • आदित्य हृदय',
    descriptionHi: 'दैनिक भक्ति, ग्रह-दोष निवारण, आत्मिक शांति और भगवत्कृपा प्राप्त करने के सिद्ध पावन स्तोत्र व कवच।',
    descriptionEn: 'Potent devotional hymns, Sahasranamas, and kavachas for daily spiritual communion.',
    books: [
      DURGA_SAPTASHATI_BOOK,
      VISHNU_SAHASRANAMA_BOOK,
      SHIVA_TANDAVA_BOOK,
      ADITYA_HRIDAYA_BOOK,
      ASHTAVAKRA_GITA_BOOK,
      AVADHUTA_GITA_BOOK,
      NARADA_BHAKTI_SUTRA_BOOK,
      BHAKTAMAL_BOOK
    ]
  }
];

// Helper to look up a book by its ID across all 11 canonical categories
export function getScriptureBookById(bookId: string): ScriptureBook | null {
  for (const cat of SCRIPTURE_CANON_CATEGORIES) {
    for (const b of cat.books) {
      if (b.id === bookId) return b;
    }
  }
  return null;
}
