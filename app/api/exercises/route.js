/**
 * JLPT Exercises API - GET endpoint
 * Provides exercises for specific JLPT levels and types
 */

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const level = searchParams.get('level');
    const type = searchParams.get('type');
    const count = parseInt(searchParams.get('count')) || 10;

    // Validate parameters
    if (!level || !type) {
      return NextResponse.json(
        { error: 'Level and type parameters are required' },
        { status: 400 }
      );
    }

    const validLevels = ['N5', 'N4', 'N3', 'N2', 'N1'];
    const validTypes = ['VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING', 'KANJI'];

    if (!validLevels.includes(level.toUpperCase())) {
      return NextResponse.json(
        { error: 'Invalid level. Must be N5, N4, N3, N2, or N1' },
        { status: 400 }
      );
    }

    if (!validTypes.includes(type.toUpperCase())) {
      return NextResponse.json(
        { error: 'Invalid type. Must be vocabulary, grammar, reading, listening, or kanji' },
        { status: 400 }
      );
    }

    // Query exercises from database
    const exercises = await prisma.exercise.findMany({
      where: {
        level: level.toUpperCase(),
        type: type.toUpperCase()
      },
      include: {
        solutions: true,
        translations: true
      },
      take: count,
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transform exercises for frontend consumption
    const transformedExercises = exercises.map(exercise => ({
      id: exercise.id,
      level: exercise.level,
      type: exercise.type.toLowerCase(),
      question: exercise.question,
      options: JSON.parse(exercise.options || '[]'),
      correctAnswer: exercise.correctAnswer,
      explanation: exercise.explanation,
      tags: JSON.parse(exercise.tags || '[]'),
      difficulty: exercise.difficulty,
      solutions: exercise.solutions.map(solution => ({
        id: solution.id,
        solution: solution.solution,
        explanation: solution.explanation
      })),
      translations: exercise.translations.map(translation => ({
        id: translation.id,
        originalText: translation.originalText,
        translatedText: translation.translatedText,
        language: translation.language
      }))
    }));

    // If no exercises found, return sample data for development
    if (transformedExercises.length === 0) {
      const sampleExercises = generateSampleExercises(level, type.toLowerCase(), count);
      return NextResponse.json(sampleExercises);
    }

    return NextResponse.json(transformedExercises);

  } catch (error) {
    console.error('Error fetching exercises:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Generate sample exercises for development/fallback
function generateSampleExercises(level, type, count) {
  const sampleData = {
    N5: {
      vocabulary: [
        {
          id: 'n5_vocab_1',
          level: 'N5',
          type: 'vocabulary',
          question: 'What does "こんにちは" mean?',
          options: ['Hello', 'Goodbye', 'Thank you', 'Excuse me'],
          correctAnswer: 'Hello',
          explanation: 'こんにちは (konnichiwa) is a common Japanese greeting meaning "hello".',
          tags: ['greeting', 'basic'],
          difficulty: 1,
          solutions: [],
          translations: []
        },
        {
          id: 'n5_vocab_2',
          level: 'N5',
          type: 'vocabulary',
          question: 'What does "ありがとう" mean?',
          options: ['Hello', 'Goodbye', 'Thank you', 'Excuse me'],
          correctAnswer: 'Thank you',
          explanation: 'ありがとう (arigatou) means "thank you" in Japanese.',
          tags: ['gratitude', 'basic'],
          difficulty: 1,
          solutions: [],
          translations: []
        }
      ],
      grammar: [
        {
          id: 'n5_grammar_1',
          level: 'N5',
          type: 'grammar',
          question: 'Choose the correct particle: 私___学生です。',
          options: ['は', 'が', 'を', 'に'],
          correctAnswer: 'は',
          explanation: 'は (wa) is the topic particle used to mark the topic of the sentence.',
          tags: ['particle', 'basic'],
          difficulty: 1,
          solutions: [],
          translations: []
        }
      ],
      reading: [
        {
          id: 'n5_reading_1',
          level: 'N5',
          type: 'reading',
          question: 'Read the following: "きょうはいいてんきです。" What does it mean?',
          options: ['Today is good weather', 'Yesterday was cold', 'Tomorrow will rain', 'It is hot today'],
          correctAnswer: 'Today is good weather',
          explanation: 'きょう (kyou) = today, いい (ii) = good, てんき (tenki) = weather',
          tags: ['weather', 'basic'],
          difficulty: 1,
          solutions: [],
          translations: []
        }
      ],
      listening: [
        {
          id: 'n5_listening_1',
          level: 'N5',
          type: 'listening',
          question: 'Listen to the audio and choose the correct meaning.',
          options: ['Good morning', 'Good evening', 'Good night', 'Good afternoon'],
          correctAnswer: 'Good morning',
          explanation: 'おはよう (ohayou) means "good morning".',
          tags: ['greeting', 'time'],
          difficulty: 1,
          solutions: [],
          translations: []
        }
      ],
      kanji: [
        {
          id: 'n5_kanji_1',
          level: 'N5',
          type: 'kanji',
          question: 'What is the reading of this kanji: 人',
          options: ['ひと', 'いぬ', 'ねこ', 'とり'],
          correctAnswer: 'ひと',
          explanation: '人 (hito) means "person" in Japanese.',
          tags: ['basic-kanji', 'people'],
          difficulty: 1,
          solutions: [],
          translations: []
        }
      ]
    }
  };

  // Get sample exercises for the requested level and type
  const levelData = sampleData[level] || sampleData.N5;
  const typeData = levelData[type] || levelData.vocabulary;
  
  // Return requested number of exercises (repeat if necessary)
  const exercises = [];
  for (let i = 0; i < count; i++) {
    const exercise = typeData[i % typeData.length];
    exercises.push({
      ...exercise,
      id: `${exercise.id}_${i}` // Make IDs unique
    });
  }

  return exercises;
}
