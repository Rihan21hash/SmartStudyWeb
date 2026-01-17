import { askAI } from './ai';

/**
 * Generate Flashcards from content
 * Returns parsed flashcard pairs in JSON format
 */
export async function generateFlashcards(content) {
  const prompt = `Create flashcards from this content: "${content}"

Return the response as a valid JSON array with this exact format:
[
  {
    "front": "Question or term",
    "back": "Answer or explanation"
  }
]

Create 10-15 flashcards covering key concepts. Only return valid JSON, no other text before or after.`;

  try {
    const response = await askAI(prompt);
    
    // Try to extract JSON from response
    let jsonString = response.trim();
    
    // Remove markdown code blocks if present
    jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    // Try to find JSON array in response
    const jsonMatch = jsonString.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      jsonString = jsonMatch[0];
    }
    
    const flashcardData = JSON.parse(jsonString);
    
    // Validate structure
    if (!Array.isArray(flashcardData) || flashcardData.length === 0) {
      throw new Error('Invalid flashcard format: expected array of cards');
    }
    
    // Validate each card
    flashcardData.forEach((card, index) => {
      if (!card.front || !card.back) {
        throw new Error(`Invalid flashcard format at index ${index}`);
      }
    });
    
    return flashcardData;
  } catch (error) {
    console.error('Error generating flashcards:', error);
    throw new Error('Failed to generate flashcards. Please try again with different content.');
  }
}
