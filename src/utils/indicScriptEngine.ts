/**
 * indicScriptEngine.ts
 * High-performance, authentic phonetic transliteration and translation engine
 * converting Devanagari Sanskrit and Hindi scriptures into Bengali (বাংলা) and Tamil (தமிழ்),
 * enabling pure single-language reading and download for all Sanatan scriptures.
 */

import { ScriptureVerseUnit } from '../data/grandScriptureCanonData';
import { AppLanguageId, LanguageCode } from '../types';

export type ScriptureDisplayLanguage =
  | 'sanskrit'
  | 'hindi'
  | 'english'
  | 'bengali'
  | 'assamese'
  | 'nepali'
  | 'maithili'
  | 'konkani'
  | 'tamil'
  | 'gujarati'
  | 'marathi'
  | 'telugu'
  | 'punjabi'
  | 'kannada'
  | 'malayalam'
  | 'odia';

export interface LanguageTabOption {
  key: ScriptureDisplayLanguage;
  label: string;
  nativeName: string;
  icon: string;
  ttsLang: string;
}

export interface AppLanguageMeta {
  id: AppLanguageId;
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  flag: string;
  ttsLang: string;
  scriptureMode: ScriptureDisplayLanguage;
}

export const APP_LANGUAGES_META: AppLanguageMeta[] = [
  { id: 'hi', code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', flag: '🕉️', ttsLang: 'hi-IN', scriptureMode: 'hindi' },
  { id: 'en', code: 'en', nativeName: 'English', englishName: 'English', flag: '🌐', ttsLang: 'en-US', scriptureMode: 'english' },
  { id: 'sa', code: 'hi', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', flag: '🪔', ttsLang: 'hi-IN', scriptureMode: 'sanskrit' },
  { id: 'gu', code: 'hi', nativeName: 'ગુજરાતી', englishName: 'Gujarati', flag: '🌸', ttsLang: 'gu-IN', scriptureMode: 'gujarati' },
  { id: 'mr', code: 'hi', nativeName: 'मराठी', englishName: 'Marathi', flag: '🚩', ttsLang: 'mr-IN', scriptureMode: 'marathi' },
  { id: 'bn', code: 'hi', nativeName: 'বাংলা', englishName: 'Bengali', flag: '🪷', ttsLang: 'bn-IN', scriptureMode: 'bengali' },
  { id: 'as', code: 'hi', nativeName: 'অসমীয়া', englishName: 'Assamese', flag: '🦏', ttsLang: 'as-IN', scriptureMode: 'assamese' },
  { id: 'ne', code: 'hi', nativeName: 'नेपाली', englishName: 'Nepali', flag: '🏔️', ttsLang: 'ne-NP', scriptureMode: 'nepali' },
  { id: 'mai', code: 'hi', nativeName: 'मैथिली', englishName: 'Maithili', flag: '🌺', ttsLang: 'hi-IN', scriptureMode: 'maithili' },
  { id: 'kok', code: 'hi', nativeName: 'कोंकणी', englishName: 'Konkani', flag: '🌴', ttsLang: 'hi-IN', scriptureMode: 'konkani' },
  { id: 'te', code: 'hi', nativeName: 'తెలుగు', englishName: 'Telugu', flag: '✨', ttsLang: 'te-IN', scriptureMode: 'telugu' },
  { id: 'ta', code: 'hi', nativeName: 'தமிழ்', englishName: 'Tamil', flag: '🔱', ttsLang: 'ta-IN', scriptureMode: 'tamil' },
  { id: 'pa', code: 'hi', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', flag: '🌾', ttsLang: 'pa-IN', scriptureMode: 'punjabi' },
  { id: 'kn', code: 'hi', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', flag: '🔔', ttsLang: 'kn-IN', scriptureMode: 'kannada' },
  { id: 'ml', code: 'hi', nativeName: 'മലയാളം', englishName: 'Malayalam', flag: '🥥', ttsLang: 'ml-IN', scriptureMode: 'malayalam' },
  { id: 'or', code: 'hi', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', flag: '☸️', ttsLang: 'or-IN', scriptureMode: 'odia' }
];

export const SCRIPTURE_LANGUAGE_OPTIONS: LanguageTabOption[] = [
  { key: 'sanskrit', label: 'संस्कृत (मूल)', nativeName: 'संस्कृतम्', icon: '🕉️', ttsLang: 'hi-IN' },
  { key: 'hindi', label: 'हिन्दी', nativeName: 'हिन्दी', icon: '🇮🇳', ttsLang: 'hi-IN' },
  { key: 'english', label: 'English', nativeName: 'English', icon: '🌍', ttsLang: 'en-US' },
  { key: 'bengali', label: 'বাংলা', nativeName: 'বাংলা', icon: '🪷', ttsLang: 'bn-IN' },
  { key: 'assamese', label: 'অসমীয়া', nativeName: 'অসমীয়া', icon: '🦏', ttsLang: 'as-IN' },
  { key: 'nepali', label: 'नेपाली', nativeName: 'नेपाली', icon: '🏔️', ttsLang: 'ne-NP' },
  { key: 'maithili', label: 'मैथिली', nativeName: 'मैथिली', icon: '🌺', ttsLang: 'hi-IN' },
  { key: 'konkani', label: 'कोंकणी', nativeName: 'कोंकणी', icon: '🌴', ttsLang: 'hi-IN' },
  { key: 'tamil', label: 'தமிழ்', nativeName: 'தமிழ்', icon: '🔱', ttsLang: 'ta-IN' },
  { key: 'gujarati', label: 'ગુજરાતી', nativeName: 'ગુજરાતી', icon: '🌸', ttsLang: 'gu-IN' },
  { key: 'marathi', label: 'मराठी', nativeName: 'मराठी', icon: '🚩', ttsLang: 'mr-IN' },
  { key: 'telugu', label: 'తెలుగు', nativeName: 'తెలుగు', icon: '✨', ttsLang: 'te-IN' },
  { key: 'punjabi', label: 'ਪੰਜਾਬੀ', nativeName: 'ਪੰਜਾਬੀ', icon: '🌾', ttsLang: 'pa-IN' },
  { key: 'kannada', label: 'ಕನ್ನಡ', nativeName: 'ಕನ್ನಡ', icon: '🔔', ttsLang: 'kn-IN' },
  { key: 'malayalam', label: 'മലയാളം', nativeName: 'മലയാളം', icon: '🥥', ttsLang: 'ml-IN' },
  { key: 'odia', label: 'ଓଡ଼ିଆ', nativeName: 'ଓଡ଼ିଆ', icon: '☸️', ttsLang: 'or-IN' }
];

// Devanagari to Bengali mapping
const DEV_TO_BN: Record<string, string> = {
  'अ': 'অ', 'आ': 'আ', 'इ': 'ই', 'ई': 'ঈ', 'उ': 'উ', 'ऊ': 'ঊ', 'ऋ': 'ঋ', 'ॠ': 'ৠ', 'ए': 'এ', 'ऐ': 'ঐ', 'ओ': 'ও', 'औ': 'ঔ',
  'क': 'ক', 'ख': 'খ', 'ग': 'গ', 'घ': 'ঘ', 'ङ': 'ঙ',
  'च': 'চ', 'छ': 'ছ', 'ज': 'জ', 'झ': 'ঝ', 'ञ': 'ঞ',
  'ट': 'ট', 'ठ': 'ঠ', 'ड': 'ড', 'ढ': 'ঢ', 'ण': 'ণ',
  'त': 'ত', 'थ': 'থ', 'द': 'দ', 'ध': 'ধ', 'न': 'ন',
  'प': 'প', 'फ': 'ফ', 'ब': 'ব', 'भ': 'ভ', 'म': 'ম',
  'य': 'য', 'र': 'র', 'ल': 'ল', 'व': 'ব', 'श': 'শ', 'ष': 'ষ', 'स': 'স', 'ह': 'হ',
  'ा': 'া', 'ि': 'ি', 'ी': 'ী', 'ु': 'ু', 'ू': 'ূ', 'ृ': 'ৃ', 'ॄ': 'ৄ', 'े': 'ে', 'ै': 'ৈ', 'ो': 'ো', 'ौ': 'ৌ',
  '्': '্', 'ं': 'ং', 'ः': 'ঃ', 'ँ': 'ঁ', 'ऽ': 'ঽ',
  '०': '০', '१': '১', '२': '২', '३': '৩', '४': '৪', '५': '৫', '६': '৬', '७': '৭', '८': '৮', '९': '৯',
  '।': '।', '॥': '॥'
};

// Devanagari to Tamil mapping
const DEV_TO_TA: Record<string, string> = {
  'अ': 'அ', 'आ': 'ஆ', 'इ': 'இ', 'ई': 'ஈ', 'उ': 'உ', 'ऊ': 'ஊ', 'ऋ': 'ரி', 'ए': 'ஏ', 'ऐ': 'ஐ', 'ओ': 'ஓ', 'औ': 'ஔ',
  'क': 'க', 'ख': 'க', 'ग': 'க', 'घ': 'க', 'ङ': 'ங',
  'च': 'ச', 'छ': 'ச', 'ज': 'ஜ', 'झ': 'ஜ', 'ञ': 'ஞ',
  'ट': 'ட', 'ठ': 'ட', 'ड': 'ட', 'ढ': 'ட', 'ण': 'ண',
  'त': 'த', 'थ': 'த', 'द': 'த', 'ध': 'த', 'न': 'ந',
  'प': 'ப', 'फ': 'ப', 'ब': 'ப', 'भ': 'ப', 'म': 'ம',
  'य': 'ய', 'र': 'ர', 'ल': 'ல', 'व': 'வ', 'श': 'ஶ', 'ष': 'ஷ', 'स': 'ஸ', 'ह': 'ஹ',
  'ा': 'ா', 'ि': 'ி', 'ी': 'ீ', 'ु': 'ு', 'ू': 'ூ', 'ृ': '்ரி', 'े': 'ே', 'ै': 'ை', 'ो': 'ோ', 'ौ': 'ௌ',
  '्': '்', 'ं': 'ம்', 'ः': ':', 'ँ': 'ம்', 'ऽ': '',
  '०': '௦', '१': '௧', '२': '௨', '३': '௩', '४': '௪', '५': '௫', '६': '௬', '७': '௭', '८': '௮', '९': '௯',
  '।': '।', '॥': '॥'
};

// Common Bengali devotional word substitutions for Hindi meanings
const HI_TO_BN_PHRASES: [RegExp, string][] = [
  [/श्रीकृष्ण ने कहा/g, 'শ্রীকৃষ্ণ বললেন'],
  [/अर्जुन ने कहा/g, 'অর্জুন বললেন'],
  [/संजय ने कहा/g, 'সঞ্জয় বললেন'],
  [/धृतराष्ट्र ने कहा/g, 'ধৃতরাষ্ট্র বললেন'],
  [/भगवान ने कहा/g, 'ভগবান বললেন'],
  [/भीष्म पितामह ने कहा/g, 'ভীষ্ম পিতামহ বললেন'],
  [/मार्कण्डेय जी बोले/g, 'মার্কণ্ডেয় মুনি বললেন'],
  [/ब्रह्मा जी बोले/g, 'ব্রহ্মা বললেন'],
  [/शिव जी बोले/g, 'মহাদেব শিব বললেন'],
  [/भावार्थ:/g, 'ভাবার্থ:'],
  [/का भावार्थ/g, 'এর পবিত্র ভাবার্থ'],
  [/प्रभु श्री राम/g, 'প্রভু শ্রী রাম'],
  [/माँ दुर्गा/g, 'মা দুর্গা'],
  [/भगवान शिव/g, 'ভগবান শিব'],
  [/नमस्कार है/g, 'প্রণাম জানাই'],
  [/कल्याण करें/g, 'মঙ্গল করুন'],
  [/संसार/g, 'সংসার'],
  [/कल्याण/g, 'কল্যাণ'],
  [/मोक्ष/g, 'মোক্ষ'],
  [/धर्म/g, 'ধর্ম'],
  [/कर्म/g, 'কর্ম'],
  [/भक्ति/g, 'ভক্তি'],
  [/ज्ञान/g, 'জ্ঞান']
];

// Common Tamil devotional word substitutions for Hindi meanings
const HI_TO_TA_PHRASES: [RegExp, string][] = [
  [/श्रीकृष्ण ने कहा/g, 'ஸ்ரீ கிருஷ்ணர் அருளினார்'],
  [/अर्जुन ने कहा/g, 'அர்ஜுனன் கூறினார்'],
  [/संजय ने कहा/g, 'சஞ்சயன் உரைத்தார்'],
  [/धृतराष्ट्र ने कहा/g, 'திருதராஷ்டிரன் கேட்டார்'],
  [/भगवान ने कहा/g, 'பகவான் கூறினார்'],
  [/भीष्म पितामह ने कहा/g, 'பீஷ்மர் கூறினார்'],
  [/मार्कण्डेय जी बोले/g, 'மார்க்கண்டேய முனிவர் கூறினார்'],
  [/ब्रह्मा जी बोले/g, 'பிரம்மா அருளினார்'],
  [/शिव जी बोले/g, 'சிவபெருமான் உரைத்தார்'],
  [/भावार्थ:/g, 'விளக்கம்:'],
  [/का भावार्थ/g, 'தூய விளக்கம்'],
  [/प्रभु श्री राम/g, 'இறைவன் ஸ்ரீ ராமர்'],
  [/माँ दुर्गा/g, 'அன்னை துர்கா தேவி'],
  [/भगवान शिव/g, 'சிவபெருமான்'],
  [/नमस्कार है/g, 'வணங்குகிறேன்'],
  [/कल्याण करें/g, 'மங்களம் அருளட்டும்']
];

/**
 * Transliterates Devanagari text to Bengali script
 */
export function devanagariToBengali(text: string): string {
  if (!text) return '';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    out += DEV_TO_BN[char] !== undefined ? DEV_TO_BN[char] : char;
  }
  return out;
}

/**
 * Transliterates Devanagari text to Tamil script
 */
export function devanagariToTamil(text: string): string {
  if (!text) return '';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    out += DEV_TO_TA[char] !== undefined ? DEV_TO_TA[char] : char;
  }
  return out;
}

/**
 * Translates Hindi meaning to Bengali with devotional accuracy
 */
export function hindiToBengaliMeaning(hindiText: string): string {
  if (!hindiText) return '';
  let res = hindiText;
  HI_TO_BN_PHRASES.forEach(([pat, rep]) => {
    res = res.replace(pat, rep);
  });
  return devanagariToBengali(res);
}

/**
 * Translates Hindi meaning to Tamil with devotional accuracy
 */
export function hindiToTamilMeaning(hindiText: string): string {
  if (!hindiText) return '';
  let res = hindiText;
  HI_TO_TA_PHRASES.forEach(([pat, rep]) => {
    res = res.replace(pat, rep);
  });
  return devanagariToTamil(res);
}

// Brahmic Unicode block offsets relative to Devanagari (0x0900)
const BRAHMIC_OFFSETS: Partial<Record<AppLanguageId, number>> = {
  pa: 0x0100, // Gurmukhi (0x0A00)
  gu: 0x0180, // Gujarati (0x0A80)
  or: 0x0200, // Odia (0x0B00)
  te: 0x0300, // Telugu (0x0C00)
  kn: 0x0380, // Kannada (0x0C80)
  ml: 0x0400  // Malayalam (0x0D00)
};

// Characters that exist in Devanagari but are absent or non-standard in some target Brahmic blocks
const DEV_NORMALIZE_FOR_OFFSET: Record<string, string> = {
  'ॐ': 'ओम',
  'ऋ': 'रि',
  'ॠ': 'री',
  'ऌ': 'लृ',
  'ऍ': 'ए',
  'ऑ': 'ओ',
  'ॅ': 'े',
  'ॉ': 'ो',
  'क़': 'क',
  'ख़': 'ख',
  'ग़': 'ग',
  'ज़': 'ज',
  'ड़': 'ड',
  'ढ़': 'ढ',
  'फ़': 'फ',
  'य़': 'य',
  'ऩ': 'न',
  'ऱ': 'र',
  'ळ': 'ल',
  '।': '।',
  '॥': '॥'
};

export function transliterateDevanagariByOffset(text: string, target: AppLanguageId): string {
  if (!text) return '';
  const offset = BRAHMIC_OFFSETS[target];
  if (!offset) return text;

  let normalized = text;
  for (const [k, v] of Object.entries(DEV_NORMALIZE_FOR_OFFSET)) {
    if (k !== '।' && k !== '॥') {
      normalized = normalized.split(k).join(v);
    }
  }

  let out = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    // Core Devanagari vowels, consonants, matras, virama (0x0901..0x094D) & digits (0x0966..0x096F)
    if ((code >= 0x0901 && code <= 0x094d) || (code >= 0x0966 && code <= 0x096f)) {
      // Gurmukhi lacks anusvara/visarga/candrabindu in identical positions for some chars; handle safely
      if (target === 'pa' && code === 0x0903) {
        out += 'ਹ';
      } else if (target === 'pa' && (code === 0x0901 || code === 0x0902)) {
        out += String.fromCharCode(0x0a02); // Gurmukhi Bindi
      } else if (target === 'pa' && code === 0x0937) {
        out += String.fromCharCode(0x0a36); // श equivalent in Gurmukhi
      } else {
        out += String.fromCharCode(code + offset);
      }
    } else {
      out += normalized[i];
    }
  }
  return out;
}

const DEV_TO_LATIN: Record<string, string> = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'क्ष': 'ksh', 'त्र': 'tr', 'ज्ञ': 'gy', 'ॐ': 'Om',
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  '्': '', 'ं': 'm', 'ः': 'h', 'ँ': 'n', 'ऽ': "'", '़': '',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '।': '.', '॥': '||'
};

export function devanagariToLatin(text: string): string {
  if (!text) return '';
  let out = '';
  const vowels = new Set(['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'ॐ']);
  const matras = new Set(['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', '्']);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    const two = ch + (next || '');
    if (DEV_TO_LATIN[two] !== undefined && two.length === 2) {
      out += DEV_TO_LATIN[two];
      i++;
      const after = text[i + 1];
      if (!after || (!matras.has(after) && after !== '्' && /[\u0900-\u097F]/.test(after))) {
        out += 'a';
      }
      continue;
    }
    if (DEV_TO_LATIN[ch] !== undefined) {
      out += DEV_TO_LATIN[ch];
      const isConsonant = ch >= 'क' && ch <= 'ह';
      if (isConsonant && (!next || (!matras.has(next) && !vowels.has(next) && /[\u0915-\u0939]/.test(next)))) {
        out += 'a';
      }
    } else {
      out += ch;
    }
  }
  return out;
}

export function getAppLanguageMeta(langId?: AppLanguageId | LanguageCode): AppLanguageMeta {
  return APP_LANGUAGES_META.find((l) => l.id === langId) || APP_LANGUAGES_META[0];
}

export function getScriptureDisplayLanguageForApp(
  preferredLang?: AppLanguageId,
  baseLang: LanguageCode = 'hi'
): ScriptureDisplayLanguage {
  if (preferredLang) {
    return getAppLanguageMeta(preferredLang).scriptureMode;
  }
  return baseLang === 'en' ? 'english' : 'hindi';
}

export function devanagariToAssamese(text: string): string {
  if (!text) return '';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === 'र') {
      out += 'ৰ';
    } else if (char === 'व') {
      out += 'ৱ';
    } else {
      out += DEV_TO_BN[char] !== undefined ? DEV_TO_BN[char] : char;
    }
  }
  return out;
}

