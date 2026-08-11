import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export default function NotesForm() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (!user) {
      alert('You must be logged in to save notes');
      return;
    }

    setLoading(true);
    const noteObj = {
      uid: user.uid,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'notes'), noteObj);
      setTitle('');
      setContent('');
    } catch (error) {
      console.warn('Firestore write failed, saving locally:', error);
      try {
        const localKey = `smartstudy_notes_${user.uid}`;
        const existing = JSON.parse(localStorage.getItem(localKey) || '[]');
        const newNote = { id: 'local_' + Date.now(), ...noteObj };
        localStorage.setItem(localKey, JSON.stringify([newNote, ...existing]));
        window.dispatchEvent(new Event('smartstudy_notes_updated'));
        setTitle('');
        setContent('');
      } catch (localErr) {
        console.error('Error saving note locally:', localErr);
        alert('Failed to save note.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="notes-form-card">
      <h3>Create Note</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="note-title">Title</label>
          <input
            type="text"
            id="note-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter note title"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="note-content">Content</label>
          <textarea
            id="note-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your notes here..."
            rows="6"
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : 'Save Note'}
        </button>
      </form>
    </div>
  );
}
