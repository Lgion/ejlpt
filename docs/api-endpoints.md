# JLPT Application API Documentation

## Overview
This document describes the API endpoints available in the JLPT (Japanese Language Proficiency Test) simulation application.

## Base URL
- Development: `http://localhost:3000/api`
- Production: `https://your-domain.com/api`

## Authentication
Most endpoints require user authentication via Clerk. Admin endpoints require additional role verification.

## Endpoints

### 1. Exercises API

#### GET /api/exercises
Retrieve exercises for a specific JLPT level and type.

**Parameters:**
- `level` (required): JLPT level (N5, N4, N3, N2, N1)
- `type` (required): Exercise type (vocabulary, grammar, reading, listening, kanji)
- `count` (optional): Number of exercises to return (default: 10)

**Example Request:**
```
GET /api/exercises?level=N5&type=vocabulary&count=5
```

**Response:**
```json
[
  {
    "id": "exercise_id",
    "level": "N5",
    "type": "vocabulary",
    "question": "What does \"こんにちは\" mean?",
    "options": ["Hello", "Goodbye", "Thank you", "Excuse me"],
    "correctAnswer": "Hello",
    "explanation": "こんにちは (konnichiwa) is a common Japanese greeting meaning \"hello\".",
    "tags": ["greeting", "basic"],
    "difficulty": 1,
    "solutions": [],
    "translations": []
  }
]
```

**Status Codes:**
- 200: Success
- 400: Invalid parameters
- 500: Server error

---

### 2. Generate Exercises API

#### POST /api/generate-exercises
Generate exercises using AI (Gemini) based on a prompt.

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "prompt": "Generate vocabulary exercises about food",
  "level": "N5",
  "type": "vocabulary",
  "count": 5
}
```

**Response:**
```json
[
  {
    "id": "ai_generated_id",
    "level": "N5",
    "type": "vocabulary",
    "question": "Generated question",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswer": "Option 1",
    "explanation": "Generated explanation",
    "tags": ["generated", "food"],
    "difficulty": 1
  }
]
```

**Status Codes:**
- 200: Success
- 400: Invalid request
- 401: Unauthorized
- 403: Forbidden (not admin)
- 500: Server error

---

### 3. Translation API

#### POST /api/translate
Translate Japanese text to target language.

**Request Body:**
```json
{
  "text": "こんにちは",
  "targetLanguage": "en"
}
```

**Response:**
```json
{
  "translation": "Hello"
}
```

**Status Codes:**
- 200: Success
- 400: Invalid request
- 500: Server error

---

## Data Models

### Exercise Model
```typescript
interface Exercise {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  type: 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'kanji';
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  tags: string[];
  difficulty: number; // 1-5
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}
```

### User Model
```typescript
interface User {
  id: string;
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### ExamResult Model
```typescript
interface ExamResult {
  id: string;
  userId: string;
  exerciseId: string;
  level: string;
  type: string;
  isCorrect: boolean;
  timeSpent?: number;
  createdAt: string;
}
```

## Error Handling

All API endpoints return errors in the following format:

```json
{
  "error": "Error message description",
  "code": "ERROR_CODE",
  "details": "Additional error details (optional)"
}
```

## Rate Limiting

- General endpoints: 100 requests per minute per IP
- AI generation endpoints: 10 requests per minute per user
- Translation endpoints: 50 requests per minute per IP

## Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL=postgresql://...

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# Google AI (optional, fallback data used if not provided)
GOOGLE_AI_API_KEY=your_gemini_api_key
```

## Usage Examples

### JavaScript/TypeScript
```javascript
// Fetch exercises
const response = await fetch('/api/exercises?level=N5&type=vocabulary');
const exercises = await response.json();

// Generate exercises (admin only)
const generateResponse = await fetch('/api/generate-exercises', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: 'Generate basic vocabulary exercises',
    level: 'N5',
    type: 'vocabulary',
    count: 5
  })
});
const generatedExercises = await generateResponse.json();

// Translate text
const translateResponse = await fetch('/api/translate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: 'こんにちは',
    targetLanguage: 'en'
  })
});
const { translation } = await translateResponse.json();
```

## Testing

Use the following test data for development:

```javascript
// Test exercise data
const testExercise = {
  level: 'N5',
  type: 'vocabulary',
  question: 'What does "ありがとう" mean?',
  options: ['Hello', 'Goodbye', 'Thank you', 'Excuse me'],
  correctAnswer: 'Thank you'
};

// Test translation
const testTranslation = {
  text: 'おはよう',
  targetLanguage: 'en'
};
```
