# Migration from Gemini to OpenAI for Course Generation

## Issue

The Gemini API models (`gemini-pro`, `gemini-1.5-flash`, `gemini-1.5-pro`) are returning 404 errors, indicating they are either:
- Not available with the current API key
- Not enabled in Google Cloud Console
- Require different API access

## Solution

Since OpenAI is already working for quiz generation, we've migrated course section generation to also use OpenAI (GPT-4).

## Changes Made

1. **Created `backend/config/openaiCourseGenerator.js`**
   - Uses OpenAI GPT-4 to generate course structures with sections
   - Same JSON format as Gemini implementation
   - Generates sections with titles, descriptions, YouTube keywords, and theory content

2. **Updated Scripts**
   - `backend/scripts/initCourses.js` - Now uses OpenAI instead of Gemini
   - `backend/scripts/ensureSections.js` - Now uses OpenAI instead of Gemini

3. **Updated Routes**
   - `backend/routes/courses.js` - Now uses OpenAI instead of Gemini

## Benefits

- ✅ Uses single API provider (OpenAI) for both course and quiz generation
- ✅ GPT-4 provides excellent course content generation
- ✅ Consistent API key management (only need OpenAI key)
- ✅ No dependency on Gemini API availability

## Environment Variables

You only need:
```env
OPENAI_API_KEY=your_openai_api_key
```

The `GEMINI_API_KEY` is no longer required for course generation.

## Usage

The scripts work exactly the same way:
- `npm run ensure-sections` - Generates sections for courses without sections
- Automatic generation on startup - Detects courses without sections and generates them

## Notes

- Course generation now uses OpenAI GPT-4 instead of Gemini
- Quiz generation continues to use OpenAI GPT-4 (unchanged)
- All functionality remains the same, just using different AI provider
- If you want to use Gemini in the future, you'll need to:
  1. Enable Gemini API in Google Cloud Console
  2. Ensure your API key has access to the models
  3. Revert the imports to use `gemini.js` instead of `openaiCourseGenerator.js`
