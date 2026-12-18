import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import DashboardView from "../components/DashboardView";
import TasksView from "../components/TasksView";
import UpcomingView from "../components/UpcomingView";
import TaskModal from "../components/TaskModal";
import ConfirmDialog from "../components/ConfirmDialog";
import ToastContainer from "../components/ToastContainer";
import { DashboardSkeleton } from "../components/SkeletonLoader";
import { useAuth } from "../context/useAuth";
import {
  createTaskApi,
  deleteTaskApi,
  fetchTasksApi,
  getApiErrorMessage,
  updateTaskApi,
} from "../services/taskApi";
import { computeTaskStats, filterAndSortTasks } from "../utils/taskUtils";

export default function WorkspacePage() {
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Navigation & view state
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [layout, setLayout] = useState("grid");

  // Search, filter & sort state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Modal & dialog state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingTaskIds, setUpdatingTaskIds] = useState(() => new Set());

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const toastCounterRef = useRef(0);
  const searchInputRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((message, type = "success", title = "") => {
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const loadTasks = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setIsRefreshing(true);
      else setLoading(true);
      setApiError("");

      try {
        const fetchedTasks = await fetchTasksApi();
        setTasks(fetchedTasks);
      } catch (error) {
        if (error?.response?.status === 401) {
          return;
        }
        const message = getApiErrorMessage(error, "Unable to load tasks.");
        setApiError(message);
        if (silent) {
          addToast(message, "error", "Refresh failed");
        }
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    let active = true;

    fetchTasksApi()
      .then((fetchedTasks) => {
        if (!active) return;
        setTasks(fetchedTasks);
        setApiError("");
      })
      .catch((error) => {
        if (!active || error?.response?.status === 401) return;
        setApiError(getApiErrorMessage(error, "Unable to load tasks."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Keyboard shortcut: "/" focuses search in tasks view
  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if (event.key === "/" && !isTyping && !isTaskModalOpen && !deletingTask) {
        event.preventDefault();
        setActiveView((current) => (current === "completed" ? "completed" : "tasks"));
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 40);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTaskModalOpen, deletingTask]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    // Clear previous user's task and modal state immediately
    setTasks([]);
    setEditingTask(null);
    setDeletingTask(null);
    setIsTaskModalOpen(false);
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setApiError("");
    await logout();
  };

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        search,
        status: activeView === "completed" ? "Completed" : statusFilter,
        priority: priorityFilter,
        sortBy,
      }),
    [tasks, search, statusFilter, priorityFilter, sortBy, activeView]
  );

  const handleNavigate = (viewId) => {
    setActiveView(viewId);
    if (viewId === "tasks") {
      setStatusFilter((current) => (current === "Completed" ? "All" : current));
    }
  };

  const handleNavigateTasksWithFilter = ({ status, priority } = {}) => {
    if (status !== undefined) setStatusFilter(status);
    if (priority !== undefined) setPriorityFilter(priority);
    setActiveView("tasks");
  };

  const handleQuickSearch = () => {
    setActiveView((current) => (current === "completed" ? "completed" : "tasks"));
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 40);
  };

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (payload, taskId) => {
    try {
      if (taskId) {
        const updated = await updateTaskApi(taskId, payload);
        setTasks((prev) => prev.map((item) => (item._id === taskId ? updated : item)));
        addToast(`"${updated.title}" has been updated.`, "success", "Task updated");
      } else {
        const created = await createTaskApi(payload);
        setTasks((prev) => [created, ...prev]);
        addToast(`"${created.title}" added to your workspace.`, "success", "Task created");
      }
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to save task.");
      throw new Error(message, { cause: error });
    }
  };

  const markTaskUpdating = (id, active) => {
    setUpdatingTaskIds((prev) => {
      const next = new Set(prev);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleStatusChange = async (task, nextStatus) => {
    if (!task || task.status === nextStatus) return;
    markTaskUpdating(task._id, true);
    try {
      const updated = await updateTaskApi(task._id, { status: nextStatus });
      setTasks((prev) => prev.map((item) => (item._id === task._id ? updated : item)));
      addToast(`"${task.title}" moved to ${nextStatus}.`, "success", "Status updated");
    } catch (error) {
      if (error?.response?.status !== 401) {
        addToast(
          getApiErrorMessage(error, "Unable to update task status."),
          "error",
          "Update failed"
        );
      }
    } finally {
      markTaskUpdating(task._id, false);
    }
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === "Completed" ? "Pending" : "Completed";
    await handleStatusChange(task, nextStatus);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    try {
      await deleteTaskApi(deletingTask._id);
      const removedTitle = deletingTask.title;
      setTasks((prev) => prev.filter((item) => item._id !== deletingTask._id));
      setDeletingTask(null);
      addToast(`"${removedTitle}" was permanently removed.`, "success", "Task deleted");
    } catch (error) {
      if (error?.response?.status !== 401) {
        addToast(
          getApiErrorMessage(error, "Unable to delete task."),
          "error",
          "Delete failed"
        );
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  const headerCount =
    activeView === "completed"
      ? stats.completed
      : activeView === "upcoming"
      ? stats.scheduledActive
      : activeView === "tasks"
      ? visibleTasks.length
      : stats.total;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        stats={stats}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewTask={handleOpenNewTask}
        user={user}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
      />

      <div className="app-main">
        <Header
          activeView={activeView}
          taskCount={headerCount}
          isRefreshing={isRefreshing}
          onRefresh={() => loadTasks({ silent: true })}
          onNewTask={handleOpenNewTask}
          onOpenMenu={() => setSidebarOpen(true)}
          onQuickSearch={handleQuickSearch}
        />

        <main className="content-area">
          {apiError && !loading && (
            <div className="inline-alert error banner-error" role="alert">
              <AlertCircle size={18} />
              <div className="alert-text">
                <strong>Connection issue</strong>
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadTasks({ silent: tasks.length > 0 })}
              >
                <RefreshCw size={13} />
                Retry
              </button>
            </div>
          )}

          {activeView === "dashboard" &&
            (loading ? (
              <DashboardSkeleton />
            ) : (
              <DashboardView
                userName={user?.name}
                tasks={tasks}
                stats={stats}
                updatingTaskIds={updatingTaskIds}
                onNewTask={handleOpenNewTask}
                onNavigateTasks={handleNavigateTasksWithFilter}
                onNavigateUpcoming={() => setActiveView("upcoming")}
                onToggleComplete={handleToggleComplete}
                onEditTask={handleOpenEditTask}
              />
            ))}

          {activeView === "tasks" && (
            <TasksView
              tasks={visibleTasks}
              allTasksCount={tasks.length}
              stats={stats}
              loading={loading}
              search={search}
              statusFilter={statusFilter}
              priorityFilter={priorityFilter}
              sortBy={sortBy}
              layout={layout}
              searchInputRef={searchInputRef}
              updatingTaskIds={updatingTaskIds}
              onSearchChange={setSearch}
              onStatusFilterChange={setStatusFilter}
              onPriorityFilterChange={setPriorityFilter}
              onSortChange={setSortBy}
              onLayoutChange={setLayout}
              onClearFilters={handleClearFilters}
              onNewTask={handleOpenNewTask}
              onToggleComplete={handleToggleComplete}
              onStatusChange={handleStatusChange}
              onEditTask={handleOpenEditTask}
              onDeleteTask={setDeletingTask}
            />
          )}

          {activeView === "upcoming" &&
            (loading ? (
              <DashboardSkeleton />
            ) : (
              <UpcomingView
                tasks={tasks}
                updatingTaskIds={updatingTaskIds}
                onNewTask={handleOpenNewTask}
                onToggleComplete={handleToggleComplete}
                onStatusChange={handleStatusChange}
                onEditTask={handleOpenEditTask}
                onDeleteTask={setDeletingTask}
              />
            ))}

          {activeView === "completed" && (
            <TasksView
              tasks={visibleTasks}
              allTasksCount={stats.completed}
              stats={stats}
              loading={loading}
              search={search}
              statusFilter="Completed"
              priorityFilter={priorityFilter}
              sortBy={sortBy}
              layout={layout}
              searchInputRef={searchInputRef}
              updatingTaskIds={updatingTaskIds}
              hideStatusTabs
              emptyTitle="No completed tasks yet"
              emptyDescription="Check off tasks as you finish them and they will appear here."
              onSearchChange={setSearch}
              onStatusFilterChange={setStatusFilter}
              onPriorityFilterChange={setPriorityFilter}
              onSortChange={setSortBy}
              onLayoutChange={setLayout}
              onClearFilters={handleClearFilters}
              onNewTask={handleOpenNewTask}
              onToggleComplete={handleToggleComplete}
              onStatusChange={handleStatusChange}
              onEditTask={handleOpenEditTask}
              onDeleteTask={setDeletingTask}
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        defaultStatus={
          activeView === "completed"
            ? "Completed"
            : statusFilter !== "All" && statusFilter !== "Overdue"
            ? statusFilter
            : "Pending"
        }
        onClose={handleCloseTaskModal}
        onSave={handleSaveTask}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        taskTitle={deletingTask?.title || ""}
        isLoading={isDeleting}
        onCancel={() => !isDeleting && setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
