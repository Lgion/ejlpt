/**
 * Translation Provider Component
 * Provides translation functionality for Japanese content
 */

'use client';

import React, { createContext, useContext, useState } from 'react';
import localStorageManager from '../../utils/localStorageManager';

const TranslationContext = createContext();

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};

const TranslationProvider = ({ children }) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);

  // Get translation from cache or API
  const getTranslation = async (text, targetLanguage = 'en') => {
    try {
      // Check cache first
      const cachedTranslation = localStorageManager.getTranslation(text, targetLanguage);
      if (cachedTranslation) {
        return cachedTranslation;
      }

      setIsTranslating(true);

      // Try to get translation from API
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          targetLanguage
        })
      });

      if (response.ok) {
        const { translation } = await response.json();
        
        // Cache the translation
        localStorageManager.setTranslation(text, translation, targetLanguage);
        
        return translation;
      } else {
        // Fallback to basic translation
        return getFallbackTranslation(text);
      }
    } catch (error) {
      console.error('Translation error:', error);
      return getFallbackTranslation(text);
    } finally {
      setIsTranslating(false);
    }
  };

  // Basic fallback translations for common Japanese text
  const getFallbackTranslation = (text) => {
    const commonTranslations = {
      'こんにちは': 'Hello',
      'ありがとう': 'Thank you',
      'すみません': 'Excuse me',
      'はい': 'Yes',
      'いいえ': 'No',
      'おはよう': 'Good morning',
      'こんばんは': 'Good evening',
      'さようなら': 'Goodbye',
      '私': 'I/me',
      'あなた': 'You',
      '学生': 'Student',
      '先生': 'Teacher',
      '日本語': 'Japanese language',
      '英語': 'English language',
      '今日': 'Today',
      '明日': 'Tomorrow',
      '昨日': 'Yesterday',
      '時間': 'Time',
      '場所': 'Place',
      '人': 'Person',
      '本': 'Book',
      '水': 'Water',
      '食べ物': 'Food',
      '飲み物': 'Drink',
      '家': 'House/Home',
      '学校': 'School',
      '会社': 'Company',
      '友達': 'Friend',
      '家族': 'Family'
    };

    return commonTranslations[text] || `[Translation: ${text}]`;
  };

  // Toggle translation display
  const toggleTranslations = () => {
    setShowTranslations(prev => !prev);
    
    // Save preference
    const settings = localStorageManager.getSettings();
    localStorageManager.setSettings({
      ...settings,
      showTranslations: !showTranslations
    });
  };

  const contextValue = {
    getTranslation,
    isTranslating,
    showTranslations,
    toggleTranslations,
    setShowTranslations
  };

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};

export default TranslationProvider;
