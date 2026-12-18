import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  ListTodo,
  LoaderCircle,
  Plus,
  TrendingUp,
} from "lucide-react";
import {
  formatRelativeDue,
  formatTodayHeader,
  getDateChipParts,
  getGreeting,
  getRecentTasks,
  getUpcomingDeadlineTasks,
  isTaskDueToday,
  isTaskOverdue,
} from "../utils/taskUtils";

function CompletionRing({ percentage }) {
  const size = 148;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="ring-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="progress-ring">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5B4DF5" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          stroke="url(#ring-gradient)"
        />
      </svg>
      <div className="ring-center">
        <strong className="tabular-nums">{clamped}%</strong>
        <span>completed</span>
      </div>
    </div>
  );
}

export default function DashboardView({
  userName,
  tasks,
  stats,
  updatingTaskIds,
  onNewTask,
  onNavigateTasks,
  onNavigateUpcoming,
  onToggleComplete,
  onEditTask,
}) {
  const firstName = userName ? userName.trim().split(/\s+/)[0] : "";
  const recentTasks = getRecentTasks(tasks, 5);
  const upcomingTasks = getUpcomingDeadlineTasks(tasks, 6);

  const summaryMessage = (() => {
    if (stats.total === 0) {
      return "Your workspace is ready. Create your first task to start tracking progress.";
    }
    const parts = [];
    if (stats.overdue > 0) {
      parts.push(`${stats.overdue} overdue ${stats.overdue === 1 ? "task" : "tasks"}`);
    }
    if (stats.dueToday > 0) {
      parts.push(`${stats.dueToday} due today`);
    }
    if (stats.inProgress > 0) {
      parts.push(`${stats.inProgress} in progress`);
    }
    if (parts.length === 0) {
      return stats.activeCount === 0
        ? "All tasks are completed. Great job staying on top of everything."
        : `You have ${stats.activeCount} active ${
            stats.activeCount === 1 ? "task" : "tasks"
          } with no urgent deadlines today.`;
    }
    return `You currently have ${parts.join(", ")}.`;
  })();

  const kpiCards = [
    {
      label: "Total Tasks",
      value: stats.total,
      meta: stats.activeCount === 0 && stats.total > 0 ? "All caught up" : `${stats.activeCount} active`,
      icon: ListTodo,
      tone: "purple",
      filter: "All",
    },
    {
      label: "Pending",
      value: stats.pending,
      meta:
        stats.total > 0
          ? `${Math.round((stats.pending / stats.total) * 100)}% of total`
          : "Waiting to start",
      icon: Clock,
      tone: "amber",
      filter: "Pending",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      meta:
        stats.total > 0
          ? `${Math.round((stats.inProgress / stats.total) * 100)}% of total`
          : "Currently active",
      icon: LoaderCircle,
      tone: "blue",
      filter: "In Progress",
    },
    {
      label: "Completed",
      value: stats.completed,
      meta: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      tone: "emerald",
      filter: "Completed",
    },
  ];

  const priorityRows = [
    { key: "High", label: "High priority", tone: "high" },
    { key: "Medium", label: "Medium priority", tone: "medium" },
    { key: "Low", label: "Low priority", tone: "low" },
  ];

  return (
    <div className="view-stack">
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div className="welcome-content">
          <div className="welcome-eyebrow">
            <CalendarDays size={13} />
            <span>{formatTodayHeader()}</span>
          </div>
          <h2>
            {getGreeting()}
            {firstName ? `, ${firstName}` : ""}! Here&apos;s your workspace overview.
          </h2>
          <p>{summaryMessage}</p>
          <div className="welcome-actions">
            <button type="button" className="btn btn-light" onClick={onNewTask}>
              <Plus size={15} />
              Add New Task
            </button>
            {stats.overdue > 0 && (
              <button
                type="button"
                className="btn btn-ghost-light"
                onClick={() => onNavigateTasks({ status: "Overdue" })}
              >
                <AlertTriangle size={14} />
                Review {stats.overdue} overdue
              </button>
            )}
          </div>
        </div>

        <div className="welcome-metrics" aria-hidden="true">
          <div className="welcome-mini-stat">
            <span className="tabular-nums">{stats.dueThisWeek}</span>
            <small>Due in 7 days</small>
          </div>
          <div className="welcome-mini-divider" />
          <div className="welcome-mini-stat">
            <span className="tabular-nums">{stats.completionRate}%</span>
            <small>Done rate</small>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="stats-grid" aria-label="Task statistics">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              className="stat-card"
              onClick={() => onNavigateTasks({ status: card.filter })}
            >
              <div className="stat-card-top">
                <span className="stat-label">{card.label}</span>
                <div className={`stat-icon ${card.tone}`}>
                  <Icon size={18} />
                </div>
              </div>
              <strong className="stat-value tabular-nums">{card.value}</strong>
              <div className="stat-footer">
                <span>{card.meta}</span>
                <ArrowRight size={13} className="stat-arrow" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Analytics Row */}
      <section className="dashboard-grid-2">
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3>Task Completion</h3>
              <p>Live progress calculated from your saved tasks.</p>
            </div>
            <span className="panel-pill">
              <TrendingUp size={13} />
              <span className="tabular-nums">
                {stats.completed}/{stats.total}
              </span>
            </span>
          </div>

          <div className="completion-layout">
            <CompletionRing percentage={stats.completionRate} />

            <div className="completion-breakdown">
              <div className="breakdown-item">
                <span className="breakdown-dot emerald" />
                <span className="breakdown-label">Completed</span>
                <strong className="tabular-nums">{stats.completed}</strong>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-dot blue" />
                <span className="breakdown-label">In Progress</span>
                <strong className="tabular-nums">{stats.inProgress}</strong>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-dot amber" />
                <span className="breakdown-label">Pending</span>
                <strong className="tabular-nums">{stats.pending}</strong>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-dot red" />
                <span className="breakdown-label">Overdue</span>
                <strong className={`tabular-nums ${stats.overdue > 0 ? "text-danger" : ""}`}>
                  {stats.overdue}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3>Priority Distribution</h3>
              <p>Click a priority level to filter matching tasks.</p>
            </div>
          </div>

          <div className="priority-bars">
            {priorityRows.map((row) => {
              const bucket = stats.byPriority[row.key];
              const pct = stats.total > 0 ? Math.round((bucket.total / stats.total) * 100) : 0;
              return (
                <button
                  key={row.key}
                  type="button"
                  className="priority-bar-row"
                  onClick={() => onNavigateTasks({ priority: row.key })}
                >
                  <div className="priority-bar-top">
                    <span className="priority-bar-title">
                      <span className={`badge priority-${row.tone}`}>
                        <Flag size={11} />
                        {row.key}
                      </span>
                      <span className="priority-active-note tabular-nums">
                        {bucket.active} active · {bucket.completed} done
                      </span>
                    </span>
                    <span className="priority-bar-value tabular-nums">
                      <strong>{bucket.total}</strong>
                      <span>({pct}%)</span>
                    </span>
                  </div>
                  <div className="priority-track">
                    <div
                      className={`priority-fill ${row.tone}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activity & Deadlines Row */}
      <section className="dashboard-grid-2">
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3>Recent Tasks</h3>
              <p>Your most recently created items.</p>
            </div>
            <button
              type="button"
              className="text-action-btn"
              onClick={() => onNavigateTasks({ status: "All", priority: "All" })}
            >
              View all
              <ArrowRight size={13} />
            </button>
          </div>

          {recentTasks.length === 0 ? (
            <div className="compact-empty">
              <ListTodo size={24} />
              <p>No tasks yet. Create your first task to see it here.</p>
            </div>
          ) : (
            <ul className="compact-task-list">
              {recentTasks.map((task) => {
                const completed = task.status === "Completed";
                const overdue = isTaskOverdue(task);
                const statusSlug = task.status.toLowerCase().replace(/\s+/g, "-");
                return (
                  <li
                    key={task._id}
                    className={`compact-task-item ${completed ? "completed" : ""} ${
                      overdue ? "overdue" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className={`task-check small ${completed ? "checked" : ""}`}
                      disabled={updatingTaskIds.has(task._id)}
                      onClick={() => onToggleComplete(task)}
                      aria-label={
                        completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                    >
                      {completed && <Check size={11} strokeWidth={3} />}
                    </button>

                    <button
                      type="button"
                      className="compact-task-body"
                      onClick={() => onEditTask(task)}
                    >
                      <span className="compact-task-title">{task.title}</span>
                      <span className="compact-task-meta">
                        <span className={`dot-status ${statusSlug}`}>{task.status}</span>
                        {task.dueDate && (
                          <span className={overdue ? "text-danger" : ""}>
                            · {formatRelativeDue(task)}
                          </span>
                        )}
                      </span>
                    </button>

                    <span className={`badge compact priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3>Upcoming Deadlines</h3>
              <p>Active tasks ordered by earliest due date.</p>
            </div>
            <button type="button" className="text-action-btn" onClick={onNavigateUpcoming}>
              Schedule
              <ArrowRight size={13} />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="compact-empty">
              <CalendarDays size={24} />
              <p>No upcoming deadlines. Add due dates to stay on schedule.</p>
            </div>
          ) : (
            <ul className="compact-task-list">
              {upcomingTasks.map((task) => {
                const overdue = isTaskOverdue(task);
                const dueToday = isTaskDueToday(task);
                const chip = getDateChipParts(task.dueDate);
                return (
                  <li
                    key={task._id}
                    className={`compact-task-item deadline-item ${overdue ? "overdue" : ""}`}
                  >
                    <div
                      className={`deadline-date-chip ${
                        overdue ? "overdue" : dueToday ? "today" : ""
                      }`}
                    >
                      <span>{chip.month}</span>
                      <strong className="tabular-nums">{chip.day}</strong>
                    </div>

                    <button
                      type="button"
                      className="compact-task-body"
                      onClick={() => onEditTask(task)}
                    >
                      <span className="compact-task-title">{task.title}</span>
                      <span className="compact-task-meta">
                        <span className={overdue ? "text-danger" : dueToday ? "text-warning" : ""}>
                          {overdue && <AlertTriangle size={11} className="inline-icon-tight" />}
                          {formatRelativeDue(task)}
                        </span>
                        <span>· {task.status}</span>
                      </span>
                    </button>

                    <span className={`badge compact priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
