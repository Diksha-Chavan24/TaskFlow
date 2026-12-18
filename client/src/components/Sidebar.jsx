import {
  LayoutDashboard,
  CheckSquare,
  CalendarClock,
  CheckCircle2,
  X,
  Plus,
  LogOut,
} from "lucide-react";

function getUserInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M5.5 12.5L9.8 16.8L18.5 7.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function Sidebar({
  activeView,
  onNavigate,
  stats,
  isOpen,
  onClose,
  onNewTask,
  user,
  isLoggingOut,
  onLogout,
}) {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "tasks",
      label: "My Tasks",
      icon: CheckSquare,
      count: stats.activeCount,
    },
    {
      id: "upcoming",
      label: "Upcoming",
      icon: CalendarClock,
      count: stats.scheduledActive,
      alert: stats.overdue > 0,
    },
    {
      id: "completed",
      label: "Completed",
      icon: CheckCircle2,
      count: stats.completed,
    },
  ];

  const handleNavClick = (id) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-top">
          <button
            type="button"
            className="brand"
            onClick={() => handleNavClick("dashboard")}
          >
            <BrandMark />
            <span className="brand-text">TaskFlow</span>
          </button>

          <button
            type="button"
            className="icon-button sidebar-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          className="sidebar-quick-add"
          onClick={() => {
            onNewTask();
            onClose();
          }}
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Workspace</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                <span className="nav-item-label">{item.label}</span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span
                    className={`nav-badge tabular-nums ${
                      item.alert ? "alert" : isActive ? "active" : ""
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-progress-card">
            <div className="sidebar-progress-header">
              <span>Completion</span>
              <strong className="tabular-nums">{stats.completionRate}%</strong>
            </div>
            <div className="sidebar-progress-track" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="sidebar-progress-fill"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
            <p className="sidebar-progress-meta tabular-nums">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>

          <div className="workspace-profile">
            <div className="workspace-avatar" aria-hidden="true">
              {getUserInitials(user?.name)}
            </div>
            <div className="workspace-info">
              <strong title={user?.name || ""}>{user?.name || "My Account"}</strong>
              <span title={user?.email || ""}>{user?.email || "Signed in"}</span>
            </div>
            <button
              type="button"
              className="icon-button logout-icon-btn"
              onClick={onLogout}
              disabled={isLoggingOut}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
