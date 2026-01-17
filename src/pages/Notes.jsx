import Navbar from '../components/Navbar';
import NotesForm from '../components/NotesForm';
import NotesList from '../components/NotesList';

export default function Notes() {
  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <h2 className="section-title">Notes</h2>
        <div className="notes-page-layout">
          <div className="notes-page-left">
            <NotesForm />
          </div>
          <div className="notes-page-right">
            <NotesList />
          </div>
        </div>
      </div>
    </div>
  );
}
