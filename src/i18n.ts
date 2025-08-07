import i18n from 'i18next'
import {initReactI18next} from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import enTranslation from './locales/en/translation'
import heTranslation from './locales/he/translation'

const resources = {
 en: {
  translation: enTranslation
 },
 he: {
  translation: heTranslation
 }
}

i18n
 .use(LanguageDetector)
 .use(initReactI18next)
 .init({
  resources,
  fallbackLng: 'en',
  debug: process.env.NODE_ENV === 'development',
  interpolation: {
   escapeValue: false // not needed for react as it escapes by default
  },
  detection: {
   order: ['localStorage', 'navigator'],
   caches: ['localStorage']
  }
 })

export default i18n