/**
 * JLPT AI Exercise Generation API
 * Uses Google Gemini AI to generate JLPT exercises
 */

import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

export async function POST(request) {
  try {
    const { prompt, level, type, count = 5 } = await request.json();

    if (!prompt || !level || !type) {
      return NextResponse.json(
        { error: 'Prompt, level, and type are required' },
        { status: 400 }
      );
    }

    if (!process.env.GOOGLE_AI_API_KEY) {
      // Return mock data if API key is not configured
      return NextResponse.json(generateMockExercises(level, type, count));
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const systemPrompt = `You are a JLPT (Japanese Language Proficiency Test) exercise generator. 
    Generate ${count} exercises for JLPT ${level} level, ${type} type.
    
    Requirements:
    - Each exercise must have a question in Japanese (with English if needed)
    - Provide exactly 4 multiple choice options
    - Include the correct answer
    - Add a detailed explanation
    - Use appropriate difficulty for ${level} level
    - Include relevant tags
    
    Return the response as a valid JSON array with this exact structure:
    [
      {
        "id": "generated_unique_id",
        "level": "${level}",
        "type": "${type}",
        "question": "Japanese question text",
        "options": ["option1", "option2", "option3", "option4"],
        "correctAnswer": "correct_option_text",
        "explanation": "Detailed explanation in English",
        "tags": ["tag1", "tag2"],
        "difficulty": 1-5
      }
    ]
    
    User prompt: ${prompt}`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text();

    try {
      // Extract JSON from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON array found in response');
      }

      const exercises = JSON.parse(jsonMatch[0]);
      
      // Validate and clean the exercises
      const validatedExercises = exercises.map((exercise, index) => ({
        id: `ai_${Date.now()}_${index}`,
        level: level.toUpperCase(),
        type: type.toLowerCase(),
        question: exercise.question || `Generated question ${index + 1}`,
        options: Array.isArray(exercise.options) ? exercise.options.slice(0, 4) : ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
        correctAnswer: exercise.correctAnswer || exercise.options?.[0] || 'Option 1',
        explanation: exercise.explanation || 'Generated explanation',
        tags: Array.isArray(exercise.tags) ? exercise.tags : ['generated'],
        difficulty: Math.max(1, Math.min(5, exercise.difficulty || 1))
      }));

      return NextResponse.json(validatedExercises);

    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Return mock data as fallback
      return NextResponse.json(generateMockExercises(level, type, count));
    }

  } catch (error) {
    console.error('Error generating exercises:', error);
    
    // Return mock data as fallback
    const { level, type, count = 5 } = await request.json();
    return NextResponse.json(generateMockExercises(level, type, count));
  }
}

function generateMockExercises(level, type, count) {
  const mockTemplates = {
    vocabulary: {
      N5: {
        question: 'What does "{word}" mean?',
        options: ['Hello', 'Goodbye', 'Thank you', 'Excuse me'],
        correctAnswer: 'Hello',
        explanation: 'This is a basic Japanese greeting.',
        tags: ['greeting', 'basic']
      }
    },
    grammar: {
      N5: {
        question: 'Choose the correct particle: 私___学生です。',
        options: ['は', 'が', 'を', 'に'],
        correctAnswer: 'は',
        explanation: 'は (wa) is the topic particle.',
        tags: ['particle', 'basic']
      }
    },
    reading: {
      N5: {
        question: 'Read: "きょうはいいてんきです。" What does it mean?',
        options: ['Today is good weather', 'Yesterday was cold', 'Tomorrow will rain', 'It is hot today'],
        correctAnswer: 'Today is good weather',
        explanation: 'きょう = today, いい = good, てんき = weather',
        tags: ['weather', 'reading']
      }
    },
    listening: {
      N5: {
        question: 'Listen to the audio and choose the correct meaning.',
        options: ['Good morning', 'Good evening', 'Good night', 'Good afternoon'],
        correctAnswer: 'Good morning',
        explanation: 'おはよう means "good morning".',
        tags: ['greeting', 'listening']
      }
    },
    kanji: {
      N5: {
        question: 'What is the reading of: 人',
        options: ['ひと', 'いぬ', 'ねこ', 'とり'],
        correctAnswer: 'ひと',
        explanation: '人 (hito) means "person".',
        tags: ['basic-kanji', 'people']
      }
    }
  };

  const template = mockTemplates[type]?.[level] || mockTemplates.vocabulary.N5;
  
  return Array.from({ length: count }, (_, index) => ({
    id: `mock_${Date.now()}_${index}`,
    level: level.toUpperCase(),
    type: type.toLowerCase(),
    question: template.question.replace('{word}', `Word${index + 1}`),
    options: template.options,
    correctAnswer: template.correctAnswer,
    explanation: template.explanation,
    tags: template.tags,
    difficulty: Math.min(5, Math.max(1, Math.floor(Math.random() * 3) + 1))
  }));
}
