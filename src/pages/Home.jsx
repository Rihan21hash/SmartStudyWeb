import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userDisplayName = user?.email?.split('@')[0] || 'Student';

  // Authenticated: Show Dashboard
  if (user) {
    return (
      <>
       <Navbar/>
  <div className="ln-main">
        <h1 className="ln-hd">Introducing You <br/> <span>Smartstudy AI</span></h1>

        <h3>Plan. Learn. Improve.</h3>
      </div>
        <span className="lin"></span>
      <div className="ln-text">
          <section class="container">

    <div class="ln-card ln-card-1">
      <h2>Our Mission</h2>
      <p>
        Our mission is to make quality study guidance accessible to every student, regardless of background, and to reduce confusion by turning complex topics into clear, actionable explanations. We help students plan their studies with structure instead of last-minute panic, focusing on learning efficiency rather than passive content consumption. Using AI, we provide personalized support instead of one-size-fits-all answers, encouraging consistent daily progress over random bursts of effort. We bridge the gap between classroom teaching and self-study by giving students a safe space to ask questions without fear or hesitation. By tracking progress and highlighting real improvement, our goal is to build confident, independent learners who can take control of their own education.

      </p>
    </div>

    <div class="ln-card ln-card-2">
      <h2>How It Works</h2>
      <p>
        The app starts with secure user login using Firebase Authentication and then opens a dashboard that shows study plans, progress, and AI tools in one place. Users create daily or weekly tasks, which are stored in Cloud Firestore and updated in real time. For quick revision, students can paste their notes into the summarizer, which sends the text to the AI API and returns short, clear summaries. Doubts can be asked through a chat interface linked to syllabus topics, where the AI provides simple step-by-step explanations. As tasks are completed, progress statistics are updated automatically, and all data stays synced across sessions so students can continue their work anytime and on any device.
      </p>
    </div>

    <div class="ln-card ln-card-3">
      <h2>Why We Built This</h2>
      <p>
        We built this app because many students struggle with unplanned study routines and last-minute exam pressure. Most existing apps focus on content, not on how students actually study day to day. Students often have doubts but hesitate to ask in class or don’t know where to search. Notes are usually long and messy, making revision slow and inefficient. We saw a gap between classroom teaching and effective self-study. Many students waste time switching between multiple apps for planning, notes, and doubt solving. This app brings all essential study tools into one simple platform. AI helps students get instant, clear explanations instead of generic answers. Progress tracking keeps students accountable and motivated by showing real improvement. Our goal was to create a practical tool that fits real student behavior, not an idealized study routine.
      </p>
    </div>

    <div class="ln-card team">
      <h2>Our Team</h2>
      <p>
       Varad (Product Manager):
Handles product design and user flow using Figma, collects feedback via Google Forms, and manages tasks on Notion/Trello.
Prepares requirement documents and feature planning in Google Docs.
Creates the final pitch and presentation using Canva or Google Slides.
 <br /> <br />
Rihan (Backend Developer):
Builds backend using Firebase Authentication, Cloud Firestore, and Cloud Functions (Node.js).
Creates secure REST APIs to connect the app with database and AI services.
Integrates Gemini API through backend to keep API keys secure and scalable.
 <br /> <br />

Prajyot (AI & Documentation Lead):
Designs effective prompts and manages Gemini API outputs for summaries and Q&A.
Handles text processing and formats AI responses for app usage.
Documents system architecture and workflows using diagrams and markdown docs.
 <br /> <br />

Rajwardhan (Frontend Developer):
Develops the mobile app using Flutter with Material 3 UI components.
Manages app state using Provider/Riverpod and handles navigation flows.
Connects frontend with Firebase and backend APIs for real-time features.
      </p>
    </div>

  </section>

      </div>     
      
      <footer class="footer">
  <div class="footer-content">
    <h3>SmartStudy AI</h3>
    <p>Plan. Learn. Improve.</p>

    <div class="footer-links">
      <a href="#">Email</a>
      <a href="#">Instagram</a>
      <a href="#">LinkedIn</a>
    </div>

    <p class="footer-copy">© 2026 SmartStudy AI. All rights reserved.</p>
  </div>
</footer>
      </>  
      
    );
  }

  // Unauthenticated: Show Landing Page
  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-container">
          <h1 className="landing-title">SmartStudy AI</h1>
          <p className="landing-tagline">
            AI-powered study assistant for college students
          </p>
          <p className="landing-description">
            Plan your studies efficiently, get instant summaries of your notes, 
            and resolve doubts instantly using AI.
          </p>
          <div className="landing-cta">
            <Link to="/register" className="btn btn-primary btn-large">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-secondary btn-large">
              Login
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-features">
        <div className="landing-container">
          <div className="landing-features-grid">
            <div className="feature-card">
              <h3 className="feature-title">Smart Study Planner</h3>
              <p className="feature-text">
                Create daily or weekly study tasks and track your progress easily.
              </p>
            </div>

            <div className="feature-card">
              <h3 className="feature-title">AI Notes & Summaries</h3>
              <p className="feature-text">
                Paste notes or upload study material and get short, clear summaries.
              </p>
            </div>

            <div className="feature-card">
              <h3 className="feature-title">Doubt Solver Chat</h3>
              <p className="feature-text">
                Ask questions from your syllabus and get instant explanations.
              </p>
            </div>

            <div className="feature-card">
              <h3 className="feature-title">Progress Tracking</h3>
              <p className="feature-text">
                Monitor completed tasks and stay consistent with your goals.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container">
          <p>&copy; 2024 SmartStudy AI. Built for students, powered by AI.</p>
        </div>
      </footer>
    </div>
  );
}
