import Navbar from '../components/Navbar';
import ProgressTracker from '../components/ProgressTracker';

export default function Progress() {
  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <h2 className="section-title">Progress Tracker</h2>
        <ProgressTracker />
      </div>
    </div>
  );
}