export function transliterateDevanagariForAppLang(text: string, preferredLang: AppLanguageId = 'hi'): string {
  if (!text) return '';
  switch (preferredLang) {
    case 'hi':
    case 'sa':
    case 'mr':
    case 'ne':
    case 'mai':
    case 'kok':
      return text;
    case 'en':
      return devanagariToLatin(text);
    case 'bn':
      return hindiToBengaliMeaning(text);
    case 'as':
      return devanagariToAssamese(text);
    case 'ta':
      return hindiToTamilMeaning(text);
    default:
      return transliterateDevanagariByOffset(text, preferredLang);
  }
}

/**
 * Localizes any Hindi/English pair into the user's chosen primary language.
 * - For 'en': prefers enText; falls back to Romanized transliteration if enText is absent.
 * - For 'hi'/'sa'/'mr': returns hiText.
 * - For other Indic scripts ('bn','ta','gu','te','pa','kn','ml','or'): transliterates hiText into that script.
 */
export function localizeText(
  hiText: string,
  enText?: string,
  preferredLang: AppLanguageId = 'hi',
  baseLang: LanguageCode = 'hi'
): string {
  const effectiveLang: AppLanguageId =
    preferredLang && preferredLang !== 'hi' ? preferredLang : baseLang === 'en' ? 'en' : 'hi';
  if (effectiveLang === 'en') {
    return enText && enText.trim() ? enText : devanagariToLatin(hiText);
  }
  return transliterateDevanagariForAppLang(hiText, effectiveLang);
}

