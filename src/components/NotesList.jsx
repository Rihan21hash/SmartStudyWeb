import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { askAI } from '../api/ai';

export default function NotesList() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [summarizedNoteId, setSummarizedNoteId] = useState(null);
  const [noteSummaries, setNoteSummaries] = useState({});
  const [loadingSummaries, setLoadingSummaries] = useState({});

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'notes'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...docSnapshot.data()
      }));
      // Sort by createdAt descending (newest first)
      notesData.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB - dateA;
      });
      setNotes(notesData);
    });

    return unsubscribe;
  }, [user]);

  const handleDelete = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteDoc(doc(db, 'notes', noteId));
        // Clean up summary if exists
        if (noteSummaries[noteId]) {
          setNoteSummaries((prev) => {
            const updated = { ...prev };
            delete updated[noteId];
            return updated;
          });
        }
      } catch (error) {
        console.error('Error deleting note:', error);
        alert('Failed to delete note');
      }
    }
  };

  const handleSummarize = async (note) => {
    // If already showing summary, toggle it off
    if (summarizedNoteId === note.id && noteSummaries[note.id]) {
      setSummarizedNoteId(null);
      return;
    }

    // If summary already exists, just show it
    if (noteSummaries[note.id]) {
      setSummarizedNoteId(note.id);
      return;
    }

    // Generate new summary
    setSummarizedNoteId(note.id);
    setLoadingSummaries((prev) => ({ ...prev, [note.id]: true }));

    try {
      const prompt = `Summarize this for a student in short simple points:\n${note.content}`;
      const summary = await askAI(prompt);

      setNoteSummaries((prev) => ({
        ...prev,
        [note.id]: summary
      }));
    } catch (error) {
      console.error('Error generating summary:', error);
      setNoteSummaries((prev) => ({
        ...prev,
        [note.id]: 'AI Error: Failed to generate summary. Please try again.'
      }));
    } finally {
      setLoadingSummaries((prev) => {
        const updated = { ...prev };
        delete updated[note.id];
        return updated;
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPreview = (content) => {
    if (content.length <= 100) return content;
    return content.substring(0, 100) + '...';
  };

  return (
    <div className="notes-list-card">
      <h3>Your Notes</h3>
      {notes.length === 0 ? (
        <p className="no-notes">No notes yet. Create one to get started!</p>
      ) : (
        <div className="notes-list">
          {notes.map((note) => (
            <div key={note.id} className="note-item">
              <div className="note-header">
                <h4 className="note-title">{note.title}</h4>
                <div className="note-actions">
                  <button
                    onClick={() => handleSummarize(note)}
                    className="btn-icon summarize"
                    title="Summarize"
                    disabled={loadingSummaries[note.id]}
                  >
                    {loadingSummaries[note.id] ? '⏳' : '📝'}
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="btn-icon delete"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              <p className="note-preview">{getPreview(note.content)}</p>
              <div className="note-meta">
                <span className="note-date">{formatDate(note.createdAt)}</span>
              </div>
              {summarizedNoteId === note.id && (
                <div className="note-summary">
                  <strong>Summary:</strong>{' '}
                  {loadingSummaries[note.id] ? (
                    <span className="loading-indicator">Generating summary...</span>
                  ) : (
                    noteSummaries[note.id] || 'AI Error: Failed to generate summary. Please try again.'
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
