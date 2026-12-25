import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { AppLanguageId, LanguageCode } from '../types';
import {
  APP_LANGUAGES_META,
  AppLanguageMeta,
  getAppLanguageMeta,
  localizeText,
  transliterateDevanagariForAppLang
} from '../utils/indicScriptEngine';
import { getCachedTranslation, translateBatchOnDemand } from '../utils/liveTranslator';

interface LanguageContextValue {
  language: LanguageCode;
  preferredLanguage: AppLanguageId;
  meta: AppLanguageMeta;
  isHi: boolean;
  isEn: boolean;
  localize: (hiText: string, enText?: string) => string;
  onSelectLanguage: (langId: AppLanguageId) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'hi',
  preferredLanguage: 'hi',
  meta: APP_LANGUAGES_META[0],
  isHi: true,
  isEn: false,
  localize: (hiText, enText) => localizeText(hiText, enText, 'hi', 'hi'),
  onSelectLanguage: () => {}
});

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const DEVANAGARI_NATIVE_LANGS = new Set<AppLanguageId>(['hi', 'sa', 'mr', 'ne', 'mai', 'kok']);
const originalNodeTextMap = new WeakMap<Text, string>();
const lastAppliedTextMap = new WeakMap<Text, string>();
const trackedTextNodes = new Set<Text>();

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'NOSCRIPT' || tag === 'SVG') {
    return true;
  }
  return Boolean(el.closest('[data-no-translit="true"], svg'));
}

function getBaseTextForNode(node: Text): string | null {
  const parent = node.parentElement;
  if (!parent || shouldSkipElement(parent)) return null;

  const currentVal = node.nodeValue || '';
  if (!currentVal.trim()) return null;

  let baseText = originalNodeTextMap.get(node);
  if (baseText === undefined) {
    if (!DEVANAGARI_RE.test(currentVal)) return null;
    baseText = currentVal;
    originalNodeTextMap.set(node, baseText);
    trackedTextNodes.add(node);
  } else if (
    DEVANAGARI_RE.test(currentVal) &&
    currentVal !== baseText &&
    currentVal !== lastAppliedTextMap.get(node)
  ) {
    // Only overwrite baseText if React re-rendered fresh Hindi text (never our own regional translation)
    baseText = currentVal;
    originalNodeTextMap.set(node, baseText);
  }
  return baseText;
}

function syncTextNodeInstant(node: Text, targetLang: AppLanguageId, liveQueue: Map<string, Text[]>): void {
  const parent = node.parentElement;
  if (!parent || shouldSkipElement(parent)) return;

  const currentVal = node.nodeValue || '';
  if (!currentVal.trim()) return;

  if (targetLang === 'hi') {
    const orig = originalNodeTextMap.get(node);
    if (orig !== undefined && currentVal !== orig) {
      node.nodeValue = orig;
    }
    return;
  }

  const baseText = getBaseTextForNode(node);
  if (!baseText) return;

  const trimmed = baseText.trim();
  // 1) Check real cached translation first
  const cached = getCachedTranslation(trimmed, targetLang);
  if (cached && cached !== trimmed) {
    const replaced = baseText.replace(trimmed, cached);
    lastAppliedTextMap.set(node, replaced);
    if (node.nodeValue !== replaced) node.nodeValue = replaced;
    return;
  }

  // 2) Queue for real batched online translation (for ALL 14 non-hi/non-en Indian languages!)
  if (targetLang !== 'en' && typeof navigator !== 'undefined' && navigator.onLine) {
    const list = liveQueue.get(trimmed);
    if (list) list.push(node);
    else liveQueue.set(trimmed, [node]);
  }

  // 3) Instant offline script transliteration for non-Devanagari scripts,
  // or reset to baseText for Devanagari-native languages so stale script text never lingers
  if (!DEVANAGARI_NATIVE_LANGS.has(targetLang)) {
    const converted = transliterateDevanagariForAppLang(baseText, targetLang);
    if (converted && converted !== currentVal) {
      lastAppliedTextMap.set(node, converted);
      node.nodeValue = converted;
    }
  } else if (currentVal !== baseText) {
    lastAppliedTextMap.set(node, baseText);
    node.nodeValue = baseText;
  }
}

