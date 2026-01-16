import { useState } from 'react';

export default function AiQuiz() {
  const [quizStarted, setQuizStarted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState('');

  const sampleQuestions = [
    {
      question: 'What is the main purpose of React?',
      options: [
        'To build user interfaces',
        'To manage databases',
        'To handle server requests',
        'To style web pages'
      ],
      correctAnswer: 0
    }
  ];

  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  const handleSubmit = () => {
    if (selectedAnswer !== '') {
      alert('Quiz submitted! (This is a mock feature)');
      setQuizStarted(false);
      setSelectedAnswer('');
    }
  };

  if (!quizStarted) {
    return (
      <div className="ai-quiz-card">
        <div className="card-icon">💡</div>
        <h3>AI Quiz</h3>
        <p>Test your knowledge with Gemini AI</p>
        <button onClick={handleStartQuiz} className="btn btn-primary">
          Start Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="ai-quiz-card quiz-active">
      <h3>AI Quiz</h3>
      <div className="quiz-content">
        <div className="question">
          <label>Question:</label>
          <p>{sampleQuestions[0].question}</p>
        </div>
        <div className="quiz-options">
          {sampleQuestions[0].options.map((option, index) => (
            <label key={index} className="radio-option">
              <input
                type="radio"
                name="quiz-answer"
                value={index}
                checked={selectedAnswer === String(index)}
                onChange={(e) => setSelectedAnswer(e.target.value)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
        <div className="quiz-actions">
          <button onClick={handleSubmit} className="btn btn-primary">
            Submit
          </button>
          <button
            onClick={() => {
              setQuizStarted(false);
              setSelectedAnswer('');
            }}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
