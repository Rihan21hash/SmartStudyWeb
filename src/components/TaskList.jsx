import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export default function TaskList() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDifficulty, setEditDifficulty] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  const loadLocalTasks = () => {
    if (!user) return [];
    try {
      const localKey = `smartstudy_tasks_${user.uid}`;
      return JSON.parse(localStorage.getItem(localKey) || '[]');
    } catch (e) {
      return [];
    }
  };

  const updateLocalTask = (taskId, updateFn) => {
    const localKey = `smartstudy_tasks_${user.uid}`;
    const current = loadLocalTasks();
    const updated = current.map((t) => (t.id === taskId ? updateFn(t) : t));
    localStorage.setItem(localKey, JSON.stringify(updated));
    window.dispatchEvent(new Event('smartstudy_tasks_updated'));
  };

  const deleteLocalTask = (taskId) => {
    const localKey = `smartstudy_tasks_${user.uid}`;
    const current = loadLocalTasks();
    const updated = current.filter((t) => t.id !== taskId);
    localStorage.setItem(localKey, JSON.stringify(updated));
    window.dispatchEvent(new Event('smartstudy_tasks_updated'));
  };

  useEffect(() => {
    if (!user) return;

    const handleLocalUpdate = () => {
      const localTasks = loadLocalTasks();
      setTasks(localTasks);
    };

    window.addEventListener('smartstudy_tasks_updated', handleLocalUpdate);

    let unsubscribe = () => {};

    try {
      const q = query(collection(db, 'tasks'), where('uid', '==', user.uid));
      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const remoteTasks = snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...docSnapshot.data()
          }));
          const localTasks = loadLocalTasks();
          const remoteIds = new Set(remoteTasks.map((t) => t.id));
          const filteredLocal = localTasks.filter((t) => !remoteIds.has(t.id));
          setTasks([...remoteTasks, ...filteredLocal]);
        },
        (error) => {
          console.warn('Firestore tasks snapshot error (using local storage fallback):', error);
          handleLocalUpdate();
        }
      );
    } catch (err) {
      console.warn('Firestore tasks query error (using local storage fallback):', err);
      handleLocalUpdate();
    }

    return () => {
      unsubscribe();
      window.removeEventListener('smartstudy_tasks_updated', handleLocalUpdate);
    };
  }, [user]);

  const handleToggleComplete = async (taskId, currentStatus) => {
    if (taskId.startsWith('local_')) {
      updateLocalTask(taskId, (t) => ({ ...t, completed: !currentStatus }));
      return;
    }
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        completed: !currentStatus
      });
    } catch (error) {
      console.error('Error updating task:', error);
      updateLocalTask(taskId, (t) => ({ ...t, completed: !currentStatus }));
    }
  };

  const handleDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      if (taskId.startsWith('local_')) {
        deleteLocalTask(taskId);
        return;
      }
      try {
        await deleteDoc(doc(db, 'tasks', taskId));
      } catch (error) {
        console.error('Error deleting task:', error);
        deleteLocalTask(taskId);
      }
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDifficulty(task.difficulty);
    setEditDueDate(task.dueDate);
  };

  const handleSaveEdit = async (taskId) => {
    if (taskId.startsWith('local_')) {
      updateLocalTask(taskId, (t) => ({
        ...t,
        title: editTitle.trim(),
        difficulty: editDifficulty,
        dueDate: editDueDate
      }));
      setEditingId(null);
      return;
    }
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        title: editTitle.trim(),
        difficulty: editDifficulty,
        dueDate: editDueDate
      });
      setEditingId(null);
    } catch (error) {
      console.error('Error updating task:', error);
      updateLocalTask(taskId, (t) => ({
        ...t,
        title: editTitle.trim(),
        difficulty: editDifficulty,
        dueDate: editDueDate
      }));
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDifficulty('');
    setEditDueDate('');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDifficultyClass = (difficulty) => {
    return difficulty.toLowerCase();
  };

  return (
    <div className="task-list-card">
      <h3>Your Tasks</h3>
      {tasks.length === 0 ? (
        <p className="no-tasks">No tasks yet. Add one to get started!</p>
      ) : (
        <div className="task-table">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Due Date</th>
                <th>Difficulty</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className={task.completed ? 'completed' : ''}>
                  <td>
                    {editingId === task.id ? (
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="edit-input"
                      />
                    ) : (
                      <span>{task.title}</span>
                    )}
                  </td>
                  <td>
                    {editingId === task.id ? (
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="edit-input"
                      />
                    ) : (
                      <span>{formatDate(task.dueDate)}</span>
                    )}
                  </td>
                  <td>
                    {editingId === task.id ? (
                      <select
                        value={editDifficulty}
                        onChange={(e) => setEditDifficulty(e.target.value)}
                        className="edit-input"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    ) : (
                      <span className={`difficulty-badge ${getDifficultyClass(task.difficulty)}`}>
                        {task.difficulty}
                      </span>
                    )}
                  </td>
                  <td>
                    {editingId === task.id ? (
                      <div className="edit-actions">
                        <button
                          onClick={() => handleSaveEdit(task.id)}
                          className="btn-icon save"
                          title="Save"
                        >
                          ✓
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn-icon cancel"
                          title="Cancel"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="task-actions">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleComplete(task.id, task.completed)}
                          className="task-checkbox"
                        />
                        <button
                          onClick={() => handleEdit(task)}
                          className="btn-icon edit"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="btn-icon delete"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