function walkAndSyncDom(root: Node, targetLang: AppLanguageId, liveQueue: Map<string, Text[]>): void {
  if (root.nodeType === Node.TEXT_NODE) {
    syncTextNodeInstant(root as Text, targetLang, liveQueue);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (shouldSkipElement(el)) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let cur = walker.nextNode();
  while (cur) {
    syncTextNodeInstant(cur as Text, targetLang, liveQueue);
    cur = walker.nextNode();
  }
}

export const LanguageProvider: React.FC<{
  language: LanguageCode;
  preferredLanguage?: AppLanguageId;
  onSelectLanguage: (langId: AppLanguageId) => void;
  children: React.ReactNode;
}> = ({ language, preferredLanguage, onSelectLanguage, children }) => {
  const effectivePreferred: AppLanguageId =
    preferredLanguage || (language === 'en' ? 'en' : 'hi');
  const meta = useMemo(() => getAppLanguageMeta(effectivePreferred), [effectivePreferred]);
  const isEn = effectivePreferred === 'en';

  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    document.documentElement.lang = effectivePreferred;

    // Restore original Hindi text cleanly when switching back to Hindi or English
    if (effectivePreferred === 'hi' || effectivePreferred === 'en') {
      const dummy = new Map<string, Text[]>();
      trackedTextNodes.forEach((node) => {
        if (node.isConnected) {
          syncTextNodeInstant(node, 'hi', dummy);
        } else {
          trackedTextNodes.delete(node);
        }
      });
      return;
    }

    const abortController = new AbortController();
    let rafId: number | null = null;
    let debounceTimer: number | null = null;
    let isFlushing = false;
    const pendingRoots = new Set<Node>();
    const liveQueue = new Map<string, Text[]>();

    const runOnlineBatch = async () => {
      if (abortController.signal.aborted || liveQueue.size === 0) return;
      const entries = Array.from(liveQueue.entries()).slice(0, 80);
      const texts = entries.map(([t]) => t);
      entries.forEach(([t]) => liveQueue.delete(t));

      const translatedMap = await translateBatchOnDemand(
        texts,
        effectivePreferred,
        abortController.signal
      );
      if (abortController.signal.aborted || translatedMap.size === 0) return;

      isFlushing = true;
      try {
        observer.disconnect();
        entries.forEach(([origTrimmed, nodes]) => {
          const tr = translatedMap.get(origTrimmed);
          if (!tr || tr === origTrimmed) return;
          for (const node of nodes) {
            if (!node.isConnected) continue;
            const base = originalNodeTextMap.get(node);
            if (!base || base.trim() !== origTrimmed) continue;
            const replaced = base.replace(origTrimmed, tr);
            lastAppliedTextMap.set(node, replaced);
            node.nodeValue = replaced;
          }
        });
      } finally {
        if (!abortController.signal.aborted) {
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true
          });
        }
        isFlushing = false;
      }

      if (liveQueue.size > 0 && !abortController.signal.aborted) {
        debounceTimer = window.setTimeout(runOnlineBatch, 250);
      }
    };

    const scheduleOnlineBatch = () => {
      if (liveQueue.size === 0 || debounceTimer !== null) return;
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void runOnlineBatch();
      }, 220);
    };

    const flush = () => {
      rafId = null;
      if (isFlushing) return;
      isFlushing = true;
      try {
        observer.disconnect();
        pendingRoots.forEach((n) => {
          if (n.isConnected) walkAndSyncDom(n, effectivePreferred, liveQueue);
        });
        pendingRoots.clear();
        // Prune detached nodes to avoid session memory growth
        if (trackedTextNodes.size > 400) {
          trackedTextNodes.forEach((node) => {
            if (!node.isConnected) trackedTextNodes.delete(node);
          });
        }
      } finally {
        if (!abortController.signal.aborted) {
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true
          });
        }
        isFlushing = false;
      }
      scheduleOnlineBatch();
    };

    // Initial instant pass + queued online real translation pass
    walkAndSyncDom(document.body, effectivePreferred, liveQueue);
    scheduleOnlineBatch();

    const observer = new MutationObserver((mutations) => {
      if (isFlushing) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => pendingRoots.add(n));
        } else if (m.type === 'characterData') {
          pendingRoots.add(m.target);
        }
      }
      if (pendingRoots.size > 0 && rafId === null) {
        rafId = requestAnimationFrame(flush);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => {
      abortController.abort();
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (debounceTimer !== null) clearTimeout(debounceTimer);
    };
  }, [effectivePreferred]);

  const localize = useCallback(
    (hiText: string, enText?: string) =>
      localizeText(hiText, enText, effectivePreferred, language),
    [effectivePreferred, language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      preferredLanguage: effectivePreferred,
      meta,
      isHi: !isEn,
      isEn,
      localize,
      onSelectLanguage
    }),
    [language, effectivePreferred, meta, isEn, localize, onSelectLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useAppLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
