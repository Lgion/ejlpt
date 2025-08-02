'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useJlptData } from './providers/JlptDataProvider';
import JlptButton from './components/JlptButton';
import JlptCard from './components/JlptCard';

const JLPT_LEVELS = [
  {
    level: 'N5',
    title: 'JLPT N5',
    description: 'Beginner Level - Basic Japanese',
    color: 'n5',
    difficulty: 1,
    topics: ['Basic vocabulary', 'Hiragana/Katakana', 'Simple grammar']
  },
  {
    level: 'N4',
    title: 'JLPT N4',
    description: 'Elementary Level - Everyday Japanese',
    color: 'n4',
    difficulty: 2,
    topics: ['Extended vocabulary', 'Basic kanji', 'Common expressions']
  },
  {
    level: 'N3',
    title: 'JLPT N3',
    description: 'Intermediate Level - Daily Conversation',
    color: 'n3',
    difficulty: 3,
    topics: ['Complex grammar', 'More kanji', 'Reading comprehension']
  },
  {
    level: 'N2',
    title: 'JLPT N2',
    description: 'Upper Intermediate - Academic/Business',
    color: 'n2',
    difficulty: 4,
    topics: ['Advanced grammar', 'Academic vocabulary', 'News articles']
  },
  {
    level: 'N1',
    title: 'JLPT N1',
    description: 'Advanced Level - Near-Native Proficiency',
    color: 'n1',
    difficulty: 5,
    topics: ['Complex texts', 'Abstract concepts', 'Professional Japanese']
  }
];

export default function Home() {
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const { userProgress, loading } = useJlptData();

  const handleLevelSelect = (level) => {
    if (isSignedIn) {
      router.push(`/exam/${level.toLowerCase()}`);
    } else {
      router.push('/sign-in');
    }
  };

  const handleQuickPractice = () => {
    if (isSignedIn) {
      router.push('/practice');
    } else {
      router.push('/sign-in');
    }
  };

  const renderDifficultyStars = (difficulty) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        style={{
          color: i < difficulty ? '#FFC107' : '#E0E0E0',
          fontSize: '16px'
        }}
      >
        ★
      </span>
    ));
  };

  const getProgressForLevel = (level) => {
    if (!userProgress[level]) return 0;
    const levelProgress = userProgress[level];
    const totalCompleted = Object.values(levelProgress).reduce((sum, type) => sum + (type.completed || 0), 0);
    const totalPossible = Object.values(levelProgress).reduce((sum, type) => sum + (type.total || 0), 0);
    return totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="jlptHomePage jlptHomePage--loading">
        <div className="jlptHomePage__spinner">Loading EJLPT...</div>
      </div>
    );
  }

  return (
    <div className="jlptHomePage">
      <header className="jlptHomePage__header">
        <div className="jlptHomePage__container">
          <h1 className="jlptHomePage__title">
            <span className="jlptHomePage__titleMain">EJLPT</span>
            <span className="jlptHomePage__titleSub">Japanese Language Proficiency Test Simulator</span>
          </h1>
          <p className="jlptHomePage__description">
            Master the JLPT with our comprehensive simulation platform. 
            Practice all levels from N5 to N1 with AI-generated exercises.
          </p>
          
          {isSignedIn ? (
            <div className="jlptHomePage__userWelcome">
              <p>Welcome back, {user.firstName || user.emailAddresses[0]?.emailAddress}!</p>
              <JlptButton 
                variant="secondary" 
                onClick={handleQuickPractice}
                icon="fas fa-play"
              >
                Quick Practice
              </JlptButton>
            </div>
          ) : (
            <div className="jlptHomePage__authPrompt">
              <p>Sign in to track your progress and access all features</p>
              <JlptButton 
                variant="primary" 
                onClick={() => router.push('/sign-in')}
                icon="fas fa-user"
              >
                Sign In
              </JlptButton>
            </div>
          )}
        </div>
      </header>

      <main className="jlptHomePage__main">
        <div className="jlptHomePage__container">
          <section className="jlptHomePage__levels">
            <h2 className="jlptHomePage__sectionTitle">Choose Your JLPT Level</h2>
            <div className="jlptHomePage__levelGrid">
              {JLPT_LEVELS.map((levelData) => {
                const progress = isSignedIn ? getProgressForLevel(levelData.level) : 0;
                
                return (
                  <JlptCard
                    key={levelData.level}
                    title={levelData.title}
                    subtitle={levelData.description}
                    level={levelData.level}
                    onClick={() => handleLevelSelect(levelData.level)}
                    className="jlptHomePage__levelCard"
                    showProgress={isSignedIn && progress > 0}
                    progressValue={progress}
                    actions={
                      <div className="jlptHomePage__cardActions">
                        <div className="jlptHomePage__difficulty">
                          {renderDifficultyStars(levelData.difficulty)}
                        </div>
                        <JlptButton
                          variant={levelData.color}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLevelSelect(levelData.level);
                          }}
                        >
                          Start {levelData.level}
                        </JlptButton>
                      </div>
                    }
                  >
                    <div className="jlptHomePage__levelTopics">
                      <h4>Key Topics:</h4>
                      <ul>
                        {levelData.topics.map((topic, index) => (
                          <li key={index}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                    {isSignedIn && progress > 0 && (
                      <div className="jlptHomePage__progressInfo">
                        <p>Your Progress: {progress}% complete</p>
                      </div>
                    )}
                  </JlptCard>
                );
              })}
            </div>
          </section>

          <section className="jlptHomePage__features">
            <h2 className="jlptHomePage__sectionTitle">Features</h2>
            <div className="jlptHomePage__featureGrid">
              <JlptCard
                title="AI-Generated Exercises"
                className="jlptHomePage__featureCard"
              >
                <p>Practice with unlimited exercises generated by advanced AI for all JLPT levels and types.</p>
              </JlptCard>
              
              <JlptCard
                title="Progress Tracking"
                className="jlptHomePage__featureCard"
              >
                <p>Monitor your improvement across vocabulary, grammar, reading, listening, and kanji.</p>
              </JlptCard>
              
              <JlptCard
                title="Comprehensive Solutions"
                className="jlptHomePage__featureCard"
              >
                <p>Get detailed explanations and translations for every exercise to enhance your learning.</p>
              </JlptCard>
              
              <JlptCard
                title="Exam Simulation"
                className="jlptHomePage__featureCard"
              >
                <p>Experience realistic JLPT exam conditions with timed tests and authentic question formats.</p>
              </JlptCard>
            </div>
          </section>
        </div>
      </main>

      <footer className="jlptHomePage__footer">
        <div className="jlptHomePage__container">
          <p>&copy; 2024 EJLPT. Master Japanese with confidence.</p>
        </div>
      </footer>
    </div>
  );
}
