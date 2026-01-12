import dotenv from 'dotenv';

dotenv.config();

// API key should be set in .env file (not committed to Git)
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  throw new Error('GEMINI_API_KEY is not set. Please add it to your .env file.');
}
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'; // Use v1beta for newer models

// Helper function to call Gemini API using v1beta endpoint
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

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Gemini API error: ${response.status} ${response.statusText}. ${JSON.stringify(errorData)}`
    );
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
};

export const getGeminiModel = () => {
  // Use latest stable model: gemini-2.5-flash (or gemini-flash alias)
  return 'gemini-2.5-flash'; // Latest stable Flash model
};

export const generateCourseWithSections = async (courseTitle, courseDescription, skill, numberOfSections = 5) => {
  try {
    const model = getGeminiModel();
    const prompt = `Create a comprehensive course structure for "${courseTitle}" in the skill area: ${skill}.

Course Description: ${courseDescription}

Generate ${numberOfSections} course sections with the following structure for each section:
1. Section title
2. Brief description
3. YouTube video ID (11-character ID like "dQw4w9WgXcQ" - MUST be a real, popular educational video ID that directly relates to the section topic)
4. Detailed theory content (at least 300 words)

IMPORTANT INSTRUCTIONS FOR YouTube Video IDs:
- The youtubeVideoId MUST be highly relevant to the section title and content
- Use well-known educational YouTube channels and popular tutorial videos
- For React topics: use videos from channels like Traversy Media, freeCodeCamp, The Net Ninja
- For Node.js topics: use videos from channels like Programming with Mosh, Net Ninja, freeCodeCamp
- For Python topics: use videos from channels like Corey Schafer, freeCodeCamp, Tech With Tim
- For UI/UX topics: use videos from channels like Flux, AJ&Smart, The Futur
- For DevOps topics: use videos from channels like TechWorld with Nana, freeCodeCamp
- Search your knowledge for specific video IDs from these channels that match the section topic
- Example format: For "React Hooks Tutorial", use a real video ID like "TNhaISOUy6Q" (from a real React Hooks tutorial)
- DO NOT use generic placeholder IDs - use real, relevant video IDs from your knowledge

Return the response in JSON format:
{
  "sections": [
    {
      "title": "Section Title",
      "description": "Section description",
      "youtubeVideoId": "11characterID",
      "theoryContent": "Detailed theory content here (at least 300 words)..."
    }
  ]
}

IMPORTANT: For youtubeVideoId, provide a REAL, POPULAR, and HIGHLY RELEVANT 11-character YouTube video ID that matches the section topic exactly.

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, just the raw JSON object.

Only return valid JSON, no additional text.`;

    const text = await generateContent(model, prompt);
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating course:', error);
    throw new Error('Failed to generate course: ' + error.message);
  }
};

export const generateAssessmentQuestions = async (assessmentTitle, skill, level, numberOfQuestions = 30) => {
  try {
    const model = getGeminiModel();
    const prompt = `Generate ${numberOfQuestions} multiple-choice assessment questions for "${assessmentTitle}" in the skill area: ${skill}.
    
Level: ${level} (${level === 'Beginner' ? 'Basic concepts and fundamentals' : level === 'Intermediate' ? 'Moderate complexity with practical applications' : 'Advanced topics with complex scenarios'})

Requirements:
- All questions must be based on curated open-source concepts and verified knowledge
- Each question must have exactly 4 options (A, B, C, D) and one correct answer
- Questions must be relevant to ${skill} at ${level} level
- All questions must have verified, correct answers
- Questions should test understanding, not just memorization
- Mix of conceptual and practical questions

Return the response in JSON format:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "correctAnswer": "A",
      "explanation": "Brief explanation of the correct answer"
    }
  ]
}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, just the raw JSON object.
All questions must have verified answers based on open-source documentation and best practices.`;

    const text = await generateContent(model, prompt);
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating assessment questions:', error);
    throw new Error('Failed to generate assessment questions: ' + error.message);
  }
};

export const generateQuiz = async (theoryContent, sectionTitle, numberOfQuestions = 5) => {
  try {
    const model = getGeminiModel();
    const prompt = `Based on the following course section content, generate ${numberOfQuestions} multiple-choice quiz questions with exactly 4 options each (A, B, C, D) and one correct answer.

Section Title: ${sectionTitle}

Theory Content:
${theoryContent}

Generate questions in JSON format like this:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "correctAnswer": "A"
    }
  ]
}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, just the raw JSON object.

Only return valid JSON, no additional text.`;

    const text = await generateContent(model, prompt);
    
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating quiz:', error);
    throw new Error('Failed to generate quiz: ' + error.message);
  }
};
