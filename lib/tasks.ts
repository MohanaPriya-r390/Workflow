import "server-only";
import { Prisma } from "@prisma/client";
import { startOfDay } from "./dates";
import { prisma } from "./prisma";
import type { ColleagueSummary, TaskDTO, TaskOverviewStats, TaskStatus } from "@/types";

export const colleagueSelect = {
  id: true,
  name: true,
  email: true,
  jobTitle: true,
  department: true,
} as const;

export const taskWithRelationsInclude = Prisma.validator<Prisma.TaskInclude>()({
  createdBy: { select: colleagueSelect },
  assignees: {
    include: {
      user: { select: colleagueSelect },
    },
    orderBy: { assignedAt: "asc" },
  },
  milestones: {
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  },
});

type TaskRecord = Prisma.TaskGetPayload<{
  include: typeof taskWithRelationsInclude;
}>;

export function isTaskOverdue(
  task: { status: TaskStatus; deadline: Date | string },
  referenceDate: Date = new Date()
): boolean {
  if (task.status === "COMPLETED") return false;
  return startOfDay(referenceDate).getTime() > startOfDay(new Date(task.deadline)).getTime();
}

export function serializeTask(task: TaskRecord, now: Date = new Date()): TaskDTO {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    startDate: task.startDate.toISOString(),
    deadline: task.deadline.toISOString(),
    status: task.status,
    maxAssignees: task.maxAssignees,
    isOverdue: isTaskOverdue({ status: task.status, deadline: task.deadline }, now),
    createdBy: task.createdBy,
    assignees: task.assignees.map((a) => a.user),
    milestones: task.milestones.map((m) => ({
      id: m.id,
      title: m.title,
      isCompleted: m.isCompleted,
      position: m.position,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    })),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function computeTaskOverview(tasks: TaskDTO[]): TaskOverviewStats {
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

export async function listAllTasks(): Promise<TaskDTO[]> {
  const rows = await prisma.task.findMany({
    include: taskWithRelationsInclude,
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
  });
  const now = new Date();
  return rows.map((row) => serializeTask(row, now));
}

export async function listColleagues(): Promise<ColleagueSummary[]> {
  return prisma.user.findMany({
    select: colleagueSelect,
    orderBy: { name: "asc" },
  });
}
