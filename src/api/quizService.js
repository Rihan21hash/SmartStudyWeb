import { askAI } from './ai';

/**
 * Generate Quiz from content
 * Returns parsed quiz questions in JSON format
 */
export async function generateQuiz(content, numQuestions = 10) {
  const prompt = `Generate exactly ${numQuestions} multiple choice questions (MCQ) from this content: "${content}"

Return the response as a valid JSON array with this exact format:
[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0,
    "explanation": "Brief explanation of the correct answer"
  }
]

Important: Only return valid JSON, no other text before or after.`;

  try {
    const response = await askAI(prompt);
    
    // Try to extract JSON from response (AI might add extra text)
    let jsonString = response.trim();
    
    // Remove markdown code blocks if present
    jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    // Try to find JSON array in response
    const jsonMatch = jsonString.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      jsonString = jsonMatch[0];
    }
    
    const quizData = JSON.parse(jsonString);
    
    // Validate structure
    if (!Array.isArray(quizData) || quizData.length === 0) {
      throw new Error('Invalid quiz format: expected array of questions');
    }
    
    // Validate each question
    quizData.forEach((q, index) => {
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4) {
        throw new Error(`Invalid question format at index ${index}`);
      }
      if (typeof q.correct !== 'number' || q.correct < 0 || q.correct > 3) {
        throw new Error(`Invalid correct answer index at question ${index}`);
      }
    });
    
    return quizData;
  } catch (error) {
    console.error('Error generating quiz:', error);
    throw new Error('Failed to generate quiz. Please try again with different content.');
  }
}
