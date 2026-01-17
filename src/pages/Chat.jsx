import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';

export default function Chat() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <div className="page-header">
          <h2 className="section-title">Smarty MK-I</h2>
          {mode === 'summarize' && (
            <p className="page-helper">
              Upload a PDF or paste text to get an instant summary
            </p>
          )}
        </div>
        <ChatBot />
      </div>
    </div>
  );
}
