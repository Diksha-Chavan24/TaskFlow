import {
  Check,
  CalendarDays,
  Flag,
  Pencil,
  Trash2,
  AlertTriangle,
  Clock,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import {
  formatCreatedDate,
  formatDate,
  formatRelativeDue,
  isTaskDueToday,
  isTaskOverdue,
} from "../utils/taskUtils";

function StatusIcon({ status }) {
  if (status === "Completed") return <CheckCircle2 size={12} />;
  if (status === "In Progress") return <LoaderCircle size={12} />;
  return <Clock size={12} />;
}

export default function TaskCard({
  task,
  layout = "grid",
  isUpdating = false,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const overdue = isTaskOverdue(task);
  const dueToday = isTaskDueToday(task);
  const completed = task.status === "Completed";
  const statusSlug = task.status.toLowerCase().replace(/\s+/g, "-");
  const prioritySlug = (task.priority || "Medium").toLowerCase();

  return (
    <article
      className={`task-card layout-${layout} ${completed ? "is-completed" : ""} ${
        overdue ? "is-overdue" : ""
      }`}
    >
      <div className="task-card-main">
        <button
          type="button"
          className={`task-check ${completed ? "checked" : ""}`}
          onClick={() => onToggleComplete(task)}
          disabled={isUpdating}
          aria-label={completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
          title={completed ? "Reopen task" : "Mark as completed"}
        >
          {completed && <Check size={12} strokeWidth={3} />}
        </button>

        <div className="task-card-content">
          <div className="task-card-title-row">
            <h3 className="task-title">{task.title}</h3>
            {overdue && (
              <span className="overdue-pill">
                <AlertTriangle size={11} />
                Overdue
              </span>
            )}
          </div>

          <p className={`task-description ${!task.description ? "muted" : ""}`}>
            {task.description || "No description added."}
          </p>

          <div className="task-meta-row">
            <span className={`badge priority-${prioritySlug}`}>
              <Flag size={11} />
              {task.priority}
            </span>

            {task.dueDate ? (
              <span
                className={`meta-due ${overdue ? "overdue" : dueToday ? "today" : ""} ${
                  completed ? "done" : ""
                }`}
                title={`Due ${formatDate(task.dueDate, { year: "numeric" })}`}
              >
                <CalendarDays size={12} />
                <span>{formatRelativeDue(task)}</span>
                {layout === "grid" &&
                  !completed &&
                  formatRelativeDue(task) !== formatDate(task.dueDate) && (
                    <span className="meta-due-sub">· {formatDate(task.dueDate)}</span>
                  )}
              </span>
            ) : (
              <span className="meta-due no-date">
                <CalendarDays size={12} />
                <span>No due date</span>
              </span>
            )}

            {layout === "list" && task.createdAt && (
              <span className="meta-created">Added {formatCreatedDate(task.createdAt)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="task-card-side">
        <label className="status-select-wrap" title="Change task status">
          <span className={`badge status-${statusSlug} status-display`}>
            <StatusIcon status={task.status} />
            <span>{task.status}</span>
          </span>
          <select
            className="status-select-native"
            value={task.status}
            disabled={isUpdating}
            aria-label={`Change status for ${task.title}`}
            onChange={(e) => onStatusChange(task, e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </label>

        <div className="task-action-buttons">
          <button
            type="button"
            className="icon-button task-action-btn"
            onClick={() => onEdit(task)}
            title="Edit task"
            aria-label={`Edit "${task.title}"`}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-button task-action-btn danger"
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
