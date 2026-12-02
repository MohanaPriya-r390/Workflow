"use client";

import {
  Calendar,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  UserCheck,
  Users,
  Hand,
  ListChecks,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatShortDate } from "@/lib/dates";
import type { TaskDTO, TaskStatus } from "@/types";

interface TaskListViewProps {
  tasks: TaskDTO[];
  currentUserId: string;
  updatingTaskId: string | null;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onClaim: (taskId: string) => void;
  onView: (task: TaskDTO) => void;
  onEdit: (task: TaskDTO) => void;
  onDelete: (taskId: string) => void;
  emptyTitle?: string;
  emptyMessage?: string;
}

export function TaskListView({
  tasks,
  currentUserId,
  updatingTaskId,
  onStatusChange,
  onClaim,
  onView,
  onEdit,
  onDelete,
  emptyTitle = "No tasks match your filters",
  emptyMessage = "Create a new task or adjust your filters to see tasks here.",
}: TaskListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-700">{emptyTitle}</p>
        <p className="mt-1 text-xs text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {tasks.map((task) => {
        const isBusy = updatingTaskId === task.id;
        const isAssignedToMe = task.assignees.some((a) => a.id === currentUserId);
        const openSpots = Math.max(0, task.maxAssignees - task.assignees.length);
        const canClaim = task.status !== "COMPLETED" && openSpots > 0 && !isAssignedToMe;

        const totalSteps = task.milestones.length;
        const doneSteps = task.milestones.filter((m) => m.isCompleted).length;

        return (
          <div
            key={task.id}
            className={`p-4 sm:px-6 transition-colors hover:bg-slate-50/70 ${
              task.isOverdue ? "bg-[var(--blush-pink-soft)]/35" : ""
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onView(task)}
                    className="text-left text-sm font-semibold text-slate-900 hover:text-[var(--lavender)] transition-colors cursor-pointer"
                  >
                    {task.title}
                  </button>
                  {openSpots > 0 && task.status !== "COMPLETED" ? (
                    <Badge tone="blue">
                      Available ({openSpots} {openSpots === 1 ? "spot" : "spots"})
                    </Badge>
                  ) : task.assignees.length > 0 ? (
                    <Badge tone="slate">Taken</Badge>
                  ) : null}
                  {task.isOverdue && (
                    <Badge tone="blush">
                      <AlertTriangle className="h-3 w-3" />
                      Overdue
                    </Badge>
                  )}
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {task.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-[var(--lavender)]" />
                    By <strong className="font-medium text-slate-700">{task.createdBy.name}</strong>
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[var(--sage-green)]" />
                    {task.assignees.length === 0 ? (
                      <span className="italic text-slate-400">Unclaimed</span>
                    ) : (
                      <>
                        To{" "}
                        <strong className="font-medium text-slate-700">
                          {task.assignees.map((a) => a.name).join(", ")}
                        </strong>
                      </>
                    )}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 ${
                      task.isOverdue ? "font-medium text-[var(--blush-pink)]" : ""
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {formatShortDate(task.startDate)} → {formatShortDate(task.deadline)}
                  </span>

                  {totalSteps > 0 && (
                    <button
                      type="button"
                      onClick={() => onView(task)}
                      className="inline-flex items-center gap-1 text-[var(--lavender)] hover:underline cursor-pointer"
                    >
                      <ListChecks className="h-3.5 w-3.5" />
                      {doneSteps}/{totalSteps} steps
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                {canClaim && (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => onClaim(task.id)}
                  >
                    <Hand className="h-3.5 w-3.5" />
                    Take Task
                  </Button>
                )}

                <select
                  aria-label={`Status for ${task.title}`}
                  value={task.status}
                  disabled={isBusy}
                  onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--lavender)]/25 cursor-pointer disabled:opacity-50 ${
                    task.status === "COMPLETED"
                      ? "border-[var(--sage-green-border)] bg-[var(--sage-green-soft)] text-[var(--sage-green)]"
                      : task.status === "IN_PROGRESS"
                      ? "border-[var(--baby-blue-border)] bg-[var(--baby-blue-soft)] text-[var(--baby-blue)]"
                      : "border-[var(--lavender-border)] bg-[var(--lavender-soft)] text-[var(--lavender)]"
                  }`}
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                <button
                  type="button"
                  onClick={() => onView(task)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  title="View details & milestones"
                  aria-label={`View ${task.title}`}
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  title="Edit task"
                  aria-label={`Edit ${task.title}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  disabled={isBusy}
                  className="rounded-lg border border-[var(--blush-pink-border)] bg-white p-1.5 text-[var(--blush-pink)] hover:bg-[var(--blush-pink-soft)] cursor-pointer disabled:opacity-50"
                  title="Delete task"
                  aria-label={`Delete ${task.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
