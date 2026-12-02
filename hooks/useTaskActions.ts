"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { TaskDTO, TaskStatus } from "@/types";

export function useTaskActions(initialTasks: TaskDTO[]) {
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskDTO[]>(initialTasks);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [viewingTask, setViewingTask] = useState<TaskDTO | null>(null);

  function syncTask(updated: TaskDTO) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setViewingTask((prev) => (prev?.id === updated.id ? updated : prev));
  }

  function applySavedTask(saved: TaskDTO, mode: "create" | "edit") {
    setTasks((prev) =>
      mode === "create"
        ? [saved, ...prev]
        : prev.map((item) => (item.id === saved.id ? saved : item))
    );
    setViewingTask((prev) => (prev?.id === saved.id ? saved : prev));
    router.refresh();
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    setUpdatingTaskId(taskId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Could not update task status.");
        return;
      }
      syncTask(data.task);
      router.refresh();
    } catch {
      setErrorBanner("Network error while updating task status.");
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleClaim(taskId: string) {
    setUpdatingTaskId(taskId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}/claim`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Could not claim this task.");
        return;
      }
      syncTask(data.task);
      router.refresh();
    } catch {
      setErrorBanner("Network error while claiming task.");
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleRelease(taskId: string) {
    setUpdatingTaskId(taskId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}/claim`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Could not release this task.");
        return;
      }
      syncTask(data.task);
      router.refresh();
    } catch {
      setErrorBanner("Network error while releasing task.");
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleDelete(taskId: string) {
    if (!window.confirm("Delete this task permanently?")) return;
    setUpdatingTaskId(taskId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Could not delete task.");
        return;
      }
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setViewingTask((prev) => (prev?.id === taskId ? null : prev));
      router.refresh();
    } catch {
      setErrorBanner("Network error while deleting task.");
    } finally {
      setUpdatingTaskId(null);
    }
  }

  return {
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
  };
}
