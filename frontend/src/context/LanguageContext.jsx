import React, { createContext, useContext, useState, useEffect } from 'react';
import { te } from '../i18n/te.js';
import { hi } from '../i18n/hi.js';
import { en } from '../i18n/en.js';

const translations = { te, hi, en };

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Telugu is the primary demonstration language
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('bolsetu_language') || 'te';
  });

  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('bolsetu_contrast') === 'high';
  });

  const [largeText, setLargeText] = useState(() => {
    return localStorage.getItem('bolsetu_large_text') === 'true';
  });

  const [audioGuidance, setAudioGuidance] = useState(() => {
    const saved = localStorage.getItem('bolsetu_audio_guidance');
    return saved === null ? true : saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('bolsetu_language', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('bolsetu_contrast', highContrast ? 'high' : 'normal');
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('bolsetu_large_text', largeText ? 'true' : 'false');
    if (largeText) {
      document.body.classList.add('large-text');
    } else {
      document.body.classList.remove('large-text');
    }
  }, [largeText]);

  useEffect(() => {
    localStorage.setItem('bolsetu_audio_guidance', audioGuidance ? 'true' : 'false');
  }, [audioGuidance]);

  const t = (key, fallback = '') => {
    const dict = translations[language] || translations.te;
    const parts = key.split('.');
    let curr = dict;
    for (const p of parts) {
      if (curr && curr[p] !== undefined) {
        curr = curr[p];
      } else {
        if (key.startsWith('categories.')) {
          const rawKey = key.replace('categories.', '');
          return fallback || (dict.categories && dict.categories[rawKey]) || rawKey;
        }
        return fallback || key;
      }
    }
    return curr;
  };

  const getSpeechLangCode = () => {
    switch (language) {
      case 'te': return 'te-IN';
      case 'hi': return 'hi-IN';
      case 'en': return 'en-IN';
      default: return 'te-IN';
    }
  };

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      highContrast,
      setHighContrast,
      largeText,
      setLargeText,
      audioGuidance,
      setAudioGuidance,
      getSpeechLangCode,
      dict: translations[language] || translations.te
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
