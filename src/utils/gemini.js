import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = 'AIzaSyCdYGufM759L5eVd51wFyCfQdRwaZVQ22k';
const genAI = new GoogleGenerativeAI(API_KEY);

export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-pro' });
};

export const generateCourseSuggestions = async (userActivity) => {
  try {
    const model = getGeminiModel();
    const prompt = `Based on the following user activity in a learning management system, suggest relevant courses:
    Activity: ${JSON.stringify(userActivity)}
    Provide 3-5 course suggestions in JSON format with title, description, and skill category.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return null;
  }
};

export const generateAssessmentSuggestions = async (userActivity) => {
  try {
    const model = getGeminiModel();
    const prompt = `Based on the following user activity in a learning management system, suggest relevant assessments:
    Activity: ${JSON.stringify(userActivity)}
    Provide 2-3 assessment suggestions in JSON format with title, description, and skill category.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return null;
  }
};
