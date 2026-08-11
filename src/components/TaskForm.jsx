import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export default function TaskForm() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    if (!user) {
      alert('You must be logged in to add tasks');
      return;
    }

    setLoading(true);
    const taskObj = {
      uid: user.uid,
      title: title.trim(),
      difficulty,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'tasks'), taskObj);
      setTitle('');
      setDifficulty('Easy');
      setDueDate('');
    } catch (error) {
      console.warn('Firestore task write failed, saving locally:', error);
      try {
        const localKey = `smartstudy_tasks_${user.uid}`;
        const existing = JSON.parse(localStorage.getItem(localKey) || '[]');
        const newTask = { id: 'local_' + Date.now(), ...taskObj };
        localStorage.setItem(localKey, JSON.stringify([newTask, ...existing]));
        window.dispatchEvent(new Event('smartstudy_tasks_updated'));
        setTitle('');
        setDifficulty('Easy');
        setDueDate('');
      } catch (localErr) {
        console.error('Error saving task locally:', localErr);
        alert('Failed to add task.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form-card">
      <h3>Add New Task</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="task-title">Task Title</label>
          <input
            type="text"
            id="task-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="task-difficulty">Difficulty</label>
          <select
            id="task-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            required
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="task-date">Due Date</label>
          <input
            type="date"
            id="task-date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Adding...' : '+ Add Task'}
        </button>
      </form>
    </div>
  );
}
