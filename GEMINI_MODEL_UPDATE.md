# Gemini Model Update

## Changes Made

Updated the Gemini model from the deprecated `gemini-pro` to the current `gemini-1.5-pro` model.

## Why This Change?

- `gemini-pro` was part of older docs/previews
- Google moved to versioned models (gemini-1.5-pro, gemini-1.5-flash)
- The v1beta API does not support the old `gemini-pro` alias
- This was causing 404 errors when trying to use Gemini

## Updated Configuration

**File:** `backend/config/gemini.js`

**Before:**
```javascript
export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-pro' });
};
```

**After:**
```javascript
export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
};
```

## Available Models

- **`gemini-1.5-pro`** - Currently used (more powerful, better quality)
- **`gemini-1.5-flash`** - Alternative (faster, cheaper)

To switch to Flash, simply change the model name in `backend/config/gemini.js`.

## Usage

Both course generation and quiz generation now use `gemini-1.5-pro`:
- Course section generation
- Quiz question generation

## Testing

After updating, restart the backend server:
```bash
cd backend
npm run dev
```

The system will now use the updated Gemini model for all AI-powered features.
