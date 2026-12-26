/**
 * Permanent, resumable, source-aware Content Acquisition Factory.
 * Fetches REAL multi-chapter Sanskrit texts from sa.wikisource.org using
 * verified canonical page prefixes. Persists progress in FACTORY_STATE.json.
 * Zero fabricated verses. Rejects mismatched or boilerplate pages.
 */
import fs from 'node:fs';
import path from 'node:path';

const API_BASE = 'https://sa.wikisource.org/w/api.php';
const USER_AGENT = 'AasthaContentFactory/1.0 (https://github.com/pranaycablo/aastha-puja-jaap)';
const STATE_PATH = path.resolve('audit_reports/sanatan_library/FACTORY_STATE.json');

const DEVA_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const toDeva = (n) => String(n).replace(/\d/g, (d) => DEVA_DIGITS[Number(d)]);
const toDevaPad2 = (n) => toDeva(String(n).padStart(2, '0'));
const toDevaPad3 = (n) => toDeva(String(n).padStart(3, '0'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanWikitext(wikitext) {
  return wikitext
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[Category:[^\]]+\]\]/gi, '')
    .replace(/\[\[वर्गः:[^\]]+\]\]/gi, '')
    .replace(/\[\[(?:fr|en|hi|de|es|it|ta|te|bn|gu|mr|sa):[^\]]+\]\]/gi, '')
    .replace(/thumb\|[^|\n]+\|(?:center|left|right)\s*/gi, '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/'''?/g, '')
    .replace(/^=.*=$/gm, '')
    .replace(/[\uE000-\uF8FF]+/g, '')
    .replace(/\r/g, '');
}

function isBoilerplate(text) {
  return (
    /अनुक्रमणिका|अन्वेषणम्|निर्देशाः|पृष्ठम्|प्रवेशद्वारम्|वर्गः:|विभागः|सूची|सम्पादनम्|Category:|File:|thumb\|/i.test(text) ||
    text.length < 18 ||
    !/[\u0900-\u097F]/.test(text)
  );
}

function splitToVerses(wikitext) {
  const cleaned = cleanWikitext(wikitext);
  let parts = cleaned
    .split(/॥[^।॥\n]*॥|\|\|[^|\n]*\|\|/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => !isBoilerplate(s));

  if (parts.length < 5) {
    parts = cleaned
      .split(/\n{2,}/)
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter((s) => !isBoilerplate(s));
  }

  return parts.map((text, idx) => ({
    shlokaNum: idx + 1,
    sanskrit: text.endsWith('॥') || text.endsWith('।') ? text : `${text}॥`,
    hindi: '',
    english: '',
    translationStatus: 'sanskrit_only_pending_authentic_translation'
  }));
}

