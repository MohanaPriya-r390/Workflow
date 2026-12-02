"use client";

import { useState } from "react";
import {
  Calendar,
  UserCheck,
  Users,
  X,
  Pencil,
  Trash2,
  AlertTriangle,
  Hand,
  Plus,
  Check,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, TaskStatusBadge } from "@/components/ui/Badge";
import { formatDateTime, formatShortDate } from "@/lib/dates";
import type { TaskDTO, TaskStatus } from "@/types";

interface TaskDetailModalProps {
  task: TaskDTO;
  currentUserId: string;
  onClose: () => void;
  onEdit: (task: TaskDTO) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onClaim: (taskId: string) => void;
  onRelease: (taskId: string) => void;
  onTaskUpdated: (task: TaskDTO) => void;
}

export function TaskDetailModal({
  task,
  currentUserId,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onClaim,
  onRelease,
  onTaskUpdated,
}: TaskDetailModalProps) {
  const [newMilestone, setNewMilestone] = useState("");
  const [milestoneBusy, setMilestoneBusy] = useState(false);
  const [milestoneError, setMilestoneError] = useState<string | null>(null);

  const isAssignedToMe = task.assignees.some((a) => a.id === currentUserId);
  const openSpots = Math.max(0, task.maxAssignees - task.assignees.length);
  const canClaim = task.status !== "COMPLETED" && openSpots > 0 && !isAssignedToMe;

  const totalMilestones = task.milestones.length;
  const completedMilestones = task.milestones.filter((m) => m.isCompleted).length;
  const milestonePct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault();
    const title = newMilestone.trim();
    if (!title || milestoneBusy) return;

    setMilestoneBusy(true);
    setMilestoneError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMilestoneError(data.error || "Could not add milestone.");
        return;
      }
      setNewMilestone("");
      onTaskUpdated(data.task);
    } catch {
      setMilestoneError("Network error while adding milestone.");
    } finally {
      setMilestoneBusy(false);
    }
  }

  async function handleToggleMilestone(milestoneId: string, currentVal: boolean) {
    setMilestoneBusy(true);
    setMilestoneError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}/milestones/${milestoneId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !currentVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMilestoneError(data.error || "Could not update milestone.");
        return;
      }
      onTaskUpdated(data.task);
    } catch {
      setMilestoneError("Network error while updating milestone.");
    } finally {
      setMilestoneBusy(false);
    }
  }

  async function handleDeleteMilestone(milestoneId: string) {
    setMilestoneBusy(true);
    setMilestoneError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}/milestones/${milestoneId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setMilestoneError(data.error || "Could not remove milestone.");
        return;
      }
      onTaskUpdated(data.task);
    } catch {
      setMilestoneError("Network error while removing milestone.");
    } finally {
      setMilestoneBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.status} />
              {openSpots > 0 && task.status !== "COMPLETED" && (
                <Badge tone="blue">
                  Available ({task.assignees.length}/{task.maxAssignees} taken)
                </Badge>
              )}
              {task.isOverdue && (
                <Badge tone="blush">
                  <AlertTriangle className="h-3 w-3" />
                  Overdue
                </Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold text-slate-900">{task.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </h3>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {task.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <UserCheck className="h-3.5 w-3.5 text-[var(--lavender)]" />
                Created by
              </span>
              <p className="text-sm font-medium text-slate-900">{task.createdBy.name}</p>
              <p className="text-xs text-slate-500">{task.createdBy.email}</p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-[var(--baby-blue)]" />
                Schedule
              </span>
              <p className="text-sm font-medium text-slate-900">
                {formatShortDate(task.startDate)} → {formatShortDate(task.deadline)}
              </p>
              <p className="text-xs text-slate-500">
                Updated {formatDateTime(task.updatedAt)}
              </p>
            </div>
          </div>

          {/* Assigned / Claim Status */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Users className="h-3.5 w-3.5 text-[var(--sage-green)]" />
                Assigned team members ({task.assignees.length} / {task.maxAssignees})
              </span>

              {canClaim && (
                <Button size="sm" variant="secondary" onClick={() => onClaim(task.id)}>
                  <Hand className="h-3.5 w-3.5" />
                  Take this task
                </Button>
              )}

              {isAssignedToMe && task.status !== "COMPLETED" && (
                <Button size="sm" variant="outline" onClick={() => onRelease(task.id)}>
                  Release task
                </Button>
              )}
            </div>

            {task.assignees.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-500">
                Open task — waiting for a team member to claim it.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {task.assignees.map((assignee) => (
                  <span
                    key={assignee.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {assignee.name}
                    {assignee.jobTitle && (
                      <span className="text-slate-400">· {assignee.jobTitle}</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Milestones & Subtasks */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-[var(--lavender)]" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Milestones & Subtasks
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-600">
                {completedMilestones}/{totalMilestones} completed ({milestonePct}%)
              </span>
            </div>

            {totalMilestones > 0 && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[var(--sage-green)] transition-all"
                  style={{ width: `${milestonePct}%` }}
                />
              </div>
            )}

            {milestoneError && (
              <p className="text-xs text-[var(--blush-pink)]">{milestoneError}</p>
            )}

            {totalMilestones === 0 ? (
              <p className="text-xs text-slate-500">
                No milestones yet. Break this task into smaller steps below.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {task.milestones.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                  >
                    <button
                      type="button"
                      disabled={milestoneBusy}
                      onClick={() => void handleToggleMilestone(m.id, m.isCompleted)}
                      className="flex flex-1 items-center gap-2.5 text-left text-sm cursor-pointer disabled:opacity-60"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          m.isCompleted
                            ? "border-[var(--sage-green)] bg-[var(--sage-green)] text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {m.isCompleted && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={
                          m.isCompleted ? "line-through text-slate-400" : "text-slate-800"
                        }
                      >
                        {m.title}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={milestoneBusy}
                      onClick={() => void handleDeleteMilestone(m.id)}
                      className="rounded p-1 text-slate-400 hover:text-[var(--blush-pink)] cursor-pointer"
                      aria-label={`Delete ${m.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddMilestone} className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Add a milestone or subtask..."
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--lavender)] focus:outline-none"
              />
              <Button
                type="submit"
                size="sm"
                variant="outline"
                disabled={milestoneBusy || !newMilestone.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
                Add step
              </Button>
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <label htmlFor="detail-status" className="text-xs font-medium text-slate-600">
                Update status:
              </label>
              <select
                id="detail-status"
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[var(--lavender)] focus:outline-none"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(task)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button variant="danger" size="sm" onClick={() => onDelete(task.id)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
