import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './locales/en/translation.json';
import translationNE from './locales/ne/translation.json';
import dashboardEN from './locales/en/dashboard.json';
import dashboardNE from './locales/ne/dashboard.json';

const resources = {
  en: { translation: translationEN, dashboard: dashboardEN },
  ne: { translation: translationNE, dashboard: dashboardNE }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    defaultNS: 'translation',
    ns: ['translation', 'dashboard'],
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
