import React, { createContext, useState, useEffect } from 'react'
import { translations } from '../data/locales'
import { safeLocalStorageGet, safeLocalStorageSet } from '../utils/pwa'
export { useLanguage } from './useLanguage'

export const LanguageContext = createContext()

export const LanguageProvider = ({ children }) => {
  // Load saved preference or default to English
  const [language, setLanguage] = useState(() => {
    return safeLocalStorageGet('balubal_gad_lang', 'en') || 'en'
  })

  useEffect(() => {
    safeLocalStorageSet('balubal_gad_lang', language)
  }, [language])

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'ceb' : 'en'))
  }

  const t = (key) => {
    const currentDict = translations[language] || translations.en
    return currentDict[key] || translations.en[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}
