/**
 * HAST REKHA PDF REPORT ENGINE (हस्तरेखा महा-संहिता Apple-Grade PDF Generator)
 * 
 * Tiers:
 * Tier 1 (₹19): 15 Pages - विस्तृत हस्तरेखा एवं भाग्य फलदीपिका (Detailed Palmistry & Remedies)
 * Tier 2 (₹197): 31 Pages - सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता (Master Palmistry Treatise & Mudra Therapy)
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { UserProfile } from '../types';
import { HandScanAnalysisResult } from './hastRekhaEngine';
import { downloadPdfWithNotification } from './pdfDownloadHelper';

export interface HastRekhaPdfConfig {
  tierPrice: 19 | 197;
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
  return `
    <div style="margin-top: auto; padding-top: 8px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #64748b;">
      <div>साधक: <strong>${userName}</strong> | हस्त परीक्षण अभिलेख</div>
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
  const totalPages = tierPrice === 197 ? 31 : 15;

  onProgress?.(5, 'सामुद्रिक हस्तरेखा पृष्ठों की रचना हो रही है...');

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
            ${tierPrice === 197 ? 'सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता' : 'विस्तृत हस्तरेखा एवं भाग्य फलदीपिका'}
          </div>
          <div style="font-size: 12px; margin-top: 6px; color: #fef08a; font-weight: 600;">
            ${tierPrice === 197 ? 'बृहद 31 पृष्ठीय वैदिक सामुद्रिक महाग्रंथ एवं हस्त-मुद्रा चिकित्सा' : '15 पृष्ठीय प्रामाणिक हस्त फलादेश एवं कल्याणकारी उपाय'}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; text-align: left;">
          <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
            <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 6px;">👤 जातक परिचय</div>
            <div style="font-size: 11px; line-height: 1.6; color: #451a03;">
              <div><strong>नाम:</strong> ${userName}</div>
              <div><strong>जन्म तिथि:</strong> ${userProfile?.dob || (userProfile as any)?.birthDate || 'उपलब्ध नहीं'}</div>
              <div><strong>कुण्डली लग्न:</strong> ${analysis.vedicAnchor.lagnaSignHi} | <strong>चंद्र राशि:</strong> ${analysis.vedicAnchor.moonSignHi}</div>
              <div><strong>नक्षत्र:</strong> ${analysis.vedicAnchor.nakshatraHi} | <strong>मूलांक:</strong> ${analysis.vedicAnchor.moolank} (${analysis.vedicAnchor.primaryRulerPlanetHi})</div>
              <div><strong>हस्त तत्व:</strong> ${analysis.elementNameHi}</div>
            </div>
          </div>

          <div style="background: #fdf2f8; border: 1.5px solid #fbcfe8; border-radius: 12px; padding: 12px;">
            <div style="font-size: 12px; font-weight: 900; color: #831843; margin-bottom: 6px;">⚖️ कर्म एवं प्रारब्ध संतुलन</div>
            <div style="font-size: 11px; line-height: 1.6; color: #701a75;">
              <div><strong>कर्म उत्थान स्कोर:</strong> ${analysis.karmaVsDestinyScore}% (अति शुभ)</div>
              <div><strong>जीवन शक्ति सूचकांक:</strong> ${analysis.lifeLine.vitalityScore}/100</div>
              <div><strong>अपेक्षित दीर्घायु:</strong> ${analysis.lifeLine.estimatedLongevityYears}+ वर्ष</div>
              <div><strong>हस्त प्रकार:</strong> ${analysis.handTypeHi}</div>
            </div>
          </div>
        </div>

        <!-- Hand Images Display Preview -->
        <div style="display: flex; justify-content: center; gap: 20px; margin: 15px 0;">
          <div style="text-align: center; border: 2px dashed #d97706; padding: 8px; border-radius: 12px; background: white;">
            <div style="font-size: 10px; font-weight: bold; color: #b45309; margin-bottom: 4px;">दायाँ हाथ (कर्म व वर्तमान)</div>
            ${rightHandImage 
              ? `<img src="${rightHandImage}" style="width: 120px; height: 160px; object-fit: cover; border-radius: 8px; border: 1px solid #fed7aa;" />`
              : `<div style="width: 120px; height: 160px; background: #fff7ed; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #9a3412;">दायाँ हाथ स्कैन</div>`
            }
          </div>

          <div style="text-align: center; border: 2px dashed #0284c7; padding: 8px; border-radius: 12px; background: white;">
            <div style="font-size: 10px; font-weight: bold; color: #0284c7; margin-bottom: 4px;">बायाँ हाथ (प्रारब्ध व संचित)</div>
            ${leftHandImage 
              ? `<img src="${leftHandImage}" style="width: 120px; height: 160px; object-fit: cover; border-radius: 8px; border: 1px solid #bae6fd;" />`
              : `<div style="width: 120px; height: 160px; background: #f0f9ff; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #0369a1;">बायाँ हाथ स्कैन</div>`
            }
          </div>
        </div>

        <div style="background: #f1f5f9; padding: 10px; border-radius: 10px; font-size: 10px; color: #475569; text-align: justify; line-height: 1.5; margin-top: 10px;">
          <strong>सामुद्रिक शास्त्र प्रामाणिकता:</strong> महर्षि समुद्र द्वारा रचित सामुद्रिक शास्त्र के अनुसार मानव शरीर की रेखाएं उसके मन, विचार, कर्म और प्रारब्ध का जीवंत दर्पण हैं। यह आलेख आपके दोनों हाथों के सूक्ष्म रेखांकन, 7 ग्रहों के पर्वतों और दिव्य शुभ चिह्नों का प्रमाणिक विवेचन प्रस्तुत करता है।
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
              ${analysis.karmaNarrativeHi}
            </div>
          </div>

          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; border-radius: 8px;">
            <div style="font-size: 13px; font-weight: 900; color: #166534; margin-bottom: 6px;">✋ बायाँ हाथ (प्रारब्ध क्षेत्र)</div>
            <div style="font-size: 11px; line-height: 1.5; color: #052e16;">
              ${analysis.destinyNarrativeHi}
            </div>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 14px;">
          <div style="font-size: 13px; font-weight: 900; color: #1e293b; margin-bottom: 10px;">📊 दोनों हाथों का तुलनात्मक विश्लेषण चार्ट</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 10px;">
            <thead>
              <tr style="background: #fed7aa; color: #7c2d12;">
                <th style="padding: 6px; border: 1px solid #fdba74; text-align: left;">मानक (Parameters)</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">बायाँ हाथ (प्रारब्ध)</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">दायाँ हाथ (कर्म)</th>
                <th style="padding: 6px; border: 1px solid #fdba74;">फलादेश निष्पादन</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">जीवन शक्ति व ओज</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">मध्यम-सुदृढ़</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">अत्यंत पुष्ट (${analysis.lifeLine.vitalityScore}%)</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">रोगों पर कर्म द्वारा विजय</td>
              </tr>
              <tr style="background: #fafaf9;">
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">बौद्धिक प्रखरता</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">कल्पनाशील</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">तार्किक व व्यावहारिक</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">व्यावहारिक सफलता योग</td>
              </tr>
              <tr>
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">धन व आजीविका</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">सामान्य स्थिरता</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">अखंड भाग्य रेखा</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">स्व-निर्मित धनी राजयोग</td>
              </tr>
              <tr style="background: #fafaf9;">
                <td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">यश व सामाजिक सम्मान</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">संतोषी</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; text-align: center;">सूर्य पर्वत पर तेज रेखा</td>
                <td style="padding: 6px; border: 1px solid #e2e8f0; color: #15803d; font-weight: bold;">शीर्ष पदों पर सम्मान</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px; font-size: 11px; color: #78350f;">
          <strong>ऋषि वचन:</strong> आपका दायाँ हाथ स्पष्ट संकेत दे रहा है कि यदि आप नित्य 10 मिनट गायत्री जप या सूर्य नमस्कार करेंगे, तो हाथ की सूक्ष्म राहु रेखाएं अगले 6 माह में पूर्णतः समाप्त हो जाएंगी।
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
            <div style="font-size: 26px; font-weight: 900; color: #065f46; margin: 4px 0;">${analysis.lifeLine.vitalityScore}%</div>
            <div style="font-size: 9px; color: #059669;">अपेक्षित दीर्घायु: ${analysis.lifeLine.estimatedLongevityYears}+ वर्ष</div>
          </div>
        </div>

        <div style="background: #fff7ed; border-left: 4px solid #f97316; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #9a3412; margin-bottom: 4px;">लक्षण व स्थिति: ${analysis.lifeLine.natureHi}</div>
          <div style="font-size: 11px; line-height: 1.6; color: #431407;">
            ${analysis.lifeLine.descriptionHi}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">✨ जीवन रेखा पर उपस्थित शुभ लक्षण:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${analysis.lifeLine.auspiciousMarks.map(m => `
              <div style="background: white; border: 1px solid #fed7aa; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #7c2d12; font-weight: 600;">
                ✓ ${m}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌿 जीवन रेखा को अभेद्य बनाने का शास्त्रोक्त उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${analysis.lifeLine.remedyHi}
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
            <div style="font-size: 26px; font-weight: 900; color: #1e40af; margin: 4px 0;">${analysis.headLine.focusScore}%</div>
            <div style="font-size: 9px; color: #2563eb;">प्रकृति: ${analysis.headLine.intellectTypeHi}</div>
          </div>
        </div>

        <div style="background: #f8fafc; border-left: 4px solid #3b82f6; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e3a8a; margin-bottom: 4px;">विश्लेषण व फलादेश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #1e293b;">
            ${analysis.headLine.descriptionHi}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">🧠 विशिष्ट बौद्धिक योग व शुभ चिह्न:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${analysis.headLine.auspiciousMarks.map(m => `
              <div style="background: white; border: 1px solid #bfdbfe; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #1e40af; font-weight: 600;">
                ✓ ${m}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">🧘 मेधा वृद्धि व एकाग्रता हेतु उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #451a03;">
            ${analysis.headLine.remedyHi}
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
            <div style="font-size: 26px; font-weight: 900; color: #9f1239; margin: 4px 0;">${analysis.heartLine.emotionalScore}%</div>
            <div style="font-size: 9px; color: #e11d48;">प्रकृति: ${analysis.heartLine.heartNatureHi}</div>
          </div>
        </div>

        <div style="background: #fff7ed; border-left: 4px solid #e11d48; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #881337; margin-bottom: 4px;">गहन फलादेश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #4c0519;">
            ${analysis.heartLine.descriptionHi}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #1e293b; margin-bottom: 8px;">❤️ हृदय रेखा के दिव्य लक्षण:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${analysis.heartLine.auspiciousMarks.map(m => `
              <div style="background: white; border: 1px solid #fecdd3; padding: 8px 10px; border-radius: 8px; font-size: 10px; color: #9f1239; font-weight: 600;">
                ✓ ${m}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌸 हृदय शांति व सम्बंध मधुरता का उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${analysis.heartLine.remedyHi}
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
            <div style="font-size: 26px; font-weight: 900; color: #6b21a8; margin: 4px 0;">${analysis.fateLine.fortuneScore}%</div>
            <div style="font-size: 9px; color: #9333ea;">प्रगति: ${analysis.fateLine.careerTrajectoryHi}</div>
          </div>
        </div>

        <div style="background: #f5f3ff; border-left: 4px solid #8b5cf6; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #581c87; margin-bottom: 4px;">करियर व धन का महा-फलादेश:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #3b0764;">
            ${analysis.fateLine.descriptionHi}
          </div>
        </div>

        <div style="background: white; border: 1.5px solid #d8b4fe; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #6b21a8; margin-bottom: 6px;">⚡ स्वर्णिम भाग्योदय वर्ष (Golden Milestone Ages):</div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            ${analysis.fateLine.wealthRiseAge.map(age => `
              <div style="background: #ede9fe; color: #5b21b6; font-size: 11px; font-weight: 900; padding: 6px 14px; border-radius: 20px; border: 1px solid #c4b5fd;">
                ${age} वर्ष की आयु
              </div>
            `).join('')}
          </div>
          <div style="font-size: 10px; color: #6b7280; margin-top: 6px;">
            इन वर्षों में आपके जीवन में पदोन्नति, नया व्यापार, भूमि-भवन क्रय या अचानक धन लाभ के प्रबल योग हैं।
          </div>
        </div>

        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">⚖️ भाग्य वृद्धि व बाधा निवारण उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #451a03;">
            ${analysis.fateLine.remedyHi}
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
            <div style="font-size: 26px; font-weight: 900; color: #9a3412; margin: 4px 0;">${analysis.sunLine.fameScore}%</div>
            <div style="font-size: 9px; color: #ea580c;">मान्यता: ${analysis.sunLine.fameStatusHi}</div>
          </div>
        </div>

        <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 4px;">सूर्य रेखा का सूक्ष्म विवेचन:</div>
          <div style="font-size: 11px; line-height: 1.6; color: #451a03;">
            ${analysis.sunLine.descriptionHi}
          </div>
        </div>

        <div style="background: white; border: 1px solid #fde68a; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="font-size: 12px; font-weight: 900; color: #92400e; margin-bottom: 6px;">☀️ सूर्य रेखा से मिलने वाले प्रमुख लाभ:</div>
          <ul style="font-size: 11px; line-height: 1.6; color: #334155; margin: 0; padding-left: 20px;">
            <li>प्रशासनिक, सरकारी अथवा बड़े संगठनों में शीर्ष पद प्राप्ति का शुभ संकेत।</li>
            <li>कलात्मक व रचनात्मक प्रतिभा द्वारा समाज में अमिट कीर्ति।</li>
            <li>विरोधी और शत्रु आपके प्रभाव व तेज के सामने स्वतः शांत रहेंगे।</li>
          </ul>
        </div>

        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 12px; padding: 12px;">
          <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 4px;">🌅 सूर्य तेज व ख्याति संवर्धन का नित्य उपाय:</div>
          <div style="font-size: 11px; line-height: 1.5; color: #14532d;">
            ${analysis.sunLine.remedyHi}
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
              सामंजस्य: ${analysis.marriageLine.compatibilityScore}%
            </div>
          </div>
          <div style="font-size: 11px; line-height: 1.6; color: #500724; text-align: justify; margin-bottom: 6px;">
            ${analysis.marriageLine.descriptionHi}
          </div>
          <div style="font-size: 10px; color: #831843; font-weight: 600;">
            उपाय: ${analysis.marriageLine.remedyHi}
          </div>
        </div>

        <div style="background: #f0fdfa; border: 1.5px solid #99f6e4; border-radius: 12px; padding: 12px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <div style="font-size: 13px; font-weight: 900; color: #115e59;">💎 बुध रेखा (व्यापार, आरोग्य व वाकपटुता)</div>
            <div style="font-size: 10px; font-weight: bold; background: #ccfbf1; color: #134e4a; padding: 3px 8px; border-radius: 12px;">
              वाणिज्य क्षमता: ${analysis.mercuryLine.businessAcumenScore}%
            </div>
          </div>
          <div style="font-size: 11px; line-height: 1.6; color: #042f2e; text-align: justify; margin-bottom: 6px;">
            ${analysis.mercuryLine.descriptionHi}
          </div>
          <div style="font-size: 10px; color: #115e59; font-weight: 600;">
            उपाय: ${analysis.mercuryLine.remedyHi}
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
          हथेली के पर्वत (Mounts) सौरमंडल के ग्रहों के ऊर्जा केंद्र हैं। इन पर्वतों का उभार और स्थिति यह निर्धारित करती है कि संबंधित ग्रह की कॉस्मिक ऊर्जा आपके जीवन में किस अनुपात में सक्रिय है।
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${analysis.mounts.slice(0, 3).map(m => `
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <div style="font-size: 13px; font-weight: 900; color: #7c2d12;">${m.nameHi}</div>
                <div style="font-size: 10px; font-weight: bold; background: #fff7ed; color: #9a3412; padding: 2px 8px; border-radius: 12px; border: 1px solid #fed7aa;">
                  उभार: ${m.elevationPercent}% | ${m.statusHi}
                </div>
              </div>
              <div style="font-size: 11px; color: #475569; margin-bottom: 4px;"><strong>प्रभाव:</strong> ${m.influenceHi}</div>
              <div style="font-size: 10px; color: #15803d; font-weight: 600;"><strong>उपाय:</strong> ${m.remedyHi}</div>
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
                <div style="font-size: 12px; font-weight: 900; color: #7c2d12;">${m.nameHi}</div>
                <div style="font-size: 9px; font-weight: bold; background: #fff7ed; color: #9a3412; padding: 2px 6px; border-radius: 10px; border: 1px solid #fed7aa;">
                  उभार: ${m.elevationPercent}% | ${m.statusHi}
                </div>
              </div>
              <div style="font-size: 10px; color: #475569; margin-bottom: 3px;"><strong>प्रभाव:</strong> ${m.influenceHi}</div>
              <div style="font-size: 9px; color: #15803d; font-weight: 600;"><strong>उपाय:</strong> ${m.remedyHi}</div>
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
          सामुद्रिक शास्त्र में हथेली के चिह्नों को ईश्वरीय मोहर माना गया है। आपके दोनों हाथों के सूक्ष्म परीक्षण में निम्नलिखित अति दुर्लभ और मांगलिक चिह्न दृष्टिगोचर हुए हैं:
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${analysis.identifiedSigns.map(s => `
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="font-size: 20px;">${s.icon}</span>
                <div style="font-size: 12px; font-weight: 900; color: #78350f;">${s.nameHi}</div>
              </div>
              <div style="font-size: 10px; color: #92400e; font-weight: 600; margin-bottom: 4px;">📍 स्थान: ${s.locationHi}</div>
              <div style="font-size: 10px; color: #451a03; line-height: 1.4; margin-bottom: 4px;">${s.meaningHi}</div>
              <div style="font-size: 9px; color: #15803d; font-weight: bold; background: white; padding: 4px 6px; border-radius: 6px; border: 1px solid #fed7aa;">
                फल: ${s.blessingHi}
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
          सामुद्रिक शास्त्र के अनुसार हथेली की जीवन और भाग्य रेखा को 7-7 वर्षों के कालखंडों में विभाजित करके सटीक भविष्यवाणी की जाती है:
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${analysis.milestones.map(m => `
            <div style="background: white; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px; display: flex; align-items: center; gap: 14px;">
              <div style="background: #fff7ed; border: 1px solid #fed7aa; padding: 8px 12px; border-radius: 8px; text-align: center; min-width: 90px;">
                <div style="font-size: 11px; font-weight: 900; color: #9a3412;">${m.ageRange}</div>
                <div style="font-size: 8px; color: ${m.favorableLevel === 'उत्कृष्ट' ? '#15803d' : '#b45309'}; font-weight: bold;">
                  ${m.favorableLevel}
                </div>
              </div>
              <div style="flex: 1;">
                <div style="font-size: 11px; font-weight: 900; color: #1e293b; margin-bottom: 2px;">${m.focusAreaHi}</div>
                <div style="font-size: 10px; color: #475569; line-height: 1.4;">${m.forecastHi}</div>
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
          13. दैनिक हस्त-मुद्रा चिकित्सा (तत्व संतुलन व रेखा संवर्धन)
        </div>
        <div style="font-size: 11px; line-height: 1.5; color: #334155; margin-bottom: 14px; text-align: justify;">
          हमारी पांचों उंगलियां पंचतत्वों (अग्नि, वायु, आकाश, पृथ्वी, जल) का प्रतिनिधित्व करती हैं। जब हम विशिष्ट हस्त मुद्रा लगाते हैं, तो हथेली के एक्यूप्रेशर बिंदु जाग्रत होकर अशुभ रेखाओं को शुभ में बदल देते हैं:
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${analysis.recommendedMudras.map(mudra => `
            <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 12px;">
              <div style="font-size: 12px; font-weight: 900; color: #0f172a; margin-bottom: 4px;">🪷 ${mudra.nameHi}</div>
              <div style="font-size: 10px; color: #64748b; font-weight: 600; margin-bottom: 4px;">अवधि: ${mudra.durationHi}</div>
              <div style="font-size: 10px; color: #1e293b; line-height: 1.4; margin-bottom: 6px;"><strong>उद्देश्य:</strong> ${mudra.purposeHi}</div>
              <div style="font-size: 9px; color: #0369a1; background: #e0f2fe; padding: 6px; border-radius: 6px; line-height: 1.4;">
                <strong>विधि:</strong> ${mudra.techniqueHi}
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
            <div style="font-size: 12px; font-weight: 900; color: #78350f; margin-bottom: 2px;">💎 अनुकूल रत्न व धातु:</div>
            <div style="font-size: 10px; color: #451a03;">${analysis.remedialSuite.gemstoneHi}</div>
          </div>

          <div style="background: #fdf2f8; border: 1.5px solid #fbcfe8; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #831843; margin-bottom: 2px;">📿 सिद्ध रुद्राक्ष:</div>
            <div style="font-size: 10px; color: #701a75;">${analysis.remedialSuite.rudrakshaHi}</div>
          </div>

          <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #166534; margin-bottom: 2px;">🔱 सिद्ध यन्त्र स्थापन:</div>
            <div style="font-size: 10px; color: #14532d;">${analysis.remedialSuite.yantraHi}</div>
          </div>

          <div style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #1e40af; margin-bottom: 2px;">🕉️ नित्य इष्ट मंत्र:</div>
            <div style="font-size: 10px; color: #1e3a8a;">${analysis.remedialSuite.mantraHi}</div>
          </div>

          <div style="background: #faf5ff; border: 1.5px solid #e9d5ff; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #6b21a8; margin-bottom: 2px;">🌾 गौसेवा व अन्नदान:</div>
            <div style="font-size: 10px; color: #581c87;">${analysis.remedialSuite.daanHi}</div>
          </div>

          <div style="background: #fff7ed; border: 1.5px solid #fed7aa; border-radius: 10px; padding: 10px;">
            <div style="font-size: 12px; font-weight: 900; color: #9a3412; margin-bottom: 2px;">☀️ जीवनशैली व नित्य आचरण:</div>
            <div style="font-size: 10px; color: #431407;">${analysis.remedialSuite.lifestyleTipHi}</div>
          </div>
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
            सामुद्रिक शास्त्र सिद्धि प्रमाणपत्र
          </div>
          <div style="font-size: 11px; line-height: 1.8; color: #451a03; text-align: justify;">
            प्रमाणित किया जाता है कि जातक <strong>${userName}</strong> के दोनों हस्त तलों का सूक्ष्म परीक्षण स्कंद पुराण व भविष्य पुराण के अनुसार संपन्न हुआ। जातक की हथेली में पुरुषार्थ और धर्म का सुंदर संगम है। नियमित सत्कर्म, गुरु सेवा और हस्त मुद्रा अभ्यास से जातक जीवन में यश, दीर्घायु और समृद्धि को प्राप्त करेगा।
          </div>

          <div style="margin-top: 25px; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 20px;">
            <div style="text-align: center;">
              <div style="font-size: 10px; color: #9a3412; font-weight: bold;">आस्था वैदिक सामुद्रिक पीठ</div>
              <div style="font-size: 9px; color: #64748b;">काशी विश्वनाथ धाम, वाराणसी</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: #78350f; font-weight: 900;">ॐ शुभम् भवतु</div>
              <div style="font-size: 8px; color: #b45309;">डिजिटल वैदिक प्रमाण मुहर</div>
            </div>
          </div>
        </div>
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
                अंगूठे के मध्य जोड़ पर जौ के आकार का 'यव' चिह्न आपके हाथ में स्पष्ट रूप से परिलक्षित होता है। यह चिह्न व्यक्ति को कभी धन की कमी नहीं होने देता और आकस्मिक संकटों में अदृश्य दैवीय सहायता प्रदान करता है।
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
                यह रेखा जीवन रेखा के किसी भी कट, द्वीप या दुर्योग को निष्प्रभावी कर देती है। जातक भीषण दुर्घटनाओं और गंभीर व्याधियों से ईश्वर कृपा से सुरक्षित बाहर निकल आता है।
              </div>
            </div>
          `;
        } else if (p === 20) {
          pageTitle = '20. कल्पवृक्ष एवं विया लस्किविया (Divine Intuition Lines)';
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
              कलाई पर स्थित तीन समानांतर रेखाओं को 'मणिबंध' कहा जाता है। प्रत्येक स्पष्ट मणिबंध 25 से 30 वर्ष की निरोगी आयु का प्रतीक है।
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
              हथेली के केंद्र में राहु का गर्त शुभ होने पर शेयर बाजार, पैतृक संपत्ति अथवा लाटरी से आकस्मिक लाभ का मार्ग प्रशस्त करता है।
            </div>
          `;
        } else if (p === 26) {
          pageTitle = '26. पंचतत्व बायो-इलेक्ट्रिक ऊर्जा एवं चक्र संरेखण';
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
              गृह के ईशान कोण में श्रीयन्त्र की प्राण-प्रतिष्ठा कर हस्तरेखा के दोषों का समूल नाश करने की वैदिक विधि।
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
              <div style="font-size: 12px; line-height: 1.8; color: #451a03; text-align: justify; background: #fffbeb; padding: 20px; border-radius: 14px; border: 2px dashed #b45309;">
                यह 31 पृष्ठीय सामुद्रिक महा-संहिता आपके जीवन का आध्यात्मिक व व्यावहारिक प्रकाश-स्तंभ है। इसमें वर्णित उपायों का निष्ठा से पालन करें। श्री हरि और देवाधिदेव महादेव की कृपा से आपका जीवन आरोग्य, ऐश्वर्य और शांति से परिपूर्ण रहेगा।
              </div>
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
    const scale = totalPages >= 20 ? 1.5 : 1.8;

    for (let i = 0; i < pagesHtml.length; i++) {
      const pageIndex = i + 1;
      const progressPercent = Math.min(95, Math.floor(10 + (pageIndex / totalPages) * 85));
      onProgress?.(progressPercent, `पृष्ठ ${pageIndex} / ${totalPages} संकलित हो रहा है...`);

      offscreen.innerHTML = pagesHtml[i];

      // Give browser time to layout and decode images
      await new Promise((resolve) => setTimeout(resolve, 60));

      const pageEl = offscreen.firstElementChild as HTMLElement;
      if (!pageEl) continue;

      const canvas = await html2canvas(pageEl, {
        scale,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFDF9'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);

      if (i > 0) {
        pdf.addPage('a4', 'p');
      }

      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    onProgress?.(98, 'PDF संकलन पूर्ण! फाइल डाउनलोड हो रही है...');

    const cleanName = userName.replace(/\s+/g, '_');
    const fileName = `Aastha_HastRekha_${cleanName}_${totalPages}Pages.pdf`;
    const blob = pdf.output('blob');
    await downloadPdfWithNotification(
      blob,
      fileName,
      `हस्तरेखा महा-संहिता (${totalPages} पृष्ठ)`,
      `अंगूठे व दोनों हाथों का पूर्ण सामुद्रिक विश्लेषण PDF तैयार है।`
    );
    return {
      blob,
      fileName,
      pageCount: totalPages
    };
  } finally {
    if (offscreen.parentNode) {
      offscreen.parentNode.removeChild(offscreen);
    }
  }
}
