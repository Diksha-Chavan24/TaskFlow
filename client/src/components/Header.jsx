import { Menu, Plus, RefreshCw, Search } from "lucide-react";

const VIEW_META = {
  dashboard: {
    section: "Workspace",
    title: "Dashboard",
    subtitle: "Overview",
  },
  tasks: {
    section: "Workspace",
    title: "My Tasks",
    subtitle: "All tasks",
  },
  upcoming: {
    section: "Workspace",
    title: "Upcoming",
    subtitle: "Deadlines",
  },
  completed: {
    section: "Workspace",
    title: "Completed",
    subtitle: "Archive",
  },
};

export default function Header({
  activeView,
  taskCount,
  isRefreshing,
  onRefresh,
  onNewTask,
  onOpenMenu,
  onQuickSearch,
}) {
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-title-group">
          <div className="breadcrumb">
            <span>{meta.section}</span>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{meta.subtitle}</span>
          </div>
          <div className="topbar-heading-row">
            <h1>{meta.title}</h1>
            <span className="header-count-pill tabular-nums">{taskCount}</span>
          </div>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="header-search-trigger"
          onClick={onQuickSearch}
          title="Search tasks (/)"
        >
          <Search size={15} />
          <span>Search tasks...</span>
          <kbd>/</kbd>
        </button>

        <button
          type="button"
          className="icon-button header-icon-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh tasks"
          aria-label="Refresh tasks"
        >
          <RefreshCw size={16} className={isRefreshing ? "spin" : ""} />
        </button>

        <button type="button" className="btn btn-primary" onClick={onNewTask}>
          <Plus size={16} strokeWidth={2.3} />
          <span className="btn-label-desktop">New Task</span>
        </button>
      </div>
    </header>
  );
}