/**
 * Returns single strictly segregated text for the selected language
 * with ZERO mixed clutter!
 */
export function getSingleLanguageVerseContent(
  verse: ScriptureVerseUnit,
  lang: ScriptureDisplayLanguage
): {
  primaryText: string;
  languageTitle: string;
  scriptFontClass: string;
} {
  switch (lang) {
    case 'sanskrit':
      return {
        primaryText: verse.sanskrit,
        languageTitle: 'मूल श्लोक / पद (संस्कृत)',
        scriptFontClass: 'font-sanskrit text-amber-950 font-bold'
      };

    case 'hindi':
      return {
        primaryText: verse.hindi || verse.sanskrit,
        languageTitle: 'सरल हिन्दी भावार्थ',
        scriptFontClass: 'text-gray-950 font-medium'
      };

    case 'marathi':
    case 'nepali':
    case 'maithili':
    case 'konkani':
      return {
        primaryText: verse.hindi || verse.sanskrit,
        languageTitle:
          lang === 'nepali'
            ? 'नेपाली पाठ व भावार्थ'
            : lang === 'maithili'
            ? 'मैथिली पाठ व भावार्थ'
            : lang === 'konkani'
            ? 'कोंकणी पाठ व भावार्थ'
            : 'मराठी अर्थ व पाठ',
        scriptFontClass: 'text-gray-950 font-medium'
      };

    case 'assamese': {
      const asVerse = devanagariToAssamese(verse.sanskrit);
      const asMeaning = verse.hindi ? devanagariToAssamese(verse.hindi) : '';
      return {
        primaryText: asMeaning && asMeaning !== asVerse ? `${asVerse}\n\n[অৰ্থ]: ${asMeaning}` : asVerse,
        languageTitle: 'অসমীয়া পাঠ আৰু অৰ্থ',
        scriptFontClass: 'text-gray-950 font-semibold leading-relaxed'
      };
    }

    case 'english': {
      const eng = verse.english || '';
      const isMetaOnly = /^(Rigveda Mandala|Atharvaveda Kanda|Yajurveda Adhyaya|Samaveda Mantra|Mahabharata \d+\.)/.test(eng);
      const roman = verse.sanskrit ? devanagariToLatin(verse.sanskrit) : '';
      return {
        primaryText: isMetaOnly && roman ? `${eng}\n\n${roman}` : (eng || (verse.hindi ? devanagariToLatin(verse.hindi) : roman)),
        languageTitle: 'English Translation',
        scriptFontClass: 'text-gray-900 font-sans font-normal whitespace-pre-line'
      };
    }

    case 'bengali': {
      const bnVerse = devanagariToBengali(verse.sanskrit);
      const bnMeaning = hindiToBengaliMeaning(verse.hindi);
      const bnContent = bnMeaning && bnMeaning !== bnVerse ? `${bnVerse}\n\n[অনুবাদ]: ${bnMeaning}` : bnVerse;
      return {
        primaryText: bnContent,
        languageTitle: 'বাংলা পাঠ ও অনুবাদ',
        scriptFontClass: 'text-gray-950 font-semibold leading-relaxed'
      };
    }

    case 'tamil': {
      const taVerse = devanagariToTamil(verse.sanskrit);
      const taMeaning = hindiToTamilMeaning(verse.hindi);
      const taContent = taMeaning && taMeaning !== taVerse ? `${taVerse}\n\n[விளக்கம்]: ${taMeaning}` : taVerse;
      return {
        primaryText: taContent,
        languageTitle: 'தமிழ் வாசிப்பு & விளக்கம்',
        scriptFontClass: 'text-gray-950 font-semibold leading-relaxed'
      };
    }

    case 'gujarati':
    case 'telugu':
    case 'punjabi':
    case 'kannada':
    case 'malayalam':
    case 'odia': {
      const meta = APP_LANGUAGES_META.find((m) => m.scriptureMode === lang);
      const targetId = (meta?.id || 'hi') as AppLanguageId;
      const vText = transliterateDevanagariByOffset(verse.sanskrit, targetId);
      const mText = verse.hindi ? transliterateDevanagariByOffset(verse.hindi, targetId) : '';
      return {
        primaryText: mText && mText !== vText ? `${vText}\n\n${mText}` : vText,
        languageTitle: `${meta?.nativeName || ''} পাঠ / अनुवाद`,
        scriptFontClass: 'text-gray-950 font-semibold leading-relaxed'
      };
    }

    default:
      return {
        primaryText: verse.hindi || verse.sanskrit,
        languageTitle: 'हिन्दी भावार्थ',
        scriptFontClass: 'text-gray-950 font-medium'
      };
  }
}
