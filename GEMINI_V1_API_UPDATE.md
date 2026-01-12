# Gemini API v1 Update

## Issue Fixed

The SDK was using the `v1beta` API endpoint, but Gemini 1.5 models (`gemini-1.5-flash`, `gemini-1.5-pro`) require the `v1` API endpoint.

## Root Cause

- ❌ **v1beta endpoint**: `/v1beta/models/gemini-1.5-flash:generateContent`
- ✅ **v1 endpoint**: `/v1/models/gemini-1.5-flash:generateContent`

The `v1beta` API does not support Gemini 1.5 models.

## Solution Implemented

Switched from using the `@google/generative-ai` SDK (which defaults to v1beta) to direct REST API calls using the `v1` endpoint.

## Changes Made

**File:** `backend/config/gemini.js`

### Before (using SDK with v1beta):
```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(API_KEY);

export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

// Usage: model.generateContent(prompt)
```

### After (using REST API with v1):
```javascript
const BASE_URL = 'https://generativelanguage.googleapis.com/v1'; // Use v1, not v1beta

const generateContent = async (model, prompt) => {
  const url = `${BASE_URL}/models/${model}:generateContent`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': API_KEY,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  });
  
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
};
```

## API Endpoint

**Correct endpoint (v1):**
```
POST https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent
```

**Headers:**
- `Content-Type: application/json`
- `x-goog-api-key: YOUR_API_KEY`

**Request Body:**
```json
{
  "contents": [
    {
      "parts": [{ "text": "Your prompt here" }]
    }
  ]
}
```

## Benefits

- ✅ Uses stable v1 API endpoint
- ✅ Full control over API version
- ✅ Works with Gemini 1.5 models
- ✅ No dependency on SDK version limitations
- ✅ Direct REST API calls

## Model Configuration

Current model: `gemini-1.5-flash`

To change the model, update the return value in `getGeminiModel()`:
```javascript
export const getGeminiModel = () => {
  return 'gemini-1.5-pro'; // or 'gemini-1.5-flash'
};
```

## Testing

After updating, restart the backend server:
```bash
cd backend
npm run dev
```

The system will now use the v1 API endpoint for all Gemini API calls.
