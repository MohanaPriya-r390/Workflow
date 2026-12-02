"use client";

import { useEffect, useState } from "react";
import {
  ListTodo,
  UserCheck,
  Send,
  Hand,
  Clock,
  Loader,
  CheckCircle2,
  GripVertical,
  RotateCcw,
} from "lucide-react";
import { filterTasks, type TaskScope } from "@/lib/task-filters";
import type { TaskDTO } from "@/types";

export type DashboardCategoryKey =
  | "all"
  | "assigned_to_me"
  | "assigned_by_me"
  | "available"
  | "pending"
  | "in_progress"
  | "completed";

const DEFAULT_CATEGORY_ORDER: DashboardCategoryKey[] = [
  "all",
  "assigned_to_me",
  "assigned_by_me",
  "available",
  "pending",
  "in_progress",
  "completed",
];

interface CategoryMeta {
  key: DashboardCategoryKey;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  borderClass: string;
  iconClass: string;
  activeRing: string;
}

const CATEGORY_META: Record<DashboardCategoryKey, CategoryMeta> = {
  all: {
    key: "all",
    label: "All Tasks",
    subtitle: "Total workspace tasks",
    icon: ListTodo,
    borderClass: "border-slate-200",
    iconClass: "bg-slate-100 text-slate-700",
    activeRing: "ring-2 ring-slate-400 border-slate-300",
  },
  assigned_to_me: {
    key: "assigned_to_me",
    label: "Assigned To Me",
    subtitle: "Tasks you are working on",
    icon: UserCheck,
    borderClass: "border-[var(--lavender-border)]",
    iconClass: "bg-[var(--lavender-soft)] text-[var(--lavender)]",
    activeRing: "ring-2 ring-[var(--lavender)] border-[var(--lavender)]",
  },
  assigned_by_me: {
    key: "assigned_by_me",
    label: "Assigned By Me",
    subtitle: "Tasks you created",
    icon: Send,
    borderClass: "border-[var(--baby-blue-border)]",
    iconClass: "bg-[var(--baby-blue-soft)] text-[var(--baby-blue)]",
    activeRing: "ring-2 ring-[var(--baby-blue)] border-[var(--baby-blue)]",
  },
  available: {
    key: "available",
    label: "Available Tasks",
    subtitle: "Open to claim",
    icon: Hand,
    borderClass: "border-[var(--sage-green-border)]",
    iconClass: "bg-[var(--sage-green-soft)] text-[var(--sage-green)]",
    activeRing: "ring-2 ring-[var(--sage-green)] border-[var(--sage-green)]",
  },
  pending: {
    key: "pending",
    label: "Pending",
    subtitle: "Not started yet",
    icon: Clock,
    borderClass: "border-[var(--lavender-border)]",
    iconClass: "bg-[var(--lavender-soft)] text-[var(--lavender)]",
    activeRing: "ring-2 ring-[var(--lavender)] border-[var(--lavender)]",
  },
  in_progress: {
    key: "in_progress",
    label: "In Progress",
    subtitle: "Currently active",
    icon: Loader,
    borderClass: "border-[var(--baby-blue-border)]",
    iconClass: "bg-[var(--baby-blue-soft)] text-[var(--baby-blue)]",
    activeRing: "ring-2 ring-[var(--baby-blue)] border-[var(--baby-blue)]",
  },
  completed: {
    key: "completed",
    label: "Completed",
    subtitle: "Finished tasks",
    icon: CheckCircle2,
    borderClass: "border-[var(--sage-green-border)]",
    iconClass: "bg-[var(--sage-green-soft)] text-[var(--sage-green)]",
    activeRing: "ring-2 ring-[var(--sage-green)] border-[var(--sage-green)]",
  },
};

function isValidOrder(candidate: unknown): candidate is DashboardCategoryKey[] {
  if (!Array.isArray(candidate) || candidate.length !== DEFAULT_CATEGORY_ORDER.length) {
    return false;
  }
  const set = new Set(candidate);
  return DEFAULT_CATEGORY_ORDER.every((k) => set.has(k));
}

