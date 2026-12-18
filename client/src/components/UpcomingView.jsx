import { AlertTriangle, CalendarClock, CalendarDays, Inbox, Plus } from "lucide-react";
import TaskCard from "./TaskCard";
import { groupTasksBySchedule } from "../utils/taskUtils";

export default function UpcomingView({
  tasks,
  updatingTaskIds,
  onNewTask,
  onToggleComplete,
  onStatusChange,
  onEditTask,
  onDeleteTask,
}) {
  const groups = groupTasksBySchedule(tasks);

  const sections = [
    {
      id: "overdue",
      title: "Overdue",
      subtitle: "Past due date and still active",
      icon: AlertTriangle,
      tone: "danger",
      items: groups.overdue,
    },
    {
      id: "today",
      title: "Due Today",
      subtitle: "Focus items for today",
      icon: CalendarClock,
      tone: "warning",
      items: groups.today,
    },
    {
      id: "week",
      title: "Next 7 Days",
      subtitle: "Coming up this week",
      icon: CalendarDays,
      tone: "info",
      items: groups.week,
    },
    {
      id: "later",
      title: "Later",
      subtitle: "Scheduled further ahead",
      icon: CalendarDays,
      tone: "neutral",
      items: groups.later,
    },
    {
      id: "noDate",
      title: "No Due Date",
      subtitle: "Active tasks without a deadline",
      icon: Inbox,
      tone: "neutral",
      items: groups.noDate,
    },
  ];

  const hasAnyActive = sections.some((s) => s.items.length > 0);

  if (!hasAnyActive) {
    return (
      <div className="empty-state-card">
        <div className="empty-state-icon">
          <CalendarDays size={24} />
        </div>
        <h3>Your schedule is completely clear</h3>
        <p>You have no pending or in-progress tasks. Create a new task to plan ahead.</p>
        <div className="empty-state-actions">
          <button type="button" className="btn btn-primary" onClick={onNewTask}>
            <Plus size={15} />
            Schedule a Task
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="view-stack">
      {sections
        .filter((section) => section.items.length > 0)
        .map((section) => {
          const Icon = section.icon;
          return (
            <section key={section.id} className="schedule-group">
              <div className="schedule-group-header">
                <div className={`schedule-icon ${section.tone}`}>
                  <Icon size={16} />
                </div>
                <div className="schedule-title-wrap">
                  <h3>{section.title}</h3>
                  <span>{section.subtitle}</span>
                </div>
                <span className={`schedule-count tabular-nums ${section.tone}`}>
                  {section.items.length}
                </span>
              </div>

              <div className="tasks-container layout-list">
                {section.items.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    layout="list"
                    isUpdating={updatingTaskIds.has(task._id)}
                    onToggleComplete={onToggleComplete}
                    onStatusChange={onStatusChange}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            </section>
          );
        })}
    </div>
  );
}
