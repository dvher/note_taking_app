import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { LANGUAGES, translate } from './translations';

const STORAGE_KEY = 'app.language';

const I18nContext = createContext(null);

// Pick a sensible initial language from the device locale (en/es), default en.
function deviceLanguage() {
  try {
    const locales = getLocales();
    const code = locales && locales[0] && locales[0].languageCode;
    if (code && LANGUAGES.includes(code)) return code;
  } catch (e) {
    // getLocales can throw on some platforms; fall back below.
  }
  return 'en';
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState('en');
  const [loaded, setLoaded] = useState(false);

  // Load a previously chosen language, otherwise use the device locale.
  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      setLangState(stored && LANGUAGES.includes(stored) ? stored : deviceLanguage());
      setLoaded(true);
    })();
  }, []);

  const setLang = useCallback(async (next) => {
    setLangState(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'es' : 'en');
  }, [lang, setLang]);

  const t = useCallback((key, params) => translate(lang, key, params), [lang]);

  if (!loaded) return null;

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within an I18nProvider');
  return ctx;
}
