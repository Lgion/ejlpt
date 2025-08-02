/**
 * Translation API - Japanese to English translation
 * Uses Google Translate API or fallback translation system
 */

import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

export async function POST(request) {
  try {
    const { text, targetLanguage = 'en' } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required for translation' },
        { status: 400 }
      );
    }

    // If no API key, use fallback translation
    if (!process.env.GOOGLE_AI_API_KEY) {
      const fallbackTranslation = getFallbackTranslation(text, targetLanguage);
      return NextResponse.json({ translation: fallbackTranslation });
    }

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      const prompt = `Translate the following Japanese text to ${targetLanguage === 'en' ? 'English' : targetLanguage}. 
      Provide only the translation, no explanations or additional text.
      
      Japanese text: "${text}"`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const translation = response.text().trim();

      return NextResponse.json({ translation });

    } catch (aiError) {
      console.error('AI translation error:', aiError);
      // Fallback to basic translation
      const fallbackTranslation = getFallbackTranslation(text, targetLanguage);
      return NextResponse.json({ translation: fallbackTranslation });
    }

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}

// Comprehensive fallback translation system
function getFallbackTranslation(text, targetLanguage = 'en') {
  if (targetLanguage !== 'en') {
    return `[Translation to ${targetLanguage}: ${text}]`;
  }

  // Common Japanese words and phrases
  const translations = {
    // Greetings
    'こんにちは': 'Hello',
    'おはよう': 'Good morning',
    'おはようございます': 'Good morning (polite)',
    'こんばんは': 'Good evening',
    'おやすみ': 'Good night',
    'おやすみなさい': 'Good night (polite)',
    'さようなら': 'Goodbye',
    'また明日': 'See you tomorrow',
    'お疲れ様': 'Good work/Thank you for your hard work',

    // Basic expressions
    'ありがとう': 'Thank you',
    'ありがとうございます': 'Thank you (polite)',
    'すみません': 'Excuse me/Sorry',
    'ごめんなさい': 'I\'m sorry',
    'はい': 'Yes',
    'いいえ': 'No',
    'わかりません': 'I don\'t understand',
    'もう一度': 'One more time',
    'ゆっくり': 'Slowly',

    // Pronouns
    '私': 'I/me',
    'あなた': 'you',
    '彼': 'he',
    '彼女': 'she',
    '私たち': 'we',
    'あなたたち': 'you (plural)',
    '彼ら': 'they',

    // Family
    '家族': 'family',
    '父': 'father',
    '母': 'mother',
    '兄': 'older brother',
    '姉': 'older sister',
    '弟': 'younger brother',
    '妹': 'younger sister',
    '祖父': 'grandfather',
    '祖母': 'grandmother',

    // Numbers
    '一': 'one',
    '二': 'two',
    '三': 'three',
    '四': 'four',
    '五': 'five',
    '六': 'six',
    '七': 'seven',
    '八': 'eight',
    '九': 'nine',
    '十': 'ten',

    // Time
    '今日': 'today',
    '明日': 'tomorrow',
    '昨日': 'yesterday',
    '今': 'now',
    '時間': 'time',
    '朝': 'morning',
    '昼': 'noon/afternoon',
    '夜': 'night',
    '週': 'week',
    '月': 'month',
    '年': 'year',

    // Places
    '家': 'house/home',
    '学校': 'school',
    '会社': 'company',
    '病院': 'hospital',
    '駅': 'station',
    '空港': 'airport',
    '銀行': 'bank',
    '郵便局': 'post office',
    '図書館': 'library',
    '公園': 'park',

    // People
    '人': 'person',
    '学生': 'student',
    '先生': 'teacher',
    '医者': 'doctor',
    '友達': 'friend',
    '子供': 'child',
    '大人': 'adult',

    // Food and drink
    '食べ物': 'food',
    '飲み物': 'drink',
    '水': 'water',
    'お茶': 'tea',
    'コーヒー': 'coffee',
    'ご飯': 'rice/meal',
    'パン': 'bread',
    '肉': 'meat',
    '魚': 'fish',
    '野菜': 'vegetables',

    // Common verbs
    '食べる': 'to eat',
    '飲む': 'to drink',
    '見る': 'to see/watch',
    '聞く': 'to hear/listen',
    '話す': 'to speak',
    '読む': 'to read',
    '書く': 'to write',
    '行く': 'to go',
    '来る': 'to come',
    '帰る': 'to return',

    // Adjectives
    '大きい': 'big',
    '小さい': 'small',
    '新しい': 'new',
    '古い': 'old',
    '良い': 'good',
    '悪い': 'bad',
    '高い': 'expensive/tall',
    '安い': 'cheap',
    '美しい': 'beautiful',
    '面白い': 'interesting',

    // Languages and countries
    '日本語': 'Japanese language',
    '英語': 'English language',
    '中国語': 'Chinese language',
    '日本': 'Japan',
    'アメリカ': 'America',
    'イギリス': 'Britain',
    '中国': 'China',

    // Common particles and grammar
    'です': 'is/am/are (polite)',
    'である': 'is/am/are',
    'ます': '(polite verb ending)',
    'ました': '(past tense polite)',
    'ません': '(negative polite)',
    'ませんでした': '(past negative polite)',

    // Question words
    '何': 'what',
    'いつ': 'when',
    'どこ': 'where',
    'だれ': 'who',
    'なぜ': 'why',
    'どう': 'how',
    'いくら': 'how much',
    'いくつ': 'how many'
  };

  // Check for exact match first
  if (translations[text]) {
    return translations[text];
  }

  // Check for partial matches or common patterns
  for (const [japanese, english] of Object.entries(translations)) {
    if (text.includes(japanese)) {
      return text.replace(japanese, english);
    }
  }

  // If no translation found, return with brackets
  return `[Translation: ${text}]`;
}
