/**
 * Prisma Seed Script for JLPT Application
 * Populates SQLite database with sample exercises and data
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Sample exercises for N5 level
  const n5Exercises = [
    {
      level: 'N5',
      type: 'VOCABULARY',
      question: 'What does "こんにちは" mean?',
      options: JSON.stringify(['Hello', 'Goodbye', 'Thank you', 'Excuse me']),
      correctAnswer: 'Hello',
      explanation: 'こんにちは (konnichiwa) is a common Japanese greeting meaning "hello".',
      tags: JSON.stringify(['greeting', 'basic']),
      difficulty: 1
    },
    {
      level: 'N5',
      type: 'VOCABULARY',
      question: 'What does "ありがとう" mean?',
      options: JSON.stringify(['Hello', 'Goodbye', 'Thank you', 'Excuse me']),
      correctAnswer: 'Thank you',
      explanation: 'ありがとう (arigatou) means "thank you" in Japanese.',
      tags: JSON.stringify(['gratitude', 'basic']),
      difficulty: 1
    },
    {
      level: 'N5',
      type: 'GRAMMAR',
      question: 'Choose the correct particle: 私___学生です。',
      options: JSON.stringify(['は', 'が', 'を', 'に']),
      correctAnswer: 'は',
      explanation: 'は (wa) is the topic particle used to mark the topic of the sentence.',
      tags: JSON.stringify(['particle', 'basic']),
      difficulty: 1
    },
    {
      level: 'N5',
      type: 'READING',
      question: 'Read the following: "きょうはいいてんきです。" What does it mean?',
      options: JSON.stringify(['Today is good weather', 'Yesterday was cold', 'Tomorrow will rain', 'It is hot today']),
      correctAnswer: 'Today is good weather',
      explanation: 'きょう (kyou) = today, いい (ii) = good, てんき (tenki) = weather',
      tags: JSON.stringify(['weather', 'basic']),
      difficulty: 1
    },
    {
      level: 'N5',
      type: 'KANJI',
      question: 'What is the reading of this kanji: 人',
      options: JSON.stringify(['ひと', 'いぬ', 'ねこ', 'とり']),
      correctAnswer: 'ひと',
      explanation: '人 (hito) means "person" in Japanese.',
      tags: JSON.stringify(['basic-kanji', 'people']),
      difficulty: 1
    }
  ];

  // Sample exercises for N4 level
  const n4Exercises = [
    {
      level: 'N4',
      type: 'VOCABULARY',
      question: 'What does "勉強" mean?',
      options: JSON.stringify(['Study', 'Work', 'Play', 'Sleep']),
      correctAnswer: 'Study',
      explanation: '勉強 (benkyou) means "study" or "learning".',
      tags: JSON.stringify(['education', 'daily-life']),
      difficulty: 2
    },
    {
      level: 'N4',
      type: 'GRAMMAR',
      question: 'Choose the correct form: 昨日映画___見ました。',
      options: JSON.stringify(['を', 'に', 'で', 'と']),
      correctAnswer: 'を',
      explanation: 'を (wo) is the direct object particle used with verbs like 見る (to see).',
      tags: JSON.stringify(['particle', 'object']),
      difficulty: 2
    }
  ];

  // Sample exercises for N3 level
  const n3Exercises = [
    {
      level: 'N3',
      type: 'VOCABULARY',
      question: 'What does "環境" mean?',
      options: JSON.stringify(['Environment', 'Economy', 'Education', 'Entertainment']),
      correctAnswer: 'Environment',
      explanation: '環境 (kankyou) means "environment" or "surroundings".',
      tags: JSON.stringify(['environment', 'society']),
      difficulty: 3
    }
  ];

  // Combine all exercises
  const allExercises = [...n5Exercises, ...n4Exercises, ...n3Exercises];

  // Create exercises
  console.log('📚 Creating exercises...');
  for (const exercise of allExercises) {
    await prisma.exercise.create({
      data: exercise
    });
  }

  // Create sample translations
  console.log('🌐 Creating translations...');
  const translations = [
    {
      originalText: 'こんにちは',
      translatedText: 'Hello',
      language: 'en'
    },
    {
      originalText: 'こんにちは',
      translatedText: 'Bonjour',
      language: 'fr'
    },
    {
      originalText: 'ありがとう',
      translatedText: 'Thank you',
      language: 'en'
    },
    {
      originalText: 'ありがとう',
      translatedText: 'Merci',
      language: 'fr'
    },
    {
      originalText: '勉強',
      translatedText: 'Study',
      language: 'en'
    },
    {
      originalText: '勉強',
      translatedText: 'Étude',
      language: 'fr'
    }
  ];

  for (const translation of translations) {
    await prisma.translation.create({
      data: translation
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log(`📊 Created ${allExercises.length} exercises`);
  console.log(`🌐 Created ${translations.length} translations`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
