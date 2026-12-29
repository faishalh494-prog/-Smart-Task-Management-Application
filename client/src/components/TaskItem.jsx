import { useState } from "react";
import TaskForm from "./TaskForm.jsx";

const STATUS_LABELS = { todo: "To Do", in_progress: "In Progress", done: "Done" };

// Single task card with priority, status control, edit & delete (Phase 1)
export default function TaskItem({ task, onUpdate, onStatusChange, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <TaskForm
        initial={task}
        onSubmit={async (data) => { await onUpdate(task.id, data); setEditing(false); }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="card task-item">
      <div className="task-head">
        <div>
          <h3>{task.title}</h3>
          {task.description && <p className="task-desc">{task.description}</p>}
          <div className="task-meta">
            <span className={`badge priority-${task.priority}`}>{task.priority}</span>
            <span className={`badge status-${task.status}`}>{STATUS_LABELS[task.status]}</span>
            {task.due_date && <span className="due">📅 {String(task.due_date).slice(0, 10)}</span>}
          </div>
        </div>
        <div className="task-actions">
          <select value={task.status} onChange={(e) => onStatusChange(task.id, e.target.value)}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <button className="btn btn-small" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-small btn-danger" onClick={() => onDelete(task.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
