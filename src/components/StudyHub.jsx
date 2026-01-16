import PdfUpload from './PdfUpload';
import AiQuiz from './AiQuiz';
import AiSummary from './AiSummary';

export default function StudyHub() {
  return (
    <div className="study-hub">
      <div className="study-hub-grid">
        <div className="study-hub-left">
          <PdfUpload />
        </div>
        <div className="study-hub-right">
          <AiQuiz />
          <AiSummary />
        </div>
      </div>
    </div>
  );
}
