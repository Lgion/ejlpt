'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useJlptData } from '../providers/JlptDataProvider';
import { useTranslation } from '../components/TranslationProvider';
import { useLanguage } from '../components/LanguageProvider';
import JlptButton from '../components/JlptButton';
import JlptCard from '../components/JlptCard';

const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const EXERCISE_TYPES = ['VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING', 'KANJI'];

export default function PracticePage() {
  const { user } = useUser();
  const { exercises, getRandomExercise, updateUserProgress } = useJlptData();
  const { translateText, isTranslationEnabled } = useTranslation();
  const { t } = useLanguage();
  
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [selectedType, setSelectedType] = useState('VOCABULARY');
  const [currentExercise, setCurrentExercise] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [practiceStats, setPracticeStats] = useState({
    correct: 0,
    total: 0,
    streak: 0
  });

  // Load new exercise when level or type changes
  useEffect(() => {
    loadNewExercise();
  }, [selectedLevel, selectedType]);

  const loadNewExercise = async () => {
    try {
      const exercise = await getRandomExercise(selectedLevel, selectedType);
      console.log('Loaded exercise:', exercise); // Debug
      console.log('Exercise options:', exercise?.options); // Debug
      setCurrentExercise(exercise);
      setSelectedAnswer('');
      setShowResult(false);
      setIsCorrect(false);
    } catch (error) {
      console.error('Error loading exercise:', error);
      setCurrentExercise(null);
    }
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer || !currentExercise) return;

    const correct = selectedAnswer === currentExercise.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);

    // Update stats
    setPracticeStats(prev => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1,
      streak: correct ? prev.streak + 1 : 0
    }));

    // Update user progress if logged in
    if (user && correct) {
      updateUserProgress(selectedLevel, selectedType, 1);
    }
  };

  const handleNextExercise = () => {
    loadNewExercise();
  };

  const getTypeDisplayName = (type) => {
    return t(`exerciseTypes.${type}`) || type;
  };

  return (
    <div className="practicePage">
      <div className="practicePage__container">
        {/* Header */}
        <header className="practicePage__header">
          <h1 className="practicePage__title">
            {t('practice.title')}
          </h1>
          <p className="practicePage__subtitle">
            {t('practice.subtitle')}
          </p>
        </header>

        {/* Stats */}
        {practiceStats.total > 0 && (
          <JlptCard 
            variant="stats"
            className="practicePage__stats"
          >
            <div className="practicePage__statsGrid">
              <div className="practicePage__statItem">
                <span className="practicePage__statValue">{practiceStats.correct}</span>
                <span className="practicePage__statLabel">{t('practice.correctAnswers')}</span>
              </div>
              <div className="practicePage__statItem">
                <span className="practicePage__statValue">{practiceStats.total}</span>
                <span className="practicePage__statLabel">{t('practice.totalQuestions')}</span>
              </div>
              <div className="practicePage__statItem">
                <span className="practicePage__statValue">
                  {practiceStats.total > 0 ? Math.round((practiceStats.correct / practiceStats.total) * 100) : 0}%
                </span>
                <span className="practicePage__statLabel">Réussite</span>
              </div>
              <div className="practicePage__statItem">
                <span className="practicePage__statValue">{practiceStats.streak}</span>
                <span className="practicePage__statLabel">Série</span>
              </div>
            </div>
          </JlptCard>
        )}

        {/* Level and Type Selection */}
        <div className="practicePage__selectors">
          <div className="practicePage__selectorGroup">
            <h3 className="practicePage__selectorTitle">{t('practice.selectLevel')}</h3>
            <div className="practicePage__levelButtons">
              {JLPT_LEVELS.map((level) => (
                <JlptButton
                  key={level}
                  variant={selectedLevel === level ? 'primary' : 'secondary'}
                  level={level}
                  size="medium"
                  onClick={() => setSelectedLevel(level)}
                  className="practicePage__levelButton"
                >
                  {level}
                </JlptButton>
              ))}
            </div>
          </div>

          <div className="practicePage__selectorGroup">
            <h3 className="practicePage__selectorTitle">{t('practice.selectType')}</h3>
            <div className="practicePage__typeButtons">
              {EXERCISE_TYPES.map((type) => (
                <JlptButton
                  key={type}
                  variant={selectedType === type ? 'primary' : 'outline'}
                  size="small"
                  onClick={() => setSelectedType(type)}
                  className="practicePage__typeButton"
                >
                  {getTypeDisplayName(type)}
                </JlptButton>
              ))}
            </div>
          </div>
        </div>

        {/* Exercise Display */}
        {currentExercise ? (
          <JlptCard 
            variant="exercise"
            level={selectedLevel}
            className="practicePage__exercise"
          >
            <div className="practicePage__exerciseHeader">
              <span className="practicePage__exerciseLevel">{selectedLevel}</span>
              <span className="practicePage__exerciseType">
                {getTypeDisplayName(selectedType)}
              </span>
            </div>

            <div className="practicePage__question">
              <h2 className="practicePage__questionText">
                {currentExercise.question}
              </h2>
              {isTranslationEnabled && (
                <button 
                  className="practicePage__translateButton"
                  onClick={() => translateText(currentExercise.question)}
                  aria-label="Traduire la question"
                >
                  🌐
                </button>
              )}
            </div>

            <div className="practicePage__options">
              {currentExercise?.options?.map((option, index) => (
                <button
                  key={index}
                  className={`practicePage__option ${
                    selectedAnswer === option ? 'practicePage__option--selected' : ''
                  } ${
                    showResult && option === currentExercise.correctAnswer 
                      ? 'practicePage__option--correct' 
                      : ''
                  } ${
                    showResult && selectedAnswer === option && !isCorrect
                      ? 'practicePage__option--incorrect'
                      : ''
                  }`}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={showResult}
                  aria-pressed={selectedAnswer === option}
                >
                  <span className="practicePage__optionLetter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="practicePage__optionText">{option}</span>
                </button>
              ))}
            </div>

            {showResult && (
              <div className={`practicePage__result ${
                isCorrect ? 'practicePage__result--correct' : 'practicePage__result--incorrect'
              }`}>
                <div className="practicePage__resultIcon">
                  {isCorrect ? '✅' : '❌'}
                </div>
                <div className="practicePage__resultText">
                  <strong>
                    {isCorrect ? 'Correct !' : 'Incorrect'}
                  </strong>
                  {!isCorrect && (
                    <p>La bonne réponse était : <strong>{currentExercise.correctAnswer}</strong></p>
                  )}
                </div>
                {currentExercise.explanation && (
                  <div className="practicePage__explanation">
                    <h4>Explication :</h4>
                    <p>{currentExercise.explanation}</p>
                  </div>
                )}
              </div>
            )}

            <div className="practicePage__actions">
              {!showResult ? (
                <JlptButton
                  variant="primary"
                  size="large"
                  onClick={handleSubmitAnswer}
                  disabled={!selectedAnswer}
                  className="practicePage__submitButton"
                >
                  Valider la réponse
                </JlptButton>
              ) : (
                <JlptButton
                  variant="primary"
                  size="large"
                  onClick={handleNextExercise}
                  className="practicePage__nextButton"
                >
                  Exercice suivant
                </JlptButton>
              )}
            </div>
          </JlptCard>
        ) : (
          <JlptCard variant="placeholder" className="practicePage__noExercise">
            <p>Aucun exercice disponible pour {selectedLevel} - {getTypeDisplayName(selectedType)}</p>
            <JlptButton
              variant="primary"
              onClick={loadNewExercise}
              className="practicePage__retryButton"
            >
              Réessayer
            </JlptButton>
          </JlptCard>
        )}

        {/* Navigation */}
        <div className="practicePage__navigation">
          <JlptButton
            variant="outline"
            size="medium"
            href="/"
            className="practicePage__backButton"
          >
            ← Retour à l'accueil
          </JlptButton>
        </div>
      </div>
    </div>
  );
}
