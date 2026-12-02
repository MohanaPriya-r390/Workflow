"use client";

import { useEffect, useRef, useState } from "react";
import { StickyNote, Check, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/dates";
import type { SharedNoteDTO } from "@/types";

type SaveStatus = "saved" | "dirty" | "saving" | "error";

export function SharedNotepad({ initialNote }: { initialNote: SharedNoteDTO }) {
  const [note, setNote] = useState<SharedNoteDTO>(initialNote);
  const [title, setTitle] = useState(initialNote.title);
  const [content, setContent] = useState(initialNote.content);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const isFirstRender = useRef(true);
  const latestPayloadRef = useRef({ title: initialNote.title, content: initialNote.content });

  async function persistNote(nextTitle: string, nextContent: string) {
    setSaveStatus("saving");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nextTitle, content: nextContent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveStatus("error");
        setErrorMessage(data.error || "Could not save shared note.");
        return;
      }

      setNote(data.note);
      if (
        latestPayloadRef.current.title === nextTitle &&
        latestPayloadRef.current.content === nextContent
      ) {
        setSaveStatus("saved");
      }
    } catch {
      setSaveStatus("error");
      setErrorMessage("Network error while saving note.");
    }
  }

  useEffect(() => {
    latestPayloadRef.current = { title, content };

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (title === note.title && content === note.content) {
      return;
    }

    setSaveStatus("dirty");
    const timer = setTimeout(() => {
      void persistNote(title, content);
    }, 700);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content]);

  async function handleRefresh() {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/notes", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.note) {
        setNote(data.note);
        setTitle(data.note.title);
        setContent(data.note.content);
        setSaveStatus("saved");
      }
    } catch {
      setErrorMessage("Could not refresh shared note.");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title="Shared Team Notepad"
        description="Editable by every team member. Auto-saves to Supabase."
        action={
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                saveStatus === "saved"
                  ? "bg-[var(--sage-green-soft)] text-[var(--sage-green)] border-[var(--sage-green-border)]"
                  : saveStatus === "saving"
                  ? "bg-[var(--baby-blue-soft)] text-[var(--baby-blue)] border-[var(--baby-blue-border)]"
                  : saveStatus === "error"
                  ? "bg-[var(--blush-pink-soft)] text-[var(--blush-pink)] border-[var(--blush-pink-border)]"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              {saveStatus === "saving" ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </>
              ) : saveStatus === "saved" ? (
                <>
                  <Check className="h-3 w-3" />
                  Saved
                </>
              ) : saveStatus === "error" ? (
                <>
                  <AlertCircle className="h-3 w-3" />
                  Save failed
                </>
              ) : (
                "Unsaved..."
              )}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Pull latest shared note from database"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        }
      />

      <div className="flex flex-1 flex-col p-5 space-y-3">
        {errorMessage && (
          <div className="rounded-xl border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-3 py-2 text-xs text-[var(--blush-pink)]">
            {errorMessage}
          </div>
        )}

        <div className="flex items-center gap-2">
          <StickyNote className="h-4 w-4 text-[var(--lavender)] shrink-0" />
          <input
            type="text"
            aria-label="Shared notepad title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notepad title"
            className="w-full rounded-lg border border-transparent bg-slate-50/70 px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-[var(--lavender)] focus:bg-white focus:outline-none"
          />
        </div>

        <textarea
          aria-label="Shared team notes content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
          placeholder="Write sprint goals, team updates, handoff notes, or reminders here..."
          className="w-full flex-1 min-h-[260px] resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[var(--lavender)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--lavender)]/20"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <span>
            Last updated:{" "}
            <strong className="font-medium text-slate-700">
              {formatDateTime(note.updatedAt)}
            </strong>
            {note.updatedBy ? ` by ${note.updatedBy.name}` : ""}
          </span>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => void persistNote(title, content)}
            disabled={saveStatus === "saving"}
          >
            Save now
          </Button>
        </div>
      </div>
    </Card>
  );
}