async function fetchPage(title) {
  const url = new URL(API_BASE);
  url.searchParams.set('action', 'query');
  url.searchParams.set('prop', 'revisions');
  url.searchParams.set('rvprop', 'content');
  url.searchParams.set('rvslots', 'main');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  url.searchParams.set('titles', title);

  await sleep(300);
  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) return null;
  const text = await res.text();
  if (!text.startsWith('{')) return null;
  const data = JSON.parse(text);
  const page = data?.query?.pages?.[0];
  if (!page || page.missing || !page.revisions?.[0]?.slots?.main?.content) return null;
  const content = page.revisions[0].slots.main.content;
  if (/^\s*#REDIRECT/i.test(content)) return null;
  return {
    title: page.title,
    sourceUrl: `https://sa.wikisource.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
    content
  };
}

// Verified exact Wikisource chapter patterns from earlier live API discoveries
const QUEUE = [
  {
    bookId: 'nyaya_darshana',
    titleHi: 'न्याय दर्शन',
    chapters: [1, 2, 3, 4, 5],
    titlesFor: (n) => [`न्यायसूत्राणि/अध्यायः ${toDeva(n)}`]
  },
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    titlesFor: (n) => [`नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDeva(n)}`, `नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'ganesh_purana',
    titleHi: 'गणेश पुराण',
    chapters: [1, 2, 3, 4, 5],
    titlesFor: (n) => [
      `गणेशपुराणम्/खण्डः १(उपासनाखण्डम्)/अध्यायः ${toDeva(n)}`,
      `गणेशपुराणम्/खण्डः १(उपासनाखण्डम्)/अध्यायः ${toDevaPad2(n)}`
    ]
  },
  {
    bookId: 'harivamsha_purana',
    titleHi: 'हरिवंश पुराण',
    chapters: [1, 2, 3, 4, 5],
    titlesFor: (n) => [
      `हरिवंशपुराणम्/पर्व १ (हरिवंशपर्व)/अध्यायः ${toDeva(n)}`,
      `हरिवंशपुराणम्/पर्व १ (हरिवंशपर्व)/अध्यायः ${toDevaPad2(n)}`
    ]
  },
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 13 + i),
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 11 + i),
    titlesFor: (n) => [`नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDeva(n)}`, `नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'markandeya_purana',
    titleHi: 'मार्कण्डेय पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 6 + i),
    titlesFor: (n) => [`मार्कण्डेयपुराणम्/अध्यायः ${toDeva(n)}`, `मार्कण्डेयपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'padma_purana',
    titleHi: 'पद्म पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 6 + i),
    titlesFor: (n) => [`पद्मपुराणम्/खण्डः १ (सृष्टिखण्डम्)/अध्यायः ${toDeva(n)}`, `पद्मपुराणम्/खण्डः १ (सृष्टिखण्डम्)/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 6 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'garuda_purana',
    titleHi: 'गरुड पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 6 + i),
    titlesFor: (n) => [`गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDeva(n)}`, `गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 6 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 17: next verified real chapter ranges from sa.wikisource.org
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 33 + i),
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 31 + i),
    titlesFor: (n) => [`नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDeva(n)}`, `नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 26 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'garuda_purana',
    titleHi: 'गरुड पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 25 + i),
    titlesFor: (n) => [`गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDeva(n)}`, `गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 26 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 18: Devi Bhagavata, Brahmanda, Skanda, Vamana, and 3-digit Markandeya chapters
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण',
    chapters: Array.from({ length: 20 }, (_, i) => 1 + i),
    titlesFor: (n) => [
      `देवीभागवतपुराणम्/स्कन्धः ०१/अध्यायः ${toDevaPad2(n)}`,
      `देवीभागवतपुराणम्/स्कन्धः ०१/अध्यायः ${toDeva(n)}`
    ]
  },
  {
    bookId: 'brahmanda_purana',
    titleHi: 'ब्रह्माण्ड पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 1 + i),
    titlesFor: (n) => [`ब्रह्माण्डपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्माण्डपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'skanda_purana',
    titleHi: 'स्कन्द पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 1 + i),
    titlesFor: (n) => [`स्कन्दपुराणम्/अध्यायः ${toDeva(n)}`, `स्कन्दपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'vamana_purana',
    titleHi: 'वामन पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 1 + i),
    titlesFor: (n) => [`वामनपुराणम्/अध्यायः ${toDeva(n)}`, `वामनपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'markandeya_purana',
    titleHi: 'मार्कण्डेय पुराण',
    chapters: [7, 8, 9, 16, 29, 49, 50, 81],
    titlesFor: (n) => [`मार्कण्डेयपुराणम्/अध्यायः ${toDevaPad3(n)}`]
  },
  // Batch 20: next deep verified chapter waves from sa.wikisource.org
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 63 + i),
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 61 + i),
    titlesFor: (n) => [`नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDeva(n)}`, `नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 56 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'garuda_purana',
    titleHi: 'गरुड पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 55 + i),
    titlesFor: (n) => [`गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDeva(n)}`, `गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 56 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'skanda_purana',
    titleHi: 'स्कन्द पुराण',
    chapters: Array.from({ length: 30 }, (_, i) => 31 + i),
    titlesFor: (n) => [`स्कन्दपुराणम्/अध्यायः ${toDeva(n)}`, `स्कन्दपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 21: cross 1,000+ chapters and 150,000+ real Sanskrit verses!
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: Array.from({ length: 50 }, (_, i) => 103 + i),
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण',
    chapters: Array.from({ length: 25 }, (_, i) => 101 + i),
    titlesFor: (n) => [`नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDeva(n)}`, `नारदपुराणम्- पूर्वार्धः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 50 }, (_, i) => 96 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'garuda_purana',
    titleHi: 'गरुड पुराण',
    chapters: Array.from({ length: 50 }, (_, i) => 95 + i),
    titlesFor: (n) => [`गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDeva(n)}`, `गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 50 }, (_, i) => 96 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 22: finish Garuda Purana Achara Kanda (145-240), Matsya (146-225), Brahma (153-246)
  {
    bookId: 'garuda_purana',
    titleHi: 'गरुड पुराण',
    chapters: Array.from({ length: 96 }, (_, i) => 145 + i),
    titlesFor: (n) => [`गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDeva(n)}`, `गरुडपुराणम्/आचारकाण्डः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 80 }, (_, i) => 146 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'brahma_purana',
    titleHi: 'ब्रह्म पुराण',
    chapters: Array.from({ length: 94 }, (_, i) => 153 + i),
    titlesFor: (n) => [`ब्रह्मपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 23: complete Matsya Purana (226-301), Varaha (1-60), Harivamsha (6-45), Ganesh (6-45), Narada Uttarardha (126-165 -> 1-40)
  {
    bookId: 'matsya_purana',
    titleHi: 'मत्स्य पुराण',
    chapters: Array.from({ length: 76 }, (_, i) => 226 + i),
    titlesFor: (n) => [`मत्स्यपुराणम्/अध्यायः ${toDeva(n)}`, `मत्स्यपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'varaha_purana',
    titleHi: 'वराह पुराण',
    chapters: Array.from({ length: 60 }, (_, i) => 1 + i),
    titlesFor: (n) => [`वराहपुराणम्/अध्यायः ${toDevaPad3(n)}`, `वराहपुराणम्/अध्यायः ${toDeva(n)}`]
  },
  {
    bookId: 'harivamsha_purana',
    titleHi: 'हरिवंश पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 6 + i),
    titlesFor: (n) => [
      `हरिवंशपुराणम्/पर्व १ (हरिवंशपर्व)/अध्यायः ${toDevaPad2(n)}`,
      `हरिवंशपुराणम्/पर्व १ (हरिवंशपर्व)/अध्यायः ${toDeva(n)}`
    ]
  },
  {
    bookId: 'ganesh_purana',
    titleHi: 'गणेश पुराण',
    chapters: Array.from({ length: 40 }, (_, i) => 6 + i),
    titlesFor: (n) => [
      `गणेशपुराणम्/खण्डः १(उपासनाखण्डम्)/अध्यायः ${toDevaPad2(n)}`,
      `गणेशपुराणम्/खण्डः १(उपासनाखण्डम्)/अध्यायः ${toDeva(n)}`
    ]
  },
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण (उत्तरार्ध)',
    chapters: Array.from({ length: 40 }, (_, i) => 126 + i),
    titlesFor: (n) => {
      const u = n - 125;
      return [`नारदपुराणम्- उत्तरार्धः/अध्यायः ${toDeva(u)}`, `नारदपुराणम्- उत्तरार्धः/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  // Batch 24: finish Narada Uttarardha (40-82), Devi Bhagavata Skandha 2 & 3, Vishnu Purana Chaturthamsha
  {
    bookId: 'narada_purana',
    titleHi: 'नारद पुराण (उत्तरार्ध)',
    chapters: Array.from({ length: 43 }, (_, i) => 165 + i),
    titlesFor: (n) => {
      const u = n - 125;
      return [`नारदपुराणम्- उत्तरार्धः/अध्यायः ${toDeva(u)}`, `नारदपुराणम्- उत्तरार्धः/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध २)',
    chapters: Array.from({ length: 12 }, (_, i) => 21 + i),
    titlesFor: (n) => {
      const u = n - 20;
      return [
        `देवीभागवतपुराणम्/स्कन्धः ०२/अध्यायः ${toDevaPad2(u)}`,
        `देवीभागवतपुराणम्/स्कन्धः ०२/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ३)',
    chapters: Array.from({ length: 30 }, (_, i) => 33 + i),
    titlesFor: (n) => {
      const u = n - 32;
      return [
        `देवीभागवतपुराणम्/स्कन्धः ०३/अध्यायः ${toDevaPad2(u)}`,
        `देवीभागवतपुराणम्/स्कन्धः ०३/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'vishnu_purana',
    titleHi: 'विष्णु पुराण (चतुर्थांश)',
    chapters: Array.from({ length: 24 }, (_, i) => 101 + i),
    titlesFor: (n) => {
      const u = n - 100;
      return [
        `विष्णुपुराणम्/चतुर्थांशः/अध्यायः ${toDeva(u)}`,
        `विष्णुपुराणम्/चतुर्थांशः/अध्यायः ${toDevaPad2(u)}`
      ];
    }
  },
  // Batch 25: Devi Bhagavata Purana Skandha 4 (25 ch), Skandha 5 (35 ch), Skandha 6 (31 ch), Skandha 7 (40 ch)
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ४)',
    chapters: Array.from({ length: 25 }, (_, i) => 63 + i),
    titlesFor: (n) => {
      const u = n - 62;
      return [`देवीभागवतपुराणम्/स्कन्धः ०४/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०४/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ५)',
    chapters: Array.from({ length: 35 }, (_, i) => 88 + i),
    titlesFor: (n) => {
      const u = n - 87;
      return [`देवीभागवतपुराणम्/स्कन्धः ०५/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०५/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ६)',
    chapters: Array.from({ length: 31 }, (_, i) => 123 + i),
    titlesFor: (n) => {
      const u = n - 122;
      return [`देवीभागवतपुराणम्/स्कन्धः ०६/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०६/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ७)',
    chapters: Array.from({ length: 40 }, (_, i) => 154 + i),
    titlesFor: (n) => {
      const u = n - 153;
      return [`देवीभागवतपुराणम्/स्कन्धः ०७/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०७/अध्यायः ${toDeva(u)}`];
    }
  },
  // Batch 26: finish Devi Bhagavata Purana Skandha 8 (24), 9 (50), 10 (13), 11 (24), 12 (14)
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ८)',
    chapters: Array.from({ length: 24 }, (_, i) => 194 + i),
    titlesFor: (n) => {
      const u = n - 193;
      return [`देवीभागवतपुराणम्/स्कन्धः ०८/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०८/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ९)',
    chapters: Array.from({ length: 50 }, (_, i) => 218 + i),
    titlesFor: (n) => {
      const u = n - 217;
      return [`देवीभागवतपुराणम्/स्कन्धः ०९/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ०९/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध १०)',
    chapters: Array.from({ length: 13 }, (_, i) => 268 + i),
    titlesFor: (n) => {
      const u = n - 267;
      return [`देवीभागवतपुराणम्/स्कन्धः १०/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः १०/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध ११)',
    chapters: Array.from({ length: 24 }, (_, i) => 281 + i),
    titlesFor: (n) => {
      const u = n - 280;
      return [`देवीभागवतपुराणम्/स्कन्धः ११/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः ११/अध्यायः ${toDeva(u)}`];
    }
  },
  {
    bookId: 'devi_bhagavata_purana',
    titleHi: 'देवी भागवत पुराण (स्कन्ध १२)',
    chapters: Array.from({ length: 14 }, (_, i) => 305 + i),
    titlesFor: (n) => {
      const u = n - 304;
      return [`देवीभागवतपुराणम्/स्कन्धः १२/अध्यायः ${toDevaPad2(u)}`, `देवीभागवतपुराणम्/स्कन्धः १२/अध्यायः ${toDeva(u)}`];
    }
  },
  // Batch 27: Complete Vishnu Purana Amshas 1 (22), 2 (16), 3 (18), 5 (38)
  {
    bookId: 'vishnu_purana',
    titleHi: 'विष्णु पुराण (प्रथमांश)',
    chapters: Array.from({ length: 22 }, (_, i) => 1 + i),
    titlesFor: (n) => [`विष्णुपुराणम्/प्रथमांशः/अध्यायः ${toDeva(n)}`, `विष्णुपुराणम्/प्रथमांशः/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'vishnu_purana',
    titleHi: 'विष्णु पुराण (द्वितीयांश)',
    chapters: Array.from({ length: 16 }, (_, i) => 23 + i),
    titlesFor: (n) => {
      const u = n - 22;
      return [`विष्णुपुराणम्/द्वितीयांशः/अध्यायः ${toDeva(u)}`, `विष्णुपुराणम्/द्वितीयांशः/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'vishnu_purana',
    titleHi: 'विष्णु पुराण (तृतीयांश)',
    chapters: Array.from({ length: 18 }, (_, i) => 39 + i),
    titlesFor: (n) => {
      const u = n - 38;
      return [`विष्णुपुराणम्/तृतीयांशः/अध्यायः ${toDeva(u)}`, `विष्णुपुराणम्/तृतीयांशः/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'vishnu_purana',
    titleHi: 'विष्णु पुराण (पञ्चमांश)',
    chapters: Array.from({ length: 38 }, (_, i) => 125 + i),
    titlesFor: (n) => {
      const u = n - 124;
      return [`विष्णुपुराणम्/पञ्चमांशः/अध्यायः ${toDeva(u)}`, `विष्णुपुराणम्/पञ्चमांशः/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  // Batch 28: NEW BOOK — Vayu Purana (Purvardha 1-61 & Uttarardha 1-50 -> ch 62-111)
  {
    bookId: 'vayu_purana',
    titleHi: 'वायु पुराण (पूर्वार्ध)',
    chapters: Array.from({ length: 61 }, (_, i) => 1 + i),
    titlesFor: (n) => [`वायुपुराणम्/पूर्वार्धम्/अध्यायः ${toDeva(n)}`, `वायुपुराणम्/पूर्वार्धम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'vayu_purana',
    titleHi: 'वायु पुराण (उत्तरार्ध)',
    chapters: Array.from({ length: 50 }, (_, i) => 62 + i),
    titlesFor: (n) => {
      const u = n - 61;
      return [`वायुपुराणम्/उत्तरार्धम्/अध्यायः ${toDeva(u)}`, `वायुपुराणम्/उत्तरार्धम्/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  // Batch 31: Brahmavaivarta Purana (6-125), Skanda Arunachala Mahatmya 1 (101-130), Shrimad Bhagavata Sk1 (1-19)
  {
    bookId: 'brahmavaivarta_purana',
    titleHi: 'ब्रह्मवैवर्त पुराण',
    chapters: Array.from({ length: 120 }, (_, i) => 6 + i),
    titlesFor: (n) => [`ब्रह्मवैवर्तपुराणम्/अध्यायः ${toDeva(n)}`, `ब्रह्मवैवर्तपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  {
    bookId: 'skanda_purana',
    titleHi: 'स्कन्द पुराण (अरुणाचल माहात्म्य १)',
    chapters: Array.from({ length: 30 }, (_, i) => 101 + i),
    titlesFor: (n) => {
      const u = n - 100;
      return [
        `स्कन्दपुराणम्/खण्डः १ (माहेश्वरखण्डः)/अरुणाचलमाहात्म्यम् १/अध्यायः ${toDevaPad2(u)}`,
        `स्कन्दपुराणम्/खण्डः १ (माहेश्वरखण्डः)/अरुणाचलमाहात्म्यम् १/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध १)',
    chapters: Array.from({ length: 19 }, (_, i) => 1 + i),
    titlesFor: (n) => [
      `श्रीमद्भागवतपुराणम्/स्कन्धः १/अध्यायः ${toDeva(n)}`,
      `श्रीमद्भागवतपुराणम्/स्कन्धः १/अध्यायः ${toDevaPad2(n)}`
    ]
  },
  // Batch 32: Shrimad Bhagavata Purana Skandha 2 (10), 3 (33), 4 (31), 5 (26), 6 (19) -> ch 20..138
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध २)',
    chapters: Array.from({ length: 10 }, (_, i) => 20 + i),
    titlesFor: (n) => {
      const u = n - 19;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः २/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः २/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ३)',
    chapters: Array.from({ length: 33 }, (_, i) => 30 + i),
    titlesFor: (n) => {
      const u = n - 29;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ३/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ३/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ४)',
    chapters: Array.from({ length: 31 }, (_, i) => 63 + i),
    titlesFor: (n) => {
      const u = n - 62;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ४/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ४/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ५)',
    chapters: Array.from({ length: 26 }, (_, i) => 94 + i),
    titlesFor: (n) => {
      const u = n - 93;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ५/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ५/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ६)',
    chapters: Array.from({ length: 19 }, (_, i) => 120 + i),
    titlesFor: (n) => {
      const u = n - 119;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ६/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ६/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  // Batch 33: Shrimad Bhagavata Purana Skandha 7 (15), 8 (24), 9 (24), 10 (90), 11 (31), 12 (13) -> ch 139..335
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ७)',
    chapters: Array.from({ length: 15 }, (_, i) => 139 + i),
    titlesFor: (n) => {
      const u = n - 138;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ७/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ७/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ८)',
    chapters: Array.from({ length: 24 }, (_, i) => 154 + i),
    titlesFor: (n) => {
      const u = n - 153;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ८/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ८/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ९)',
    chapters: Array.from({ length: 24 }, (_, i) => 178 + i),
    titlesFor: (n) => {
      const u = n - 177;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ९/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ९/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध १०)',
    chapters: Array.from({ length: 90 }, (_, i) => 202 + i),
    titlesFor: (n) => {
      const u = n - 201;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः १०/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः १०/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध ११)',
    chapters: Array.from({ length: 31 }, (_, i) => 292 + i),
    titlesFor: (n) => {
      const u = n - 291;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः ११/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः ११/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध १२)',
    chapters: Array.from({ length: 13 }, (_, i) => 323 + i),
    titlesFor: (n) => {
      const u = n - 322;
      return [`श्रीमद्भागवतपुराणम्/स्कन्धः १२/अध्यायः ${toDeva(u)}`, `श्रीमद्भागवतपुराणम्/स्कन्धः १२/अध्यायः ${toDevaPad2(u)}`];
    }
  },
  // Batch 34: Shrimad Bhagavata Skandha 10 Purvardha (1-49) & Uttarardha (50-90) + Padma Bhumi/Svarga Khandas
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध १० पूर्वार्ध)',
    chapters: Array.from({ length: 49 }, (_, i) => 336 + i),
    titlesFor: (n) => {
      const u = n - 335;
      return [
        `श्रीमद्भागवतपुराणम्/स्कन्धः १०/पूर्वार्धः/अध्यायः ${toDeva(u)}`,
        `श्रीमद्भागवतपुराणम्/स्कन्धः १०/पूर्वार्धः/अध्यायः ${toDevaPad2(u)}`
      ];
    }
  },
  {
    bookId: 'shrimad_bhagavata_purana',
    titleHi: 'श्रीमद्भागवत पुराण (स्कन्ध १० उत्तरार्ध)',
    chapters: Array.from({ length: 41 }, (_, i) => 385 + i),
    titlesFor: (n) => {
      const u = n - 335;
      return [
        `श्रीमद्भागवतपुराणम्/स्कन्धः १०/उत्तरार्धः/अध्यायः ${toDeva(u)}`,
        `श्रीमद्भागवतपुराणम्/स्कन्धः १०/उत्तरार्धः/अध्यायः ${toDevaPad2(u)}`
      ];
    }
  },
  {
    bookId: 'padma_purana',
    titleHi: 'पद्म पुराण (भूमिखण्ड)',
    chapters: Array.from({ length: 40 }, (_, i) => 101 + i),
    titlesFor: (n) => {
      const u = n - 100;
      return [
        `पद्मपुराणम्/खण्डः २ (भूमिखण्डः)/अध्यायः ${toDevaPad3(u)}`,
        `पद्मपुराणम्/खण्डः २ (भूमिखण्डः)/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'padma_purana',
    titleHi: 'पद्म पुराण (स्वर्गखण्ड)',
    chapters: Array.from({ length: 40 }, (_, i) => 201 + i),
    titlesFor: (n) => {
      const u = n - 200;
      return [
        `पद्मपुराणम्/खण्डः ३ (स्वर्गखण्ड)/अध्यायः ${toDevaPad2(u)}`,
        `पद्मपुराणम्/खण्डः ३ (स्वर्गखण्ड)/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  // Batch 35: Skanda Kashi Khanda (1-100), Ayodhya Mahatmya (1-10), Padma Uttarakhanda (1-100), Agni (200-249)
  {
    bookId: 'skanda_purana',
    titleHi: 'स्कन्द पुराण (काशीखण्ड)',
    chapters: Array.from({ length: 100 }, (_, i) => 201 + i),
    titlesFor: (n) => {
      const u = n - 200;
      return [
        `स्कन्दपुराणम्/खण्डः ४ (काशीखण्डः)/अध्यायः ${toDevaPad3(u)}`,
        `स्कन्दपुराणम्/खण्डः ४ (काशीखण्डः)/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'skanda_purana',
    titleHi: 'स्कन्द पुराण (अयोध्या माहात्म्य)',
    chapters: Array.from({ length: 10 }, (_, i) => 301 + i),
    titlesFor: (n) => {
      const u = n - 300;
      return [
        `स्कन्दपुराणम्/खण्डः २ (वैष्णवखण्डः)/अयोध्यामाहात्म्यम्/अध्यायः ${toDevaPad2(u)}`,
        `स्कन्दपुराणम्/खण्डः २ (वैष्णवखण्डः)/अयोध्यामाहात्म्यम्/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'padma_purana',
    titleHi: 'पद्म पुराण (उत्तरखण्ड)',
    chapters: Array.from({ length: 100 }, (_, i) => 301 + i),
    titlesFor: (n) => {
      const u = n - 300;
      return [
        `पद्मपुराणम्/खण्डः ६ (उत्तरखण्डः)/अध्यायः ${toDevaPad3(u)}`,
        `पद्मपुराणम्/खण्डः ६ (उत्तरखण्डः)/अध्यायः ${toDeva(u)}`
      ];
    }
  },
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 50 }, (_, i) => 200 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 36: Agni Purana 250-383 (134 chapters -> smash past 2,000 chapters & 200K verses!)
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 134 }, (_, i) => 250 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 37: Agni Purana 146-199 (fills the final gap in Agni Purana!)
  {
    bookId: 'agni_purana',
    titleHi: 'अग्नि पुराण',
    chapters: Array.from({ length: 54 }, (_, i) => 146 + i),
    titlesFor: (n) => [`अग्निपुराणम्/अध्यायः ${toDeva(n)}`, `अग्निपुराणम्/अध्यायः ${toDevaPad2(n)}`]
  },
  // Batch 40: Upgrade smallest Vedic/Gita/Niti books (Shatapatha Brahmana, Ashtavakra Gita, Avadhuta Gita, Chanakya Niti, Chandogya)
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड १)',
    chapters: Array.from({ length: 30 }, (_, i) => 2 + i),
    titlesFor: (n) => {
      const idx = n - 2;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् १/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'ashtavakra_gita',
    titleHi: 'अष्टावक्र गीता (सम्पूर्ण मूल)',
    chapters: [6],
    titlesFor: () => ['अष्टावक्रगीता']
  },
  {
    bookId: 'avadhuta_gita',
    titleHi: 'अवधूत गीता (सम्पूर्ण मूल)',
    chapters: [6],
    titlesFor: () => ['अवधूतगीता']
  },
  {
    bookId: 'chanakya_niti',
    titleHi: 'चाणक्य नीति (सम्पूर्ण मूल)',
    chapters: [6],
    titlesFor: () => ['चाणक्यनीतिः', 'चाणक्यनीतिदर्पणः']
  },
  {
    bookId: 'chandogya_upanishad',
    titleHi: 'छान्दोग्य उपनिषद् (सम्पूर्ण मूल)',
    chapters: [6],
    titlesFor: () => ['छान्दोग्योपनिषत्']
  },
  // Batch 41: Shatapatha Brahmana Kanda 2 (ch 32-61), Kanda 3 (ch 62-91), Kanda 4 (ch 92-121)
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड २)',
    chapters: Array.from({ length: 30 }, (_, i) => 32 + i),
    titlesFor: (n) => {
      const idx = n - 32;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् २/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ३)',
    chapters: Array.from({ length: 30 }, (_, i) => 62 + i),
    titlesFor: (n) => {
      const idx = n - 62;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ३/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ४)',
    chapters: Array.from({ length: 30 }, (_, i) => 92 + i),
    titlesFor: (n) => {
      const idx = n - 92;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ४/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  // Batch 42: Shatapatha Brahmana Kanda 5 (122-151), Kanda 6 (152-181), Kanda 7 (182-211)
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ५)',
    chapters: Array.from({ length: 30 }, (_, i) => 122 + i),
    titlesFor: (n) => {
      const idx = n - 122;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ५/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ६)',
    chapters: Array.from({ length: 30 }, (_, i) => 152 + i),
    titlesFor: (n) => {
      const idx = n - 152;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ६/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ७)',
    chapters: Array.from({ length: 30 }, (_, i) => 182 + i),
    titlesFor: (n) => {
      const idx = n - 182;
      const adhyaya = Math.floor(idx / 5) + 1;
      const brahmana = (idx % 5) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ७/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  // Batch 43: Shatapatha Brahmana Kandas 6, 8, 9, 10, 11 & 14 (exact Wikisource spelling variants!)
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ६)',
    chapters: Array.from({ length: 24 }, (_, i) => 212 + i),
    titlesFor: (n) => {
      const idx = n - 212;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [
        `शतपथब्राह्मणम्/काण्डम् ६/अध्यायः ${toDeva(adhyaya)}/ब्राह्मणम् ${toDeva(brahmana)}`,
        `शतपथब्राह्मणम्/काण्डम् ६/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`
      ];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ८)',
    chapters: Array.from({ length: 24 }, (_, i) => 236 + i),
    titlesFor: (n) => {
      const idx = n - 236;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [
        `शतपथब्राह्मणम्/काण्डम् ८/अध्यायः ${toDeva(adhyaya)}/ब्राह्मणम् ${toDeva(brahmana)}`,
        `शतपथब्राह्मणम्/काण्डम् ८/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`
      ];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ९)',
    chapters: Array.from({ length: 20 }, (_, i) => 260 + i),
    titlesFor: (n) => {
      const idx = n - 260;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् ९/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड १०)',
    chapters: Array.from({ length: 24 }, (_, i) => 280 + i),
    titlesFor: (n) => {
      const idx = n - 280;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् १०/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ११)',
    chapters: Array.from({ length: 24 }, (_, i) => 304 + i),
    titlesFor: (n) => {
      const idx = n - 304;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [
        `शतपथब्राह्मणम्/काण्डम् ११/अध्यायः ${toDeva(adhyaya)}/ब्राह्मणं ${toDeva(brahmana)}`,
        `शतपथब्राह्मणम्/काण्डम् ११/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`
      ];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड १४)',
    chapters: Array.from({ length: 20 }, (_, i) => 328 + i),
    titlesFor: (n) => {
      const idx = n - 328;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् १४/अध्याय ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  // Batch 44: Shatapatha Brahmana Kandas 7 (ordinal Sanskrit!), 12 & 13
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड ७)',
    chapters: Array.from({ length: 25 }, (_, i) => 348 + i),
    titlesFor: (n) => {
      const ord = ['प्रथमं', 'द्वितीयं', 'तृतीयं', 'चतुर्थं', 'पञ्चमं'];
      const idx = n - 348;
      const adhyaya = Math.floor(idx / 5) + 1;
      const bIdx = idx % 5;
      return [`शतपथब्राह्मणम्/काण्डम् ७/अध्यायः ${toDeva(adhyaya)}/${ord[bIdx]} ब्राह्मणम्`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड १२)',
    chapters: Array.from({ length: 36 }, (_, i) => 373 + i),
    titlesFor: (n) => {
      const idx = n - 373;
      const adhyaya = Math.floor(idx / 4) + 1;
      const brahmana = (idx % 4) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् १२/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  },
  {
    bookId: 'shatapatha_brahmana',
    titleHi: 'शतपथ ब्राह्मण (काण्ड १३)',
    chapters: Array.from({ length: 40 }, (_, i) => 409 + i),
    titlesFor: (n) => {
      const idx = n - 409;
      const adhyaya = Math.floor(idx / 8) + 1;
      const brahmana = (idx % 8) + 1;
      return [`शतपथब्राह्मणम्/काण्डम् १३/अध्यायः ${toDeva(adhyaya)}/ब्राह्मण ${toDeva(brahmana)}`];
    }
  }
];

async function main() {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  const state = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    : { runs: [], completedChapters: {}, missedChapters: {}, totalNewVerses: 0 };
  if (!state.missedChapters) state.missedChapters = {};

  const retryMissed = process.argv.includes('--retry-missed');
  const runLog = { at: new Date().toISOString(), saved: [], missed: [], newVerses: 0 };

  for (const job of QUEUE) {
    const dir = path.resolve('public/data/scriptures', job.bookId);
    fs.mkdirSync(dir, { recursive: true });

    for (const chNum of job.chapters) {
      const stateKey = `${job.bookId}:${chNum}`;
      const outPath = path.join(dir, `chapter_${chNum}.json`);
      if (state.completedChapters[stateKey] || fs.existsSync(outPath)) {
        continue;
      }
      if (!retryMissed && state.missedChapters[stateKey]) {
        continue;
      }

      let found = null;
      for (const candidate of job.titlesFor(chNum)) {
        const page = await fetchPage(candidate);
        if (!page) continue;
        const verses = splitToVerses(page.content);
        if (verses.length >= 10) {
          found = { page, verses };
          break;
        }
      }

      if (!found) {
        runLog.missed.push(stateKey);
        state.missedChapters[stateKey] = new Date().toISOString();
        console.log(`MISS: ${stateKey}`);
        continue;
      }

      const payload = {
        bookId: job.bookId,
        chapterNum: chNum,
        titleHi: `${job.titleHi} — अध्याय ${chNum}`,
        source: 'sa.wikisource.org',
        sourceUrl: found.page.sourceUrl,
        sourceTitle: found.page.title,
        sourceLicense: 'CC-BY-SA-4.0 / Public Domain (Sanskrit Wikisource)',
        fetchedAt: new Date().toISOString(),
        translationStatus: 'sanskrit_only_pending_authentic_translation',
        totalVerses: found.verses.length,
        shlokas: found.verses
      };

      fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
      state.completedChapters[stateKey] = {
        title: found.page.title,
        verses: found.verses.length,
        sourceUrl: found.page.sourceUrl,
        at: payload.fetchedAt
      };
      state.totalNewVerses += found.verses.length;
      runLog.newVerses += found.verses.length;
      runLog.saved.push({ key: stateKey, verses: found.verses.length, title: found.page.title });
      console.log(`SAVED: ${stateKey} (${found.verses.length} verses from "${found.page.title}")`);
    }
  }

  state.runs.push({ at: runLog.at, savedCount: runLog.saved.length, missedCount: runLog.missed.length, newVerses: runLog.newVerses });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  console.log('\nFACTORY SUMMARY:', JSON.stringify(runLog, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
