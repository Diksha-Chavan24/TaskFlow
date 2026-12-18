import {
  ArrowUpDown,
  ChevronDown,
  FilterX,
  LayoutGrid,
  List,
  ListTodo,
  Plus,
  Search,
  X,
} from "lucide-react";
import TaskCard from "./TaskCard";
import { TaskListSkeleton } from "./SkeletonLoader";

export default function TasksView({
  tasks,
  allTasksCount,
  stats,
  loading,
  search,
  statusFilter,
  priorityFilter,
  sortBy,
  layout,
  searchInputRef,
  updatingTaskIds,
  hideStatusTabs = false,
  emptyTitle,
  emptyDescription,
  onSearchChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  onSortChange,
  onLayoutChange,
  onClearFilters,
  onNewTask,
  onToggleComplete,
  onStatusChange,
  onEditTask,
  onDeleteTask,
}) {
  const statusTabs = [
    { id: "All", label: "All", count: stats.total },
    { id: "Pending", label: "Pending", count: stats.pending },
    { id: "In Progress", label: "In Progress", count: stats.inProgress },
    { id: "Completed", label: "Completed", count: stats.completed },
    { id: "Overdue", label: "Overdue", count: stats.overdue, alert: stats.overdue > 0 },
  ];

  const hasActiveFilters =
    Boolean(search.trim()) ||
    (!hideStatusTabs && statusFilter !== "All") ||
    priorityFilter !== "All";

  return (
    <section className="tasks-workspace">
      <div className="tasks-toolbar-card">
        <div className="toolbar-top">
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by title or description..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search tasks by title or description"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="toolbar-controls">
            <div className="select-wrap">
              <select
                value={priorityFilter}
                onChange={(e) => onPriorityFilterChange(e.target.value)}
                aria-label="Filter by priority"
              >
                <option value="All">All priorities</option>
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
              <ChevronDown size={14} className="select-chevron" aria-hidden="true" />
            </div>

            <div className="select-wrap sort-wrap">
              <ArrowUpDown size={14} className="select-icon" aria-hidden="true" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Sort tasks"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="due-asc">Due date (soonest)</option>
                <option value="due-desc">Due date (latest)</option>
                <option value="priority-desc">Priority (high first)</option>
                <option value="title-asc">Title (A–Z)</option>
              </select>
              <ChevronDown size={14} className="select-chevron" aria-hidden="true" />
            </div>

            <div className="layout-toggle" role="group" aria-label="View layout">
              <button
                type="button"
                className={layout === "grid" ? "active" : ""}
                onClick={() => onLayoutChange("grid")}
                title="Grid view"
                aria-label="Grid view"
                aria-pressed={layout === "grid"}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={layout === "list" ? "active" : ""}
                onClick={() => onLayoutChange("list")}
                title="List view"
                aria-label="List view"
                aria-pressed={layout === "list"}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {!hideStatusTabs && (
          <div className="status-tabs-row">
            <div className="status-tabs" role="tablist" aria-label="Filter tasks by status">
              {statusTabs.map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`status-tab ${isActive ? "active" : ""} ${
                      tab.alert ? "has-alert" : ""
                    }`}
                    onClick={() => onStatusFilterChange(tab.id)}
                  >
                    <span>{tab.label}</span>
                    <span className="status-tab-count tabular-nums">{tab.count}</span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button type="button" className="clear-filters-btn" onClick={onClearFilters}>
                <FilterX size={13} />
                Clear filters
              </button>
            )}
          </div>
        )}

        {hideStatusTabs && hasActiveFilters && (
          <div className="inline-filter-summary">
            <span className="tabular-nums">
              Showing {tasks.length} matching {tasks.length === 1 ? "task" : "tasks"}
            </span>
            <button type="button" className="clear-filters-btn" onClick={onClearFilters}>
              <FilterX size={13} />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <TaskListSkeleton layout={layout} />
      ) : tasks.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">
            {hasActiveFilters ? <Search size={24} /> : <ListTodo size={24} />}
          </div>
          <h3>
            {hasActiveFilters
              ? "No tasks match your filters"
              : emptyTitle || (allTasksCount === 0 ? "No tasks created yet" : "No tasks here")}
          </h3>
          <p>
            {hasActiveFilters
              ? "Try adjusting your search query, status tab, or priority filter."
              : emptyDescription ||
                "Start organizing your work by creating your first task with a priority and due date."}
          </p>
          <div className="empty-state-actions">
            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
                <FilterX size={15} />
                Reset Filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onNewTask}>
                <Plus size={15} />
                Create First Task
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="results-meta tabular-nums">
            Showing <strong>{tasks.length}</strong>{" "}
            {tasks.length === 1 ? "task" : "tasks"}
            {hasActiveFilters ? " matching current filters" : ""}
          </div>
          <div className={`tasks-container layout-${layout}`}>
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                layout={layout}
                isUpdating={updatingTaskIds.has(task._id)}
                onToggleComplete={onToggleComplete}
                onStatusChange={onStatusChange}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
