/**
 * wikisourceScriptureLoader.ts
 * Live Open-Source (CC-BY-SA) Sanskrit Wikisource API Loader.
 * Fetches authentic Sanskrit chapters on-demand directly from sa.wikisource.org
 * without bloating the GitHub repository or app APK.
 */

import { ScriptureChapter, ScriptureSectionBlock, ScriptureVerseUnit } from '../data/grandScriptureCanonData';

const WIKISOURCE_API = 'https://sa.wikisource.org/w/api.php';

// Mapping of app bookIds -> Sanskrit Wikisource root page titles
export const WIKISOURCE_BOOK_MAP: Record<string, { pagePrefix: string; chapterLabel: string }> = {
  // Upanishads
  isha_upanishad: { pagePrefix: 'ईशोपनिषत्', chapterLabel: 'मन्त्रः' },
  kena_upanishad: { pagePrefix: 'केनोपनिषत्', chapterLabel: 'खण्डः' },
  katha_upanishad: { pagePrefix: 'कठोपनिषत्', chapterLabel: 'वल्ली' },
  mandukya_upanishad: { pagePrefix: 'माण्डूक्योपनिषत्', chapterLabel: 'आगमः' },
  mundaka_upanishad: { pagePrefix: 'मुण्डकोपनिषत्', chapterLabel: 'मुण्डकम्' },
  prashna_upanishad: { pagePrefix: 'प्रश्नोपनिषत्', chapterLabel: 'प्रश्नः' },
  aitareya_upanishad: { pagePrefix: 'ऐतरेयोपनिषत्', chapterLabel: 'अध्यायः' },
  taittiriya_upanishad: { pagePrefix: 'तैत्तिरीयोपनिषत्', chapterLabel: 'वल्ली' },
  chandogya_upanishad: { pagePrefix: 'छान्दोग्योपनिषत्', chapterLabel: 'अध्यायः' },
  brihadaranyaka_upanishad: { pagePrefix: 'बृहदारण्यकोपनिषत्', chapterLabel: 'अध्यायः' },
  shvetashvatara_upanishad: { pagePrefix: 'श्वेताश्वतरोपनिषत्', chapterLabel: 'अध्यायः' },

  // Mahapuranas & Upapuranas
  shrimad_bhagavata_purana: { pagePrefix: 'श्रीमद्भागवतपुराणम्', chapterLabel: 'स्कन्धः' },
  shiva_purana: { pagePrefix: 'शिवपुराणम्', chapterLabel: 'संहिता' },
  vishnu_purana: { pagePrefix: 'विष्णुपुराणम्', chapterLabel: 'अंशः' },
  garuda_purana: { pagePrefix: 'गरुडपुराणम्', chapterLabel: 'काण्डः' },
  markandeya_purana: { pagePrefix: 'मार्कण्डेयपुराणम्', chapterLabel: 'अध्यायः' },
  brahma_purana: { pagePrefix: 'ब्रह्मपुराणम्', chapterLabel: 'अध्यायः' },
  padma_purana: { pagePrefix: 'पद्मपुराणम्', chapterLabel: 'खण्डः' },
  narada_purana: { pagePrefix: 'नारदपुराणम्', chapterLabel: 'अध्यायः' },
  agni_purana: { pagePrefix: 'अग्निपुराणम्', chapterLabel: 'अध्यायः' },
  bhavishya_purana: { pagePrefix: 'भविष्यपुराणम्', chapterLabel: 'पर्व' },
  brahmavaivarta_purana: { pagePrefix: 'ब्रह्मवैवर्तपुराणम्', chapterLabel: 'खण्डः' },
  linga_purana: { pagePrefix: 'लिङ्गपुराणम्', chapterLabel: 'अध्यायः' },
  varaha_purana: { pagePrefix: 'वराहपुराणम्', chapterLabel: 'अध्यायः' },
  skanda_purana: { pagePrefix: 'स्कन्दपुराणम्', chapterLabel: 'खण्डः' },
  vamana_purana: { pagePrefix: 'वामनपुराणम्', chapterLabel: 'अध्यायः' },
  kurma_purana: { pagePrefix: 'कूर्मपुराणम्', chapterLabel: 'अध्यायः' },
  matsya_purana: { pagePrefix: 'मत्स्यपुराणम्', chapterLabel: 'अध्यायः' },
  brahmanda_purana: { pagePrefix: 'ब्रह्माण्डपुराणम्', chapterLabel: 'अध्यायः' },
  devi_bhagavata_purana: { pagePrefix: 'देवीभागवतपुराणम्', chapterLabel: 'स्कन्धः' },
  ganesh_purana: { pagePrefix: 'गणेशपुराणम्', chapterLabel: 'खण्डः' },

  // Smritis, Darshanas, Epics & Stotras
  manusmriti_complete: { pagePrefix: 'मनुस्मृतिः', chapterLabel: 'अध्यायः' },
  chanakya_niti: { pagePrefix: 'चाणक्यनीतिः', chapterLabel: 'अध्यायः' },
  vidura_niti: { pagePrefix: 'विदुरनीतिः', chapterLabel: 'अध्यायः' },
  patanjali_yoga_sutras: { pagePrefix: 'योगसूत्राणि', chapterLabel: 'पादः' },
  vedanta_brahma_sutra: { pagePrefix: 'ब्रह्मसूत्राणि', chapterLabel: 'अध्यायः' },
  samkhya_darshana: { pagePrefix: 'साङ्ख्यकारिका', chapterLabel: 'खण्डः' },
  nyaya_darshana: { pagePrefix: 'न्यायसूत्राणि', chapterLabel: 'अध्यायः' },
  vaisheshika_darshana: { pagePrefix: 'वैशेषिकसूत्राणि', chapterLabel: 'अध्यायः' },
  purva_mimamsa: { pagePrefix: 'मीमांसासूत्राणि', chapterLabel: 'अध्यायः' },
  ashtavakra_gita: { pagePrefix: 'अष्टावक्रगीता', chapterLabel: 'प्रकरणम्' },
  narada_bhakti_sutra: { pagePrefix: 'नारदभक्तिसूत्राणि', chapterLabel: 'सूत्रम्' },
  vishnu_sahasranama: { pagePrefix: 'विष्णुसहस्रनामस्तोत्रम्', chapterLabel: 'स्तोत्रम्' },
  shiva_tandava_stotram: { pagePrefix: 'शिवताण्डवस्तोत्रम्', chapterLabel: 'स्तोत्रम्' },
  aditya_hridayam_stotra: { pagePrefix: 'आदित्यहृदयस्तोत्रम्', chapterLabel: 'स्तोत्रम्' },
  durga_saptashati: { pagePrefix: 'दुर्गासप्तशती', chapterLabel: 'अध्यायः' }
};

