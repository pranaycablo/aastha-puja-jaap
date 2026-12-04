import React, { createContext, useContext } from 'react';
import { AppLanguageId, LanguageCode } from '../types';
import {
  APP_LANGUAGES_META,
  AppLanguageMeta,
  getAppLanguageMeta,
  localizeText
} from '../utils/indicScriptEngine';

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

export const LanguageProvider: React.FC<{
  language: LanguageCode;
  preferredLanguage?: AppLanguageId;
  onSelectLanguage: (langId: AppLanguageId) => void;
  children: React.ReactNode;
}> = ({ language, preferredLanguage, onSelectLanguage, children }) => {
  const effectivePreferred: AppLanguageId =
    preferredLanguage || (language === 'en' ? 'en' : 'hi');
  const meta = getAppLanguageMeta(effectivePreferred);
  const isEn = effectivePreferred === 'en' || language === 'en';

  const localize = (hiText: string, enText?: string) =>
    localizeText(hiText, enText, effectivePreferred, language);

  return (
    <LanguageContext.Provider
      value={{
        language,
        preferredLanguage: effectivePreferred,
        meta,
        isHi: !isEn,
        isEn,
        localize,
        onSelectLanguage
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useAppLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
