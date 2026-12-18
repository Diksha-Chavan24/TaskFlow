export const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];
export const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/**
 * Parse a due date string safely into a local calendar Date (midnight local time)
 * to avoid UTC-to-local off-by-one day shifts for ISO date-only timestamps.
 */
export function parseLocalDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  const str = String(value);
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function toDateInputValue(value) {
  const date = parseLocalDate(value);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDayDiffFromToday(value) {
  const due = parseLocalDate(value);
  if (!due) return null;
  const today = getStartOfToday();
  const msPerDay = 86400000;
  return Math.round((due.getTime() - today.getTime()) / msPerDay);
}

export function isTaskOverdue(task) {
  if (!task || task.status === "Completed" || !task.dueDate) return false;
  const diff = getDayDiffFromToday(task.dueDate);
  return diff !== null && diff < 0;
}

export function isTaskDueToday(task) {
  if (!task || task.status === "Completed" || !task.dueDate) return false;
  return getDayDiffFromToday(task.dueDate) === 0;
}

export function isTaskDueSoon(task, days = 7) {
  if (!task || task.status === "Completed" || !task.dueDate) return false;
  const diff = getDayDiffFromToday(task.dueDate);
  return diff !== null && diff >= 0 && diff <= days;
}

export function formatDate(value, options = {}) {
  const date = parseLocalDate(value);
  if (!date) return "";
  const today = getStartOfToday();
  const sameYear = date.getFullYear() === today.getFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    ...options,
  });
}

export function getDateChipParts(value) {
  const date = parseLocalDate(value);
  if (!date) return { month: "", day: "" };
  return {
    month: date.toLocaleDateString("en-US", { month: "short" }),
    day: String(date.getDate()),
  };
}

export function formatCreatedDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelativeDue(task) {
  if (!task?.dueDate) return "";
  const diff = getDayDiffFromToday(task.dueDate);
  if (diff === null) return "";

  if (task.status === "Completed") {
    return formatDate(task.dueDate);
  }
  if (diff < -1) return `${Math.abs(diff)}d overdue`;
  if (diff === -1) return "Yesterday";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff <= 7) return `In ${diff}d`;
  return formatDate(task.dueDate);
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function formatTodayHeader() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function computeTaskStats(tasks) {
  const total = tasks.length;
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;
  let dueThisWeek = 0;
  let scheduledActive = 0;

  const byPriority = {
    High: { total: 0, active: 0, completed: 0 },
    Medium: { total: 0, active: 0, completed: 0 },
    Low: { total: 0, active: 0, completed: 0 },
  };

  for (const task of tasks) {
    if (task.status === "Pending") pending += 1;
    else if (task.status === "In Progress") inProgress += 1;
    else if (task.status === "Completed") completed += 1;

    if (task.status !== "Completed" && task.dueDate) scheduledActive += 1;
    if (isTaskOverdue(task)) overdue += 1;
    if (isTaskDueToday(task)) dueToday += 1;
    if (isTaskDueSoon(task, 7)) dueThisWeek += 1;

    const bucket = byPriority[task.priority] || byPriority.Medium;
    bucket.total += 1;
    if (task.status === "Completed") bucket.completed += 1;
    else bucket.active += 1;
  }

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const activeCount = pending + inProgress;

  return {
    total,
    pending,
    inProgress,
    completed,
    overdue,
    dueToday,
    dueThisWeek,
    scheduledActive,
    activeCount,
    completionRate,
    byPriority,
  };
}

export function filterAndSortTasks(
  tasks,
  { search = "", status = "All", priority = "All", sortBy = "newest" } = {}
) {
  const query = search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    const matchesSearch =
      !query ||
      (task.title || "").toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query);

    const matchesStatus =
      status === "All" ||
      (status === "Overdue" ? isTaskOverdue(task) : task.status === status);

    const matchesPriority = priority === "All" || task.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sorted = [...filtered];

  sorted.sort((a, b) => {
    if (sortBy === "oldest") {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    }

    if (sortBy === "due-asc") {
      const da = parseLocalDate(a.dueDate);
      const db = parseLocalDate(b.dueDate);
      if (!da && !db) return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      if (!da) return 1;
      if (!db) return -1;
      return da.getTime() - db.getTime();
    }

    if (sortBy === "due-desc") {
      const da = parseLocalDate(a.dueDate);
      const db = parseLocalDate(b.dueDate);
      if (!da && !db) return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      if (!da) return 1;
      if (!db) return -1;
      return db.getTime() - da.getTime();
    }

    if (sortBy === "priority-desc") {
      const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      if (diff !== 0) return diff;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }

    if (sortBy === "title-asc") {
      return (a.title || "").localeCompare(b.title || "");
    }

    // default: newest
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  return sorted;
}

export function getUpcomingDeadlineTasks(tasks, limit = 6) {
  return tasks
    .filter((task) => task.status !== "Completed" && Boolean(task.dueDate))
    .sort((a, b) => {
      const da = parseLocalDate(a.dueDate);
      const db = parseLocalDate(b.dueDate);
      if (!da || !db) return 0;
      return da.getTime() - db.getTime();
    })
    .slice(0, limit);
}

export function getRecentTasks(tasks, limit = 5) {
  return [...tasks]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, limit);
}

export function groupTasksBySchedule(tasks) {
  const active = tasks.filter((task) => task.status !== "Completed");
  const groups = {
    overdue: [],
    today: [],
    week: [],
    later: [],
    noDate: [],
  };

  for (const task of active) {
    if (!task.dueDate) {
      groups.noDate.push(task);
      continue;
    }
    const diff = getDayDiffFromToday(task.dueDate);
    if (diff === null) {
      groups.noDate.push(task);
    } else if (diff < 0) {
      groups.overdue.push(task);
    } else if (diff === 0) {
      groups.today.push(task);
    } else if (diff <= 7) {
      groups.week.push(task);
    } else {
      groups.later.push(task);
    }
  }

  const byDueAsc = (a, b) => {
    const da = parseLocalDate(a.dueDate);
    const db = parseLocalDate(b.dueDate);
    if (!da || !db) return 0;
    return da.getTime() - db.getTime();
  };

  groups.overdue.sort(byDueAsc);
  groups.today.sort((a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0));
  groups.week.sort(byDueAsc);
  groups.later.sort(byDueAsc);
  groups.noDate.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return groups;
}

export function validateTaskForm(formData) {
  const errors = {};
  const title = (formData.title || "").trim();
  const description = formData.description || "";

  if (!title) {
    errors.title = "Please enter a task title.";
  } else if (title.length < 2) {
    errors.title = "Title must be at least 2 characters.";
  } else if (title.length > 150) {
    errors.title = "Title must be 150 characters or fewer.";
  }

  if (description.length > 2000) {
    errors.description = "Description must be 2,000 characters or fewer.";
  }

  if (!STATUS_OPTIONS.includes(formData.status)) {
    errors.status = "Please select a valid status.";
  }

  if (!PRIORITY_OPTIONS.includes(formData.priority)) {
    errors.priority = "Please select a valid priority.";
  }

  if (formData.dueDate) {
    const parsed = parseLocalDate(formData.dueDate);
    if (!parsed) {
      errors.dueDate = "Please enter a valid due date.";
    }
  }

  return errors;
}
