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

  const loadLocalNotes = () => {
    if (!user) return [];
    try {
      const localKey = `smartstudy_notes_${user.uid}`;
      return JSON.parse(localStorage.getItem(localKey) || '[]');
    } catch (e) {
      return [];
    }
  };

  useEffect(() => {
    if (!user) return;

    const localKey = `smartstudy_notes_${user.uid}`;

    const handleLocalUpdate = () => {
      const localNotes = loadLocalNotes();
      setNotes(localNotes);
    };

    window.addEventListener('smartstudy_notes_updated', handleLocalUpdate);

    let unsubscribe = () => {};

    try {
      const q = query(collection(db, 'notes'), where('uid', '==', user.uid));
      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const remoteNotes = snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...docSnapshot.data()
          }));
          const localNotes = loadLocalNotes();
          // Merge local and remote notes (avoiding duplicates by id)
          const remoteIds = new Set(remoteNotes.map((n) => n.id));
          const filteredLocal = localNotes.filter((n) => !remoteIds.has(n.id));
          const merged = [...remoteNotes, ...filteredLocal];
          merged.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
          setNotes(merged);
        },
        (error) => {
          console.warn('Firestore snapshot error (using local storage fallback):', error);
          handleLocalUpdate();
        }
      );
    } catch (err) {
      console.warn('Firestore query error (using local storage fallback):', err);
      handleLocalUpdate();
    }

    return () => {
      unsubscribe();
      window.removeEventListener('smartstudy_notes_updated', handleLocalUpdate);
    };
  }, [user]);

  const handleDelete = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        if (noteId.startsWith('local_')) {
          const localKey = `smartstudy_notes_${user.uid}`;
          const current = loadLocalNotes();
          const updated = current.filter((n) => n.id !== noteId);
          localStorage.setItem(localKey, JSON.stringify(updated));
          window.dispatchEvent(new Event('smartstudy_notes_updated'));
        } else {
          await deleteDoc(doc(db, 'notes', noteId));
        }

        if (noteSummaries[noteId]) {
          setNoteSummaries((prev) => {
            const updated = { ...prev };
            delete updated[noteId];
            return updated;
          });
        }
      } catch (error) {
        console.error('Error deleting note:', error);
        // Fallback local deletion
        const localKey = `smartstudy_notes_${user.uid}`;
        const current = loadLocalNotes();
        const updated = current.filter((n) => n.id !== noteId);
        localStorage.setItem(localKey, JSON.stringify(updated));
        window.dispatchEvent(new Event('smartstudy_notes_updated'));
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
