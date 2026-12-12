import { createContext, useCallback, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';

export const LanguageContext = createContext(null);
const STORAGE_KEY = 'portfolio_language';
const supportedLanguages = ['id', 'en'];

function getInitialLanguage() {
  try {
    const savedLanguage = localStorage.getItem(STORAGE_KEY);
    return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'id';
  } catch {
    return 'id';
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);

  const setLanguage = useCallback((nextLanguage) => {
    if (!supportedLanguages.includes(nextLanguage)) return;
    setLanguageState(nextLanguage);
    try {
      localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // The current selection still applies when browser storage is unavailable.
    }
  }, []);

  const t = useCallback((key, values) => {
    let value = translations[language][key] ?? translations.en[key] ?? key;
    if (values) {
      Object.entries(values).forEach(([name, replacement]) => {
        value = value.replaceAll(`{${name}}`, () => String(replacement));
      });
    }
    return value;
  }, [language]);

  const contextValue = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}
