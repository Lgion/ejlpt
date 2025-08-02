/**
 * Language Selector Component - BEM methodology
 * Dropdown to switch between interface languages (FR/EN)
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from './LanguageProvider';

const LanguageSelector = ({ className = '' }) => {
  const { currentLanguage, changeLanguage, getAvailableLanguages, getCurrentLanguageInfo } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const languages = getAvailableLanguages();
  const currentLangInfo = getCurrentLanguageInfo();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageSelect = (languageCode) => {
    changeLanguage(languageCode);
    setIsOpen(false);
  };

  const handleKeyDown = (event, languageCode) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (languageCode) {
        handleLanguageSelect(languageCode);
      } else {
        setIsOpen(!isOpen);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div 
      className={`languageSelector ${className}`}
      ref={dropdownRef}
    >
      <button
        className="languageSelector__trigger"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => handleKeyDown(e)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select interface language"
        type="button"
      >
        <span className="languageSelector__current">
          <span className="languageSelector__flag" aria-hidden="true">
            {currentLangInfo.flag}
          </span>
          <span className="languageSelector__code">
            {currentLangInfo.code.toUpperCase()}
          </span>
        </span>
        <span 
          className={`languageSelector__arrow ${isOpen ? 'languageSelector__arrow--open' : ''}`}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {isOpen && (
        <div 
          className="languageSelector__dropdown"
          role="listbox"
          aria-label="Available languages"
        >
          {languages.map((language) => (
            <button
              key={language.code}
              className={`languageSelector__option ${
                language.code === currentLanguage ? 'languageSelector__option--selected' : ''
              }`}
              onClick={() => handleLanguageSelect(language.code)}
              onKeyDown={(e) => handleKeyDown(e, language.code)}
              role="option"
              aria-selected={language.code === currentLanguage}
              type="button"
            >
              <span className="languageSelector__flag" aria-hidden="true">
                {language.flag}
              </span>
              <span className="languageSelector__name">
                {language.name}
              </span>
              <span className="languageSelector__code">
                {language.code.toUpperCase()}
              </span>
              {language.code === currentLanguage && (
                <span className="languageSelector__check" aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
