import { readableMeaning } from '../utils/readerLanguage';
﻿import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MantraItem, LanguageCode } from '../types';
import {
  SCRIPTURE_CANON_CATEGORIES,
  ScriptureBook,
  ScriptureChapter,
  ScriptureSectionBlock,
  ScriptureVerseUnit,
  getScriptureBookById
} from '../data/grandScriptureCanonData';
import { scriptureBookmarkManager, ScriptureBookmark } from '../utils/scriptureBookmarkManager';
import { GITA_COMPLETE_MANTRAS } from '../data/gitaCompleteData';
import { RAMAYAN_SEVEN_KAANDS } from '../data/ramayanData';
import { ttsEngine } from '../utils/ttsEngine';
import { AdMobNativeCard } from './AdMobNativeCard';
import { DivineDeityDarshanCard } from './DivineDeityDarshanCard';
import { EbookDakshinaDownloadModal } from './EbookDakshinaDownloadModal';
import { cloudScriptureLoader } from '../utils/cloudScriptureLoader';
import { getCachedManifest, loadBundledCatalog, refreshManifestIfStale } from '../utils/contentManifestService';
import { admobService, hasActiveAdFreePass, grantTemporaryAdFreePass, revokeAdFreePass } from '../utils/admobService';
import { translateTextOnDemand, getCachedTranslation } from '../utils/liveTranslator';
import { computeSha256Hex, syncTranslationIndex, loadStaticChapterTranslation, type StaticChapterTranslationRecord } from '../utils/staticTranslationLoader';
import {
  APP_LANGUAGES_META,
  ScriptureDisplayLanguage,
  SCRIPTURE_LANGUAGE_OPTIONS,
  getScriptureDisplayLanguageForApp,
  devanagariToBengali,
  devanagariToTamil
} from '../utils/indicScriptEngine';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Bookmark,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  Clock,
  Compass,
  List,
  Download,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export type ScriptureCategory = string;

export type ReaderLanguageMode = ScriptureDisplayLanguage;

interface SacredGranthReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: ScriptureCategory;
  onSelectMantraAndChant?: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

