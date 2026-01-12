# Gemini Quiz Generation

## Overview

The system now uses **Gemini AI** for both:
- Course section generation
- Quiz generation

OpenAI is no longer used for quiz generation.

## Configuration

All AI functionality uses Gemini:
- **Gemini AI** (`gemini-pro` model) - Used for course section generation
- **Gemini AI** (`gemini-pro` model) - Used for quiz generation

## Files Updated

1. **`backend/config/gemini.js`**
   - Added `generateQuiz()` function for quiz generation
   - Uses the same Gemini model as course generation

2. **`backend/scripts/initCourses.js`**
   - Updated to import `generateQuiz` from `gemini.js` instead of `openai.js`

3. **`backend/scripts/ensureSections.js`**
   - Updated to import `generateQuiz` from `gemini.js` instead of `openai.js`

4. **`backend/routes/sections.js`**
   - Updated to import `generateQuiz` from `gemini.js` instead of `openai.js`
   - Updated comment to reflect Gemini usage

## Environment Variables

You only need:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

The `OPENAI_API_KEY` is no longer required for quiz generation.

## Quiz Generation

Quizzes are generated using Gemini AI with:
- 5 multiple-choice questions per quiz (configurable)
- 4 options per question (A, B, C, D)
- 70% passing score

## Model Configuration

Current model: `gemini-pro`

To change the model, edit `backend/config/gemini.js`:

```javascript
export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-pro' });
};
```

Both course generation and quiz generation use the same model function.

## Benefits

- ✅ Single AI provider (Gemini) for all AI features
- ✅ Consistent API key management
- ✅ Unified model configuration
- ✅ Reduced dependencies (no OpenAI package needed for quiz generation)
