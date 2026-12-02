import { endOfDay, startOfDay } from "./dates";
import type {
  ColleagueSummary,
  EmployeePerformanceItem,
  TaskDTO,
  TaskOverviewStats,
  TaskStatus,
} from "@/types";

export type TaskScope =
  | "all"
  | "available"
  | "assigned_to_me"
  | "assigned_by_me"
  | "pending"
  | "in_progress"
  | "completed"
  | "overdue";
export type DeadlinePreset = "all" | "overdue" | "today" | "this_week" | "custom";

export function isTaskAvailable(task: TaskDTO): boolean {
  return task.status !== "COMPLETED" && task.assignees.length < task.maxAssignees;
}

export function computeEmployeePerformance(
  colleagues: ColleagueSummary[],
  tasks: TaskDTO[]
): EmployeePerformanceItem[] {
  const statsMap = new Map<
    string,
    { total: number; completed: number; pending: number; inProgress: number }
  >();

  for (const c of colleagues) {
    statsMap.set(c.id, { total: 0, completed: 0, pending: 0, inProgress: 0 });
  }

  for (const task of tasks) {
    for (const assignee of task.assignees) {
      const entry = statsMap.get(assignee.id);
      if (!entry) continue;
      entry.total += 1;
      if (task.status === "COMPLETED") entry.completed += 1;
      else if (task.status === "IN_PROGRESS") entry.inProgress += 1;
      else entry.pending += 1;
    }
  }

  return colleagues
    .map((user) => {
      const s = statsMap.get(user.id) ?? {
        total: 0,
        completed: 0,
        pending: 0,
        inProgress: 0,
      };
      const completionRate =
        s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0;
      return {
        user,
        totalTasks: s.total,
        completedTasks: s.completed,
        pendingTasks: s.pending,
        inProgressTasks: s.inProgress,
        completionRate,
      };
    })
    .sort((a, b) => b.completionRate - a.completionRate || b.totalTasks - a.totalTasks);
}

export function computeOverviewFromTasks(tasks: TaskDTO[]): TaskOverviewStats {
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;

  for (const t of tasks) {
    if (t.status === "PENDING") pending += 1;
    else if (t.status === "IN_PROGRESS") inProgress += 1;
    else if (t.status === "COMPLETED") completed += 1;

    if (t.isOverdue) overdue += 1;
  }

  return {
    total: tasks.length,
    pending,
    inProgress,
    completed,
    overdue,
  };
}

export interface TaskFilterOptions {
  currentUserId: string;
  scope: TaskScope;
  status: "ALL" | TaskStatus;
  assigneeId: string;
  deadlinePreset: DeadlinePreset;
  deadlineBefore: string;
  query: string;
}

export function filterTasks(tasks: TaskDTO[], opts: TaskFilterOptions): TaskDTO[] {
  const now = new Date();
  const todayStart = startOfDay(now).getTime();
  const todayEnd = endOfDay(now).getTime();
  const weekEndDate = new Date(now);
  weekEndDate.setDate(now.getDate() + 7);
  const weekEnd = endOfDay(weekEndDate).getTime();
  const q = opts.query.trim().toLowerCase();

  return tasks.filter((task) => {
    if (opts.scope === "available") {
      if (!isTaskAvailable(task)) return false;
    } else if (opts.scope === "assigned_to_me") {
      if (!task.assignees.some((a) => a.id === opts.currentUserId)) return false;
    } else if (opts.scope === "assigned_by_me") {
      if (task.createdBy.id !== opts.currentUserId) return false;
    } else if (opts.scope === "pending") {
      if (task.status !== "PENDING") return false;
    } else if (opts.scope === "in_progress") {
      if (task.status !== "IN_PROGRESS") return false;
    } else if (opts.scope === "completed") {
      if (task.status !== "COMPLETED") return false;
    } else if (opts.scope === "overdue") {
      if (!task.isOverdue) return false;
    }

    if (opts.status !== "ALL" && task.status !== opts.status) {
      return false;
    }

    if (opts.assigneeId && !task.assignees.some((a) => a.id === opts.assigneeId)) {
      return false;
    }

    const deadlineMs = new Date(task.deadline).getTime();
    if (opts.deadlinePreset === "overdue") {
      if (!task.isOverdue) return false;
    } else if (opts.deadlinePreset === "today") {
      if (deadlineMs < todayStart || deadlineMs > todayEnd) return false;
    } else if (opts.deadlinePreset === "this_week") {
      if (deadlineMs < todayStart || deadlineMs > weekEnd) return false;
    } else if (opts.deadlinePreset === "custom" && opts.deadlineBefore) {
      const [y, m, d] = opts.deadlineBefore.split("-").map(Number);
      const customEnd = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
      if (deadlineMs > customEnd) return false;
    }

    if (q) {
      const haystack = `${task.title} ${task.description} ${task.createdBy.name} ${task.assignees
        .map((a) => a.name)
        .join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}
