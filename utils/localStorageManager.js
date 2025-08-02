/**
 * JLPT Application localStorage Manager
 * Implements localStorage-first data management with fallback system
 */

class LocalStorageManager {
  constructor() {
    this.prefix = 'ejlpt_';
    this.fallbackData = {};
  }

  // Generate storage key with prefix
  getKey(key) {
    return `${this.prefix}${key}`;
  }

  // Check if we're on the client side
  isClient() {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  // Set data in localStorage
  setItem(key, data) {
    if (!this.isClient()) {
      return false;
    }
    
    try {
      const storageKey = this.getKey(key);
      const serializedData = JSON.stringify(data);
      localStorage.setItem(storageKey, serializedData);
      return true;
    } catch (error) {
      console.error('Error setting localStorage item:', error);
      return false;
    }
  }

  // Get data from localStorage with fallback
  getItem(key, fallbackValue = null) {
    // If we're on the server side, return fallback data immediately
    if (!this.isClient()) {
      return this.fallbackData[key] || fallbackValue;
    }
    
    try {
      const storageKey = this.getKey(key);
      const item = localStorage.getItem(storageKey);
      
      if (item !== null) {
        return JSON.parse(item);
      }
      
      // If not in localStorage, try fallback
      if (this.fallbackData[key]) {
        // Store fallback data in localStorage for future use
        this.setItem(key, this.fallbackData[key]);
        return this.fallbackData[key];
      }
      
      return fallbackValue;
    } catch (error) {
      console.error('Error getting localStorage item:', error);
      return fallbackValue;
    }
  }

  // Remove item from localStorage
  removeItem(key) {
    if (!this.isClient()) {
      return false;
    }
    
    try {
      const storageKey = this.getKey(key);
      localStorage.removeItem(storageKey);
      return true;
    } catch (error) {
      console.error('Error removing localStorage item:', error);
      return false;
    }
  }

  // Clear all JLPT data from localStorage
  clearAll() {
    if (!this.isClient()) {
      return false;
    }
    
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  // Set fallback data for when localStorage is empty
  setFallbackData(key, data) {
    this.fallbackData[key] = data;
  }

  // User management
  setUser(userData) {
    return this.setItem('user', userData);
  }

  getUser() {
    return this.getItem('user', null);
  }

  removeUser() {
    return this.removeItem('user');
  }

  // Exercise data management
  setExercises(level, type, exercises) {
    const key = `exercises_${level}_${type}`;
    return this.setItem(key, exercises);
  }

  getExercises(level, type) {
    const key = `exercises_${level}_${type}`;
    return this.getItem(key, []);
  }

  // User progress management
  setUserProgress(progress) {
    return this.setItem('userProgress', progress);
  }

  getUserProgress() {
    return this.getItem('userProgress', {
      N5: { vocabulary: 0, grammar: 0, reading: 0, listening: 0, kanji: 0 },
      N4: { vocabulary: 0, grammar: 0, reading: 0, listening: 0, kanji: 0 },
      N3: { vocabulary: 0, grammar: 0, reading: 0, listening: 0, kanji: 0 },
      N2: { vocabulary: 0, grammar: 0, reading: 0, listening: 0, kanji: 0 },
      N1: { vocabulary: 0, grammar: 0, reading: 0, listening: 0, kanji: 0 }
    });
  }

  // Exam results management
  setExamResults(results) {
    return this.setItem('examResults', results);
  }

  getExamResults() {
    return this.getItem('examResults', []);
  }

  addExamResult(result) {
    const results = this.getExamResults();
    results.push({
      ...result,
      timestamp: new Date().toISOString()
    });
    return this.setExamResults(results);
  }

  // Settings management
  setSettings(settings) {
    return this.setItem('settings', settings);
  }

  getSettings() {
    return this.getItem('settings', {
      language: 'en',
      showTranslations: true,
      autoAdvance: false,
      soundEnabled: true,
      theme: 'light'
    });
  }

  // Translation cache management
  setTranslation(originalText, translatedText, language = 'en') {
    const translations = this.getItem('translations', {});
    const key = `${originalText}_${language}`;
    translations[key] = translatedText;
    return this.setItem('translations', translations);
  }

  getTranslation(originalText, language = 'en') {
    const translations = this.getItem('translations', {});
    const key = `${originalText}_${language}`;
    return translations[key] || null;
  }

  // Initialize fallback data
  initializeFallbackData() {
    // Set default fallback data for when API is unavailable
    this.setFallbackData('exercises_N5_vocabulary', [
      {
        id: 'sample_n5_vocab_1',
        level: 'N5',
        type: 'vocabulary',
        question: 'What does "こんにちは" mean?',
        options: ['Hello', 'Goodbye', 'Thank you', 'Excuse me'],
        correctAnswer: 'Hello',
        explanation: 'こんにちは (konnichiwa) is a common Japanese greeting meaning "hello".',
        tags: ['greeting', 'basic']
      }
    ]);

    this.setFallbackData('exercises_N5_grammar', [
      {
        id: 'sample_n5_grammar_1',
        level: 'N5',
        type: 'grammar',
        question: 'Choose the correct particle: 私___学生です。',
        options: ['は', 'が', 'を', 'に'],
        correctAnswer: 'は',
        explanation: 'は (wa) is the topic particle used to mark the topic of the sentence.',
        tags: ['particle', 'basic']
      }
    ]);
  }
}

// Create and export singleton instance
const localStorageManager = new LocalStorageManager();
localStorageManager.initializeFallbackData();

export default localStorageManager;
