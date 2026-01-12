# Gemini API Setup

## Current Status

The codebase is now configured to use **Gemini AI** for course section generation instead of OpenAI.

## Configuration

The system uses:
- **Gemini AI** for course section generation (`backend/config/gemini.js`)
- **OpenAI** for quiz generation (`backend/config/openai.js`)

## Model Used

Currently using: `gemini-pro`

To change the model, edit `backend/config/gemini.js`:

```javascript
export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-pro' });
};
```

## Common Gemini Model Names

- `gemini-pro` (currently used)
- `gemini-1.5-flash`
- `gemini-1.5-pro`
- `gemini-1.0-pro`

## Troubleshooting

If you're getting 404 errors with Gemini models:

1. **Check your API Key**: Ensure `GEMINI_API_KEY` is set in `backend/.env`
2. **Enable Gemini API**: Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Navigate to "APIs & Services" > "Library"
   - Search for "Generative Language API"
   - Enable it for your project
3. **Verify API Key Permissions**: Ensure your API key has access to Gemini models
4. **Check Model Availability**: Some models may not be available in all regions

## Environment Variables

Make sure `backend/.env` contains:

```env
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

## Testing

To test if Gemini is working, you can check the backend logs when the server starts. The system will attempt to generate sections for courses that don't have any.
