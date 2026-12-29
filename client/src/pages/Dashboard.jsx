import { useEffect, useState } from "react";
import api from "../api/client.js";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

const STATS = ["all", "todo", "in_progress", "done"];

// Protected dashboard (Phase 1 + Phase 4)
export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load tasks");
    }
  };
  useEffect(() => { load(); }, []);

  const createTask = async (data) => {
    try { await api.post("/tasks", data); load(); }
    catch (err) { setError(err.response?.data?.error || "Failed to create task"); }
  };
  const updateTask = async (id, data) => {
    try { await api.put(`/tasks/${id}`, data); load(); }
    catch (err) { setError(err.response?.data?.error || "Failed to update task"); }
  };
  const changeStatus = async (id, status) => {
    try { await api.patch(`/tasks/${id}/status`, { status }); load(); }
    catch (err) { setError(err.response?.data?.error || "Failed to update status"); }
  };
  const deleteTask = async (id) => {
    try { await api.delete(`/tasks/${id}`); load(); }
    catch (err) { setError(err.response?.data?.error || "Failed to delete task"); }
  };

  const visible = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <main className="container">
      <TaskForm onSubmit={createTask} />
      {error && <p className="error">{error}</p>}
      <div className="filters">
        {STATS.map((s) => (
          <button
            key={s}
            className={`btn btn-small ${filter === s ? "btn-primary" : "btn-outline"}`}
            onClick={() => setFilter(s)}
          >
            {s === "all" ? `All (${tasks.length})` : `${s.replace("_", " ")} (${tasks.filter((t) => t.status === s).length})`}
          </button>
        ))}
      </div>
      <TaskList tasks={visible} onUpdate={updateTask} onStatusChange={changeStatus} onDelete={deleteTask} />
    </main>
  );
}
