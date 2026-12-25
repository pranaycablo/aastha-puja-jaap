/**
 * EBOOK PDF GENERATOR (सनातन ई-बुक महाग्रंथ PDF Engine)
 * Generates and downloads print-perfect, authentic Sanatan E-Book PDF
 * with guaranteed zero text overflow, royal borders, single-language segregation, and single-click download.
 * Supports Sanskrit, Hindi, English, Bengali (বাংলা), and Tamil (தமிழ்).
 */

import jsPDF from 'jspdf';
import { downloadPdfWithNotification } from './pdfDownloadHelper';
import { escapePdfHtml } from './pdfHtmlSecurity';
import { isPlayStoreChannel } from '../config/buildChannel';
import {
  generatePdfDakshinaQrDataUrl,
  buildBrandedDakshinaQrCardHtml
} from './pdfDakshinaFooterPage';
import html2canvas from 'html2canvas';
import { ScriptureBook, ScriptureChapter } from '../data/grandScriptureCanonData';
import {
  ScriptureDisplayLanguage,
  getSingleLanguageVerseContent,
  devanagariToBengali,
  devanagariToTamil
} from './indicScriptEngine';

export type EbookLanguageMode =
  | 'sanskrit'
  | 'hindi'
  | 'english'
  | 'bengali'
  | 'tamil'
  | 'pure_sanskrit'
  | 'pure_hindi'
  | 'pure_english'
  | 'bilingual';

