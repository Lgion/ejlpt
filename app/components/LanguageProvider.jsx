/**
 * Language Provider - Multi-language support for UI
 * Manages interface language (FR/EN) separate from Japanese content translation
 */

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import localStorageManager from '../../utils/localStorageManager';

// Import translation files
import frTranslations from '../locales/fr.json';
import enTranslations from '../locales/en.json';

const LanguageContext = createContext();

const translations = {
  fr: frTranslations,
  en: enTranslations
};

const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('fr'); // Default to French
  const [isLoading, setIsLoading] = useState(true);

  // Initialize language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorageManager.getItem('uiLanguage', 'fr');
    setCurrentLanguage(savedLanguage);
    setIsLoading(false);
  }, []);

  // Change language and save to localStorage
  const changeLanguage = (languageCode) => {
    if (translations[languageCode]) {
      setCurrentLanguage(languageCode);
      localStorageManager.setItem('uiLanguage', languageCode);
    }
  };

  // Get translation by key path (e.g., 'navigation.home')
  const t = (keyPath, replacements = {}) => {
    const keys = keyPath.split('.');
    let value = translations[currentLanguage];

    // Navigate through nested object
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        // Fallback to English if key not found in current language
        value = translations.en;
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            // Return key if not found in any language
            return keyPath;
          }
        }
        break;
      }
    }

    // Handle string replacements (e.g., {level}, {type})
    if (typeof value === 'string' && Object.keys(replacements).length > 0) {
      return Object.entries(replacements).reduce((str, [key, replacement]) => {
        return str.replace(new RegExp(`{${key}}`, 'g'), replacement);
      }, value);
    }

    return value || keyPath;
  };

  // Get available languages
  const getAvailableLanguages = () => {
    return [
      { code: 'fr', name: 'Français', flag: '🇫🇷' },
      { code: 'en', name: 'English', flag: '🇺🇸' }
    ];
  };

  // Get current language info
  const getCurrentLanguageInfo = () => {
    const languages = getAvailableLanguages();
    return languages.find(lang => lang.code === currentLanguage) || languages[0];
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    getAvailableLanguages,
    getCurrentLanguageInfo,
    isLoading
  };

  if (isLoading) {
    return (
      <div className="languageProvider__loading">
        <div className="languageProvider__spinner"></div>
      </div>
    );
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageProvider;
