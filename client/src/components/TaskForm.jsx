import { useState, useEffect } from "react";

const PRIORITIES = ["low", "medium", "high"];
const STATUSES = ["todo", "in_progress", "done"];

// Create + edit form (Phase 1)
export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: "", description: "", priority: "medium", status: "todo", due_date: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title ?? "",
        description: initial.description ?? "",
        priority: initial.priority ?? "medium",
        status: initial.status ?? "todo",
        due_date: initial.due_date ? String(initial.due_date).slice(0, 10) : "",
      });
    }
  }, [initial]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required");
    setError("");
    await onSubmit({
      title: form.title.trim(),
      description: form.description,
      priority: form.priority,
      status: form.status,
      due_date: form.due_date || null,
    });
    if (!initial) setForm({ title: "", description: "", priority: "medium", status: "todo", due_date: "" });
  };

  return (
    <form className="card task-form" onSubmit={handleSubmit}>
      <h2>{initial ? "Edit Task" : "Create Task"}</h2>
      {error && <p className="error">{error}</p>}
      <input name="title" placeholder="Task title" value={form.title} onChange={set} />
      <textarea name="description" placeholder="Description (optional)" value={form.description} onChange={set} rows={2} />
      <div className="form-row">
        <select name="priority" value={form.priority} onChange={set}>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select name="status" value={form.status} onChange={set}>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <input type="date" name="due_date" value={form.due_date} onChange={set} />
      </div>
      <div className="form-row">
        <button type="submit" className="btn btn-primary">{initial ? "Save Changes" : "Add Task"}</button>
        {initial && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
