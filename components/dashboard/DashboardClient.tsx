"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle, AlertTriangle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { TeamChatbot } from "@/components/chat/TeamChatbot";
import { EmployeePerformanceCard } from "@/components/dashboard/EmployeePerformanceCard";
import { DraggableTaskCategories } from "@/components/dashboard/DraggableTaskCategories";
import { TaskListView } from "@/components/tasks/TaskListView";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";
import { useTaskActions } from "@/hooks/useTaskActions";
import {
  computeEmployeePerformance,
  computeOverviewFromTasks,
  filterTasks,
  type TaskScope,
} from "@/lib/task-filters";
import type { ChatMessageDTO, ColleagueSummary, TaskDTO } from "@/types";

interface DashboardClientProps {
  currentUserId: string;
  initialTasks: TaskDTO[];
  colleagues: ColleagueSummary[];
  initialMessages: ChatMessageDTO[];
}

const SCOPE_LABELS: Record<TaskScope, string> = {
  all: "All Tasks",
  available: "Available Tasks",
  assigned_to_me: "Assigned To Me",
  assigned_by_me: "Assigned By Me",
  pending: "Pending Tasks",
  in_progress: "In Progress Tasks",
  completed: "Completed Tasks",
  overdue: "Overdue Tasks",
};

export function DashboardClient({
  currentUserId,
  initialTasks,
  colleagues,
  initialMessages,
}: DashboardClientProps) {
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
  const [editingTask, setEditingTask] = useState<TaskDTO | null>(null);

  const overview = computeOverviewFromTasks(tasks);
  const performanceItems = computeEmployeePerformance(colleagues, tasks);

  const visibleTasks = filterTasks(tasks, {
    currentUserId,
    scope,
    status: "ALL",
    assigneeId: "",
    deadlinePreset: "all",
    deadlineBefore: "",
    query: "",
  });

  function handleSaved(saved: TaskDTO, mode: "create" | "edit") {
    applySavedTask(saved, mode);
    setEditingTask(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live task overview, rearrangeable task categories, employee performance, and team chat.
          </p>
        </div>

        <Link
          href="/tasks"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Manage Tasks
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {errorBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-4 py-3 text-sm text-[var(--blush-pink)]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* All 7 Draggable & Rearrangeable Task Category Boxes (persisted per user) */}
      <DraggableTaskCategories
        currentUserId={currentUserId}
        tasks={tasks}
        activeScope={scope}
        onSelectScope={setScope}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-6">
          <Card>
            <CardHeader
              title={SCOPE_LABELS[scope]}
              description="Claim available tasks, inspect milestones, or update status directly."
              action={
                overview.overdue > 0 ? (
                  <button
                    type="button"
                    onClick={() => setScope(scope === "overdue" ? "all" : "overdue")}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      scope === "overdue"
                        ? "border-[var(--blush-pink)] bg-[var(--blush-pink)] text-white"
                        : "border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] text-[var(--blush-pink)] hover:bg-rose-100"
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Overdue ({overview.overdue})
                  </button>
                ) : null
              }
            />

            <TaskListView
              tasks={visibleTasks}
              currentUserId={currentUserId}
              updatingTaskId={updatingTaskId}
              onStatusChange={handleStatusChange}
              onClaim={handleClaim}
              onView={(task) => setViewingTask(task)}
              onEdit={(task) => setEditingTask(task)}
              onDelete={handleDelete}
            />
          </Card>

          <EmployeePerformanceCard items={performanceItems} />
        </div>

        <div className="xl:col-span-5">
          <TeamChatbot
            currentUserId={currentUserId}
            initialMessages={initialMessages}
            colleagues={colleagues}
          />
        </div>
      </div>

      {editingTask && (
        <TaskFormModal
          colleagues={colleagues}
          initialTask={editingTask}
          currentUserId={currentUserId}
          onClose={() => setEditingTask(null)}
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
