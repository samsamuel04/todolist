// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "./Dashboard.css"; // Import the new CSS file

const Dashboard = () => {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
  });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState({
    title: "",
    description: "",
    status: "pending",
  });
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const res = await api.get("/api/tasks/");
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        setError("Failed to load tasks");
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleNewTaskChange = (e) => {
    setNewTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      await api.post("/api/tasks/", {
        title: newTask.title,
        description: newTask.description,
      });
      setNewTask({ title: "", description: "" });
      loadTasks();
    } catch {
      setError("Failed to add task");
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTask({
      title: task.title,
      description: task.description,
      status: task.status,
    });
  };

  const handleEditChange = (e) => {
    setEditingTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveEdit = async (id) => {
    try {
      await api.patch(`/api/tasks/${id}/`, editingTask);
      setEditingTaskId(null);
      loadTasks();
    } catch {
      setError("Failed to update task");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/api/tasks/${id}/`);
      loadTasks();
    } catch {
      setError("Failed to delete task");
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Task Dashboard</h2>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Add Task */}
      <div className="add-task-section card">
        <h3>Add New Task</h3>
        <form onSubmit={handleAddTask} className="task-form">
          <div className="form-group">
            <input
              name="title"
              placeholder="Title"
              value={newTask.title}
              onChange={handleNewTaskChange}
              required
            />
          </div>
          <div className="form-group">
            <textarea
              name="description"
              placeholder="Description (optional)"
              value={newTask.description}
              onChange={handleNewTaskChange}
            />
          </div>
          <button type="submit" className="btn-primary">
            Add Task
          </button>
        </form>
      </div>

      {/* Task List */}
      <h3>Your Tasks</h3>
      {tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={`task-item status-${task.status.replace("_", "-")}`}
            >
              {editingTaskId === task.id ? (
                <div className="edit-form">
                  <input
                    name="title"
                    value={editingTask.title}
                    onChange={handleEditChange}
                    className="edit-input"
                  />
                  <textarea
                    name="description"
                    value={editingTask.description}
                    onChange={handleEditChange}
                    className="edit-input"
                  />
                  <select
                    name="status"
                    value={editingTask.status}
                    onChange={handleEditChange}
                    className="edit-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <div className="edit-actions">
                    <button
                      className="btn-save"
                      onClick={() => saveEdit(task.id)}
                    >
                      Save
                    </button>
                    <button
                      className="btn-cancel"
                      onClick={() => setEditingTaskId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="task-view">
                  <div className="task-info">
                    <strong>{task.title}</strong>
                    <span className="task-status">({task.status})</span>
                    <p className="task-description">{task.description}</p>
                  </div>
                  <div className="task-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => startEditing(task)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Dashboard;