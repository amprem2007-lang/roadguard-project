import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

import en from '../locales/en.json';
import hi from '../locales/hi.json';
import ta from '../locales/ta.json';
import te from '../locales/te.json';
import kn from '../locales/kn.json';
import ml from '../locales/ml.json';
import mr from '../locales/mr.json';
import bn from '../locales/bn.json';
import gu from '../locales/gu.json';
import pa from '../locales/pa.json';
import orLocale from '../locales/or.json';
import asLocale from '../locales/as.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', speechLocale: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', speechLocale: 'ml-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speechLocale: 'bn-IN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speechLocale: 'gu-IN' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', speechLocale: 'or-IN' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', speechLocale: 'as-IN' }
];

const translations = {
  en,
  hi,
  ta,
  te,
  kn,
  ml,
  mr,
  bn,
  gu,
  pa,
  or: orLocale,
  as: asLocale
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem('roadguard_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((langCode) => {
    if (translations[langCode]) {
      setLanguageState(langCode);
      try {
        localStorage.setItem('roadguard_lang', langCode);
      } catch (e) {
        console.error('Failed to persist language choice:', e);
      }
    }
  }, []);

  const currentLang = useMemo(() => {
    return SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];
  }, [language]);

  /**
   * Translates key with dot-notation and interpolation params
   * e.g. t('nav.escalatedAlert', { count: 3 })
   */
  const t = useCallback((key, params = {}) => {
    if (!key) return '';

    const keys = key.split('.');
    let current = translations[language] || translations.en;
    let fallback = translations.en;

    let value = current;
    let fallbackVal = fallback;

    for (const k of keys) {
      value = value ? value[k] : undefined;
      fallbackVal = fallbackVal ? fallbackVal[k] : undefined;
      if (current === undefined && fallback === undefined) break;
    }

    let finalStr = value !== undefined ? value : (fallbackVal !== undefined ? fallbackVal : key);

    if (typeof finalStr === 'string' && Object.keys(params).length > 0) {
      for (const [paramKey, paramVal] of Object.entries(params)) {
        finalStr = finalStr.replace(new RegExp(`{{${paramKey}}}`, 'g'), paramVal);
      }
    }

    return finalStr;
  }, [language]);

  const contextValue = useMemo(() => ({
    language,
    setLanguage,
    t,
    languages: SUPPORTED_LANGUAGES,
    currentLang
  }), [language, setLanguage, t, currentLang]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
