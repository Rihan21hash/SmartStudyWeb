import Navbar from '../components/Navbar';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

export default function Tasks() {
  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <h2 className="section-title">Task Manager</h2>
        <div className="tasks-layout">
          <TaskForm />
          <TaskList />
        </div>
      </div>
    </div>
  );
}
