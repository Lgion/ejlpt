/**
 * JLPT Admin Interface - Exercise Management
 * Allows admins to add exercises and generate them with AI
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useJlptData } from '../providers/JlptDataProvider';
import JlptButton from '../components/JlptButton';
import JlptCard from '../components/JlptCard';

const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const EXERCISE_TYPES = ['vocabulary', 'grammar', 'reading', 'listening', 'kanji'];

export default function AdminPage() {
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const { addExercise, loading } = useJlptData();

  const [activeTab, setActiveTab] = useState('manual');
  const [exerciseForm, setExerciseForm] = useState({
    level: 'N5',
    type: 'vocabulary',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    tags: '',
    difficulty: 1
  });
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedExercises, setGeneratedExercises] = useState([]);

  // Check admin access
  useEffect(() => {
    if (!loading && (!isSignedIn || !user?.publicMetadata?.role === 'admin')) {
      router.push('/');
    }
  }, [isSignedIn, user, loading, router]);

  const handleFormChange = (field, value) => {
    setExerciseForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...exerciseForm.options];
    newOptions[index] = value;
    setExerciseForm(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!exerciseForm.question || !exerciseForm.correctAnswer) {
      alert('Please fill in all required fields');
      return;
    }

    if (!exerciseForm.options.includes(exerciseForm.correctAnswer)) {
      alert('Correct answer must be one of the options');
      return;
    }

    // Create exercise object
    const exercise = {
      id: `manual_${Date.now()}`,
      level: exerciseForm.level,
      type: exerciseForm.type,
      question: exerciseForm.question,
      options: exerciseForm.options.filter(opt => opt.trim() !== ''),
      correctAnswer: exerciseForm.correctAnswer,
      explanation: exerciseForm.explanation,
      tags: exerciseForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      difficulty: exerciseForm.difficulty,
      createdBy: user.id,
      createdAt: new Date().toISOString()
    };

    // Add to localStorage
    addExercise(exerciseForm.level, exerciseForm.type, exercise);

    // Reset form
    setExerciseForm({
      level: 'N5',
      type: 'vocabulary',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
      tags: '',
      difficulty: 1
    });

    alert('Exercise added successfully!');
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) {
      alert('Please enter a prompt for AI generation');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/generate-exercises', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: aiPrompt,
          level: exerciseForm.level,
          type: exerciseForm.type,
          count: 5
        })
      });

      if (response.ok) {
        const exercises = await response.json();
        setGeneratedExercises(exercises);
      } else {
        alert('Failed to generate exercises. Please try again.');
      }
    } catch (error) {
      console.error('Error generating exercises:', error);
      alert('Error generating exercises. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAcceptGenerated = (exercise) => {
    addExercise(exercise.level, exercise.type, {
      ...exercise,
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdBy: user.id,
      createdAt: new Date().toISOString()
    });

    // Remove from generated list
    setGeneratedExercises(prev => prev.filter(ex => ex.id !== exercise.id));
    alert('Exercise added successfully!');
  };

  const renderManualForm = () => (
    <div className="jlptAdminPage__manualForm">
      <form onSubmit={handleManualSubmit} className="jlptAdminPage__form">
        <div className="jlptAdminPage__formRow">
          <div className="jlptAdminPage__formGroup">
            <label className="jlptAdminPage__label">Level</label>
            <select
              value={exerciseForm.level}
              onChange={(e) => handleFormChange('level', e.target.value)}
              className="jlptAdminPage__select"
            >
              {JLPT_LEVELS.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>
          
          <div className="jlptAdminPage__formGroup">
            <label className="jlptAdminPage__label">Type</label>
            <select
              value={exerciseForm.type}
              onChange={(e) => handleFormChange('type', e.target.value)}
              className="jlptAdminPage__select"
            >
              {EXERCISE_TYPES.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          <div className="jlptAdminPage__formGroup">
            <label className="jlptAdminPage__label">Difficulty (1-5)</label>
            <input
              type="number"
              min="1"
              max="5"
              value={exerciseForm.difficulty}
              onChange={(e) => handleFormChange('difficulty', parseInt(e.target.value))}
              className="jlptAdminPage__input"
            />
          </div>
        </div>

        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Question *</label>
          <textarea
            value={exerciseForm.question}
            onChange={(e) => handleFormChange('question', e.target.value)}
            className="jlptAdminPage__textarea"
            rows="3"
            required
          />
        </div>

        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Options</label>
          {exerciseForm.options.map((option, index) => (
            <input
              key={index}
              type="text"
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="jlptAdminPage__input"
              placeholder={`Option ${index + 1}`}
            />
          ))}
        </div>

        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Correct Answer *</label>
          <input
            type="text"
            value={exerciseForm.correctAnswer}
            onChange={(e) => handleFormChange('correctAnswer', e.target.value)}
            className="jlptAdminPage__input"
            required
          />
        </div>

        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Explanation</label>
          <textarea
            value={exerciseForm.explanation}
            onChange={(e) => handleFormChange('explanation', e.target.value)}
            className="jlptAdminPage__textarea"
            rows="2"
          />
        </div>

        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Tags (comma-separated)</label>
          <input
            type="text"
            value={exerciseForm.tags}
            onChange={(e) => handleFormChange('tags', e.target.value)}
            className="jlptAdminPage__input"
            placeholder="grammar, basic, particle"
          />
        </div>

        <JlptButton
          type="submit"
          variant="primary"
          size="large"
          fullWidth
          icon="fas fa-plus"
        >
          Add Exercise
        </JlptButton>
      </form>
    </div>
  );

  const renderAiGenerator = () => (
    <div className="jlptAdminPage__aiGenerator">
      <div className="jlptAdminPage__formRow">
        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Level</label>
          <select
            value={exerciseForm.level}
            onChange={(e) => handleFormChange('level', e.target.value)}
            className="jlptAdminPage__select"
          >
            {JLPT_LEVELS.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </div>
        
        <div className="jlptAdminPage__formGroup">
          <label className="jlptAdminPage__label">Type</label>
          <select
            value={exerciseForm.type}
            onChange={(e) => handleFormChange('type', e.target.value)}
            className="jlptAdminPage__select"
          >
            {EXERCISE_TYPES.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="jlptAdminPage__formGroup">
        <label className="jlptAdminPage__label">AI Prompt</label>
        <textarea
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          className="jlptAdminPage__textarea"
          rows="4"
          placeholder="Describe the type of exercises you want to generate..."
        />
      </div>

      <JlptButton
        onClick={handleAiGenerate}
        variant="secondary"
        size="large"
        fullWidth
        loading={isGenerating}
        icon="fas fa-magic"
      >
        {isGenerating ? 'Generating...' : 'Generate Exercises'}
      </JlptButton>

      {generatedExercises.length > 0 && (
        <div className="jlptAdminPage__generatedExercises">
          <h3 className="jlptAdminPage__subtitle">Generated Exercises</h3>
          <div className="jlptAdminPage__exerciseGrid">
            {generatedExercises.map((exercise, index) => (
              <JlptCard
                key={exercise.id || index}
                title={`${exercise.level} ${exercise.type}`}
                level={exercise.level}
                className="jlptAdminPage__exerciseCard"
                actions={
                  <div className="jlptAdminPage__cardActions">
                    <JlptButton
                      variant="primary"
                      size="small"
                      onClick={() => handleAcceptGenerated(exercise)}
                      icon="fas fa-check"
                    >
                      Accept
                    </JlptButton>
                    <JlptButton
                      variant="outline"
                      size="small"
                      onClick={() => setGeneratedExercises(prev => 
                        prev.filter(ex => ex.id !== exercise.id)
                      )}
                      icon="fas fa-times"
                    >
                      Reject
                    </JlptButton>
                  </div>
                }
              >
                <div className="jlptAdminPage__exercisePreview">
                  <p><strong>Question:</strong> {exercise.question}</p>
                  <p><strong>Options:</strong> {exercise.options?.join(', ')}</p>
                  <p><strong>Answer:</strong> {exercise.correctAnswer}</p>
                  {exercise.explanation && (
                    <p><strong>Explanation:</strong> {exercise.explanation}</p>
                  )}
                </div>
              </JlptCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="jlptAdminPage jlptAdminPage--loading">
        <div className="jlptAdminPage__spinner">Loading Admin Panel...</div>
      </div>
    );
  }

  return (
    <div className="jlptAdminPage">
      <div className="jlptAdminPage__container">
        <header className="jlptAdminPage__header">
          <h1 className="jlptAdminPage__title">JLPT Admin Panel</h1>
          <p className="jlptAdminPage__description">
            Add and manage JLPT exercises for all levels and types
          </p>
        </header>

        <div className="jlptAdminPage__tabs">
          <JlptButton
            variant={activeTab === 'manual' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('manual')}
            icon="fas fa-edit"
          >
            Manual Entry
          </JlptButton>
          <JlptButton
            variant={activeTab === 'ai' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('ai')}
            icon="fas fa-robot"
          >
            AI Generator
          </JlptButton>
        </div>

        <main className="jlptAdminPage__main">
          {activeTab === 'manual' && renderManualForm()}
          {activeTab === 'ai' && renderAiGenerator()}
        </main>
      </div>
    </div>
  );
}
