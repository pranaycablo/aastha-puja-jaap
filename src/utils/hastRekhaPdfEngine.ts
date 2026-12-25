/**
 * HAST REKHA PDF REPORT ENGINE (हस्तरेखा महा-संहिता Apple-Grade PDF Generator)
 * 
 * Tiers:
 * Tier 1 (₹19): 15 Pages - विस्तृत हस्तरेखा एवं भाग्य फलदीपिका (Detailed Palmistry & Remedies)
 * Tier 2 (₹197): 31 Pages - सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता (Master Palmistry Treatise & Mudra Therapy)
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { UserProfile, AppLanguageId } from '../types';
import { HandScanAnalysisResult } from './hastRekhaEngine';
import { downloadPdfWithNotification } from './pdfDownloadHelper';
import { escapePdfHtml, sanitizePdfImageSrc } from './pdfHtmlSecurity';
import {
  generatePdfDakshinaQrDataUrl,
  buildBrandedDakshinaQrCardHtml,
  buildStandaloneDakshinaPageHtml
} from './pdfDakshinaFooterPage';
import { isPlayStoreChannel } from '../config/buildChannel';
import { translateTextOnDemand } from './liveTranslator';

export interface HastRekhaPdfConfig {
  tierPrice: 0 | 19 | 197;
  userProfile?: UserProfile;
  analysis: HandScanAnalysisResult;
  rightHandImage: string | null;
  leftHandImage: string | null;
  onProgress?: (percent: number, statusText: string) => void;
}

export interface GeneratedHastRekhaPdfResult {
  blob: Blob;
  fileName: string;
  pageCount: number;
}

const SHASTRA_HEADER = `
  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #b45309; padding-bottom: 6px; margin-bottom: 12px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 20px;">✋</span>
      <div>
        <div style="font-size: 13px; font-weight: 900; color: #7c2d12; letter-spacing: 0.5px;">आस्था : सामुद्रिक हस्तरेखा महा-संहिता</div>
        <div style="font-size: 9px; color: #b45309; font-weight: 600;">स्कंद पुराण व भविष्य पुराण सम्मत प्रामाणिक विश्लेषण</div>
      </div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 11px; font-weight: 900; color: #b45309;">ॐ करदर्शनम् 卐</div>
      <div style="font-size: 8px; color: #64748b;">कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती...</div>
    </div>
  </div>
`;

function getFooterHtml(pageNum: number, totalPages: number, userName: string): string {
  const safeName = escapePdfHtml(userName);
  return `
    <div style="margin-top: auto; padding-top: 8px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #64748b;">
      <div>साधक: <strong>${safeName}</strong> | हस्त परीक्षण अभिलेख</div>
      <div style="color: #b45309; font-weight: 800;">गोपनीय एवं व्यक्तिगत सामुद्रिक आलेख</div>
      <div>पृष्ठ <strong>${pageNum}</strong> / ${totalPages}</div>
    </div>
  `;
}

function wrapPage(content: string, pageNum: number, totalPages: number, userName: string): string {
  return `
    <div class="pdf-page" style="
      width: 794px;
      min-height: 1120px;
      height: 1120px;
      box-sizing: border-box;
      padding: 24px 30px;
      background: #FFFDF9;
      color: #1e293b;
      font-family: 'Segoe UI', Mukta, sans-serif;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 4px double #d97706;
      box-shadow: inset 0 0 20px rgba(217, 119, 6, 0.08);
    ">
      <div>
        ${SHASTRA_HEADER}
        ${content}
      </div>
      ${getFooterHtml(pageNum, totalPages, userName)}
    </div>
  `;
}

export async function generateHastRekhaPdfReport(
  config: HastRekhaPdfConfig
): Promise<GeneratedHastRekhaPdfResult> {
  const { tierPrice, userProfile, analysis, rightHandImage, leftHandImage, onProgress } = config;
  const userName = userProfile?.name || 'भक्त साधक';
  const totalPages = tierPrice === 197 ? 31 : tierPrice === 0 ? 3 : 15;

  onProgress?.(5, 'सामुद्रिक हस्तरेखा पृष्ठों की रचना हो रही है...');
  const allowDakshinaQr = !isPlayStoreChannel();
  const dakshinaQrDataUrl = allowDakshinaQr
    ? await generatePdfDakshinaQrDataUrl('Swachha Dakshina - Hastrekha Report')
    : '';

  // Create isolated render container
  const offscreen = document.createElement('div');
  offscreen.id = 'hastrekha-pdf-container';
  offscreen.style.position = 'fixed';
  offscreen.style.top = '-99999px';
  offscreen.style.left = '-99999px';
  offscreen.style.width = '794px';
  offscreen.style.zIndex = '-1000';
  document.body.appendChild(offscreen);

  try {
    const pagesHtml: string[] = [];

    // PAGE 1: TITLE & COVER MANGLACHARAN
    pagesHtml.push(wrapPage(`
      <div style="text-align: center; margin-top: 20px;">
        <div style="font-size: 32px; color: #b45309; margin-bottom: 4px;">ॐ श्री गणेशाय नमः</div>
        <div style="font-size: 13px; color: #9a3412; font-style: italic; margin-bottom: 16px;">
          "कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती । करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥"
        </div>

        <div style="background: linear-gradient(135deg, #7c2d12, #c2410c, #b45309); color: white; padding: 18px 24px; border-radius: 16px; margin: 0 auto 20px; box-shadow: 0 4px 15px rgba(180, 83, 9, 0.25);">
          <div style="font-size: 24px; font-weight: 900; letter-spacing: 1px;">
            ${tierPrice === 197 ? 'सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता' : tierPrice === 0 ? 'निःशुल्क बेसिक हस्तरेखा रिपोर्ट' : 'विस्तृत हस्तरेखा एवं भाग्य फलदीपिका'}
          </div>
          <div style="font-size: 12px; margin-top: 6px; color: #fef08a; font-weight: 600;">
            ${tierPrice === 197 ? 'बृहद 31 पृष्ठीय वैदिक सामुद्रिक महाग्रंथ एवं हस्त-मुद्रा चिकित्सा' : tierPrice === 0 ? '3 पृष्ठीय निःशुल्क हस्त फलादेश व प्रारंभिक मार्गदर्शन' : '15 पृष्ठीय प्रामाणिक हस्त फलादेश एवं कल्याणकारी उपाय'}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; text-align: left;">
          <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
            <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 6px;">👤 जातक परिचय</div>
            <div style="font-size: 11px; line-height: 1.6; color: #451a03;">
              <div><strong>नाम:</strong> ${escapePdfHtml(userName)}</div>
              <div><strong>जन्म तिथि:</strong> ${escapePdfHtml(userProfile?.dob || 'उपलब्ध नहीं')}</div>
              <div><strong>कुण्डली लग्न:</strong> ${escapePdfHtml(analysis.vedicAnchor.lagnaSignHi)} | <strong>चंद्र राशि:</strong> ${escapePdfHtml(analysis.vedicAnchor.moonSignHi)}</div>
              <div><strong>नक्षत्र:</strong> ${escapePdfHtml(analysis.vedicAnchor.nakshatraHi)} | <strong>मूलांक:</strong> ${escapePdfHtml(analysis.vedicAnchor.moolank)} (${escapePdfHtml(analysis.vedicAnchor.primaryRulerPlanetHi)})</div>
              <div><strong>हस्त तत्व:</strong> ${escapePdfHtml(analysis.elementNameHi)}</div>
            </div>
          </div>

          <div style="background: #fdf2f8; border: 1.5px solid #fbcfe8; border-radius: 12px; padding: 12px;">
            <div style="font-size: 12px; font-weight: 900; color: #831843; margin-bottom: 6px;">⚖️ पारंपरिक संकेतक सारांश</div>
            <div style="font-size: 11px; line-height: 1.6; color: #701a75;">
              <div><strong>कर्म उत्थान सूचकांक:</strong> ${escapePdfHtml(analysis.karmaVsDestinyScore)}%</div>
              <div><strong>ऊर्जा संकेत सूचकांक:</strong> ${escapePdfHtml(analysis.lifeLine.vitalityScore)}/100</div>
              <div><strong>हस्त प्रकार:</strong> ${escapePdfHtml(analysis.handTypeHi)}</div>
              <div style="font-size: 9px; color: #9d174d; margin-top: 2px;">*आयु या भविष्य की वैज्ञानिक भविष्यवाणी नहीं है।</div>
            </div>
          </div>
        </div>

        <!-- Hand Images Display Preview -->
        <div style="display: flex; justify-content: center; gap: 20px; margin: 15px 0;">
          <div style="text-align: center; border: 2px dashed #d97706; padding: 8px; border-radius: 12px; background: white;">
            <div style="font-size: 10px; font-weight: bold; color: #b45309; margin-bottom: 4px;">दायाँ हाथ (कर्म व वर्तमान)</div>
            ${sanitizePdfImageSrc(rightHandImage)
              ? `<img src="${sanitizePdfImageSrc(rightHandImage)}" style="width: 120px; height: 160px; object-fit: cover; border-radius: 8px; border: 1px solid #fed7aa;" />`
              : `<div style="width: 120px; height: 160px; background: #fff7ed; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #9a3412;">दायाँ हाथ स्कैन</div>`
            }
          </div>

          <div style="text-align: center; border: 2px dashed #0284c7; padding: 8px; border-radius: 12px; background: white;">
            <div style="font-size: 10px; font-weight: bold; color: #0284c7; margin-bottom: 4px;">बायाँ हाथ (प्रारब्ध व संचित)</div>
            ${sanitizePdfImageSrc(leftHandImage)
              ? `<img src="${sanitizePdfImageSrc(leftHandImage)}" style="width: 120px; height: 160px; object-fit: cover; border-radius: 8px; border: 1px solid #bae6fd;" />`
              : `<div style="width: 120px; height: 160px; background: #f0f9ff; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #0369a1;">बायाँ हाथ स्कैन</div>`
            }
          </div>
        </div>

        <div style="background: #f1f5f9; padding: 10px; border-radius: 10px; font-size: 10px; color: #475569; text-align: justify; line-height: 1.5; margin-top: 10px;">
          <strong>अस्वीकरण (Disclaimer):</strong> हस्तरेखा और ज्योतिष पारंपरिक सांस्कृतिक एवं आत्मचिंतन पद्धतियाँ हैं। ये स्वास्थ्य, आयु या भविष्य की घटनाओं की वैज्ञानिक या चिकित्सीय भविष्यवाणी का दावा नहीं करतीं।
        </div>
      </div>
    `, 1, totalPages, userName));

    // PAGE 2: RIGHT HAND VS LEFT HAND (कर्म बनाम प्रारब्ध)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          2. दायाँ हाथ (पुरुषार्थ) बनाम बायाँ हाथ (प्रारब्ध) - गहन तुलना
        </div>
        <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 14px; text-align: justify;">
          सामुद्रिक शास्त्र का शाश्वत सिद्धांत है: <em>"वामेन प्रारब्धं ज्ञेयं, दक्षिणेन कृतं फलम्।"</em> अर्थात् बायाँ हाथ जातक के जन्मजात प्रारब्ध, पूर्वजन्म के संचित कर्मों और ईश्वर द्वारा दी गई अंतर्निहित क्षमताओं का सूचक है; जबकि दायाँ हाथ वर्तमान जीवन के पुरुषार्थ, कर्म, साधना और संकल्प शक्ति का परिचायक है।
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px;">
          <div style="background: #fff7ed; border-left: 4px solid #ea580c; padding: 12px; border-radius: 8px;">
            <div style="font-size: 13px; font-weight: 900; color: #9a3412; margin-bottom: 6px;">✋ दायाँ हाथ (कर्म क्षेत्र)</div>
            <div style="font-size: 11px; line-height: 1.5; color: #431407;">
              ${escapePdfHtml(analysis.karmaNarrativeHi)}
            </div>
          </div>

          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; border-radius: 8px;">
            <div style="font-size: 13px; font-weight: 900; color: #166534; margin-bottom: 6px;">✋ बायाँ हाथ (प्रारब्ध क्षेत्र)</div>
            <div style="font-size: 11px; line-height: 1.5; color: #052e16;">
              ${escapePdfHtml(analysis.destinyNarrativeHi)}
            </div>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 14px;">
          <div style="font-size: 13px; font-weight: 900; color: #1e293b; margin-bottom: 10px;">📊 दोनों हाथों का तुलनात्मक विश्लेषण चार्ट</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 10px;">
            <thead>
              <tr style="background: #fed7aa; color: #7c2d12;">
                <th style="padding: 6px; border: 1px solid #fdba74; text-align: left;">मानक (Parameters)</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">ऊर्जा सूचकांक</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">वर्तमान संकेत</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">विकास दिशा</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">जीवन ऊर्जा व उत्साह</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.lifeLine.vitalityScore)}%</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.lifeLine.natureHi)}</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">नियमित दिनचर्या व प्राणायाम</td>
              </tr>
              <tr style="background: #fafaf9;">
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">सोच व निर्णय शक्ति</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.headLine.focusScore)}%</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.headLine.intellectTypeHi)}</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">एकाग्रता व ज्ञान मुद्रा</td>
              </tr>
              <tr>
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">करियर व भाग्य प्रवाह</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.fateLine.fortuneScore)}%</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.fateLine.careerTrajectoryHi)}</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">सत्कर्म व स्पष्ट योजना</td>
              </tr>
              <tr style="background: #fafaf9;">
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">आत्मविश्वास व सम्मान</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.sunLine.fameScore)}%</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">${escapePdfHtml(analysis.sunLine.fameStatusHi)}</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">सूर्य अर्घ्य व विनम्रता</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px; font-size: 11px; color: #78350f;">
          <strong>पारंपरिक साधना सुझाव:</strong> नियमित ध्यान, सत्कर्म और सूर्य नमस्कार जैसी सकारात्मक दिनचर्या मानसिक संतुलन और आत्मबल बढ़ाने में सहायक मानी जाती है।
        </div>
      </div>
    `, 2, totalPages, userName));

    // PAGE 3: LIFE LINE (जीवन रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          3. जीवन रेखा (आयु, जीवन ऊर्जा व शारीरिक ओज)
        </div>
        <div style="display: flex; gap: 14px; margin-bottom: 14px;">
          <div style="flex: 2; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify;">
            जीवन रेखा तर्जनी और अंगूठे के मध्य से निकलकर शुक्र पर्वत को आलिंगनबद्ध करती हुई कलाई की ओर जाती है। इसे सामुद्रिक शास्त्र में <strong>'गोत्र रेखा'</strong> अथवा <strong>'आयु रेखा'</strong> कहा गया है। यह केवल जीवन की अवधि नहीं, बल्कि व्यक्ति की शारीरिक जीवटता, रोगों से उबरने की शक्ति और जीवन में मिलने वाले आनंद का माप है।
          </div>
          <div style="flex: 1; background: #ecfdf5; border: 1.5px solid #a7f3d0; border-radius: 10px; padding: 10px; text-align: center;">
            <div style="font-size: 10px; color: #047857; font-weight: bold;">जीवन शक्ति सूचकांक</div>
            <div style="font-size: 26px; font-weight: 900; color: #065f46; margin: 4px 0;">${escapePdfHtml(analysis.lifeLine.vitalityScore)}%</div>
            <div style="font-size: 9px; color: #059669;">स्तर: ${escapePdfHtml(analysis.lifeLine.vitalityScore >= 82 ? 'मजबूत' : analysis.lifeLine.vitalityScore >= 70 ? 'संतुलित' : 'विकासशील')}</div>
          </div>
        </div>

        <div style="background: #fff7ed; border-left: 4px solid #f97316; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #9a3412; margin-bottom: 4px;">लक्षण व स्थिति: ${escapePdfHtml(analysis.lifeLine.natureHi)}</div>
          <div style="font-size: 11px; line-height: 1.6; color: #431407;">
            ${escapePdfHtml(analysis.lifeLine.descriptionHi)}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">✨ जीवन रेखा के सकारात्मक संकेत:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${analysis.lifeLine.auspiciousMarks.map(m => `
              <div style="background: white; border: 1px solid #fed7aa; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #7c2d12; font-weight: 600;">
                ✓ ${escapePdfHtml(m)}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌿 ऊर्जा संवर्धन हेतु सरल उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${escapePdfHtml(analysis.lifeLine.remedyHi)}
          </div>
        </div>
      </div>
    `, 3, totalPages, userName));

    // PAGE 4: HEAD LINE (मस्तिष्क रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          4. मस्तिष्क रेखा (धी, मेधा व मानसिक निर्णय शक्ति)
        </div>
        <div style="display: flex; gap: 14px; margin-bottom: 14px;">
          <div style="flex: 2; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify;">
            मस्तिष्क रेखा (Head Line) को सामुद्रिक शास्त्र में <strong>'मातृ रेखा'</strong> या <strong>'धी रेखा'</strong> कहा जाता है। यह व्यक्ति के बौद्धिक स्तर, स्मरण शक्ति, निर्णय लेने की एकाग्रता और संकट काल में धैर्य बनाए रखने की क्षमता को नियंत्रित करती है।
          </div>
          <div style="flex: 1; background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 10px; padding: 10px; text-align: center;">
            <div style="font-size: 10px; color: #1d4ed8; font-weight: bold;">एकाग्रता व मेधा स्कोर</div>
            <div style="font-size: 26px; font-weight: 900; color: #1e40af; margin: 4px 0;">${escapePdfHtml(analysis.headLine.focusScore)}%</div>
            <div style="font-size: 9px; color: #2563eb;">प्रकृति: ${escapePdfHtml(analysis.headLine.intellectTypeHi)}</div>
          </div>
        </div>

        <div style="background: #f8fafc; border-left: 4px solid #3b82f6; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e3a8a; margin-bottom: 4px;">विश्लेषण व फलादेश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #1e293b;">
            ${escapePdfHtml(analysis.headLine.descriptionHi)}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">🧠 विशिष्ट बौद्धिक संकेत:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${analysis.headLine.auspiciousMarks.map(m => `
              <div style="background: white; border: 1px solid #bfdbfe; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #1e40af; font-weight: 600;">
                ✓ ${escapePdfHtml(m)}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">🧘 मेधा वृद्धि व एकाग्रता हेतु उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #451a03;">
            ${escapePdfHtml(analysis.headLine.remedyHi)}
          </div>
        </div>
      </div>
    `, 4, totalPages, userName));

    // PAGE 5: HEART LINE (हृदय रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          5. हृदय रेखा (प्रेम, सम्बंध, भावुकता व आध्यात्मिक समर्पण)
        </div>
        <div style="display: flex; gap: 14px; margin-bottom: 14px;">
          <div style="flex: 2; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify;">
            हृदय रेखा कनिष्ठिका के नीचे से निकलकर तर्जनी व मध्यमा की ओर जाती है। इसे <strong>'आयुष्मान भाव रेखा'</strong> भी कहते हैं। यह मनुष्य की संवेदनशीलता, प्रेम निष्ठा, हृदय के शारीरिक स्वास्थ्य और ईश्वर के प्रति निष्काम भक्ति की परिचायक है।
          </div>
          <div style="flex: 1; background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 10px; padding: 10px; text-align: center;">
            <div style="font-size: 10px; color: #be123c; font-weight: bold;">भावनात्मक संतुलन</div>
            <div style="font-size: 26px; font-weight: 900; color: #9f1239; margin: 4px 0;">${escapePdfHtml(analysis.heartLine.emotionalScore)}%</div>
            <div style="font-size: 9px; color: #e11d48;">प्रकृति: ${escapePdfHtml(analysis.heartLine.heartNatureHi)}</div>
          </div>
        </div>

        <div style="background: #fff7ed; border-left: 4px solid #e11d48; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #881337; margin-bottom: 4px;">गहन फलादेश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #4c0519;">
            ${escapePdfHtml(analysis.heartLine.descriptionHi)}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">❤️ हृदय रेखा के सकारात्मक संकेत:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${(analysis.heartLine.auspiciousMarks || []).map((m: string) => `
              <div style="background: white; border: 1px solid #fecdd3; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #9f1239; font-weight: 600;">
                ✓ ${escapePdfHtml(m)}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌸 हृदय शांति व सम्बंध मधुरता का उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${escapePdfHtml(analysis.heartLine.remedyHi)}
          </div>
        </div>
      </div>
    `, 5, totalPages, userName));

    // PAGE 6: FATE LINE (भाग्य रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          6. भाग्य रेखा (करियर, आजीविका, पद-प्रतिष्ठा व धन उत्थान)
        </div>
        <div style="display: flex; gap: 14px; margin-bottom: 14px;">
          <div style="flex: 2; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify;">
            भाग्य रेखा (Fate Line) को सामुद्रिक ग्रंथों में <strong>'ऊर्ध्व रेखा'</strong> या <strong>'शनि रेखा'</strong> कहा जाता है। यह रेखा जिस जातक के हाथ में बिना कटे-फटे सीधे शनि पर्वत तक पहुंचती है, उसे जीवन में अप्रत्याशित सफलता, अचल संपत्ति और समाज में प्रतिष्ठित मुकाम प्राप्त होता है।
          </div>
          <div style="flex: 1; background: #faf5ff; border: 1.5px solid #e9d5ff; border-radius: 10px; padding: 10px; text-align: center;">
            <div style="font-size: 10px; color: #7e22ce; font-weight: bold;">भाग्य उत्कर्ष स्कोर</div>
            <div style="font-size: 26px; font-weight: 900; color: #6b21a8; margin: 4px 0;">${escapePdfHtml(analysis.fateLine.fortuneScore)}%</div>
            <div style="font-size: 9px; color: #9333ea;">प्रगति: ${escapePdfHtml(analysis.fateLine.careerTrajectoryHi)}</div>
          </div>
        </div>

        <div style="background: #f5f3ff; border-left: 4px solid #8b5cf6; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #581c87; margin-bottom: 4px;">करियर व प्रगति का सारांश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #3b0764;">
            ${escapePdfHtml(analysis.fateLine.descriptionHi)}
          </div>
        </div>

        <div style="background: white; border: 1.5px solid #d8b4fe; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #6b21a8; margin-bottom: 6px;">⚡ प्रमुख प्रगति संकेत वर्ष (सामुद्रिक चरण):</div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            ${analysis.fateLine.wealthRiseAge.map(age => `
              <div style="background: #ede9fe; color: #5b21b6; font-size: 11px; font-weight: 900; padding: 6px 14px; border-radius: 20px; border: 1px solid #c4b5fd;">
                ${escapePdfHtml(age)} वर्ष के आसपास
              </div>
            `).join('')}
          </div>
          <div style="font-size: 10px; color: #6b7280; margin-top: 6px;">
            ये पारंपरिक चक्र अनुमान हैं; निरंतर परिश्रम व सही योजना से हर चरण में उन्नति संभव है।
          </div>
        </div>

        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">⚖️ प्रगति व संतुलन हेतु सरल उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #451a03;">
            ${escapePdfHtml(analysis.fateLine.remedyHi)}
          </div>
        </div>
      </div>
    `, 6, totalPages, userName));

    // PAGE 7: SUN LINE & FAME (सूर्य रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          7. सूर्य रेखा (यश, मान-सम्मान, विद्या व सामाजिक ख्याति)
        </div>
        <div style="display: flex; gap: 14px; margin-bottom: 14px;">
          <div style="flex: 2; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify;">
            सूर्य रेखा (Sun Line / Apollo Line) अनामिका उंगली के नीचे स्थित होती है। इसे <strong>'रवि रेखा'</strong> अथवा <strong>'यश रेखा'</strong> भी कहते हैं। यदि हाथ में भाग्य रेखा सामान्य भी हो परंतु सूर्य रेखा पुष्ट हो, तो व्यक्ति करोड़ों में अपनी विशिष्ट पहचान और सरकारी या सामाजिक सम्मान पाता है।
          </div>
          <div style="flex: 1; background: #fff7ed; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px; text-align: center;">
            <div style="font-size: 10px; color: #c2410c; font-weight: bold;">यश व प्रतिष्ठा स्कोर</div>
            <div style="font-size: 26px; font-weight: 900; color: #9a3412; margin: 4px 0;">${escapePdfHtml(analysis.sunLine.fameScore)}%</div>
            <div style="font-size: 9px; color: #ea580c;">मान्यता: ${escapePdfHtml(analysis.sunLine.fameStatusHi)}</div>
          </div>
        </div>

        <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">सूर्य रेखा का सूक्ष्म विवेचन:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #451a03;">
            ${escapePdfHtml(analysis.sunLine.descriptionHi)}
          </div>
        </div>

        <div style="background: white; border: 1px solid #fde68a; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #92400e; margin-bottom: 6px;">☀️ सूर्य ऊर्जा के सकारात्मक पहलू:</div>
          <ul style="font-size: 11px; line-height: 1.6; color: #334155; margin: 0; padding-left: 20px;">
            <li>आत्मविश्वास व नेतृत्व क्षमता को निरंतर निखारने की प्रेरणा।</li>
            <li>रचनात्मक प्रतिभा व ईमानदार कर्म से समाज में सम्मान।</li>
            <li>विनम्रता व अनुशासन से कार्यक्षेत्र में स्थायी विश्वास।</li>
          </ul>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌅 सूर्य तेज व ख्याति संवर्धन का नित्य उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${escapePdfHtml(analysis.sunLine.remedyHi)}
          </div>
        </div>
      </div>
    `, 7, totalPages, userName));

    // PAGE 8: MARRIAGE & MERCURY (विवाह व बुध रेखा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          8. विवाह रेखा एवं बुध रेखा (दांपत्य सुख, व्यापार व वाकपटुता)
        </div>

        <div style="background: #fdf2f8; border: 1.5px solid #fbcfe8; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <div style="font-size: 13px; font-weight: 900; color: #9d174d;">💍 विवाह रेखा (परिणय व गृहस्थ सुख)</div>
            <div style="font-size: 10px; font-weight: bold; background: #fce7f3; color: #831843; padding: 3px 8px; border-radius: 12px;">
              सामंजस्य: ${escapePdfHtml(analysis.marriageLine.compatibilityScore)}%
            </div>
          </div>
          <div style="font-size: 11px; line-height: 1.6; color: #500724; text-align: justify; margin-bottom: 6px;">
            ${escapePdfHtml(analysis.marriageLine.descriptionHi)}
          </div>
          <div style="font-size: 10px; color: #831843; font-weight: 600;">
            उपाय: ${escapePdfHtml(analysis.marriageLine.remedyHi)}
          </div>
        </div>

        <div style="background: #f0fdfa; border: 1.5px solid #99f6e4; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <div style="font-size: 13px; font-weight: 900; color: #115e59;">💎 बुध रेखा (व्यापार, आरोग्य व वाकपटुता)</div>
            <div style="font-size: 10px; font-weight: bold; background: #ccfbf1; color: #134e4a; padding: 3px 8px; border-radius: 12px;">
              वाणिज्य क्षमता: ${escapePdfHtml(analysis.mercuryLine.businessAcumenScore)}%
            </div>
          </div>
          <div style="font-size: 11px; line-height: 1.6; color: #042f2e; text-align: justify; margin-bottom: 6px;">
            ${escapePdfHtml(analysis.mercuryLine.descriptionHi)}
          </div>
          <div style="font-size: 10px; color: #115e59; font-weight: 600;">
            उपाय: ${escapePdfHtml(analysis.mercuryLine.remedyHi)}
          </div>
        </div>

        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px; font-size: 10px; color: #78350f;">
          <strong>विशेष सामुद्रिक सार:</strong> जब बुध रेखा और मस्तिष्क रेखा आपस में मिलती हैं, तो जातक के भीतर 'वाणी सिद्धि' का उद्भव होता है। ऐसा व्यक्ति दूसरों को अपनी तर्कशक्ति और कोमल स्वभाव से क्षणभर में अपना बना लेता है।
        </div>
      </div>
    `, 8, totalPages, userName));

    // PAGE 9: 7 MOUNTS PART 1 (गुरु, शनि, सूर्य)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          9. हथेली के 7 मुख्य पर्वत (भाग 1: गुरु, शनि एवं सूर्य पर्वत)
        </div>
        <div style="font-size: 11px; line-height: 1.5; color: #334155; margin-bottom: 14px; text-align: justify;">
          हथेली के पर्वत (Mounts) सौरमंडल के ग्रहों के ऊर्जा केंद्र हैं। इन पर्वतों का उभार और स्थिति यह निर्धारित करती है कि संबंधित ग्रह का शुभ प्रभाव आपके जीवन में कितना सक्रिय है।
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${analysis.mounts.slice(0, 3).map(m => `
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <div style="font-size: 13px; font-weight: 900; color: #7c2d12;">${escapePdfHtml(m.nameHi)}</div>
                <div style="font-size: 10px; font-weight: bold; background: #fff7ed; color: #9a3412; padding: 2px 8px; border-radius: 12px; border: 1px solid #fed7aa;">
                  उभार: ${escapePdfHtml(m.elevationPercent)}% | ${escapePdfHtml(m.statusHi)}
                </div>
              </div>
              <div style="font-size: 11px; color: #475569; margin-bottom: 4px;"><strong>प्रभाव:</strong> ${escapePdfHtml(m.influenceHi)}</div>
              <div style="font-size: 10px; color: #15803d; font-weight: 600;"><strong>उपाय:</strong> ${escapePdfHtml(m.remedyHi)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `, 9, totalPages, userName));

    // PAGE 10: 7 MOUNTS PART 2 (बुध, शुक्र, मंगल, चंद्र)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          10. हथेली के 7 मुख्य पर्वत (भाग 2: बुध, शुक्र, मंगल एवं चंद्र पर्वत)
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${analysis.mounts.slice(3, 7).map(m => `
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                <div style="font-size: 12px; font-weight: 900; color: #7c2d12;">${escapePdfHtml(m.nameHi)}</div>
                <div style="font-size: 9px; font-weight: bold; background: #fff7ed; color: #9a3412; padding: 2px 6px; border-radius: 10px; border: 1px solid #fed7aa;">
                  उभार: ${escapePdfHtml(m.elevationPercent)}% | ${escapePdfHtml(m.statusHi)}
                </div>
              </div>
              <div style="font-size: 10px; color: #475569; margin-bottom: 3px;"><strong>प्रभाव:</strong> ${escapePdfHtml(m.influenceHi)}</div>
              <div style="font-size: 9px; color: #15803d; font-weight: 600;"><strong>उपाय:</strong> ${escapePdfHtml(m.remedyHi)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `, 10, totalPages, userName));

    // PAGE 11: AUSPICIOUS SIGNS (दुर्लभ शुभ चिह्न)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          11. हथेली में उपस्थित विशिष्ट व दुर्लभ शुभ चिह्न
        </div>
        <div style="font-size: 11px; line-height: 1.5; color: #334155; margin-bottom: 14px; text-align: justify;">
          सामुद्रिक शास्त्र में हथेली के चिह्नों को सकारात्मक प्रेरणा के रूप में देखा जाता है। आपकी हथेली ऊर्जा एवं उपलब्ध विवरण के आधार पर प्रमुख पारंपरिक संकेत:
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${analysis.identifiedSigns.map(s => `
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="font-size: 20px;">${escapePdfHtml(s.icon)}</span>
                <div style="font-size: 12px; font-weight: 900; color: #78350f;">${escapePdfHtml(s.nameHi)}</div>
              </div>
              <div style="font-size: 10px; color: #92400e; font-weight: 600; margin-bottom: 4px;">📍 स्थान: ${escapePdfHtml(s.locationHi)}</div>
              <div style="font-size: 10px; color: #451a03; line-height: 1.4; margin-bottom: 4px;">${escapePdfHtml(s.meaningHi)}</div>
              <div style="font-size: 9px; color: #15803d; font-weight: bold; background: white; padding: 4px 6px; border-radius: 6px; border: 1px solid #fed7aa;">
                संदेश: ${escapePdfHtml(s.blessingHi)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `, 11, totalPages, userName));

    // PAGE 12: 5-YEAR MILESTONE TIMELINE
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          12. आयु कालखंड एवं वर्ष-दर-वर्ष जीवन यात्रा रोडमैप
        </div>
        <div style="font-size: 11px; line-height: 1.5; color: #334155; margin-bottom: 14px; text-align: justify;">
          सामुद्रिक शास्त्र में जीवन और भाग्य रेखा के आधार पर विभिन्न आयु चरणों में सकारात्मक मार्गदर्शन हेतु पारंपरिक समय-रेखा संकेत देखे जाते हैं:
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${analysis.milestones.map(m => `
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px; display: flex; align-items: center; gap: 14px;">
              <div style="background: #fff7ed; border: 1px solid #fed7aa; padding: 8px 12px; border-radius: 8px; text-align: center; min-width: 90px;">
                <div style="font-size: 11px; font-weight: 900; color: #9a3412;">${escapePdfHtml(m.ageRange)}</div>
                <div style="font-size: 8px; color: ${m.favorableLevel === 'उत्कृष्ट' ? '#15803d' : '#b45309'}; font-weight: bold;">
                  ${escapePdfHtml(m.favorableLevel)}
                </div>
              </div>
              <div style="flex: 1;">
                <div style="font-size: 11px; font-weight: 900; color: #1e293b; margin-bottom: 2px;">${escapePdfHtml(m.focusAreaHi)}</div>
                <div style="font-size: 10px; color: #475569; line-height: 1.4;">${escapePdfHtml(m.forecastHi)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `, 12, totalPages, userName));

    // PAGE 13: MUDRA THERAPY (हस्त-मुद्रा चिकित्सा)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          13. दैनिक सरल हस्त-मुद्रा अभ्यास (मन व ऊर्जा संतुलन)
        </div>
        <div style="font-size: 11px; line-height: 1.5; color: #334155; margin-bottom: 14px; text-align: justify;">
          हमारी पांचों उंगलियां पंचतत्वों (अग्नि, वायु, आकाश, पृथ्वी, जल) का प्रतीक मानी जाती हैं। ये सरल हस्त मुद्राएं आपकी प्रमुख रेखाओं के अनुसार चुनी गई हैं — नियमित अभ्यास मन को शांत व केंद्रित रखने में सहायक माना जाता है:
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${analysis.recommendedMudras.map(mudra => `
            <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #0f172a; margin-bottom: 4px;">🪷 ${escapePdfHtml(mudra.nameHi)}</div>
              <div style="font-size: 10px; color: #64748b; font-weight: 600; margin-bottom: 4px;">अवधि: ${escapePdfHtml(mudra.durationHi)}</div>
              <div style="font-size: 10px; color: #1e293b; line-height: 1.4; margin-bottom: 6px;"><strong>क्यों चुना गया:</strong> ${escapePdfHtml(mudra.purposeHi)}</div>
              <div style="font-size: 9px; color: #0369a1; background: #e0f2fe; padding: 6px; border-radius: 6px; line-height: 1.4;">
                <strong>विधि:</strong> ${escapePdfHtml(mudra.techniqueHi)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `, 13, totalPages, userName));

    // PAGE 14: COMPLETE REMEDIAL SUITE (अचूक उपाय)
    pagesHtml.push(wrapPage(`
      <div>
        <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
          14. हस्तरेखा दोष निवारण एवं जीवन उत्थान के शास्त्रोक्त उपाय
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 2px;">💎 अनुकूल रत्न सुझाव (परामर्श के साथ):</div>
            <div style="font-size: 10px; color: #451a03;">${escapePdfHtml(analysis.remedialSuite.gemstoneHi)}</div>
          </div>

          <div style="background: #fdf2f8; border: 1.5px solid #fbcfe8; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #831843; margin-bottom: 2px;">📿 व्यक्तिगत रुद्राक्ष सुझाव:</div>
            <div style="font-size: 10px; color: #701a75;">${escapePdfHtml(analysis.remedialSuite.rudrakshaHi)}</div>
          </div>

          <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 2px;">🔱 साधना यन्त्र:</div>
            <div style="font-size: 10px; color: #14532d;">${escapePdfHtml(analysis.remedialSuite.yantraHi)}</div>
          </div>

          <div style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #1e40af; margin-bottom: 2px;">🕉️ नित्य इष्ट मंत्र:</div>
            <div style="font-size: 10px; color: #1e3a8a;">${escapePdfHtml(analysis.remedialSuite.mantraHi)}</div>
          </div>

          <div style="background: #faf5ff; border: 1.5px solid #e9d5ff; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #6b21a8; margin-bottom: 2px;">🌾 सेवा व अन्नदान:</div>
            <div style="font-size: 10px; color: #581c87;">${escapePdfHtml(analysis.remedialSuite.daanHi)}</div>
          </div>

          <div style="background: #fff7ed; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #9a3412; margin-bottom: 2px;">☀️ जीवनशैली व नित्य आचरण:</div>
            <div style="font-size: 10px; color: #431407;">${escapePdfHtml(analysis.remedialSuite.lifestyleTipHi)}</div>
          </div>

          <!-- ACTIONABLE IMPROVEMENT BLUEPRINT -->
          ${(() => {
            const weakestMount = [...analysis.mounts].sort((a, b) => a.elevationPercent - b.elevationPercent)[0];
            const improvements: string[] = [];
            if (analysis.headLine.focusScore < 82) {
              improvements.push('• मस्तिष्क रेखा व एकाग्रता हेतु: नित्य प्रातः 10 मिनट ज्ञान मुद्रा का अभ्यास करें और निर्णय शांत मन से लें।');
            }
            if (analysis.heartLine.emotionalScore < 82) {
              improvements.push('• हृदय रेखा व संबंधों में मधुरता हेतु: सोमवार को शिवलिंग पर जल अर्पित करें और तनाव से दूरी रखें।');
            }
            if (analysis.fateLine.fortuneScore < 82) {
              improvements.push('• प्रगति व कार्य-संतुलन हेतु: नियमित योजना बनाएं, शनिवार को दीपक जलाएं और निस्वार्थ सेवा करें।');
            }
            if (analysis.lifeLine.vitalityScore < 82) {
              improvements.push('• जीवन ऊर्जा व उत्साह हेतु: उगते सूर्य को तांबे के लोटे से अर्घ्य दें और 10 मिनट प्राण मुद्रा लगाएं।');
            }
            if (improvements.length === 0) {
              improvements.push('• आपकी चारों प्रमुख रेखाएं संतुलित हैं — इसे बनाए रखने हेतु नित्य इष्ट मंत्र जप व सात्विक दिनचर्या जारी रखें।');
            }
            return `
              <div style="background: #ecfdf5; border: 1.5px solid #34d399; border-radius: 10px; padding: 10px;">
                <div style="font-size: 12px; font-weight: 900; color: #065f46; margin-bottom: 4px;">
                  🎯 आगे बढ़ने की शुभ दिशा (व्यक्तिगत सरल कार्य-योजना)
                </div>
                <div style="font-size: 9.5px; color: #064e3b; line-height: 1.5;">
                  <strong>अतिरिक्त ध्यान व विकास का क्षेत्र (${escapePdfHtml(weakestMount?.nameHi || 'शनि पर्वत')} - ${escapePdfHtml(weakestMount?.elevationPercent || 65)}%):</strong> ${escapePdfHtml(weakestMount?.remedyHi || 'नियमित ध्यान व सेवा करें।')}<br/>
                  ${improvements.join('<br/>')}
                </div>
              </div>
            `;
          })()}
        </div>
      </div>
    `, 14, totalPages, userName));

    // PAGE 15: SANKALPA & BLESSING CERTIFICATE
    pagesHtml.push(wrapPage(`
      <div style="text-align: center; margin-top: 15px;">
        <div style="font-size: 32px; color: #b45309; margin-bottom: 6px;">卐 महा-संकल्प एवं शुभाशीर्वाद 卐</div>
        <div style="font-size: 13px; color: #78350f; font-style: italic; margin-bottom: 16px;">
          "सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः । सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥"
        </div>

        <div style="border: 2px solid #b45309; border-radius: 16px; padding: 20px; background: #fffbeb; margin-bottom: 20px;">
          <div style="font-size: 16px; font-weight: 900; color: #78350f; margin-bottom: 10px;">
            सामुद्रिक शास्त्र अध्ययन सारांश एवं शुभाशीर्वाद
          </div>
          <div style="font-size: 11px; line-height: 1.8; color: #451a03; text-align: justify;">
            साधक <strong>${escapePdfHtml(userName)}</strong> के लिए यह पारंपरिक सामुद्रिक शास्त्र अध्ययन सारांश प्रस्तुत है। यह किसी मंदिर, ट्रस्ट या धार्मिक संस्थान का आधिकारिक प्रमाणपत्र नहीं है, बल्कि आध्यात्मिक आत्मचिंतन एवं मार्गदर्शन हेतु तैयार किया गया डिजिटल सारांश है।
          </div>

          <div style="margin-top: 18px; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 20px;">
            <div style="text-align: center;">
              <div style="font-size: 10px; color: #9a3412; font-weight: bold;">आस्था : पूजा जाप</div>
              <div style="font-size: 9px; color: #64748b;">डिजिटल आध्यात्मिक अध्ययन सारांश</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: #78350f; font-weight: 900;">ॐ शुभम् भवतु</div>
              <div style="font-size: 8px; color: #64748b;">पारंपरिक अध्ययन — वैज्ञानिक भविष्यवाणी नहीं</div>
            </div>
          </div>
        </div>
        ${allowDakshinaQr ? buildBrandedDakshinaQrCardHtml(dakshinaQrDataUrl, { isHi: true, compact: true, contextTitle: 'PALMISTRY REPORT' }) : ''}
      </div>
    `, 15, totalPages, userName));

    // IF 31 PAGES (TIER 2: ₹197), ADD PAGES 16 TO 31
    if (totalPages === 31) {
      for (let p = 16; p <= 31; p++) {
        let pageTitle = '';
        let pageContent = '';

        if (p === 16) {
          pageTitle = '16. अंगुलियों की रचना एवं पोरों का सूक्ष्म रहस्य (Phalanges Science)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              सामुद्रिक शास्त्र में प्रत्येक उंगली के तीन पोर (Upper, Middle, Base phalange) क्रमशः मानसिक, व्यावहारिक और भौतिक जगत के नियंत्रक हैं।
            </div>
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #7c2d12; margin-bottom: 4px;">1. तर्जनी उंगली (Index Finger - गुरु):</div>
              <div style="font-size: 10px; color: #475569;">शीर्ष पोर पर ऊर्ध्वाधर रेखाएं जातक में उच्च दार्शनिक सोच और ईश्वरीय कृपा का प्रमाण हैं।</div>
            </div>
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #7c2d12; margin-bottom: 4px;">2. मध्यमा उंगली (Middle Finger - शनि):</div>
              <div style="font-size: 10px; color: #475569;">मध्यम पोर की सुदृढ़ता न्यायप्रियता, शोध कार्यों में सफलता और एकाग्रता देती है।</div>
            </div>
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #7c2d12; margin-bottom: 4px;">3. अनामिका व कनिष्ठिका:</div>
              <div style="font-size: 10px; color: #475569;">अनामिका का सीधापन कलात्मक प्रतिष्ठा और कनिष्ठिका की लंबाई प्रखर व्यावसायिक कुशाग्रता प्रदान करती है।</div>
            </div>
          `;
        } else if (p === 17) {
          pageTitle = '17. अंगूठा विज्ञान (The Thumb - व्यक्तित्व का मेरुदंड)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              महर्षि पराशर के अनुसार: <em>"अङ्गुष्ठो हि मनुष्यस्य समग्रं रूपमुच्यते।"</em> अर्थात् केवल अंगूठे को देखकर संपूर्ण जातक के चरित्र, इच्छाशक्ति और तर्कशक्ति का ज्ञान हो जाता है।
            </div>
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 14px; margin-bottom: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 6px;">👍 यव चिह्न (बुद्ध की आंख / Eye of Providence):</div>
              <div style="font-size: 10px; color: #451a03; line-height: 1.6;">
                पारंपरिक सामुद्रिक शास्त्र में अंगूठे के मध्य जोड़ पर पाए जाने वाले जौ-सदृश 'यव' चिह्न को सामान्य अध्ययन में शुभ प्रतीक माना जाता है। यह शैक्षणिक विवरण है — आपकी अपलोड की गई छवि में यव चिह्न की स्वचालित पहचान नहीं की जाती।
              </div>
            </div>
          `;
        } else if (p === 18) {
          pageTitle = '18. उंगलियों के चक्र व शंख (Dermatoglyphics & Sacred Patterns)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              उंगलियों के पोरों पर बनने वाले चक्र (Whorls), शंख (Loops) और सीप (Arches) जन्मजात जीनोम और प्रारब्ध के अद्वितीय हस्ताक्षर हैं।
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div style="background: white; border: 1px solid #fed7aa; padding: 10px; border-radius: 8px;">
                <div style="font-size: 11px; font-weight: 900; color: #b45309;">🌀 चक्र चिह्न (Chakra):</div>
                <div style="font-size: 10px; color: #475569;">स्वतंत्र विचार, स्वाभिमान, राजा या शासक सदृश जीवनशैली।</div>
              </div>
              <div style="background: white; border: 1px solid #bae6fd; padding: 10px; border-radius: 8px;">
                <div style="font-size: 11px; font-weight: 900; color: #0284c7;">🐚 शंख चिह्न (Shankha):</div>
                <div style="font-size: 10px; color: #475569;">दयालुता, संगीत व कला में रुचि, निर्मल चरित्र।</div>
              </div>
            </div>
          `;
        } else if (p === 19) {
          pageTitle = '19. मंगल रेखा (देवदूत रेखा / Angelic Shield)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              जीवन रेखा के समानांतर चलने वाली भीतरी मंगल रेखा को पाश्चात्य सामुद्रिक में 'Sister Line' और वैदिक सामुद्रिक में 'देवदूत रेखा' कहा जाता है।
            </div>
            <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 14px;">
              <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🛡️ अभेद्य सुरक्षा कवच:</div>
              <div style="font-size: 10px; color: #14532d; line-height: 1.6;">
                यह रेखा पारंपरिक मान्यताओं में आत्मबल और धैर्य की सहायक मानी जाती है। जीवन के उतार-चढ़ाव में सकारात्मक सोच, श्रद्धा और अनुशासन ही सच्चा सुरक्षा कवच हैं।
              </div>
            </div>
          `;
        } else if (p === 20) {
          pageTitle = '20. कल्पवृक्ष एवं अंतर्ज्ञान रेखाएँ';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              चंद्र पर्वत से उठने वाली विया लस्किविया और कल्पवृक्ष रेखाएं असाधारण कल्पनाशक्ति, आध्यात्मिक अनुभूतियों और दूरदर्शिता की सूचक हैं।
            </div>
          `;
        } else if (p === 21) {
          pageTitle = '21. 100-वर्षीय आयु कालखंड ग्राफ (Age Timeline 0-100 Years)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              जीवन के संपूर्ण 100 वर्षों का कालखंड विश्लेषण, जो विभिन्न आयु वर्गों में होने वाले प्रमुख मोड़ों का मानचित्र प्रस्तुत करता है।
            </div>
            <div style="background: white; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px;">
              <div style="font-size: 10px; color: #64748b; line-height: 1.6;">
                0-20 वर्ष: विद्यार्जन व शारीरिक आधार | 21-35 वर्ष: आजीविका, विवाह व पुरुषार्थ | 36-50 वर्ष: प्रतिष्ठा, संपदा व अधिकार | 51-70 वर्ष: सामाजिक नेतृत्व व तीर्थाटन | 70+ वर्ष: आध्यात्मिक समाधि व पूर्णता।
              </div>
            </div>
          `;
        } else if (p === 22) {
          pageTitle = '22. मणिबंध रेखाएं (3 स्वर्ण कंगन - स्वास्थ्य, धन, मोक्ष)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px; text-align: justify;">
              कलाई पर स्थित तीन समानांतर रेखाओं को पारंपरिक रूप से 'मणिबंध' कहा जाता है। इन्हें उत्तम जीवन-ऊर्जा एवं संतुलित दिनचर्या के सांस्कृतिक प्रतीक के रूप में देखा जाता है।
            </div>
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 14px;">
              <div style="font-size: 11px; font-weight: 900; color: #78350f;">प्रथम कंगन: स्वास्थ्य | द्वितीय कंगन: ऐश्वर्य | तृतीय कंगन: यश व मोक्ष</div>
            </div>
          `;
        } else if (p === 23) {
          pageTitle = '23. विदेश यात्रा एवं जल यात्रा योग (Foreign Travel Lines)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              चंद्र पर्वत से निकलने वाली क्षैतिज रेखाएं दूरस्थ यात्राओं और विदेश प्रवास से आर्थिक लाभ को दर्शाती हैं।
            </div>
          `;
        } else if (p === 24) {
          pageTitle = '24. संतान विचार एवं संतति रेखाएं (Offspring Lines)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              शुक्र पर्वत के मूल और कनिष्ठिका के नीचे स्थित ऊर्ध्वाधर रेखाएं सुयोग्य व संस्कारी संतान के सुख का संकेत देती हैं।
            </div>
          `;
        } else if (p === 25) {
          pageTitle = '25. राहु क्षेत्र व आकस्मिक धन लाभ (Plain of Mars & Rahu)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              हथेली के केंद्र का क्षेत्र पारंपरिक अध्ययन में साहस, परिश्रम और अप्रत्याशित अवसरों के प्रति सजग रहने का संकेत माना जाता है।
            </div>
          `;
        } else if (p === 26) {
          pageTitle = '26. पंचतत्व संतुलन एवं चक्र जागृति';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              हथेली के सात चक्र शरीर के कुण्डलिनी चक्रों से सीधे जुड़े हैं। इनका संतुलन ही मानसिक व शारीरिक आरोग्य का आधार है।
            </div>
          `;
        } else if (p === 27) {
          pageTitle = '27. 7 चक्र जागृति हेतु विशिष्ट हस्त-मुद्रा विधान';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              मूलाधार, स्वाधिष्ठान, मणिपुर, अनाहत, विशुद्ध, आज्ञा और सहस्रार चक्रों को संतुलित करने वाली विशेष मुद्राएं।
            </div>
          `;
        } else if (p === 28) {
          pageTitle = '28. व्यक्तिगत रत्न, रुद्राक्ष एवं धातु विधान (Gemstone Prescription)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              आपकी हस्तरेखा संरचना के अनुसार सर्वाधिक ऊर्जावान रत्न, रुद्राक्ष और उंगली में धारण करने योग्य धातु का विधान।
            </div>
          `;
        } else if (p === 29) {
          pageTitle = '29. श्रीयन्त्र व नवग्रह यन्त्र साधना विधान';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              गृह के शांत, स्वच्छ ईशान कोण में श्रीयन्त्र की स्थापना व नित्य ध्यान से सकारात्मक ऊर्जा, अनुशासन और मानसिक शांति बढ़ती है।
            </div>
          `;
        } else if (p === 30) {
          pageTitle = '30. सामुद्रिक व लाल किताब आचरण सावधानियां (Dos & Don\'ts)';
          pageContent = `
            <div style="font-size: 11px; line-height: 1.6; color: #334155; margin-bottom: 12px;">
              कर्म की शुद्धि के बिना हस्तरेखाएं फलित नहीं होतीं। झूठ, परपीड़ा और मजदूर का हक मारने से बचें; बुजुर्गों का सम्मान करें।
            </div>
          `;
        } else {
          // Page 31
          pageTitle = '31. महर्षि भृगु महा-आशीर्वाद एवं आजीवन सुरक्षा कवच';
          pageContent = `
            <div style="text-align: center; margin-top: 20px;">
              <div style="font-size: 24px; color: #b45309; font-weight: 900; margin-bottom: 10px;">ॐ नमो भगवते वासुदेवाय 卐</div>
              <div style="font-size: 12px; line-height: 1.8; color: #451a03; text-align: justify; background: #fffbeb; padding: 18px; border-radius: 14px; border: 2px dashed #b45309;">
                यह 31 पृष्ठीय सामुद्रिक महा-संहिता आपके जीवन का आध्यात्मिक व व्यावहारिक प्रकाश-स्तंभ है। इसमें वर्णित उपायों का निष्ठा से पालन करें। श्री हरि और देवाधिदेव महादेव की कृपा से आपका जीवन आरोग्य, ऐश्वर्य और शांति से परिपूर्ण रहेगा।
              </div>
              ${allowDakshinaQr ? buildBrandedDakshinaQrCardHtml(dakshinaQrDataUrl, { isHi: true, compact: true, contextTitle: 'PALMISTRY MAHA-SAMHITA' }) : ''}
            </div>
          `;
        }

        pagesHtml.push(wrapPage(`
          <div>
            <div style="font-size: 18px; font-weight: 900; color: #7c2d12; margin-bottom: 12px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
              ${pageTitle}
            </div>
            ${pageContent}
          </div>
        `, p, totalPages, userName));
      }
    }

    // Now render into PDF using jsPDF + html2canvas
    const pdf = new jsPDF('p', 'mm', 'a4');
    const scale = totalPages >= 15 ? 1.4 : 1.7;

    const targetLang: AppLanguageId = userProfile?.preferredLanguage || (userProfile?.language === 'en' ? 'en' : 'hi');
    const renderPages = pagesHtml.slice(0, totalPages);
    for (let i = 0; i < renderPages.length; i++) {
      const pageIndex = i + 1;
      const progressPercent = Math.min(95, Math.floor(10 + (pageIndex / totalPages) * 85));
      onProgress?.(progressPercent, `पृष्ठ ${pageIndex} / ${totalPages} संकलित हो रहा है...`);

      offscreen.innerHTML = renderPages[i];
      if (targetLang !== 'hi' && targetLang !== 'sa' && targetLang !== 'mai' && targetLang !== 'kok') {
        const walker = document.createTreeWalker(offscreen, NodeFilter.SHOW_TEXT);
        const textNodes: Text[] = [];
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const pTag = node.parentElement?.tagName?.toLowerCase();
          if (pTag === 'svg' || pTag === 'text' || pTag === 'style' || pTag === 'script') continue;
          if (node.parentElement?.closest('[data-no-translit="true"]')) continue;
          const trimmed = (node.nodeValue || '').trim();
          if (trimmed.length >= 2 && /[^\d\s.,:/\-+%°()[\]•|ॐ॥]/.test(trimmed)) {
            textNodes.push(node as Text);
          }
        }
        const unique = Array.from(new Set(textNodes.map((n) => (n.nodeValue || '').trim())));
        const trMap = new Map<string, string>();
        for (let b = 0; b < unique.length; b += 12) {
          const batch = unique.slice(b, b + 12);
          const res = await Promise.all(batch.map((t) => translateTextOnDemand(t, targetLang).catch(() => t)));
          batch.forEach((orig, idx) => trMap.set(orig, res[idx] || orig));
        }
        for (const tn of textNodes) {
          const orig = tn.nodeValue || '';
          const trimmed = orig.trim();
          const tr = trMap.get(trimmed);
          if (tr && tr !== trimmed) tn.nodeValue = orig.replace(trimmed, tr);
        }
      }

      // Give browser time to layout and decode images
      await new Promise((resolve) => setTimeout(resolve, 10));

      const pageEl = offscreen.firstElementChild as HTMLElement;
      if (!pageEl) continue;

      if (i === 0 && typeof document !== 'undefined' && (document as any).fonts?.ready) {
        await (document as any).fonts.ready.catch(() => {});
      }
      const canvas = await html2canvas(pageEl, {
        scale,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFDF9'
      });

      let imgData = '';
      try {
        imgData = canvas.toDataURL('image/jpeg', 0.92);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }

      if (i > 0) {
        pdf.addPage('a4', 'p');
      }

      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    // For 3-page free tier, append a dedicated branded voluntary Dakshina QR closing page
    let finalPageCount = totalPages;
    if (allowDakshinaQr && tierPrice === 0) {
      finalPageCount = totalPages + 1;
      offscreen.innerHTML = buildStandaloneDakshinaPageHtml(dakshinaQrDataUrl, {
        isHi: targetLang === 'hi',
        userName,
        contextTitle: 'PALMISTRY SUMMARY',
        pageNum: finalPageCount,
        totalPages: finalPageCount
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const qrPageEl = offscreen.firstElementChild as HTMLElement;
      if (qrPageEl) {
        const qrCanvas = await html2canvas(qrPageEl, {
          scale,
          useCORS: true,
          logging: false,
          backgroundColor: '#FFFDF9'
        });
        let qrImgData = '';
        try {
          qrImgData = qrCanvas.toDataURL('image/jpeg', 0.92);
        } finally {
          qrCanvas.width = 0;
          qrCanvas.height = 0;
        }
        pdf.addPage('a4', 'p');
        pdf.addImage(qrImgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }
    }

    onProgress?.(98, 'PDF संकलन पूर्ण! फाइल डाउनलोड हो रही है...');

    const cleanName = userName.replace(/\s+/g, '_');
    const fileName = `Aastha_HastRekha_${cleanName}_${finalPageCount}Pages.pdf`;
    const blob = pdf.output('blob');
    await downloadPdfWithNotification(blob, fileName, targetLang === 'hi');
    return {
      blob,
      fileName,
      pageCount: finalPageCount
    };
  } finally {
    if (offscreen.parentNode) {
      offscreen.parentNode.removeChild(offscreen);
    }
  }
}
