/**
 * BRANDED VOLUNTARY DAKSHINA QR PAGE / CARD FOR ALL PDFs
 * Official UPI: SANSTHA_UPI_CONFIG.vpa (aasthapoojajap@naviaxis)
 * Generates crisp, 100% offline, high-error-correction (Level H) UPI QR code
 * with royal "Sacred Sandalwood, Warm Ivory & Temple Gold" branding.
 */

import QRCode from 'qrcode';
import { SANSTHA_UPI_CONFIG } from '../config/monetizationConfig';
import { escapePdfHtml, sanitizePdfImageSrc } from './pdfHtmlSecurity';

/**
 * Generates a high-resolution, offline UPI QR code PNG data URL.
 * Does NOT force a fixed amount so devotees can offer any voluntary amount.
 */
export async function generatePdfDakshinaQrDataUrl(
  transactionNote: string = 'Swachha Dakshina - Aastha Puja Jaap'
): Promise<string> {
  const encodedName = encodeURIComponent(SANSTHA_UPI_CONFIG.payeeName);
  const encodedNote = encodeURIComponent(transactionNote.slice(0, 50));
  const upiUri = `upi://pay?pa=${SANSTHA_UPI_CONFIG.vpa}&pn=${encodedName}&cu=INR&tn=${encodedNote}`;

  try {
    return await QRCode.toDataURL(upiUri, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 320,
      margin: 1,
      color: {
        dark: '#1C1917',
        light: '#FFFFFF'
      }
    });
  } catch (err) {
    console.warn('PDF Dakshina QR generation failed:', err);
    return '';
  }
}

export interface DakshinaQrCardOptions {
  isHi?: boolean;
  compact?: boolean;
  contextTitle?: string;
}

/**
 * Returns a print-perfect, Apple-grade branded voluntary Dakshina QR card HTML block
 * for embedding on the final blessing page of any generated PDF.
 */
