import { useState } from 'react';
import Navbar from '../components/Navbar';
import { generateFlashcards } from '../api/flashcardService';

export default function Flashcards() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError('Please enter some content or topic');
      return;
    }

    setLoading(true);
    setError('');
    setFlashcards([]);
    setCurrentIndex(0);
    setFlipped(false);

    try {
      const cardData = await generateFlashcards(content.trim());
      setFlashcards(cardData);
    } catch (err) {
      setError(err.message || 'Failed to generate flashcards. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setFlipped(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setFlipped(false);
    }
  };

  const handleReset = () => {
    setFlashcards([]);
    setCurrentIndex(0);
    setFlipped(false);
    setError('');
    setContent('');
  };

  const currentCard = flashcards[currentIndex];

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <h2 className="section-title">AI Flashcard Generator</h2>

        {flashcards.length === 0 && (
          <div className="flashcard-form-card">
            <div className="form-group">
              <label htmlFor="flashcard-content">Enter topic or paste notes</label>
              <textarea
                id="flashcard-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Example: React concepts, Biology terms, History dates, or paste your study material..."
                rows="6"
                className="quiz-textarea"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Generating Flashcards...' : 'Generate Flashcards'}
            </button>

            {loading && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>AI is creating your flashcards...</p>
              </div>
            )}
          </div>
        )}

        {flashcards.length > 0 && (
          <div className="flashcard-container">
            <div className="flashcard-header">
              <span className="flashcard-counter">
                Card {currentIndex + 1} of {flashcards.length}
              </span>
              <button onClick={handleReset} className="btn btn-secondary">
                Create New Set
              </button>
            </div>

            <div className="flashcard-deck">
              <div
                className={`flashcard ${flipped ? 'flipped' : ''}`}
                onClick={handleFlip}
              >
                <div className="flashcard-inner">
                  <div className="flashcard-front">
                    <div className="flashcard-label">Question / Term</div>
                    <div className="flashcard-content">
                      {currentCard?.front || ''}
                    </div>
                    <div className="flashcard-hint">Click to flip</div>
                  </div>
                  <div className="flashcard-back">
                    <div className="flashcard-label">Answer / Explanation</div>
                    <div className="flashcard-content">
                      {currentCard?.back || ''}
                    </div>
                    <div className="flashcard-hint">Click to flip</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flashcard-navigation">
              <button
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="btn btn-secondary"
              >
                ← Previous
              </button>
              <button onClick={handleFlip} className="btn btn-primary">
                {flipped ? 'Show Front' : 'Show Answer'}
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex === flashcards.length - 1}
                className="btn btn-secondary"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
