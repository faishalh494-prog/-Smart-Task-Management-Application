import TaskItem from "./TaskItem.jsx";

export default function TaskList({ tasks, onUpdate, onStatusChange, onDelete }) {
  if (!tasks.length) return <p className="empty">No tasks yet. Create your first one above! 🎉</p>;
  return (
    <div className="task-list">
      {tasks.map((t) => (
        <TaskItem key={t.id} task={t} onUpdate={onUpdate} onStatusChange={onStatusChange} onDelete={onDelete} />
      ))}
    </div>
  );
}
