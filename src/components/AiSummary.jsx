import { useState } from 'react';

export default function AiSummary() {
  const [summaryShown, setSummaryShown] = useState(false);

  const mockSummary = `This document provides an overview of key concepts in modern web development. 
  It covers topics including React components, state management, and best practices for building 
  scalable applications. The main takeaways include understanding component lifecycle, proper 
  state management techniques, and implementing responsive design principles.`;

  const handleSummarize = () => {
    setSummaryShown(true);
  };

  return (
    <div className="ai-summary-card">
      <div className="card-icon">📝</div>
      <h3>AI Summarizer</h3>
      {!summaryShown ? (
        <>
          <p>Get concise notes</p>
          <button onClick={handleSummarize} className="btn btn-primary">
            Summarize PDF
          </button>
        </>
      ) : (
        <div className="summary-content">
          <p>{mockSummary}</p>
          <button
            onClick={() => setSummaryShown(false)}
            className="btn btn-secondary"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
