"use client";

import { useState } from "react";
import { X, AlertCircle, Users, Check, Plus, Trash2, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { toDateInputValue } from "@/lib/dates";
import type { ColleagueSummary, TaskDTO, TaskStatus } from "@/types";

interface TaskFormModalProps {
  colleagues: ColleagueSummary[];
  initialTask?: TaskDTO | null;
  currentUserId: string;
  onClose: () => void;
  onSaved: (task: TaskDTO, mode: "create" | "edit") => void;
}

export function TaskFormModal({
  colleagues,
  initialTask,
  currentUserId,
  onClose,
  onSaved,
}: TaskFormModalProps) {
  const isEdit = Boolean(initialTask);
  const todayStr = toDateInputValue(new Date());

  const [title, setTitle] = useState(initialTask?.title || "");
  const [description, setDescription] = useState(initialTask?.description || "");
  const [startDate, setStartDate] = useState(
    initialTask ? toDateInputValue(initialTask.startDate) : todayStr
  );
  const [deadline, setDeadline] = useState(
    initialTask ? toDateInputValue(initialTask.deadline) : todayStr
  );
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status || "PENDING");
  const [maxAssignees, setMaxAssignees] = useState<number>(
    initialTask?.maxAssignees ?? 1
  );
  // Default to open/unassigned on create so employees can select & claim available tasks
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    initialTask ? initialTask.assignees.map((a) => a.id) : []
  );
  const [milestoneDraft, setMilestoneDraft] = useState("");
  const [milestones, setMilestones] = useState<string[]>([]);
  const [colleagueSearch, setColleagueSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  function toggleAssignee(id: string) {
    setAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function addMilestoneDraft() {
    const trimmed = milestoneDraft.trim();
    if (!trimmed) return;
    setMilestones((prev) => [...prev, trimmed]);
    setMilestoneDraft("");
  }

  const filteredColleagues = colleagues.filter((c) => {
    const q = colleagueSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.department || "").toLowerCase().includes(q)
    );
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (deadline < startDate) {
      setError("Deadline cannot be earlier than the starting date.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isEdit ? `/api/tasks/${initialTask!.id}` : "/api/tasks";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          startDate,
          deadline,
          status,
          maxAssignees: Math.max(1, maxAssignees, assigneeIds.length),
          assigneeIds,
          ...(isEdit ? {} : { milestones }),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save task.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitting(false);
        return;
      }

      onSaved(data.task, isEdit ? "edit" : "create");
    } catch {
      setError("Network error while saving task.");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEdit ? "Edit Task" : "Create Task"}
            </h2>
            <p className="text-xs text-slate-500">
              Leave assignees empty to let available team members claim this task, or assign directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close task modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-3.5 py-2.5 text-xs text-[var(--blush-pink)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Input
            id="task-title"
            label="Task title"
            required
            placeholder="e.g., Prepare Q4 sprint review deck"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={fieldErrors.title?.[0]}
          />

          <Textarea
            id="task-description"
            label="Description"
            required
            rows={3}
            placeholder="Outline deliverables, context, or expected outcomes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={fieldErrors.description?.[0]}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Input
              id="task-startDate"
              label="Starting date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              error={fieldErrors.startDate?.[0]}
            />
            <Input
              id="task-deadline"
              label="Deadline"
              type="date"
              required
              min={startDate}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              error={fieldErrors.deadline?.[0]}
            />
            <div className="space-y-1.5">
              <label
                htmlFor="task-status"
                className="block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[var(--lavender)] focus:outline-none focus:ring-2 focus:ring-[var(--lavender)]/25"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <Input
              id="task-maxAssignees"
              label="People needed"
              type="number"
              min={1}
              max={50}
              value={maxAssignees}
              onChange={(e) => setMaxAssignees(Math.max(1, Number(e.target.value) || 1))}
              error={fieldErrors.maxAssignees?.[0]}
            />
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <ListChecks className="h-4 w-4 text-[var(--baby-blue)]" />
                Milestones / Subtasks (optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a step or milestone..."
                  value={milestoneDraft}
                  onChange={(e) => setMilestoneDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addMilestoneDraft();
                    }
                  }}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--lavender)] focus:outline-none"
                />
                <Button variant="outline" size="md" onClick={addMilestoneDraft}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              {milestones.length > 0 && (
                <ul className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
                  {milestones.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 text-xs text-slate-700 border border-slate-100"
                    >
                      <span>
                        {idx + 1}. {item}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMilestones((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-[var(--blush-pink)] cursor-pointer"
                        aria-label="Remove milestone"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Users className="h-4 w-4 text-[var(--lavender)]" />
                Assignees ({assigneeIds.length === 0 ? "Open for claiming" : `${assigneeIds.length} selected`})
              </label>
              <input
                type="text"
                placeholder="Search colleagues..."
                value={colleagueSearch}
                onChange={(e) => setColleagueSearch(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 focus:border-[var(--lavender)] focus:outline-none"
              />
            </div>

            <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-2 space-y-1">
              {filteredColleagues.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  No matching team members found.
                </p>
              ) : (
                filteredColleagues.map((colleague) => {
                  const selected = assigneeIds.includes(colleague.id);
                  return (
                    <button
                      key={colleague.id}
                      type="button"
                      onClick={() => toggleAssignee(colleague.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? "bg-[var(--lavender-soft)] text-slate-900 border border-[var(--lavender-border)]"
                          : "bg-white text-slate-700 hover:bg-slate-100 border border-transparent"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">
                          {colleague.name}
                          {colleague.id === currentUserId ? " (You)" : ""}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {colleague.jobTitle || colleague.email}
                          {colleague.department ? ` • ${colleague.department}` : ""}
                        </p>
                      </div>
                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          selected
                            ? "border-[var(--lavender)] bg-[var(--lavender)] text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? isEdit
                  ? "Saving..."
                  : "Creating..."
                : isEdit
                ? "Save changes"
                : assigneeIds.length === 0
                ? "Publish available task"
                : "Create & assign task"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