interface DraggableTaskCategoriesProps {
  currentUserId: string;
  tasks: TaskDTO[];
  activeScope: TaskScope;
  onSelectScope: (scope: TaskScope) => void;
}

export function DraggableTaskCategories({
  currentUserId,
  tasks,
  activeScope,
  onSelectScope,
}: DraggableTaskCategoriesProps) {
  const storageKey = `workflow:dashboard-category-order:${currentUserId}`;
  const [order, setOrder] = useState<DashboardCategoryKey[]>(DEFAULT_CATEGORY_ORDER);
  const [draggedKey, setDraggedKey] = useState<DashboardCategoryKey | null>(null);
  const [dragOverKey, setDragOverKey] = useState<DashboardCategoryKey | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isValidOrder(parsed)) {
          setOrder(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, [storageKey]);

  function persistOrder(nextOrder: DashboardCategoryKey[]) {
    setOrder(nextOrder);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextOrder));
    } catch {
      // Ignore storage write errors
    }
  }

  function handleDrop(targetKey: DashboardCategoryKey) {
    if (!draggedKey || draggedKey === targetKey) {
      setDraggedKey(null);
      setDragOverKey(null);
      return;
    }

    const next = [...order];
    const fromIndex = next.indexOf(draggedKey);
    const toIndex = next.indexOf(targetKey);
    if (fromIndex === -1 || toIndex === -1) return;

    next.splice(fromIndex, 1);
    next.splice(toIndex, 0, draggedKey);
    persistOrder(next);

    setDraggedKey(null);
    setDragOverKey(null);
  }

  const isCustomOrder = order.some((key, idx) => key !== DEFAULT_CATEGORY_ORDER[idx]);

  return (
    <section aria-label="Task category boxes" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Drag and drop any category box to rearrange your dashboard. Click a box to filter tasks below.
        </p>
        {isCustomOrder && (
          <button
            type="button"
            onClick={() => persistOrder(DEFAULT_CATEGORY_ORDER)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset order
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {order.map((key) => {
          const meta = CATEGORY_META[key];
          const Icon = meta.icon;
          const matchingTasks = filterTasks(tasks, {
            currentUserId,
            scope: key,
            status: "ALL",
            assigneeId: "",
            deadlinePreset: "all",
            deadlineBefore: "",
            query: "",
          });
          const isActive = activeScope === key;
          const isDragging = draggedKey === key;
          const isDropTarget = dragOverKey === key && draggedKey !== key;

          return (
            <div
              key={key}
              draggable
              onDragStart={(e) => {
                setDraggedKey(key);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", key);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (dragOverKey !== key) setDragOverKey(key);
              }}
              onDragLeave={() => {
                if (dragOverKey === key) setDragOverKey(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(key);
              }}
              onDragEnd={() => {
                setDraggedKey(null);
                setDragOverKey(null);
              }}
              onClick={() => onSelectScope(key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectScope(key);
                }
              }}
              className={`group rounded-2xl border bg-white p-4 shadow-xs transition-all select-none cursor-grab active:cursor-grabbing ${
                isActive ? meta.activeRing : `${meta.borderClass} hover:border-slate-300`
              } ${isDragging ? "opacity-45 scale-[0.98]" : ""} ${
                isDropTarget ? "ring-2 ring-[var(--lavender)] bg-[var(--lavender-soft)]/30" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-slate-500 transition-colors" />
                  <span className="truncate text-xs font-semibold text-slate-700">
                    {meta.label}
                  </span>
                </div>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${meta.iconClass}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-semibold tracking-tight text-slate-900">
                  {matchingTasks.length}
                </span>
                <span className="truncate text-[11px] text-slate-400">
                  {meta.subtitle}
                </span>
              </div>

              <div className="mt-2.5 border-t border-slate-100 pt-2 space-y-1">
                {matchingTasks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No tasks</p>
                ) : (
                  matchingTasks.slice(0, 2).map((t) => (
                    <p
                      key={t.id}
                      className="truncate text-[11px] text-slate-600"
                      title={t.title}
                    >
                      • {t.title}
                    </p>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
