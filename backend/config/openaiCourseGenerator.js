import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateCourseWithSections = async (courseTitle, courseDescription, skill, numberOfSections = 5) => {
  try {
    const prompt = `Create a comprehensive course structure for "${courseTitle}" in the skill area: ${skill}.

Course Description: ${courseDescription}

Generate ${numberOfSections} course sections with the following structure for each section:
1. Section title
2. Brief description
3. Suggested YouTube video topic/keywords (for finding relevant videos)
4. Detailed theory content (at least 300 words)

Return the response in JSON format:
{
  "sections": [
    {
      "title": "Section Title",
      "description": "Section description",
      "youtubeKeywords": "keywords for youtube video search",
      "theoryContent": "Detailed theory content here (at least 300 words)..."
    }
  ]
}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, just the raw JSON object.

Only return valid JSON, no additional text.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert course designer. Generate comprehensive course structures with detailed sections. Always return valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0].message.content.trim();
    
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Error generating course:', error);
    throw new Error('Failed to generate course: ' + error.message);
  }
};

export default openai;
