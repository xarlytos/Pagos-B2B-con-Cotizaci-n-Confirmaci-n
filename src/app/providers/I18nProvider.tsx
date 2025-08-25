import React, { useEffect } from 'react';
import i18n from 'i18next';
import { initReactI18next, I18nextProvider } from 'react-i18next';

import enCommon from '@/locales/en/common.json';
import esCommon from '@/locales/es/common.json';

const resources = {
  en: {
    common: enCommon,
  },
  es: {
    common: esCommon,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

interface I18nProviderProps {
  children: React.ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  useEffect(() => {
    // Simple language detection
    const savedLang = localStorage.getItem('language');
    const browserLang = navigator.language.split('-')[0];
    const language = savedLang || (browserLang === 'es' ? 'es' : 'en');
    
    i18n.changeLanguage(language);
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

export default i18n;