function parseHtmlToVerses(html: string): string[] {
  if (!html) return [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    // Remove edit links, tables of contents, navboxes, sup refs
    doc.querySelectorAll('.mw-editsection, #toc, .toc, .navbox, sup, style, script').forEach((el) => el.remove());

    const blocks: string[] = [];
    const candidates = doc.querySelectorAll('p, .poem, blockquote, li');
    candidates.forEach((node) => {
      const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
      // Keep meaningful Devanagari / Sanskrit verse blocks
      if (txt.length >= 16 && /[\u0900-\u097F]/.test(txt)) {
        blocks.push(txt);
      }
    });
    return blocks;
  } catch {
    return [];
  }
}

export async function fetchChapterFromWikisource(
  bookId: string,
  chapterNum: number
): Promise<ScriptureChapter | null> {
  const mapping = WIKISOURCE_BOOK_MAP[bookId];
  if (!mapping) return null;

  // Try chapter-specific subpage first, then root page for chapter 1
  const devDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  const toDevNum = (n: number) =>
    String(n)
      .split('')
      .map((d) => devDigits[parseInt(d, 10)] || d)
      .join('');

  const candidatePages = Array.from(
    new Set(
      chapterNum === 1
        ? [mapping.pagePrefix, `${mapping.pagePrefix}/अध्यायः_${toDevNum(1)}`, `${mapping.pagePrefix}/${chapterNum}`]
        : [
            `${mapping.pagePrefix}/अध्यायः_${toDevNum(chapterNum)}`,
            `${mapping.pagePrefix}/${mapping.chapterLabel}_${toDevNum(chapterNum)}`,
            `${mapping.pagePrefix}/${chapterNum}`
          ]
    )
  );

  for (const pageTitle of candidatePages) {
    try {
      const url = `${WIKISOURCE_API}?action=parse&format=json&origin=*&prop=text&redirects=1&page=${encodeURIComponent(
        pageTitle
      )}`;
      const controller = new AbortController();
      const tId = setTimeout(() => controller.abort(), 7000);
      let res: Response | null = null;
      try {
        res = await fetch(url, { signal: controller.signal }).catch(() => null);
      } finally {
        clearTimeout(tId);
      }

      if (!res || !res.ok) continue;
      const json = await res.json();
      const html = json?.parse?.text?.['*'];
      if (!html) continue;

      const verseTexts = parseHtmlToVerses(html);
      if (verseTexts.length === 0) continue;

      const verses: ScriptureVerseUnit[] = verseTexts.slice(0, 120).map((txt, idx) => ({
        shlokaNum: idx + 1,
        sanskrit: txt,
        hindi: txt,
        english: ''
      }));

      // Group into 10-verse reading sections for clean ad & pause placement
      const sections: ScriptureSectionBlock[] = [];
      const chunkSize = 10;
      for (let i = 0; i < verses.length; i += chunkSize) {
        const chunk = verses.slice(i, i + chunkSize);
        const sIdx = Math.floor(i / chunkSize) + 1;
        sections.push({
          sectionIndex: sIdx,
          verseRange: `श्लोक ${i + 1} - ${i + chunk.length}`,
          sectionTitleHi: `स्वाध्याय खण्ड ${sIdx} (Wikisource)`,
          sectionTitleEn: `Section ${sIdx} (Open-Source Sanskrit Wikisource)`,
          tattvaBodhaHi: 'संस्कृत विकिस्रोत (CC-BY-SA) से प्राप्त प्रामाणिक मूल पाठ।',
          tattvaBodhaEn: 'Authentic original Sanskrit text sourced from Sanskrit Wikisource (CC-BY-SA).',
          verses: chunk
        });
      }

      return {
        chapterIndex: chapterNum,
        chapterTitleHi: `${mapping.chapterLabel} ${chapterNum}`,
        chapterTitleEn: `Chapter ${chapterNum}`,
        totalVersesText: `${verses.length} श्लोक (Wikisource)`,
        sections
      };
    } catch {
      continue;
    }
  }
  return null;
}
