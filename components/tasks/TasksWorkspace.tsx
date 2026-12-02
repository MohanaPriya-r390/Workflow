"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Filter, AlertCircle, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TaskOverviewCards } from "@/components/tasks/TaskOverviewCards";
import { TaskListView } from "@/components/tasks/TaskListView";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";
import { useTaskActions } from "@/hooks/useTaskActions";
import {
  computeOverviewFromTasks,
  filterTasks,
  isTaskAvailable,
  type DeadlinePreset,
  type TaskScope,
} from "@/lib/task-filters";
import type { ColleagueSummary, TaskDTO, TaskStatus } from "@/types";

interface TasksWorkspaceProps {
  currentUserId: string;
  initialTasks: TaskDTO[];
  colleagues: ColleagueSummary[];
}

export function TasksWorkspace({
  currentUserId,
  initialTasks,
  colleagues,
}: TasksWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const openNewFromQuery = searchParams.get("new") === "1";

  const {
    tasks,
    updatingTaskId,
    errorBanner,
    viewingTask,
    setViewingTask,
    syncTask,
    applySavedTask,
    handleStatusChange,
    handleClaim,
    handleRelease,
    handleDelete,
  } = useTaskActions(initialTasks);

  const [scope, setScope] = useState<TaskScope>("all");
  const [statusFilter, setStatusFilter] = useState<"ALL" | TaskStatus>("ALL");
  const [assigneeId, setAssigneeId] = useState("");
  const [deadlinePreset, setDeadlinePreset] = useState<DeadlinePreset>("all");
  const [deadlineBefore, setDeadlineBefore] = useState("");
  const [query, setQuery] = useState("");

  const [formModalOpen, setFormModalOpen] = useState(openNewFromQuery);
  const [editingTask, setEditingTask] = useState<TaskDTO | null>(null);

  const overview = computeOverviewFromTasks(tasks);
  const filteredTasks = filterTasks(tasks, {
    currentUserId,
    scope,
    status: statusFilter,
    assigneeId,
    deadlinePreset,
    deadlineBefore,
    query,
  });

  function resetFilters() {
    setScope("all");
    setStatusFilter("ALL");
    setAssigneeId("");
    setDeadlinePreset("all");
    setDeadlineBefore("");
    setQuery("");
  }

  function handleSaved(saved: TaskDTO, mode: "create" | "edit") {
    applySavedTask(saved, mode);
    setFormModalOpen(false);
    setEditingTask(null);
    if (openNewFromQuery) {
      router.replace("/tasks");
    }
  }

  const availableCount = tasks.filter(isTaskAvailable).length;
  const assignedToMeCount = tasks.filter((t) =>
    t.assignees.some((a) => a.id === currentUserId)
  ).length;
  const assignedByMeCount = tasks.filter((t) => t.createdBy.id === currentUserId).length;
  const overdueCount = tasks.filter((t) => t.isOverdue).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Tasks & Selection
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Claim available tasks, break work into milestones, and track deadlines.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingTask(null);
            setFormModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Create Task
        </Button>
      </div>

      {errorBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-4 py-3 text-sm text-[var(--blush-pink)]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      <TaskOverviewCards stats={overview} />

      <Card>
        <div className="border-b border-slate-100 p-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { key: "all", label: `All Tasks (${tasks.length})` },
                  { key: "available", label: `Available (${availableCount})` },
                  { key: "assigned_to_me", label: `Assigned to Me (${assignedToMeCount})` },
                  { key: "assigned_by_me", label: `Created by Me (${assignedByMeCount})` },
                  { key: "overdue", label: `Overdue (${overdueCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setScope(tab.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    scope === tab.key
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                aria-label="Search tasks"
                placeholder="Search title, description, or colleague..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--lavender)] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "ALL" | TaskStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-700 focus:border-[var(--lavender)] focus:outline-none"
              >
                <option value="ALL">All statuses</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <select
              aria-label="Filter by assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[var(--lavender)] focus:outline-none"
            >
              <option value="">All assignees</option>
              {colleagues.map((colleague) => (
                <option key={colleague.id} value={colleague.id}>
                  {colleague.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                aria-label="Filter by deadline"
                value={deadlinePreset}
                onChange={(e) => setDeadlinePreset(e.target.value as DeadlinePreset)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[var(--lavender)] focus:outline-none"
              >
                <option value="all">Any deadline</option>
                <option value="overdue">Overdue only</option>
                <option value="today">Due today</option>
                <option value="this_week">Due within 7 days</option>
                <option value="custom">Due on or before date...</option>
              </select>

              {deadlinePreset === "custom" && (
                <input
                  type="date"
                  aria-label="Deadline cutoff date"
                  value={deadlineBefore}
                  onChange={(e) => setDeadlineBefore(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-[var(--lavender)] focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>

        <TaskListView
          tasks={filteredTasks}
          currentUserId={currentUserId}
          updatingTaskId={updatingTaskId}
          onStatusChange={handleStatusChange}
          onClaim={handleClaim}
          onView={(task) => setViewingTask(task)}
          onEdit={(task) => {
            setEditingTask(task);
            setFormModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      </Card>

      {formModalOpen && (
        <TaskFormModal
          colleagues={colleagues}
          initialTask={editingTask}
          currentUserId={currentUserId}
          onClose={() => {
            setFormModalOpen(false);
            setEditingTask(null);
            if (openNewFromQuery) router.replace("/tasks");
          }}
          onSaved={handleSaved}
        />
      )}

      {viewingTask && (
        <TaskDetailModal
          task={viewingTask}
          currentUserId={currentUserId}
          onClose={() => setViewingTask(null)}
          onEdit={(task) => {
            setViewingTask(null);
            setEditingTask(task);
            setFormModalOpen(true);
          }}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
          onClaim={handleClaim}
          onRelease={handleRelease}
          onTaskUpdated={syncTask}
        />
      )}
    </div>
  );
}
