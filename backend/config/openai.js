import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateQuiz = async (theoryContent, sectionTitle, numberOfQuestions = 5) => {
  try {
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

Only return valid JSON, no additional text.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert quiz generator. Generate clear, educational quiz questions based on the provided content. Always return valid JSON only.',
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
    console.error('Error generating quiz:', error);
    throw new Error('Failed to generate quiz: ' + error.message);
  }
};

export default openai;
