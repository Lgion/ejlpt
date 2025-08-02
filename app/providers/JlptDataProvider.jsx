/**
 * JLPT Data Provider - localStorage-first data management
 * Implements the localStorage-first pattern with fallback system
 */

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import localStorageManager from '../../utils/localStorageManager';

const JlptDataContext = createContext();

export const useJlptData = () => {
  const context = useContext(JlptDataContext);
  if (!context) {
    throw new Error('useJlptData must be used within a JlptDataProvider');
  }
  return context;
};

const JlptDataProvider = ({ children }) => {
  const { user, isLoaded } = useUser();
  const [userData, setUserData] = useState(null);
  const [exercises, setExercises] = useState({});
  const [userProgress, setUserProgress] = useState({});
  const [examResults, setExamResults] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  // Initialize data from localStorage on mount
  useEffect(() => {
    if (isLoaded) {
      initializeData();
    }
  }, [isLoaded, user]);

  const initializeData = async () => {
    try {
      setLoading(true);

      // Load user data
      if (user) {
        const storedUser = localStorageManager.getUser();
        if (!storedUser || storedUser.clerkId !== user.id) {
          // Create or update user data
          const newUserData = {
            clerkId: user.id,
            email: user.emailAddresses[0]?.emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            isAdmin: user.publicMetadata?.role === 'admin' || false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          localStorageManager.setUser(newUserData);
          setUserData(newUserData);
        } else {
          setUserData(storedUser);
        }
      } else {
        // Clear user data if not authenticated
        localStorageManager.removeUser();
        setUserData(null);
      }

      // Load other data from localStorage
      const progress = localStorageManager.getUserProgress();
      const results = localStorageManager.getExamResults();
      const userSettings = localStorageManager.getSettings();

      setUserProgress(progress);
      setExamResults(results);
      setSettings(userSettings);

      // Load exercises for all levels and types (lazy loading)
      const exerciseData = {};
      const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
      const types = ['vocabulary', 'grammar', 'reading', 'listening', 'kanji'];

      levels.forEach(level => {
        exerciseData[level] = {};
        types.forEach(type => {
          exerciseData[level][type] = localStorageManager.getExercises(level, type);
        });
      });

      setExercises(exerciseData);
    } catch (error) {
      console.error('Error initializing JLPT data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Function to validate and fix corrupted exercise data
  const validateAndFixExerciseData = (exercises) => {
    if (!Array.isArray(exercises)) return [];
    
    return exercises.map(exercise => {
      const fixedExercise = { ...exercise };
      
      // Fix options if it's a string instead of array
      if (typeof exercise.options === 'string') {
        try {
          fixedExercise.options = JSON.parse(exercise.options);
        } catch (e) {
          console.warn('Failed to parse options:', exercise.options);
          fixedExercise.options = [];
        }
      }
      
      // Fix tags if it's a string instead of array
      if (typeof exercise.tags === 'string') {
        try {
          fixedExercise.tags = JSON.parse(exercise.tags);
        } catch (e) {
          console.warn('Failed to parse tags:', exercise.tags);
          fixedExercise.tags = [];
        }
      }
      
      return fixedExercise;
    });
  };

  // Exercise management functions
  const getExercises = async (level, type, forceRefresh = false) => {
    try {
      const key = `${level}_${type}`;
      
      if (!forceRefresh && exercises[level]?.[type]?.length > 0) {
        return exercises[level][type];
      }

      // Try localStorage first
      let exerciseList = localStorageManager.getExercises(level, type);
      
      // Validate and fix localStorage data if corrupted
      if (exerciseList && exerciseList.length > 0) {
        const fixedExercises = validateAndFixExerciseData(exerciseList);
        // If data was corrupted and fixed, save the corrected version
        if (JSON.stringify(fixedExercises) !== JSON.stringify(exerciseList)) {
          localStorageManager.setExercises(level, type, fixedExercises);
          exerciseList = fixedExercises;
        }
      }
      
      // If no exercises in localStorage, try to fetch from API
      if (!exerciseList || exerciseList.length === 0) {
        try {
          const response = await fetch(`/api/exercises?level=${level}&type=${type}`);
          if (response.ok) {
            exerciseList = await response.json();
            // Store in localStorage for future use
            localStorageManager.setExercises(level, type, exerciseList);
          }
        } catch (apiError) {
          console.warn('API fetch failed, using fallback data:', apiError);
          // Fallback data is already handled by localStorageManager
        }
      }

      // Update state
      setExercises(prev => ({
        ...prev,
        [level]: {
          ...prev[level],
          [type]: exerciseList
        }
      }));

      return exerciseList;
    } catch (error) {
      console.error('Error getting exercises:', error);
      return [];
    }
  };

  const addExercise = (level, type, exercise) => {
    const currentExercises = exercises[level]?.[type] || [];
    const updatedExercises = [...currentExercises, exercise];
    
    localStorageManager.setExercises(level, type, updatedExercises);
    
    setExercises(prev => ({
      ...prev,
      [level]: {
        ...prev[level],
        [type]: updatedExercises
      }
    }));
  };

  // Progress management
  const updateProgress = (level, type, correct, total = 1) => {
    const currentProgress = { ...userProgress };
    
    if (!currentProgress[level]) {
      currentProgress[level] = {};
    }
    
    if (!currentProgress[level][type]) {
      currentProgress[level][type] = { completed: 0, correct: 0, total: 0 };
    }

    currentProgress[level][type].completed += total;
    currentProgress[level][type].correct += correct ? 1 : 0;
    currentProgress[level][type].total += total;

    localStorageManager.setUserProgress(currentProgress);
    setUserProgress(currentProgress);
  };

  // Exam results management
  const addExamResult = (result) => {
    const newResult = {
      ...result,
      userId: userData?.clerkId,
      timestamp: new Date().toISOString()
    };

    localStorageManager.addExamResult(newResult);
    setExamResults(prev => [...prev, newResult]);
    
    // Update progress
    updateProgress(result.level, result.type, result.isCorrect);
  };

  // Settings management
  const updateSettings = (newSettings) => {
    const updatedSettings = { ...settings, ...newSettings };
    localStorageManager.setSettings(updatedSettings);
    setSettings(updatedSettings);
  };

  // Random exercise selection
  const getRandomExercise = async (level, type) => {
    const exerciseList = await getExercises(level, type);
    if (!exerciseList || exerciseList.length === 0) {
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * exerciseList.length);
    return exerciseList[randomIndex];
  };

  // Get multiple random exercises for exam simulation
  const getRandomExercises = async (level, type, count = 10) => {
    const exerciseList = await getExercises(level, type);
    if (!exerciseList || exerciseList.length === 0) {
      return [];
    }

    // Shuffle array and take first 'count' items
    const shuffled = [...exerciseList].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
  };

  const contextValue = {
    // State
    userData,
    exercises,
    userProgress,
    examResults,
    settings,
    loading,
    
    // Functions
    getExercises,
    addExercise,
    updateProgress,
    addExamResult,
    updateSettings,
    getRandomExercise,
    getRandomExercises,
    initializeData
  };

  return (
    <JlptDataContext.Provider value={contextValue}>
      {children}
    </JlptDataContext.Provider>
  );
};

export default JlptDataProvider;