export const SacredGranthReaderModal: React.FC<SacredGranthReaderModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'epics',
  onSelectMantraAndChant,
  language = 'hi'
}) => {
  const { preferredLanguage, localize } = useAppLanguage();

  // 1. Navigation State
  const [activeCategoryKey, setActiveCategoryKey] = useState<string>('epics');
  const [selectedBookId, setSelectedBookId] = useState<string>('gita_complete');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);
  const resumeNumber = useRef<{book:string; number:number} | null>(null);
  const [isBookListOpen, setIsBookListOpen] = useState<boolean>(false);

  // 2. Reader Mode: Automatically syncs with user's chosen primary language
  const [langMode, setLangMode] = useState<ReaderLanguageMode>(() =>
    getScriptureDisplayLanguageForApp(preferredLanguage, language)
  );

  useEffect(() => {
    setLangMode(getScriptureDisplayLanguageForApp(preferredLanguage, language));
  }, [preferredLanguage, language]);

  // Reader-scoped language flag: follows reader's explicit langMode (defaulting from global language)
  const isHi = langMode !== 'english';
  const formatVerseRange = (range: string) =>
    isHi ? range : range.replace(/श्लोक/g, 'Verses').replace(/मन्त्र/g, 'Mantras');
  const [fontSizeOffset, setFontSizeOffset] = useState<number>(0); // -2 to +6

  // 3. Audio & Bookmark state
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeBookmark, setActiveBookmark] = useState<ScriptureBookmark | null>(null);

  // 4. Long press timer ref
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const mainRef = useRef<HTMLElement | null>(null);

  // 5. E-book Dakshina Modal & Ad-Free Pass State
  const [showEbookDakshinaModal, setShowEbookDakshinaModal] = useState<boolean>(false);
  const [isAdFreePassActive, setIsAdFreePassActive] = useState<boolean>(() => hasActiveAdFreePass());

  const handleToggleAdFreePass = () => {
    if (isAdFreePassActive) {
      setIsAdFreePassActive(false);
      revokeAdFreePass();
      showToast(isHi ? 'विज्ञापन मोड पुनः सक्रिय' : 'Ad mode re-enabled');
      return;
    }

    admobService.showRewardedAd(
      () => {
        setIsAdFreePassActive(true);
        grantTemporaryAdFreePass();
        showToast(isHi ? '✨ 24 घंटे के लिए विज्ञापन मुक्त पठन सक्रिय हो गया!' : '✨ 24-hour ad-free reading pass activated!');
      },
      {
        requireReward: true,
        onError: () => showToast(isHi ? 'विज्ञापन लोड नहीं हो सका। कृपया इंटरनेट जांचें।' : 'Unable to load ad. Please check your internet connection.')
      }
    );
  };

  // Auto-restore reading position and bookmarks on modal open
  useEffect(() => {
    if (isOpen) {
      let targetBookId = selectedBookId;
      let targetCatKey = activeCategoryKey;

      if (initialCategory) {
        if (initialCategory === 'gita') {
          targetCatKey = 'epics';
          targetBookId = 'gita_complete';
        } else if (initialCategory === 'ramayan') {
          targetCatKey = 'epics';
          targetBookId = 'ramcharitmanas_complete';
        } else if (initialCategory === 'durga') {
          targetCatKey = 'stotras';
          targetBookId = 'durga_saptashati';
        } else if (initialCategory === 'ved') {
          targetCatKey = 'vedas';
          targetBookId = 'rigveda_complete';
        } else if (initialCategory === 'upanishad') {
          targetCatKey = 'upanishads';
          targetBookId = 'isha_upanishad';
        } else {
          targetCatKey = initialCategory;
        }
      } else {
        const lastBm = scriptureBookmarkManager.getLastReadBookmark();
        if (lastBm) {
          targetBookId = lastBm.bookId;
          targetCatKey = lastBm.categoryKey;
        }
      }

      setActiveCategoryKey(targetCatKey);
      setSelectedBookId(targetBookId);

      // Check bookmark for target book and auto-restore chapter & scroll position
      const bm = scriptureBookmarkManager.getBookmark(targetBookId);
      setActiveBookmark(bm);

      if (bm) {
        resumeNumber.current = bm.chapterNumber ? { book: bm.bookId, number: bm.chapterNumber } : null;
      setSelectedChapterIndex(bm.chapterIndex);
        setTimeout(() => {
          const key = `section-${bm.sectionIndex}`;
          const el = sectionRefs.current[key];
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            showToast(
              isHi
                ? `📖 पिछले पठन विराम (${bm.verseRange}) से स्वतः पुनः आरंभ किया गया`
                : `📖 Resumed at ${bm.verseRange}`
            );
          }
        }, 550);
      }
    }
  }, [isOpen, initialCategory]);

  // When selectedBookId changes, restore its specific bookmark if it exists
  useEffect(() => {
    const bm = scriptureBookmarkManager.getBookmark(selectedBookId);
    setActiveBookmark(bm);
    if (bm) {
      resumeNumber.current = bm.chapterNumber ? { book: bm.bookId, number: bm.chapterNumber } : null;
      setSelectedChapterIndex(bm.chapterIndex);
      setTimeout(() => {
        const key = `section-${bm.sectionIndex}`;
        const el = sectionRefs.current[key];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 400);
    }
  }, [selectedBookId]);

  // Stop audio on change
  useEffect(() => {
    return () => {
      ttsEngine.stop();
      setIsPlayingAudio(false);
    };
  }, [selectedBookId, selectedChapterIndex]);

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const [catalog, setCatalog] = useState(getCachedManifest);
  const [translationRevision, setTranslationRevision] = useState(0);
  const [checkingBooks, setCheckingBooks] = useState(false);
  useEffect(() => {
    if (!isOpen || !catalog?.translationIndexSha256) return;
    let alive = true;
    syncTranslationIndex(catalog.translationIndexSha256).then(changed => {
      if (changed && alive) setTranslationRevision(n => n + 1);
    });
    return () => { alive = false; };
  }, [isOpen, catalog]);
  const checkBooks = async () => {
    if (checkingBooks) return;
    setCheckingBooks(true);
    try {
      const next = await refreshManifestIfStale(true);
      if (next) setCatalog(next);
      setCloudRetryTick(n => n + 1);
      showToast(next && next !== catalog
        ? (isHi ? 'ग्रंथ सूची फिर से लोड हुई' : 'Catalog reloaded')
        : (isHi ? 'उपलब्ध सूची दिखाई जा रही है' : 'Showing available catalog'));
    } finally { setCheckingBooks(false); }
  };
  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    loadBundledCatalog().then(next => { if (alive && next) setCatalog(prev => prev || next); });
    const sync = () => {
      if (!document.hidden && navigator.onLine) refreshManifestIfStale().then(next => {
        if (alive && next) setCatalog(next);
      });
    };
    sync();
    const timer = window.setInterval(sync, 6 * 60 * 60 * 1000);
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [isOpen]);
  const categories = useMemo(() => {
    const extra: ScriptureBook[] = (catalog?.books || [])
      .filter(b => !getScriptureBookById(b.contentId) && b.chapters.some(c => c.status === 'available'))
      .map(b => ({
        id: b.contentId, titleHi: b.title, titleEn: b.title, categoryKey: 'library_updates',
        descriptionHi: '', descriptionEn: '', icon: '📖', badge: 'ग्रंथ',
        chapters: b.chapters.filter(c => c.status === 'available').map(c => ({
          chapterIndex: c.chapterNum, chapterTitleHi: 'अध्याय ' + c.chapterNum,
          chapterTitleEn: 'Chapter ' + c.chapterNum, totalVersesText: '', sections: []
        }))
      }));
    return extra.length ? [...SCRIPTURE_CANON_CATEGORIES, { key:'library_updates',
      nameHi:'अतिरिक्त ग्रंथ', nameEn:'Additional books', icon:'📚', books:extra,
      descriptionHi:'', descriptionEn:'' }] : SCRIPTURE_CANON_CATEGORIES;
  }, [catalog]);

  // Resolve current active category
  const currentCategory = useMemo(() => {
    return (
      categories.find((c) => c.key === activeCategoryKey) ||
      SCRIPTURE_CANON_CATEGORIES[4] // default to Epics
    );
  }, [activeCategoryKey, categories]);

  // Resolve current active book
  const currentBook: ScriptureBook = useMemo(() => {
    const fromCat = currentCategory.books.find((b) => b.id === selectedBookId);
    if (fromCat) return fromCat;
    const globalBook = getScriptureBookById(selectedBookId);
    if (globalBook) return globalBook;
    return currentCategory.books[0] || SCRIPTURE_CANON_CATEGORIES[4].books[0];
  }, [currentCategory, selectedBookId]);

  // Register into App.tsx's single ordered hardware Back dispatcher so first Back closes ONLY the book list
  useEffect(() => {
    if (!isBookListOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsBookListOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    const win = window as unknown as { __aasthaGranthCloseBookList?: (() => boolean) | null };
    win.__aasthaGranthCloseBookList = () => {
      setIsBookListOpen(false);
      return true;
    };
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      if (win.__aasthaGranthCloseBookList) {
        win.__aasthaGranthCloseBookList = null;
      }
    };
  }, [isBookListOpen]);

  const cloudChapterNums = useMemo(() => catalog?.books.find(b => b.contentId === currentBook.id)
    ?.chapters.filter(c => c.status === 'available').map(c => c.chapterNum), [catalog, currentBook.id]);

  // Resolve current chapters
  const availableChapters: ScriptureChapter[] = useMemo(() => {
    const resolveBaseChapters = (): ScriptureChapter[] => {
      if (currentBook.chapters && currentBook.chapters.length > 0) {
        return currentBook.chapters;
      }
      if (currentBook.id === 'gita_complete') {
      return GITA_COMPLETE_MANTRAS.map((m, idx) => ({
        chapterIndex: idx + 1,
        chapterTitleHi: m.name,
        chapterTitleEn: `Chapter ${idx + 1}`,
        totalVersesText: 'सम्पूर्ण श्लोक',
        sections: [
          {
            sectionIndex: 1,
            verseRange: 'श्लोक 1 - 12',
            sectionTitleHi: 'प्रथम खण्ड: आरम्भिक श्लोक',
            sectionTitleEn: 'Section 1: Initial Verses',
            tattvaBodhaHi: 'भगवान श्रीकृष्ण का अर्जुन को दिव्य बोध।',
            tattvaBodhaEn: 'The divine wisdom of Sri Krishna.',
            verses: (m.text || '').split(/\n\s*\n/).slice(0, 12).map((txt, vIdx) => ({
              shlokaNum: vIdx + 1,
              sanskrit: txt,
              hindi: m.meaning || '',
              english: 'Divine philosophical counsel of Sri Krishna.'
            }))
          }
        ]
      }));
    }

    if (currentBook.id === 'ramcharitmanas_complete') {
      return RAMAYAN_SEVEN_KAANDS.map((k, idx) => ({
        chapterIndex: idx + 1,
        chapterTitleHi: k.nameHi,
        chapterTitleEn: k.nameEn,
        totalVersesText: 'सम्पूर्ण दोहा व चौपाई',
        sections: (k.sections || []).map((sec, sIdx) => ({
          sectionIndex: sIdx + 1,
          verseRange: `प्रसंग ${sIdx + 1}`,
          sectionTitleHi: sec.title || `खण्ड ${sIdx + 1}`,
          sectionTitleEn: `Section ${sIdx + 1}`,
          tattvaBodhaHi: 'मर्यादा पुरुषोत्तम भगवान श्री राम का पावन चरित्र।',
          tattvaBodhaEn: 'Divine virtues and pastimes of Sri Rama.',
          verses: [
            {
              shlokaNum: sIdx + 1,
              sanskrit: sec.sanskrit,
              hindi: sec.hindiMeaning,
              english: sec.englishMeaning || ''
            }
          ]
        }))
      }));
    }

    // Support legacy/missing-canon books that store `sections` directly
    const legacySections = (currentBook as any).sections;
    if (Array.isArray(legacySections) && legacySections.length > 0) {
      const mappedChapters: ScriptureChapter[] = [];
      legacySections.forEach((sec: any, sIdx: number) => {
        if (Array.isArray(sec.chapters) && sec.chapters.length > 0) {
          sec.chapters.forEach((ch: any, cIdx: number) => {
            mappedChapters.push({
              chapterIndex: mappedChapters.length + 1,
              chapterTitleHi: ch.titleHi || sec.titleHi || currentBook.titleHi,
              chapterTitleEn: ch.titleEn || sec.titleEn || currentBook.titleEn,
              totalVersesText: currentBook.totalVersesEstimate || 'पावन पाठ',
              sections: [
                {
                  sectionIndex: cIdx + 1,
                  verseRange: `खण्ड ${sIdx + 1}.${cIdx + 1}`,
                  sectionTitleHi: ch.titleHi || sec.titleHi || currentBook.titleHi,
                  sectionTitleEn: ch.titleEn || sec.titleEn || currentBook.titleEn,
                  tattvaBodhaHi: currentBook.descriptionHi,
                  tattvaBodhaEn: currentBook.descriptionEn,
                  verses: (ch.verses || []).map((v: any, vIdx: number) => ({
                    shlokaNum: v.verseNumber || vIdx + 1,
                    sanskrit: v.sanskrit || '',
                    hindi: v.hindi || currentBook.descriptionHi,
                    english: v.english || currentBook.descriptionEn
                  }))
                }
              ]
            });
          });
        }
      });
      if (mappedChapters.length > 0) return mappedChapters;
    }

    // Generic default single chapter
      return [
        {
          chapterIndex: 1,
          chapterTitleHi: currentBook.titleHi,
          chapterTitleEn: currentBook.titleEn,
          totalVersesText: currentBook.totalVersesEstimate || 'पावन पाठ',
          sections: [
            {
              sectionIndex: 1,
              verseRange: 'खण्ड 1 (सम्पूर्ण सार)',
              sectionTitleHi: 'प्रथम खण्ड: मूल पाठ व व्याख्या',
              sectionTitleEn: 'Section 1: Sacred Text & Exposition',
              tattvaBodhaHi: currentBook.descriptionHi,
              tattvaBodhaEn: currentBook.descriptionEn,
              verses: [
                {
                  shlokaNum: 1,
                  sanskrit: currentBook.descriptionHi,
                  hindi: currentBook.descriptionHi,
                  english: currentBook.descriptionEn
                }
              ]
            }
          ]
        }
      ];
    };
    const finalBase = resolveBaseChapters();
    if (cloudChapterNums?.length) {
      const numbers = Array.from(new Set([...finalBase.map(c => c.chapterIndex), ...cloudChapterNums])).sort((a,b) => a-b);
      return numbers.map((chNum) => {
        const existing = finalBase.find((c) => c.chapterIndex === chNum);
        if (existing) return existing;
        const isVedaMandal = currentBook.id === 'rigveda_complete';
        return {
          chapterIndex: chNum,
          chapterTitleHi: isVedaMandal ? `मण्डल ${chNum}` : `अध्याय / खण्ड ${chNum}`,
          chapterTitleEn: isVedaMandal ? `Mandala ${chNum}` : `Chapter ${chNum}`,
          totalVersesText: 'पावन ग्रंथ पाठ',
          sections: []
        };
      });
    }
    return finalBase;
  }, [currentBook, cloudChapterNums]);

  // Active Chapter
  const lastReading = React.useRef<{book:string; index:number; number:number; chapters:ScriptureChapter[]} | null>(null);
  const last = lastReading.current;
  const keepNumber = last?.book === currentBook.id && last.index === selectedChapterIndex &&
    last.chapters !== availableChapters ? last.number : undefined;
  const requestedNumber = resumeNumber.current?.book === currentBook.id ? resumeNumber.current.number : keepNumber;
  const matchedIndex = requestedNumber == null ? -1 : availableChapters.findIndex(c => c.chapterIndex === requestedNumber);
  const bookmarkIndex = activeBookmark?.chapterNumber
    ? availableChapters.findIndex(c => c.chapterIndex === activeBookmark.chapterNumber)
    : activeBookmark?.chapterIndex ?? -1;
  const safeChapterIndex = matchedIndex >= 0 ? matchedIndex : Math.min(
    selectedChapterIndex,
    Math.max(0, availableChapters.length - 1)
  );

  const [loadedChapter, setLoadedChapter] = useState<ScriptureChapter | null>(null);
  const [isLoadingCloudChapter, setIsLoadingCloudChapter] = useState<boolean>(false);
  const [cloudLoadError, setCloudLoadError] = useState<boolean>(false);
  React.useLayoutEffect(() => {
    const chapter = availableChapters[safeChapterIndex];
    if (chapter) lastReading.current = {book:currentBook.id, index:safeChapterIndex, number:chapter.chapterIndex, chapters:availableChapters};
    if (matchedIndex >= 0) resumeNumber.current = null;
    if (matchedIndex >= 0 && matchedIndex !== selectedChapterIndex) setSelectedChapterIndex(matchedIndex);
  }, [currentBook.id, availableChapters, safeChapterIndex, selectedChapterIndex, matchedIndex]);
  const [cloudRetryTick, setCloudRetryTick] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;
    const bundledFallback = availableChapters[safeChapterIndex];
    const targetChapterNum = bundledFallback?.chapterIndex || (safeChapterIndex + 1);
    setCloudLoadError(false);

    // 1. Check if already cached (On-Demand only: no automatic background preloading)
    const cached = cloudScriptureLoader.getCachedChapter(currentBook.id, targetChapterNum);
    if (cached) {
      setLoadedChapter(cached);
    } else if (bundledFallback && bundledFallback.sections && bundledFallback.sections.length > 0) {
      setLoadedChapter(bundledFallback);
    } else {
      setLoadedChapter(null);
    }

    // 3. Cloud / Local asset fetch on user demand only
    setIsLoadingCloudChapter(!cached);
    cloudScriptureLoader
      .loadChapter(currentBook.id, targetChapterNum, bundledFallback)
      .then((data) => {
        if (!isCancelled) {
          setLoadedChapter(data);
          setCloudLoadError(false);
          setIsLoadingCloudChapter(false);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setIsLoadingCloudChapter(false);
          if (cached) { setLoadedChapter(cached); return; }
          if (bundledFallback && bundledFallback.sections && bundledFallback.sections.length > 0) {
            setLoadedChapter(bundledFallback);
          } else {
            setCloudLoadError(true);
            console.warn('Cloud chapter load failed:', err);
            showToast(isHi ? 'यह अध्याय लोड नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।' : 'Unable to load this chapter. Please check your internet connection and try again.');
          }
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [currentBook.id, safeChapterIndex, availableChapters, cloudRetryTick, catalog, isOpen]);

  const currentChapter = loadedChapter || availableChapters[safeChapterIndex] || availableChapters[0];

  // Explicitly map ALL 16 ReaderLanguageMode values (never silently leak global preferredLanguage)
  const resolveTranslationTargetLang = (mode: ReaderLanguageMode): typeof preferredLanguage =>
    APP_LANGUAGES_META.find((m) => m.scriptureMode === mode)?.id || preferredLanguage;

  const readerLang = resolveTranslationTargetLang(langMode);
  const chapterId = 'chapter_' + (availableChapters[safeChapterIndex]?.chapterIndex || safeChapterIndex + 1);
  const translationKey = [currentBook.id, chapterId, readerLang, translationRevision].join(':');
  const [translation, setTranslation] = useState<{
    key: string; chapter: typeof currentChapter; records: Map<ScriptureVerseUnit, StaticChapterTranslationRecord>;
  } | null>(null);
  const staticReady = translation?.key === translationKey && translation.chapter === currentChapter;
  useEffect(() => {
    if (!isOpen || !currentChapter || langMode === 'sanskrit') return;
    let cancelled = false;
    const records = new Map<ScriptureVerseUnit, StaticChapterTranslationRecord>();
    const finish = () => {
      if (!cancelled) setTranslation({ key: translationKey, chapter: currentChapter, records });
    };
    loadStaticChapterTranslation(currentBook.id, chapterId, readerLang).then(async file => {
      if (cancelled || !file?.verifiedSha256) return;
      const byId = new Map(file.records.map(r => [String(r.verseId), r]));
      const verses = currentChapter.sections.flatMap(section => section.verses);
      for (let offset = 0; !cancelled && offset < verses.length; offset += 32) {
        await Promise.all(verses.slice(offset, offset + 32).map(async (verse,i) => {
          const source = verse.sanskrit?.trim();
          if (!source) return;
          const raw = verse as ScriptureVerseUnit & { id?: string; verseNum?: number };
          const ids = [raw.id, raw.verseNum, offset + i + 1, verse.shlokaNum];
          const digest = await computeSha256Hex(source);
          const record = ids.map(id => byId.get(String(id))).find(r => r?.sourceHash === digest);
          if (record?.translatedMeaning) records.set(verse, record);
        }));
      }
    }).catch(() => records.clear()).finally(finish);
    return () => { cancelled = true; };
  }, [isOpen, currentChapter, currentBook.id, chapterId, readerLang, langMode, translationKey]);

  const buildVerseTranslationCacheKey = (
    bookId: string,
    chapterIdx: number,
    shlokaNum: number | string,
    sourceLang: string,
    targetLang: string,
    sourceText: string
  ): string => {
    let h = 5381;
    const s = sourceText || '';
    for (let i = 0; i < s.length; i += 1) {
      h = (h * 33) ^ s.charCodeAt(i);
    }
    const srcHash = (h >>> 0).toString(36);
    return `${bookId}_${chapterIdx}_${shlokaNum}_${sourceLang}_${targetLang}_${srcHash}_v2`;
  };

  // Live On-Demand Translator for Indic/English languages + Sanskrit-only Hindi verses
  const [liveTranslatedMap, setLiveTranslatedMap] = useState<Record<string, string>>({});
  const [translationBatchLimit, setTranslationBatchLimit] = useState<number>(24);

  useEffect(() => {
    setTranslationBatchLimit(24);
  }, [currentBook.id, safeChapterIndex, langMode]);

  useEffect(() => {
    if (!isOpen || !currentChapter) return;
    if (langMode === 'sanskrit') {
      return;
    }
    if (!staticReady) return;
    const targetLang = resolveTranslationTargetLang(langMode);
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    let cancelled = false;
    const allVerses = (currentChapter.sections || []).flatMap((s) => s.verses || []);
    const toTranslate = allVerses.slice(0, translationBatchLimit).filter((v) => {
      if (translation?.records.has(v)) return false;
      const hasRealHindi = Boolean(v.hindi && v.hindi.trim() && v.hindi.trim() !== (v.sanskrit || '').trim());
      if (langMode === 'hindi') {
        // Only translate genuinely Sanskrit-only verses into Hindi
        return !hasRealHindi && Boolean(v.sanskrit && v.sanskrit.trim());
      }
      if (targetLang === 'hi') {
        return !hasRealHindi && Boolean(v.sanskrit && v.sanskrit.trim());
      }
      const src = hasRealHindi ? v.hindi : v.sanskrit;
      if (!src) return false;
      if (langMode === 'english' && v.english && !/^(Rigveda Mandala|Atharvaveda Kanda|Yajurveda Adhyaya|Samaveda Mantra|Mahabharata \d+\.)/.test(v.english)) {
        return false;
      }
      return true;
    });
    (async () => {
      const CHUNK_SIZE = 4;
      for (let i = 0; i < toTranslate.length; i += CHUNK_SIZE) {
        if (cancelled) break;
        const batch = toTranslate.slice(i, i + CHUNK_SIZE);
        const batchUpdates: Record<string, string> = {};
        const settled = await Promise.allSettled(
          batch.map(async (v) => {
            const hasRealHindi = Boolean(v.hindi && v.hindi.trim() && v.hindi.trim() !== (v.sanskrit || '').trim());
            const sourceLang = hasRealHindi ? 'hi' : /^[A-Za-z]/.test(v.sanskrit || '') ? 'en' : 'sa';
            const src = hasRealHindi ? v.hindi : v.sanskrit;
            const key = buildVerseTranslationCacheKey(currentBook.id, safeChapterIndex, v.shlokaNum, sourceLang, targetLang, src);
            const cached = getCachedTranslation(src, targetLang, sourceLang);
            if (cached) return { key, val: cached };
            if (isOffline || (typeof navigator !== 'undefined' && !navigator.onLine)) return null;
            await translateTextOnDemand(src, targetLang, undefined, sourceLang);
            // Only a successful translation enters the cache, never the transliteration fallback.
            const translated = getCachedTranslation(src, targetLang, sourceLang);
            return translated ? { key, val: translated } : null;
          })
        );
        for (const r of settled) {
          if (r.status === 'fulfilled' && r.value) {
            batchUpdates[r.value.key] = r.value.val;
          }
        }
        if (!cancelled && Object.keys(batchUpdates).length > 0) {
          setLiveTranslatedMap((prev) => ({ ...prev, ...batchUpdates }));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentBook.id, safeChapterIndex, currentChapter, langMode, preferredLanguage, translationBatchLimit, staticReady, translation]);

  // Trigger non-intrusive frequency-capped Interstitial when user switches chapters
  useEffect(() => {
    if (isOpen && safeChapterIndex > 0) {
      admobService.showInterstitialIfEligible();
    }
  }, [isOpen, safeChapterIndex]);

  // Set Bookmark Handler: moves bookmark to this section/shloka
  const handleSetBookmark = (
    sectionIndex: number,
    verseRange: string,
    shlokaNum?: number
  ) => {
    // Haptic vibration
    if ('vibrate' in navigator) {
      navigator.vibrate([40, 60, 40]);
    }

    const totalSecs = currentChapter.sections.length || 1;
    const calcPercentage = Math.round(((sectionIndex + 1) / totalSecs) * 100);

    const saved = scriptureBookmarkManager.saveBookmark({
      bookId: currentBook.id,
      bookTitle: currentBook.titleHi,
      categoryKey: activeCategoryKey,
      chapterIndex: safeChapterIndex,
      chapterNumber: availableChapters[safeChapterIndex]?.chapterIndex,
      chapterTitle: currentChapter.chapterTitleHi,
      sectionIndex,
      verseRange,
      shlokaNum,
      percentage: Math.min(100, Math.max(1, calcPercentage))
    });

    setActiveBookmark(saved);
    showToast(
      isHi
        ? `📌 पठन विराम सुरक्षित! अगली बार यहीं (${verseRange}) से खुलेंगे।`
        : `📌 Reading bookmark set at ${verseRange}!`
    );
  };

  // Resume Reading: Scrolls directly to the bookmarked section
  const handleResumeBookmark = () => {
    if (!activeBookmark) return;

    // If bookmark is in a different chapter, switch chapter first
    if (bookmarkIndex < 0) return;
    if (bookmarkIndex !== safeChapterIndex) {
      setSelectedChapterIndex(bookmarkIndex);
    }

    setTimeout(() => {
      const key = `section-${activeBookmark.sectionIndex}`;
      const el = sectionRefs.current[key];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(
          isHi
            ? `📖 पठन विराम पर पहुंचे: ${activeBookmark.verseRange}`
            : `📖 Resumed at ${activeBookmark.verseRange}`
        );
      }
    }, 250);
  };

  // Long press handlers for individual shloka cards
  const handleTouchStartLongPress = (
    sectionIndex: number,
    verseRange: string,
    shlokaNum: number
  ) => {
    longPressTimerRef.current = setTimeout(() => {
      handleSetBookmark(
        sectionIndex,
        `${verseRange} • ${isHi ? 'श्लोक' : 'Verse'} ${shlokaNum}`,
        shlokaNum
      );
    }, 550);
  };

  const handleTouchEndLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const verseDisplay = (verse: ScriptureVerseUnit) => {
    const source = verse.sanskrit || '';
    if (langMode === 'sanskrit') {
      const latin = /[A-Za-z]/.test(source) && !/[\u0900-\u097f]/.test(source);
      return { text: source, label: latin ? 'स्रोत में संस्कृत उपलब्ध नहीं • Source text in Latin script' : '', pending: latin };
    }
    const hindi = readableMeaning(verse.hindi, 'hi', source);
    const staticRec = staticReady ? translation?.records.get(verse) : undefined;
    const saved = readableMeaning(staticRec?.translatedMeaning, readerLang, source);
    if (saved) return { text: saved, label: staticRec?.reviewState === 'HUMAN_REVIEWED'
      ? (isHi ? 'समीक्षित अनुवाद' : 'Reviewed translation')
      : (isHi ? 'स्रोत आधारित • समीक्षा शेष' : 'Source based • Review pending'), pending:false };
    const embedded = readerLang === 'hi' ? hindi : readerLang === 'en' ? readableMeaning(verse.english, 'en', source) : '';
    if (embedded) return { text:embedded, label:isHi?'संकलित अर्थ • समीक्षा शेष':'Collected meaning • Review pending', pending:false };
    if (readerLang === 'en' && /^[A-Za-z]/.test(source)) return {text:source,label:'English source • Review pending',pending:false};
    const input = hindi ? verse.hindi : source;
    const key = buildVerseTranslationCacheKey(currentBook.id, safeChapterIndex, verse.shlokaNum, hindi ? 'hi' : /^[A-Za-z]/.test(source) ? 'en' : 'sa', readerLang, input || '');
    const live = readableMeaning(liveTranslatedMap[key], readerLang, input || '');
    if (live) return { text:live, label:isHi?'मशीन अनुवाद • अप्रमाणित':'Machine translation • Unverified', pending:false };
    return {text:source, label:isHi?'अनुवाद उपलब्ध नहीं • मूल पाठ':'Translation unavailable • Original text', pending:true};
  };

  // Audio Chant Handler for current chapter
  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      ttsEngine.stop();
      setIsPlayingAudio(false);
    } else {
      ttsEngine.stop();
      setIsPlayingAudio(true);

      const rows = currentChapter.sections.flatMap(section => section.verses.map(verseDisplay));
      if (!rows.length || rows.some(r => r.pending || !r.text.trim())) {
        setIsPlayingAudio(false);
        showToast(isHi ? 'इस भाषा का पूरा पाठ उपलब्ध नहीं है। मूल पाठ चुनें।' : 'Incomplete translation. Select the original text.');
        return;
      }
      const textToChant = rows.map(row => row.text).join('\n\n');
      ttsEngine.speakMantra(textToChant, {
        rate: langMode === 'sanskrit' ? 0.82 : 0.88,
        volume: 1,
        isShlokaChant: langMode === 'sanskrit',
        lang: readerLang,
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
        onError: () => { setIsPlayingAudio(false); showToast(isHi ? 'इस भाषा की ऑफलाइन आवाज़ उपलब्ध नहीं है।' : 'Offline voice unavailable.'); }
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#FFFDF9] flex flex-col pb-[env(safe-area-inset-bottom,0px)] text-amber-950 select-none animate-fadeIn"
    >
      
      {/* 1. TOP ROYAL BAR */}
      <header className="bg-gradient-to-r from-orange-900 via-amber-800 to-orange-950 text-white shadow-md sticky top-0 z-30 px-3 py-2.5 pt-[calc(0.625rem+env(safe-area-inset-top,0px))] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (isBookListOpen) {
                setIsBookListOpen(false);
                return;
              }
              ttsEngine.stop();
              setIsPlayingAudio(false);
              onClose();
            }}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-amber-100 transition-all shrink-0"
            title={isHi ? 'वापस जाएं' : 'Back'}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-base">{currentBook.icon}</span>
            <h1 className="text-sm sm:text-base font-black text-amber-100 leading-snug line-clamp-1 py-0.5">
              {isHi ? localize(currentBook.titleHi, currentBook.titleEn) : (currentBook.titleEn || currentBook.titleHi)}
            </h1>
          </div>
          <p className="text-xs text-amber-200/90 leading-snug line-clamp-1 pb-0.5">
            {isHi ? localize(currentChapter.chapterTitleHi, currentChapter.chapterTitleEn) : (currentChapter.chapterTitleEn || currentChapter.chapterTitleHi)}
          </p>
          </div>
        </div>

        {/* Action Controls: Audio, Font Zoom, Bookmark Indicator */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Audio Chanting Button */}
          <button
            type="button"
            onClick={handleToggleAudio}
            className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-bold active:scale-95 ${
              isPlayingAudio
                ? 'bg-amber-400 text-slate-950 border-amber-300 animate-pulse'
                : 'bg-white/15 text-amber-100 border-white/20 hover:bg-white/25'
            }`}
            title={isPlayingAudio ? (isHi ? 'ऑडियो रोकें' : 'Stop audio') : (isHi ? 'पाठ सुनें' : 'Listen')}
          >
            {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isPlayingAudio ? (isHi ? 'रोकें' : 'Stop') : (isHi ? 'सुनें' : 'Listen')}</span>
          </button>

          {/* Font Resize Buttons */}
          <div className="flex items-center bg-black/25 rounded-xl px-1.5 py-0.5 border border-amber-300/30">
            <button
              type="button"
              onClick={() => setFontSizeOffset((prev) => Math.max(-2, prev - 1))}
              disabled={fontSizeOffset <= -2}
              className="px-1.5 py-1 text-xs font-black text-amber-200 hover:text-white disabled:opacity-30 active:scale-95"
              title="A-"
            >
              A-
            </button>
            <span className="text-xs text-amber-300/60 px-0.5">•</span>
            <button
              type="button"
              onClick={() => setFontSizeOffset((prev) => Math.min(6, prev + 1))}
              disabled={fontSizeOffset >= 6}
              className="px-1.5 py-1 text-xs font-black text-amber-200 hover:text-white disabled:opacity-30 active:scale-95"
              title="A+"
            >
              A+
            </button>
          </div>

          {/* Ebook PDF Download Button */}
          <button
            type="button"
            onClick={() => setShowEbookDakshinaModal(true)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs shadow-md border border-amber-300 hover:brightness-105 active:scale-95 transition-all flex items-center gap-1"
            title={isHi ? 'सम्पूर्ण ई-बुक PDF डाउनलोड करें (₹11 दक्षिणा)' : 'Download Complete E-Book PDF (₹11 Dakshina)'}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isHi ? 'ई-बुक (₹11)' : 'E-Book (₹11)'}</span>
          </button>

          {/* Ad-Free Reading Toggle */}
          <button
            type="button"
            onClick={handleToggleAdFreePass}
            className={`p-1.5 sm:px-2 sm:py-1.5 rounded-xl border text-xs font-black transition-all flex items-center gap-1 active:scale-95 ${
              isAdFreePassActive
                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                : 'bg-white/10 text-amber-200 border-white/20 hover:bg-white/20'
            }`}
            title={isAdFreePassActive ? (isHi ? 'विज्ञापन मुक्त सक्रिय' : 'Ad-free reading active') : (isHi ? 'विज्ञापन मुक्त पठन सक्रिय करें' : 'Enable ad-free reading')}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{isAdFreePassActive ? 'Ad-Free' : 'Ad-Free'}</span>
          </button>
        </div>
      </header>

      {/* 2 & 3. CATEGORY TABS & VERTICAL BOOK LIST SELECTOR (BRIGHT SATVIK SAFFRON-CREAM) */}
      <div className="bg-[#FFF7ED] border-b border-orange-200 px-3 py-2 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsBookListOpen((prev) => !prev)}
            className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-orange-300/80 text-[#7C2D12] text-xs font-extrabold hover:bg-orange-50 active:scale-[0.99] transition-colors cursor-pointer"
            aria-expanded={isBookListOpen}
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <BookOpen className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              <span className="truncate">
                {currentBook.icon} {isHi ? currentBook.titleHi : (currentBook.titleEn || currentBook.titleHi)}
              </span>
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-orange-100 text-[#9A3412] border border-orange-200 shrink-0">
              {isBookListOpen
                ? (isHi ? 'बंद करें ▲' : 'Hide ▲')
                : (isHi ? `सूची (${currentCategory.books.length}) ▼` : `Books (${currentCategory.books.length}) ▼`)}
            </span>
          </button>
        </div>

        {isBookListOpen && (
          <div className="bg-white border border-orange-200 rounded-2xl p-2 space-y-2 shadow-md animate-fadeIn">
            <button type="button" disabled={checkingBooks} onClick={checkBooks}
              className="w-full min-h-[44px] bg-orange-50 text-orange-900 text-sm font-bold rounded-xl">
              {checkingBooks ? (isHi ? 'जाँच जारी है…' : 'Checking…') :
                (isHi ? '↻ नए ग्रंथ और अध्याय जाँचें' : '↻ Check for new books and chapters')}
            </button>
            {/* Category Filter Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {categories.map((cat) => {
                const isCatActive = cat.key === activeCategoryKey;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setActiveCategoryKey(cat.key);
                      if (cat.books.length > 0 && !cat.books.some((b) => b.id === selectedBookId)) {
                        setSelectedBookId(cat.books[0].id);
                        setSelectedChapterIndex(0);
                      }
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-bold text-left flex items-center gap-1 border transition-all cursor-pointer min-h-[40px] ${
                      isCatActive
                        ? 'bg-[#C8460C] text-white border-[#9A3412] font-black shadow-sm'
                        : 'bg-orange-50 text-[#431407] border-orange-200 hover:bg-orange-100'
                    }`}
                  >
                    <span className="shrink-0">{cat.icon}</span>
                    <span className="leading-tight break-words">{isHi ? cat.nameHi : (cat.nameEn || cat.nameHi)}</span>
                  </button>
                );
              })}
            </div>

            {/* Vertical Book List */}
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5 border-t border-orange-200 pt-2">
              {currentCategory.books.map((book) => {
                const isSelected = book.id === selectedBookId;
                const hasBm = scriptureBookmarkManager.getBookmark(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => {
                      setSelectedBookId(book.id);
                      setSelectedChapterIndex(0);
                      setIsBookListOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 border transition-all cursor-pointer min-h-[44px] ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white border-[#9A3412] font-black shadow-sm'
                        : 'bg-[#FFFBF5] text-[#2A120A] border-orange-200 hover:bg-orange-50 font-bold'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0">{book.icon}</span>
                      <span className="text-xs leading-snug break-words">
                        {isHi ? book.titleHi : (book.titleEn || book.titleHi)}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0 text-[10px]">
                      {hasBm && <span>🔖</span>}
                      {isSelected && <span className="px-1.5 py-0.5 rounded bg-black/20 text-white">{isHi ? 'खुला है' : 'Active'}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. CHAPTER SELECTOR BAR & STRICT LANGUAGE SEPARATOR TOGGLE */}
      <div className="bg-orange-50 border-b border-orange-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        
        {/* Chapter / Adhyay Dropdown */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-orange-950">{isHi ? 'अध्याय/खण्ड:' : 'Chapter:'}</span>
          <select
            value={safeChapterIndex}
            onChange={(e) => { resumeNumber.current = null; setSelectedChapterIndex(Number(e.target.value)); }}
            className="bg-white border border-orange-300 text-orange-950 font-bold text-xs rounded-xl px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs max-w-[200px] truncate"
          >
            {availableChapters.map((ch, idx) => (
              <option key={idx} value={idx}>
                {langMode === 'english'
                  ? ch.chapterTitleEn
                  : langMode === 'bengali'
                  ? devanagariToBengali(ch.chapterTitleHi)
                  : langMode === 'tamil'
                  ? devanagariToTamil(ch.chapterTitleHi)
                  : ch.chapterTitleHi}
              </option>
            ))}
          </select>
        </div>

        {/* 5 STRICT SINGLE-LANGUAGE TABS (ZERO MIXING!): Sanskrit | Hindi | English | Bengali | Tamil */}
        <div
          data-no-translit="true"
          className="flex items-center bg-orange-200/90 rounded-xl p-0.5 border border-orange-300 text-[11px] font-bold overflow-x-auto max-w-full"
        >
          {SCRIPTURE_LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => { ttsEngine.stop(); setIsPlayingAudio(false); setLangMode(opt.key); }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                langMode === opt.key
                  ? 'bg-orange-600 text-white shadow-xs font-black'
                  : 'text-orange-950 hover:bg-white/40'
              }`}
              title={opt.label}
            >
              {opt.icon} {opt.nativeName}
            </button>
          ))}
        </div>

      </div>

      {/* 5. PROMINENT AUTO-RESUME BANNER (If this book has an active bookmark) */}
      {activeBookmark && activeBookmark.bookId === currentBook.id && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 px-4 py-2 flex items-center justify-between shadow-md shrink-0 border-b border-amber-300">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0">📌</span>
            <div className="min-w-0">
              <span className="text-xs uppercase font-black tracking-wider text-slate-900 block">
                {isHi ? 'आपकी पिछली पढ़ाई यहाँ रुकी थी:' : 'Last Reading Checkpoint:'}
              </span>
              <span className="text-xs font-black truncate block">
                {activeBookmark.chapterTitle} • {formatVerseRange(activeBookmark.verseRange)} ({activeBookmark.percentage}% {isHi ? 'पूर्ण' : 'complete'})
              </span>
            </div>
          </div>
          <button
            onClick={handleResumeBookmark}
            className="py-1 px-3 rounded-xl bg-slate-950 text-amber-300 font-black text-xs shadow-md hover:bg-slate-900 active:scale-95 transition-all shrink-0 flex items-center gap-1"
          >
            <span>{isHi ? 'आगे पढ़ें ❯' : 'Resume ❯'}</span>
          </button>
        </div>
      )}

      {/* 6. TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-slate-950 text-amber-300 px-4 py-2 rounded-2xl border border-amber-400/50 shadow-2xl text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 7. SCROLLABLE SCRIPTURE BODY (STRUCTURED IN 10-12 SHLOKA SECTIONS) */}
      <main ref={mainRef} data-no-translit="true" className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-5 scrollbar-thin">
        
        {/* Divine Deity Darshan Murti Banner */}
        <DivineDeityDarshanCard
          deityType={currentBook.id}
          title={isHi ? currentBook.titleHi : (currentBook.titleEn || currentBook.titleHi)}
          subtitle={
            isHi
              ? `${currentBook.categoryNameHi} • ${currentBook.badge}`
              : (currentCategory.nameEn || currentBook.categoryNameHi)
          }
          size="banner"
        />

        {/* Book Header Intro Card */}
        <div className="p-4 rounded-3xl bg-gradient-to-r from-orange-100/90 to-amber-100/80 border-2 border-orange-300/80 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black uppercase tracking-wider text-orange-900 bg-orange-200/90 px-2.5 py-0.5 rounded-full border border-orange-300">
              🚩 {isHi ? currentBook.badge : (currentCategory.nameEn || currentBook.titleEn || currentBook.badge)}
            </span>
            <span className="text-xs font-bold text-orange-950 font-mono">
              {isHi
                ? currentChapter.totalVersesText
                : currentChapter.totalVersesText
                    .replace(/श्लोक\s*सम्पूर्ण/g, 'Verses')
                    .replace(/श्लोक/g, 'Verses')
                    .replace(/मन्त्र/g, 'Mantras')
                    .replace(/अध्याय/g, 'Chapters')}
            </span>
          </div>
          <h2 className="text-lg font-black text-orange-950">
            {langMode === 'english' ? (currentChapter.chapterTitleEn || currentChapter.chapterTitleHi) : currentChapter.chapterTitleHi}
          </h2>
          <p className="text-xs text-orange-900/90 leading-relaxed">
            {langMode === 'english' ? (currentBook.descriptionEn || currentBook.descriptionHi) : currentBook.descriptionHi}
          </p>
          <div className="pt-1 text-[11px] text-amber-900/70 italic">
            💡 {isHi ? 'निर्देश: किसी भी श्लोक पर 0.5 सेकंड तक उंगली दबाकर रखने (Long Press) से वह श्लोक स्वतः मार्क हो जाता है।' : 'Tip: Long press any shloka card to bookmark it instantly.'}
          </div>
        </div>

        {/* 10-12 SHLOKA SECTIONS LIST OR CLOUD LOADER */}
        {isLoadingCloudChapter ? (
          <div className="py-16 px-6 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col items-center justify-center text-center space-y-4 my-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-950/40">
              <RefreshCw className="w-8 h-8 animate-spin text-white" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-black text-amber-950">
                {isHi
                  ? `श्री ${currentBook.titleHi} • अध्याय ${safeChapterIndex + 1} लोड हो रहा है...`
                  : `Loading Chapter ${safeChapterIndex + 1}...`}
              </h3>
              <p className="text-xs text-amber-900/80 max-w-sm">
                {isHi
                  ? 'पावन शास्त्र श्लोक आध्यात्मिक कोष से खुल रहे हैं...'
                  : 'Loading sacred verses from scripture repository...'}
              </p>
            </div>
          </div>
        ) : cloudLoadError || !currentChapter || (currentChapter.sections || []).length === 0 ? (
          <div className="py-12 px-5 rounded-3xl bg-rose-50 border-2 border-rose-200 flex flex-col items-center justify-center text-center space-y-3 my-6">
            <h3 className="text-base font-black text-rose-950">
              {isHi ? 'यह अध्याय अभी लोड नहीं हो सका' : 'Unable to load this chapter'}
            </h3>
            <p className="text-xs text-rose-900/80 max-w-sm">
              {isHi
                ? 'कृपया इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।'
                : 'Please check your internet connection and try again.'}
            </p>
            <button
              type="button"
              onClick={() => setCloudRetryTick((n) => n + 1)}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs shadow-sm flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isHi ? 'पुनः प्रयास करें' : 'Retry'}</span>
            </button>
          </div>
        ) : (
          currentChapter.sections.map((section) => {
          const isSectionBookmarked =
            activeBookmark &&
            activeBookmark.bookId === currentBook.id &&
            bookmarkIndex === safeChapterIndex &&
            activeBookmark.sectionIndex === section.sectionIndex;

          return (
            <React.Fragment key={section.sectionIndex}>
            <div
              ref={(el) => {
                sectionRefs.current[`section-${section.sectionIndex}`] = el;
              }}
              className={`rounded-3xl border-2 transition-all p-4 space-y-4 shadow-sm relative ${
                isSectionBookmarked
                  ? 'bg-amber-50/90 border-amber-500 ring-4 ring-amber-300/50'
                  : 'bg-white border-orange-200/90'
              }`}
            >
              {/* Section Top Header */}
              <div className="flex items-center justify-between pb-2 border-b border-orange-100">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-orange-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                    {section.sectionIndex}
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-orange-950">
                      {langMode === 'english'
                        ? section.sectionTitleEn
                        : langMode === 'bengali'
                        ? devanagariToBengali(section.sectionTitleHi)
                        : langMode === 'tamil'
                        ? devanagariToTamil(section.sectionTitleHi)
                        : section.sectionTitleHi}
                    </h3>
                    <span className="text-[11px] font-bold text-amber-700 font-mono">
                      {formatVerseRange(section.verseRange)}
                    </span>
                  </div>
                </div>

                {/* Bookmark indicator badge */}
                {isSectionBookmarked && (
                  <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isHi ? 'वर्तमान पठन विराम' : 'Bookmarked'}</span>
                  </span>
                )}
              </div>

              {/* Tattva Bodha Essence */}
              {section.tattvaBodhaHi && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200 text-xs text-orange-950 leading-relaxed italic">
                  <span className="font-bold not-italic text-orange-900 block mb-0.5">
                    ✨ {langMode === 'english' ? 'Spiritual Essence:' : langMode === 'bengali' ? 'আধ্যাত্মিক তত্ত্ব বোধ:' : langMode === 'tamil' ? 'ஆன்மீக தத்துவ விளக்கம்:' : 'स्वाध्याय तत्त्व बोध:'}
                  </span>
                  {langMode === 'english'
                    ? (section.tattvaBodhaEn || section.tattvaBodhaHi)
                    : langMode === 'bengali'
                    ? devanagariToBengali(section.tattvaBodhaHi)
                    : langMode === 'tamil'
                    ? devanagariToTamil(section.tattvaBodhaHi)
                    : section.tattvaBodhaHi}
                </div>
              )}

              {/* INDIVIDUAL SHLOKA CARDS */}
              <div className="space-y-3.5">
                {section.verses.map((verse, vIdx) => {
                  const isThisShlokaBookmarked = Boolean(
                    activeBookmark &&
                    activeBookmark.bookId === currentBook.id &&
                    bookmarkIndex === safeChapterIndex &&
                    activeBookmark.sectionIndex === section.sectionIndex &&
                    (activeBookmark.shlokaNum ? activeBookmark.shlokaNum === verse.shlokaNum : vIdx === 0)
                  );

                  return (
                    <React.Fragment key={verse.shlokaNum}>
                      <div className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-orange-200/80 shadow-2xs space-y-2">
                        {/* Clean Verse Number Header */}
                        <div className="flex items-center justify-between text-xs font-mono text-amber-800 font-bold border-b border-orange-100 pb-1">
                          <span className="flex items-center gap-1.5">
                            <span>{isHi ? `॥ श्लोक / पद ${verse.shlokaNum} ॥` : `Verse ${verse.shlokaNum}`}</span>
                          </span>
                          <span
                            data-no-translit="true"
                            className="text-[10px] text-amber-700/80 font-sans font-semibold"
                          >
                            {SCRIPTURE_LANGUAGE_OPTIONS.find((o) => o.key === langMode)?.nativeName || 'हिन्दी'}
                          </span>
                        </div>

                        {/* PURE SINGLE-LANGUAGE VERSE (ZERO MIXING!) */}
                        {(() => {
                          const { text:displayText, label } = verseDisplay(verse);
                          const scriptFontClass = langMode === 'sanskrit' ? 'font-sanskrit text-amber-950 font-bold' : 'text-gray-950 font-medium';
                          return (
                            <div className="pt-0.5">
                              <p
                                className={`${scriptFontClass} leading-relaxed whitespace-pre-line text-left`}
                                style={{ fontSize: `${(langMode === 'sanskrit' ? 16 : 14.5) + fontSizeOffset}px` }}
                              >
                                {displayText}
                              </p>
                              {label && (
                                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                                  {label}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                  </React.Fragment>
                );
              })}
            </div>

              {/* SECTION END CHECKPOINT & LOAD NEXT PAGE BUTTONS */}
              <div className="pt-2 border-t border-orange-200 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => handleSetBookmark(section.sectionIndex, section.verseRange)}
                  className={`flex-1 py-3 px-4 rounded-2xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer ${
                    isSectionBookmarked
                      ? 'bg-emerald-600 text-white shadow-emerald-900/30 ring-2 ring-emerald-400'
                      : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 hover:brightness-105'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  <span>
                    {isSectionBookmarked
                      ? (isHi ? `✅ पठन विराम स्थापित (${section.verseRange})` : `✅ Bookmarked (${formatVerseRange(section.verseRange)})`)
                      : (isHi
                          ? `⏸️ यहाँ विश्राम लें (${section.verseRange})`
                          : `⏸️ Pause Reading Here (${formatVerseRange(section.verseRange)})`)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTranslationBatchLimit((prev) => prev + 24);
                    const nextKey = `section-${section.sectionIndex + 1}`;
                    const nextEl = sectionRefs.current[nextKey];
                    if (nextEl) {
                      nextEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else if (safeChapterIndex < availableChapters.length - 1) {
                      setSelectedChapterIndex(safeChapterIndex + 1);
                      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="flex-1 min-h-[44px] py-3 px-4 rounded-2xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{isHi ? '📖 आगे पढ़ें ❯' : '📖 Continue Reading ❯'}</span>
                </button>
              </div>

            </div>
            </React.Fragment>
          );
        })
        )}

        {/* Single Respectful Inline Native Advanced Ad — strictly at Chapter Completion Footer */}
        {!isAdFreePassActive && (
          <div className="pt-2">
            <AdMobNativeCard language={language} variant="native_advanced" slotName="Scripture Reader Footer" />
          </div>
        )}

        {/* Voluntary Swachha Dakshina Card (Respectful, 100% Free Reading Guaranteed) */}
        <div className="my-4 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 border border-amber-300 p-4 text-center space-y-2.5 shadow-xs">
          <div className="text-sm font-black text-amber-950">
            {isHi ? '🙏 स्वैच्छिक धर्मार्थ दक्षिणा' : '🙏 Voluntary Dharmic Support'}
          </div>
          <p className="text-xs text-stone-700 leading-relaxed max-w-md mx-auto">
            {isHi
              ? 'इस ग्रंथ का पाठ सदा 100% निःशुल्क है। यदि आपको यह ग्रंथ उपयोगी लगा और आप डिजिटल संरक्षण में सहयोग देना चाहें, तो अपनी श्रद्धा से ₹5 से ₹111 अर्पित कर सकते हैं।'
              : 'Reading this scripture is always 100% free. If you wish to support digital preservation, you may offer ₹5 to ₹111 voluntarily.'}
          </p>
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {[5, 11, 21, 51, 111].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setShowEbookDakshinaModal(true)}
                className="min-h-[44px] min-w-[54px] px-3 rounded-xl bg-white hover:bg-orange-100 border border-amber-400 text-amber-950 font-black text-xs shadow-2xs active:scale-95 transition-all"
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Chapter Navigation Footer Controls */}
        <div className="pt-2 pb-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (safeChapterIndex > 0) {
                setSelectedChapterIndex(safeChapterIndex - 1);
                mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            disabled={safeChapterIndex === 0}
            className="flex-1 py-3 px-4 rounded-2xl bg-orange-100 text-orange-950 font-bold text-xs disabled:opacity-40 hover:bg-orange-200 transition-all flex items-center justify-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isHi ? 'पिछला अध्याय' : 'Prev Chapter'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (safeChapterIndex < availableChapters.length - 1) {
                setSelectedChapterIndex(safeChapterIndex + 1);
                mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            disabled={safeChapterIndex >= availableChapters.length - 1}
            className="flex-1 min-h-[44px] py-3 px-4 rounded-2xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs disabled:opacity-40 shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <span>{isHi ? 'अगला अध्याय लोड करें ❯' : 'Next Chapter ❯'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </main>

      {/* E-BOOK DAKSHINA & PDF DOWNLOAD MODAL */}
      {showEbookDakshinaModal && (
        <EbookDakshinaDownloadModal
          isOpen={showEbookDakshinaModal}
          onClose={() => setShowEbookDakshinaModal(false)}
          book={currentBook}
          chapters={availableChapters}
          languageMode={
            langMode === 'sanskrit' ||
            langMode === 'hindi' ||
            langMode === 'english' ||
            langMode === 'bengali' ||
            langMode === 'tamil'
              ? langMode
              : 'hindi'
          }
        />
      )}

    </div>
  );
};
