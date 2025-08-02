/**
 * JLPT Exam Page - Dynamic Level Selection
 * Implements exam simulation with random exercise selection
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useJlptData } from '../../providers/JlptDataProvider';
import JlptButton from '../../components/JlptButton';
import JlptCard from '../../components/JlptCard';

const EXERCISE_TYPES = [
  { type: 'vocabulary', name: 'Vocabulary', icon: 'fas fa-book', description: 'Test your Japanese vocabulary knowledge' },
  { type: 'grammar', name: 'Grammar', icon: 'fas fa-language', description: 'Practice Japanese grammar patterns' },
  { type: 'reading', name: 'Reading', icon: 'fas fa-file-text', description: 'Reading comprehension exercises' },
  { type: 'listening', name: 'Listening', icon: 'fas fa-headphones', description: 'Audio comprehension practice' },
  { type: 'kanji', name: 'Kanji', icon: 'fas fa-font', description: 'Japanese character recognition' }
];

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const { getRandomExercises, addExamResult, loading } = useJlptData();

  const [level, setLevel] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [examMode, setExamMode] = useState('selection'); // selection, exam, results
  const [exercises, setExercises] = useState([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [examResults, setExamResults] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [examStartTime, setExamStartTime] = useState(null);

  // Initialize level from URL params
  useEffect(() => {
    if (params.level) {
      const levelParam = params.level.toUpperCase();
      if (['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelParam)) {
        setLevel(levelParam);
      } else {
        router.push('/');
      }
    }
  }, [params.level, router]);

  // Redirect if not signed in
  useEffect(() => {
    if (!loading && !isSignedIn) {
      router.push('/sign-in');
    }
  }, [isSignedIn, loading, router]);

  // Timer for exam mode
  useEffect(() => {
    let timer;
    if (examMode === 'exam' && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleExamComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examMode, timeRemaining]);

  const handleTypeSelect = async (type) => {
    setSelectedType(type);
    setExamMode('exam');
    setExamStartTime(Date.now());
    
    // Get random exercises for the selected type
    const randomExercises = await getRandomExercises(level, type, 10);
    setExercises(randomExercises);
    setCurrentExerciseIndex(0);
    setUserAnswers({});
    
    // Set timer based on level (more time for higher levels)
    const timeMap = { N5: 600, N4: 900, N3: 1200, N2: 1500, N1: 1800 }; // seconds
    setTimeRemaining(timeMap[level] || 900);
  };

  const handleAnswerSelect = (exerciseId, answer) => {
    setUserAnswers(prev => ({
      ...prev,
      [exerciseId]: answer
    }));
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    } else {
      handleExamComplete();
    }
  };

  const handlePreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
    }
  };

  const handleExamComplete = () => {
    const endTime = Date.now();
    const totalTime = Math.floor((endTime - examStartTime) / 1000);
    
    // Calculate results
    let correctCount = 0;
    const detailedResults = exercises.map(exercise => {
      const userAnswer = userAnswers[exercise.id];
      const isCorrect = userAnswer === exercise.correctAnswer;
      if (isCorrect) correctCount++;
      
      // Save individual result
      addExamResult({
        exerciseId: exercise.id,
        level,
        type: selectedType,
        isCorrect,
        timeSpent: Math.floor(totalTime / exercises.length)
      });
      
      return {
        exercise,
        userAnswer,
        isCorrect,
        correctAnswer: exercise.correctAnswer
      };
    });

    const results = {
      level,
      type: selectedType,
      totalQuestions: exercises.length,
      correctAnswers: correctCount,
      percentage: Math.round((correctCount / exercises.length) * 100),
      timeSpent: totalTime,
      detailedResults
    };

    setExamResults(results);
    setExamMode('results');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTypeSelection = () => (
    <div className="jlptExamPage__typeSelection">
      <h2 className="jlptExamPage__title">
        Choose Exercise Type for {level}
      </h2>
      <div className="jlptExamPage__typeGrid">
        {EXERCISE_TYPES.map(exerciseType => (
          <JlptCard
            key={exerciseType.type}
            title={exerciseType.name}
            level={level}
            onClick={() => handleTypeSelect(exerciseType.type)}
            className="jlptExamPage__typeCard"
            actions={
              <JlptButton
                variant={level.toLowerCase()}
                size="small"
                icon={exerciseType.icon}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTypeSelect(exerciseType.type);
                }}
              >
                Start {exerciseType.name}
              </JlptButton>
            }
          >
            <p>{exerciseType.description}</p>
          </JlptCard>
        ))}
      </div>
    </div>
  );

  const renderExam = () => {
    if (!exercises.length) {
      return (
        <div className="jlptExamPage__loading">
          <p>Loading exercises...</p>
        </div>
      );
    }

    const currentExercise = exercises[currentExerciseIndex];
    const userAnswer = userAnswers[currentExercise.id];

    return (
      <div className="jlptExamPage__exam">
        <div className="jlptExamPage__examHeader">
          <div className="jlptExamPage__progress">
            Question {currentExerciseIndex + 1} of {exercises.length}
          </div>
          <div className="jlptExamPage__timer">
            Time: {formatTime(timeRemaining)}
          </div>
        </div>

        <JlptCard
          title={`${level} ${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}`}
          level={level}
          exercise={{
            ...currentExercise,
            onOptionSelect: (option) => handleAnswerSelect(currentExercise.id, option)
          }}
          selected={!!userAnswer}
          className="jlptExamPage__exerciseCard"
        />

        <div className="jlptExamPage__navigation">
          <JlptButton
            variant="outline"
            disabled={currentExerciseIndex === 0}
            onClick={handlePreviousExercise}
            icon="fas fa-arrow-left"
          >
            Previous
          </JlptButton>
          
          <JlptButton
            variant="primary"
            onClick={currentExerciseIndex === exercises.length - 1 ? handleExamComplete : handleNextExercise}
            icon={currentExerciseIndex === exercises.length - 1 ? "fas fa-check" : "fas fa-arrow-right"}
            iconPosition="right"
          >
            {currentExerciseIndex === exercises.length - 1 ? 'Complete Exam' : 'Next'}
          </JlptButton>
        </div>
      </div>
    );
  };

  const renderResults = () => (
    <div className="jlptExamPage__results">
      <h2 className="jlptExamPage__title">Exam Results</h2>
      
      <JlptCard
        title={`${level} ${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} Results`}
        level={level}
        className="jlptExamPage__resultsCard"
        showProgress={true}
        progressValue={examResults.percentage}
      >
        <div className="jlptExamPage__resultsSummary">
          <div className="jlptExamPage__stat">
            <span className="jlptExamPage__statLabel">Score:</span>
            <span className="jlptExamPage__statValue">{examResults.percentage}%</span>
          </div>
          <div className="jlptExamPage__stat">
            <span className="jlptExamPage__statLabel">Correct:</span>
            <span className="jlptExamPage__statValue">{examResults.correctAnswers}/{examResults.totalQuestions}</span>
          </div>
          <div className="jlptExamPage__stat">
            <span className="jlptExamPage__statLabel">Time:</span>
            <span className="jlptExamPage__statValue">{formatTime(examResults.timeSpent)}</span>
          </div>
        </div>
      </JlptCard>

      <div className="jlptExamPage__actions">
        <JlptButton
          variant="outline"
          onClick={() => router.push('/')}
          icon="fas fa-home"
        >
          Home
        </JlptButton>
        
        <JlptButton
          variant="secondary"
          onClick={() => {
            setExamMode('selection');
            setSelectedType(null);
            setExercises([]);
            setUserAnswers({});
            setExamResults(null);
          }}
          icon="fas fa-redo"
        >
          Try Another Type
        </JlptButton>
        
        <JlptButton
          variant={level.toLowerCase()}
          onClick={() => handleTypeSelect(selectedType)}
          icon="fas fa-play"
        >
          Retry {selectedType}
        </JlptButton>
      </div>
    </div>
  );

  if (loading || !level) {
    return (
      <div className="jlptExamPage jlptExamPage--loading">
        <div className="jlptExamPage__spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="jlptExamPage">
      <div className="jlptExamPage__container">
        {examMode === 'selection' && renderTypeSelection()}
        {examMode === 'exam' && renderExam()}
        {examMode === 'results' && renderResults()}
      </div>
    </div>
  );
}
