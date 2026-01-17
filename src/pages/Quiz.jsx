import { useState } from 'react';
import Navbar from '../components/Navbar';
import { generateQuiz } from '../api/quizService';

export default function Quiz() {
  const [content, setContent] = useState('');
  const [numQuestions, setNumQuestions] = useState(10);
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError('Please enter some content or topic');
      return;
    }

    setLoading(true);
    setError('');
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);

    try {
      const quizData = await generateQuiz(content.trim(), numQuestions);
      setQuiz(quizData);
    } catch (err) {
      setError(err.message || 'Failed to generate quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex, optionIndex) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const handleSubmit = () => {
    if (!quiz) return;
    
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < quiz.length) {
      setError(`Please answer all ${quiz.length} questions`);
      return;
    }
    
    setSubmitted(true);
    setError('');
  };

  const handleReset = () => {
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);
    setError('');
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    let correct = 0;
    quiz.forEach((q, index) => {
      if (answers[index] === q.correct) {
        correct++;
      }
    });
    return correct;
  };

  const score = quiz ? calculateScore() : 0;
  const percentage = quiz ? Math.round((score / quiz.length) * 100) : 0;

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <h2 className="section-title">AI Quiz Generator</h2>

        {!quiz && (
          <div className="quiz-form-card">
            <div className="form-group">
              <label htmlFor="quiz-content">Enter topic or paste study text</label>
              <textarea
                id="quiz-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Example: React hooks, Photosynthesis, World War 2, or paste your notes here..."
                rows="6"
                className="quiz-textarea"
              />
            </div>

            <div className="form-group">
              <label htmlFor="num-questions">Number of Questions</label>
              <select
                id="num-questions"
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
              </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Generating Quiz...' : 'Generate Quiz'}
            </button>

            {loading && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>AI is creating your quiz...</p>
              </div>
            )}
          </div>
        )}

        {quiz && !submitted && (
          <div className="quiz-container">
            <div className="quiz-header">
              <h3>Quiz ({quiz.length} Questions)</h3>
              <button onClick={handleReset} className="btn btn-secondary">
                Start Over
              </button>
            </div>

            <div className="quiz-questions">
              {quiz.map((q, qIndex) => (
                <div key={qIndex} className="quiz-question-card">
                  <h4 className="question-number">Question {qIndex + 1}</h4>
                  <p className="question-text">{q.question}</p>
                  <div className="quiz-options">
                    {q.options.map((option, optIndex) => (
                      <label
                        key={optIndex}
                        className={`quiz-option ${answers[qIndex] === optIndex ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`question-${qIndex}`}
                          value={optIndex}
                          checked={answers[qIndex] === optIndex}
                          onChange={() => handleAnswerChange(qIndex, optIndex)}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="quiz-submit">
              <button onClick={handleSubmit} className="btn btn-primary btn-large">
                Submit Quiz
              </button>
            </div>
          </div>
        )}

        {quiz && submitted && (
          <div className="quiz-results">
            <div className="quiz-score-card">
              <h3>Quiz Results</h3>
              <div className="score-display">
                <span className="score-number">{score}/{quiz.length}</span>
                <span className="score-percentage">{percentage}%</span>
              </div>
              <button onClick={handleReset} className="btn btn-primary">
                Create New Quiz
              </button>
            </div>

            <div className="quiz-results-questions">
              {quiz.map((q, qIndex) => {
                const userAnswer = answers[qIndex];
                const isCorrect = userAnswer === q.correct;
                
                return (
                  <div
                    key={qIndex}
                    className={`quiz-result-card ${isCorrect ? 'correct' : 'incorrect'}`}
                  >
                    <div className="result-question-header">
                      <h4>Question {qIndex + 1}</h4>
                      <span className={`result-badge ${isCorrect ? 'correct-badge' : 'incorrect-badge'}`}>
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    </div>
                    <p className="result-question-text">{q.question}</p>
                    <div className="result-options">
                      {q.options.map((option, optIndex) => {
                        let className = 'result-option';
                        if (optIndex === q.correct) {
                          className += ' correct-answer';
                        } else if (optIndex === userAnswer && !isCorrect) {
                          className += ' wrong-answer';
                        }
                        return (
                          <div key={optIndex} className={className}>
                            {optIndex === q.correct && <span className="answer-marker">✓</span>}
                            {optIndex === userAnswer && !isCorrect && <span className="answer-marker">✗</span>}
                            <span>{option}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="result-explanation">
                      <strong>Explanation:</strong> {q.explanation || 'No explanation provided.'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
