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

  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) return null;
  const data = await res.json();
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
  }
];

async function main() {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  const state = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    : { runs: [], completedChapters: {}, totalNewVerses: 0 };

  const runLog = { at: new Date().toISOString(), saved: [], missed: [], newVerses: 0 };

  for (const job of QUEUE) {
    const dir = path.resolve('public/data/scriptures', job.bookId);
    fs.mkdirSync(dir, { recursive: true });

    for (const chNum of job.chapters) {
      const stateKey = `${job.bookId}:${chNum}`;
      if (state.completedChapters[stateKey]) {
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
        console.log(`MISS: ${stateKey}`);
        continue;
      }

      const outPath = path.join(dir, `chapter_${chNum}.json`);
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
