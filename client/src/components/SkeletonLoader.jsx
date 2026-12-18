export function DashboardSkeleton() {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading dashboard">
      <div className="skeleton-block skeleton-hero" />
      <div className="stats-grid">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="skeleton-card">
            <div className="skeleton-line w-35" />
            <div className="skeleton-line h-lg w-50" />
            <div className="skeleton-line w-70" />
          </div>
        ))}
      </div>
      <div className="dashboard-grid-2">
        <div className="skeleton-card h-panel" />
        <div className="skeleton-card h-panel" />
      </div>
    </div>
  );
}

export function TaskListSkeleton({ layout = "grid" }) {
  return (
    <div
      className={`tasks-container layout-${layout}`}
      aria-busy="true"
      aria-label="Loading tasks"
    >
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="skeleton-card">
          <div className="skeleton-line w-70" />
          <div className="skeleton-line w-90" />
          <div className="skeleton-line w-40" />
        </div>
      ))}
    </div>
  );
}