export function buildBrandedDakshinaQrCardHtml(
  qrDataUrl: string,
  options: DakshinaQrCardOptions = {}
): string {
  const isHi = options.isHi !== false;
  const compact = Boolean(options.compact);
  const vpa = escapePdfHtml(SANSTHA_UPI_CONFIG.vpa);
  const payee = escapePdfHtml(SANSTHA_UPI_CONFIG.payeeName);
  const qrSize = compact ? 124 : 148;
  const contextLine = options.contextTitle ? escapePdfHtml(options.contextTitle) : '';

  const safeQrSrc = qrDataUrl ? sanitizePdfImageSrc(qrDataUrl) : '';
  const qrBlock = safeQrSrc
    ? `<img src="${safeQrSrc}" alt="UPI QR" style="width: ${qrSize}px; height: ${qrSize}px; display: block; border-radius: 8px; image-rendering: pixelated;" />`
    : `<div data-no-translit="true" style="width: ${qrSize}px; height: ${qrSize}px; display: flex; align-items: center; justify-content: center; background: #FFF7ED; color: #9A3412; font-size: 10px; font-weight: 700; text-align: center; border-radius: 8px;">UPI ID:<br/>${vpa}</div>`;

  return `
    <div style="
      margin-top: ${compact ? '12px' : '18px'};
      background: linear-gradient(145deg, #FFFDF9 0%, #FFF7ED 55%, #FEF3C7 100%);
      border: 2px solid #D97706;
      border-radius: 14px;
      overflow: hidden;
      text-align: left;
      box-shadow: 0 4px 16px rgba(120, 53, 15, 0.12);
      page-break-inside: avoid;
      break-inside: avoid;
    ">
      <!-- Royal Brand Header Bar -->
      <div style="
        background: linear-gradient(135deg, #7C2D12 0%, #9A3412 52%, #B45309 100%);
        color: #FFFFFF;
        padding: ${compact ? '8px 14px' : '11px 16px'};
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <div>
          <div style="font-size: ${compact ? '12px' : '13.5px'}; font-weight: 900; letter-spacing: 0.3px;">
            ॐ आस्था : पूजा जाप
          </div>
          <div style="font-size: 8.5px; color: #FDE68A; font-weight: 600; letter-spacing: 0.8px;">
            AASTHA : PUJA JAAP ${contextLine ? `• ${contextLine}` : ''}
          </div>
        </div>
        <div style="
          background: rgba(254, 243, 199, 0.18);
          border: 1px solid #FDE68A;
          color: #FEF3C7;
          font-size: 8.5px;
          font-weight: 800;
          padding: 3px 9px;
          border-radius: 999px;
        ">
          ${isHi ? '100% स्वैच्छिक सेवा' : '100% VOLUNTARY'}
        </div>
      </div>

      <!-- Main QR + Details Body -->
      <div style="padding: ${compact ? '12px 14px' : '16px 18px'}; display: flex; gap: ${compact ? '14px' : '18px'}; align-items: center;">
        <!-- QR Frame -->
        <div style="
          flex-shrink: 0;
          background: #FFFFFF;
          border: 2px solid #F59E0B;
          border-radius: 12px;
          padding: 8px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(180, 83, 9, 0.1);
        ">
          ${qrBlock}
          <div style="font-size: 8.5px; font-weight: 900; color: #7C2D12; margin-top: 5px; letter-spacing: 0.4px;">
            ${isHi ? 'स्कैन कर अर्पित करें' : 'SCAN &amp; OFFER'}
          </div>
          <div style="font-size: 7px; color: #78716C; font-weight: 600;">
            PhonePe • GPay • Paytm • BHIM
          </div>
        </div>

        <!-- Text & UPI Details -->
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: ${compact ? '12.5px' : '14px'}; font-weight: 900; color: #7C2D12; margin-bottom: 4px;">
            ${isHi ? '🙏 स्वैच्छिक आस्था दक्षिणा एवं सहयोग' : '🙏 Voluntary Offering &amp; Support'}
          </div>
          <div style="font-size: ${compact ? '9.2px' : '10px'}; line-height: 1.5; color: #451A03; margin-bottom: 8px;">
            ${isHi
              ? 'यदि इस आध्यात्मिक सामग्री ने आपके जीवन में शांति, सकारात्मकता और मार्गदर्शन दिया हो, तो आप अपनी पूर्ण स्वेच्छा से कोई भी राशि सीधे हमारे आधिकारिक UPI QR पर अर्पित कर सनातन ज्ञान सेवा में सहयोग कर सकते हैं।'
              : 'If this spiritual content brought peace, clarity, and guidance, you may voluntarily offer any amount directly to our official UPI QR to support Aastha : Puja Jaap.'}
          </div>

          <!-- Official UPI Box -->
          <div style="
            background: #FFFFFF;
            border: 1.5px dashed #D97706;
            border-radius: 8px;
            padding: 7px 10px;
            margin-bottom: 7px;
          ">
            <div style="font-size: 8.5px; color: #78350F; font-weight: 700;">
              ${isHi ? 'प्राप्तकर्ता (Payee):' : 'Payee:'}
              <strong data-no-translit="true" style="color: #1C1917;">${payee}</strong>
            </div>
            <div style="font-size: ${compact ? '10px' : '11px'}; color: #9A3412; font-weight: 900; margin-top: 2px;" data-no-translit="true">
              UPI ID: ${vpa}
            </div>
          </div>

          <!-- Voluntary Amount Chips -->
          <div style="font-size: 8px; color: #78350F; font-weight: 700; margin-bottom: 4px;">
            ${isHi ? 'स्वैच्छिक राशि (या अपनी इच्छानुसार कोई भी राशि):' : 'Suggested voluntary amounts (or any custom amount):'}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 4px;">
            ${['₹5', '₹11', '₹21', '₹51', '₹111', '₹551', '₹1111']
              .map(
                (amt) => `<span style="
                  background: #FFFBEB;
                  border: 1px solid #F59E0B;
                  color: #9A3412;
                  font-size: 8px;
                  font-weight: 800;
                  padding: 2px 6px;
                  border-radius: 5px;
                ">${amt}</span>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Respectful Bottom Trust Bar -->
      <div style="
        background: #FEF3C7;
        border-top: 1px solid #FCD34D;
        padding: 6px 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 8px;
        color: #78350F;
        font-weight: 700;
      ">
        <span>${isHi ? '✦ यह सहयोग पूर्णतः स्वैच्छिक है — किसी प्रकार की बाध्यता नहीं।' : '✦ Offering is strictly voluntary — zero obligation.'}</span>
        <span data-no-translit="true" style="color: #9A3412;">आस्था : पूजा जाप</span>
      </div>
    </div>
  `;
}

/**
 * Full-page standalone branded Thank You + Voluntary Dakshina QR HTML sheet
 * (used when a PDF tier doesn't already have a sparse conclusion page).
 */
export function buildStandaloneDakshinaPageHtml(
  qrDataUrl: string,
  options: { isHi?: boolean; userName?: string; contextTitle?: string; pageNum?: number; totalPages?: number } = {}
): string {
  const isHi = options.isHi !== false;
  const userName = options.userName ? escapePdfHtml(options.userName) : '';
  const footerLeft = userName
    ? `${isHi ? 'साधक' : 'Seeker'}: <strong>${userName}</strong>`
    : 'आस्था : पूजा जाप';
  const pageBadge =
    options.pageNum && options.totalPages
      ? `${isHi ? 'पृष्ठ' : 'Page'} ${options.pageNum} / ${options.totalPages}`
      : isHi
      ? 'धन्यवाद एवं आभार'
      : 'Thank You';

  return `
    <div style="
      width: 794px;
      height: 1120px;
      box-sizing: border-box;
      padding: 28px 34px;
      background: #FFFDF9;
      color: #292524;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Mukta, 'Noto Sans Devanagari', sans-serif;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 5px double #B45309;
    ">
      <!-- Top Brand Bar -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #B45309; padding-bottom: 8px;">
        <div>
          <div style="font-size: 15px; font-weight: 900; color: #7C2D12;">ॐ आस्था : पूजा जाप</div>
          <div style="font-size: 9px; color: #B45309; font-weight: 700;">AASTHA : PUJA JAAP • DIGITAL SPIRITUAL SANCTUARY</div>
        </div>
        <div style="text-align: right; font-size: 10px; font-weight: 800; color: #9A3412;">
          ॥ ॐ तत्सत् ॥
        </div>
      </div>

      <!-- Center Blessing + QR Card -->
      <div style="text-align: center; margin: auto 0;">
        <div style="font-size: 30px; color: #B45309; font-weight: 900; margin-bottom: 6px;">ॐ शान्तिः शान्तिः शान्तिः</div>
        <div style="font-size: 12px; color: #78350F; font-style: italic; line-height: 1.7; margin-bottom: 18px;">
          सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।<br/>
          सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥
        </div>

        <div style="background: #FFFBEB; border: 1.5px solid #F59E0B; border-radius: 12px; padding: 14px 18px; margin-bottom: 18px; font-size: 10.5px; color: #451A03; line-height: 1.65;">
          ${isHi
            ? `आपके आध्यात्मिक कल्याण, उत्तम स्वास्थ्य, सुख-समृद्धि एवं भगवत्कृपा की मंगलकामना के साथ <strong>आस्था : पूजा जाप</strong> परिवार आपका हार्दिक धन्यवाद करता है।`
            : `With sincere prayers for your peace, good health, and prosperity, the <strong>Aastha : Puja Jaap</strong> family warmly thanks you.`}
        </div>

        ${buildBrandedDakshinaQrCardHtml(qrDataUrl, { isHi, contextTitle: options.contextTitle })}

        <div style="margin-top: 22px; font-size: 9px; color: #78716C; line-height: 1.6;">
          ${isHi
            ? 'यह रिपोर्ट/सामग्री पारंपरिक आध्यात्मिक अध्ययन पर आधारित है; इसे चिकित्सीय, कानूनी या वित्तीय सलाह न मानें।'
            : 'This document is based on traditional spiritual study and is not medical, legal, or financial advice.'}
        </div>
      </div>

      <!-- Footer -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #D97706; padding-top: 8px; font-size: 9px; color: #78716C;">
        <span>${footerLeft}</span>
        <span style="color: #9A3412; font-weight: 800;">© आस्था : पूजा जाप</span>
        <span>${pageBadge}</span>
      </div>
    </div>
  `;
}