export async function generateAndDownloadScriptureEbook(
  book: ScriptureBook,
  chapters: ScriptureChapter[],
  languageMode: EbookLanguageMode = 'hindi',
  onProgress?: (pct: number, status: string) => void
): Promise<void> {
  const dateStr = new Date().toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Normalize language mode
  const normalizedLang: ScriptureDisplayLanguage =
    languageMode === 'sanskrit' || languageMode === 'pure_sanskrit'
      ? 'sanskrit'
      : languageMode === 'english' || languageMode === 'pure_english'
      ? 'english'
      : languageMode === 'bengali'
      ? 'bengali'
      : languageMode === 'tamil'
      ? 'tamil'
      : 'hindi';

  const langLabelMap: Partial<Record<ScriptureDisplayLanguage, string>> = {
    sanskrit: 'केवल मूल संस्कृत (देवनागरी)',
    hindi: 'केवल सरल हिन्दी अनुवाद व भावार्थ',
    english: 'English Translation Edition',
    bengali: 'খাঁটি বাংলা সংস্করণ (শ্লোক ও অনুবাদ)',
    tamil: 'தூய தமிழ் பதிப்பு (ஸ்லோகம் & விளக்கம்)'
  };
  const langLabel = langLabelMap[normalizedLang] || 'प्रामाणिक सनातन संस्करण';

  onProgress?.(10, 'ग्रंथ पृष्ठ संकलित हो रहे हैं...');
  const dakshinaQrDataUrl = await generatePdfDakshinaQrDataUrl(`Swachha Dakshina - ${book.titleEn || 'Granth'}`);

  // Build Pages Array with Apple-Grade Royal Layout
  const pageSections: string[] = [];

  // PAGE 1: TITLE & COVER MANGLACHARAN
  pageSections.push(`
    <div style="text-align: center; margin-top: 30px;">
      <div style="font-size: 38px; color: #b45309; line-height: 1; margin-bottom: 6px;">ॐ</div>
      <div style="font-size: 14px; color: #78350f; font-style: italic; margin-bottom: 20px;">
        "नमो भगवते वासुदेवाय • धर्मो रक्षति रक्षितः"
      </div>

      <div style="background: linear-gradient(135deg, #78350f 0%, #c2410c 50%, #9a3412 100%); color: white; padding: 24px 20px; border-radius: 16px; margin: 0 auto 24px; box-shadow: 0 4px 16px rgba(180, 83, 9, 0.25);">
        <div style="font-size: 26px; font-weight: 900; letter-spacing: 0.5px;">${escapePdfHtml(book.titleHi)}</div>
        <div style="font-size: 13px; color: #fde047; margin-top: 4px; font-weight: 700;">${escapePdfHtml(book.titleEn)}</div>
        <div style="font-size: 11px; color: #fed7aa; margin-top: 8px;">
          ${escapePdfHtml(book.categoryNameHi)} • ${escapePdfHtml(langLabel)}
        </div>
      </div>

      <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; text-align: justify; font-size: 11px; line-height: 1.6; color: #451a03;">
        ${escapePdfHtml(book.descriptionHi)}
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 10px; text-align: left; margin-bottom: 25px;">
        <div style="background: white; border: 1px solid #fed7aa; padding: 10px; border-radius: 8px;">
          <strong style="color: #9a3412;">कुल अध्याय/काण्ड:</strong> ${chapters.length || book.totalChaptersCount || 1}
        </div>
        <div style="background: white; border: 1px solid #fed7aa; padding: 10px; border-radius: 8px;">
          <strong style="color: #9a3412;">प्रकाशन तिथि:</strong> ${dateStr}
        </div>
      </div>

      <div style="font-size: 10px; color: #94a3b8;">
        आस्था सनातन धर्म पीठ • प्रामाणिक डिजिटल ई-बुक संस्करण
      </div>
    </div>
  `);

  // CHAPTER PAGES
  chapters.forEach((chapter) => {
    let sectionsContent = '';

    const chTitle =
      normalizedLang === 'english'
        ? chapter.chapterTitleEn
        : normalizedLang === 'bengali'
        ? devanagariToBengali(chapter.chapterTitleHi)
        : normalizedLang === 'tamil'
        ? devanagariToTamil(chapter.chapterTitleHi)
        : chapter.chapterTitleHi;

    chapter.sections.forEach((section) => {
      let versesContent = '';

      const secTitle =
        normalizedLang === 'english'
          ? section.sectionTitleEn
          : normalizedLang === 'bengali'
          ? devanagariToBengali(section.sectionTitleHi)
          : normalizedLang === 'tamil'
          ? devanagariToTamil(section.sectionTitleHi)
          : section.sectionTitleHi;

      const tattvaText =
        normalizedLang === 'english'
          ? section.tattvaBodhaEn
          : normalizedLang === 'bengali'
          ? devanagariToBengali(section.tattvaBodhaHi)
          : normalizedLang === 'tamil'
          ? devanagariToTamil(section.tattvaBodhaHi)
          : section.tattvaBodhaHi;

      section.verses.forEach((verse) => {
        const { primaryText } = getSingleLanguageVerseContent(verse, normalizedLang);

        versesContent += `
          <div style="background: #fffdfa; border: 1px solid #fed7aa; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; page-break-inside: avoid; break-inside: avoid; word-break: break-word; overflow-wrap: break-word;">
            <div style="font-size: 9px; font-weight: 800; color: #c2410c; margin-bottom: 3px;">॥ पद / श्लोक ${escapePdfHtml(verse.shlokaNum)} ॥</div>
            <div style="font-size: 11px; font-weight: 600; color: #3b1d0c; line-height: 1.6; white-space: pre-line;">${escapePdfHtml(primaryText).replace(/\n/g, '<br/>')}</div>
          </div>
        `;
      });

      sectionsContent += `
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11.5px; font-weight: 900; color: #9a3412; border-bottom: 1.5px solid #fed7aa; padding-bottom: 3px; margin-bottom: 6px;">
            ${escapePdfHtml(secTitle)} <span style="font-size: 9.5px; color: #78350f; font-weight: normal;">(${escapePdfHtml(section.verseRange)})</span>
          </div>
          ${
            tattvaText
              ? `<div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 6px 10px; border-radius: 6px; font-size: 10px; color: #166534; line-height: 1.4; margin-bottom: 8px;"><strong>✨ तत्त्व बोध:</strong> ${escapePdfHtml(tattvaText)}</div>`
              : ''
          }
          <div>${versesContent}</div>
        </div>
      `;
    });

    pageSections.push(`
      <div>
        <div style="background: #fff7ed; border-left: 4px solid #ea580c; padding: 10px 14px; border-radius: 0 8px 8px 0; margin-bottom: 16px;">
          <h2 style="font-size: 15px; font-weight: 900; color: #9a3412; margin: 0;">${escapePdfHtml(chTitle)}</h2>
          <div style="font-size: 10px; color: #c2410c; margin-top: 2px;">${escapePdfHtml(chapter.totalVersesText)}</div>
        </div>
        ${sectionsContent}
      </div>
    `);
  });

  // FINAL BLESSING & BRANDED VOLUNTARY DAKSHINA QR PAGE
  pageSections.push(`
    <div style="text-align: center; margin-top: 28px;">
      <div style="font-size: 30px; color: #b45309; margin-bottom: 10px;">ॐ शान्तिः शान्तिः शान्तिः</div>
      <div style="font-size: 12.5px; font-weight: bold; color: #78350f; line-height: 1.75; margin-bottom: 16px;">
        सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।<br/>
        सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥
      </div>
      <div style="background: #fffbeb; border: 1px dashed #d97706; padding: 14px 16px; border-radius: 12px; margin: 0 auto 14px; font-size: 10.5px; color: #78350f; line-height: 1.6;">
        सनातन धर्म के ज्ञान का स्वाध्याय ही सर्वोच्च साधना है। इस ग्रंथ के नित्य पठन से आपके परिवार में सुख, शांति, समृद्धि और भगवत्कृपा का वास हो।
      </div>
      ${!isPlayStoreChannel() ? buildBrandedDakshinaQrCardHtml(dakshinaQrDataUrl, {
        isHi: normalizedLang !== 'english',
        compact: true,
        contextTitle: book.titleEn || 'SACRED GRANTH'
      }) : ''}
      <div style="margin-top: 22px; font-size: 10px; color: #94a3b8;">
        © आस्था : पूजा जाप • सर्वाधिकार सुरक्षित
      </div>
    </div>
  `);

  onProgress?.(30, 'दिव्य पृष्ठों का मुद्रण हो रहा है...');

  // Create Hidden Container for Rendering
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '595px'; // Exact A4 Width at 72dpi
  container.style.background = '#ffffff';
  container.style.color = '#1e293b';
  container.style.fontFamily = "'Segoe UI', Roboto, 'Mukta', 'Noto Sans Devanagari', 'Noto Sans Bengali', 'Noto Sans Tamil', sans-serif";
  const safeBookTitle = escapePdfHtml(book.titleHi);

  // Initialize jsPDF (A4 Portrait, mm)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  try {
    document.body.appendChild(container);
    for (let i = 0; i < pageSections.length; i++) {
      const pct = Math.round(30 + ((i + 1) / pageSections.length) * 60);
      onProgress?.(pct, `अध्याय ${i + 1} / ${pageSections.length} तैयार हो रहा है...`);

      container.innerHTML = `
        <div style="width: 595px; min-height: 842px; padding: 40px 36px 36px; box-sizing: border-box; position: relative; background: #fffdfa; border: 8px double #fde68a;">
          <!-- Top Border Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #fed7aa; padding-bottom: 6px; margin-bottom: 16px; font-size: 9px; color: #b45309; font-weight: bold;">
            <span>🕉️ आस्था : पूजा जाप ई-बुक</span>
            <span>${safeBookTitle} (${escapePdfHtml(langLabel)})</span>
          </div>

          <!-- Main Body -->
          ${pageSections[i]}

          <!-- Bottom Border Footer -->
          <div style="position: absolute; bottom: 20px; left: 36px; right: 36px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #fed7aa; padding-top: 6px; font-size: 9px; color: #94a3b8;">
            <span>धर्मो रक्षति रक्षितः</span>
            <span>खण्ड / प्रसंग ${i + 1}</span>
            <span>आस्था : पूजा जाप</span>
          </div>
        </div>
      `;

      if (i === 0 && typeof document !== 'undefined' && (document as any).fonts?.ready) {
        await (document as any).fonts.ready.catch(() => {});
      }
      const canvas = await html2canvas(container, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#fffdfa'
      });

      try {
        const imgData = canvas.toDataURL('image/jpeg', 0.88);
        const imgHeightMm = (canvas.height * pdfWidth) / canvas.width;

        if (imgHeightMm <= pdfHeight + 2) {
          if (i > 0) pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, Math.min(imgHeightMm, pdfHeight));
        } else {
          const pageHeightPx = Math.floor((canvas.width * pdfHeight) / pdfWidth);
          let yOffsetPx = 0;
          let firstSlice = true;
          while (yOffsetPx < canvas.height) {
            if (i > 0 || !firstSlice) pdf.addPage();
            const sliceHeightPx = Math.min(pageHeightPx, canvas.height - yOffsetPx);
            const sliceCanvas = document.createElement('canvas');
            try {
              sliceCanvas.width = canvas.width;
              sliceCanvas.height = sliceHeightPx;
              const sCtx = sliceCanvas.getContext('2d');
              if (sCtx) {
                sCtx.fillStyle = '#fffdfa';
                sCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
                sCtx.drawImage(
                  canvas,
                  0, yOffsetPx, canvas.width, sliceHeightPx,
                  0, 0, canvas.width, sliceHeightPx
                );
                const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.88);
                const sliceHeightMm = (sliceHeightPx * pdfWidth) / canvas.width;
                pdf.addImage(sliceImg, 'JPEG', 0, 0, pdfWidth, sliceHeightMm);
              }
            } finally {
              sliceCanvas.width = 0;
              sliceCanvas.height = 0;
            }
            yOffsetPx += sliceHeightPx;
            firstSlice = false;
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  } finally {
    // Cleanup Container safely even if rendering throws
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }

  onProgress?.(95, 'PDF फाइल सुरक्षित की जा रही है...');

  // Safe ASCII Filename (avoids Devanagari collapsing to underscores)
  const safeTitle = (book.titleEn || book.id || 'sanatan_granth').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'sanatan_granth';
  const blob = pdf.output('blob');
  await downloadPdfWithNotification(blob, `Aastha_${safeTitle}_${normalizedLang}.pdf`, normalizedLang !== 'english');

  onProgress?.(100, 'डाउनलोड पूर्ण हुआ! 🙏');
}
