"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  RefreshCw,
  Briefcase,
  Building2,
  Mail,
  X,
  AlertCircle,
} from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/dates";
import type { ChatMessageDTO, ColleagueSummary } from "@/types";

interface TeamChatbotProps {
  currentUserId: string;
  initialMessages: ChatMessageDTO[];
  colleagues: ColleagueSummary[];
}

export function TeamChatbot({
  currentUserId,
  initialMessages,
  colleagues,
}: TeamChatbotProps) {
  const [messages, setMessages] = useState<ChatMessageDTO[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<ColleagueSummary | null>(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(initialMessages.length);

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  async function fetchMessages(showSpinner = false) {
    if (showSpinner) setRefreshing(true);
    try {
      const res = await fetch("/api/chat", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch {
      if (showSpinner) setError("Could not refresh team messages.");
    } finally {
      if (showSpinner) setRefreshing(false);
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      void fetchMessages(false);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  async function handleSend(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        return;
      }

      setMessages((prev) => [...prev, data.message]);
      setDraft("");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  function toggleMemberCard(member: ColleagueSummary) {
    setSelectedMember((prev) => (prev?.id === member.id ? null : member));
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title="Team Chat"
        description="Click any colleague's name to view their job title."
        action={
          <div className="flex items-center gap-2">
            <Badge tone="lavender">
              <MessageSquare className="h-3 w-3" />
              {messages.length}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void fetchMessages(true)}
              disabled={refreshing}
              title="Refresh messages"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        }
      />

      {/* Team Members Strip (click any name to see job title) */}
      <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span className="shrink-0 text-[11px] font-medium text-slate-400 mr-1">
            Team:
          </span>
          {colleagues.map((member) => {
            const isSelected = selectedMember?.id === member.id;
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => toggleMemberCard(member)}
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[var(--lavender)] bg-[var(--lavender)] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[var(--lavender-border)] hover:bg-[var(--lavender-soft)] hover:text-[var(--lavender)]"
                }`}
              >
                {member.name}
                {member.id === currentUserId ? " (You)" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Colleague Job Title Popover Card */}
      {selectedMember && (
        <div className="mx-4 mt-3 rounded-xl border border-[var(--lavender-border)] bg-[var(--lavender-soft)]/70 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {selectedMember.name}
                </span>
                <Badge tone="lavender">
                  <Briefcase className="h-3 w-3" />
                  {selectedMember.jobTitle || "Job title not set"}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                {selectedMember.department && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-[var(--sage-green)]" />
                    {selectedMember.department}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-[var(--baby-blue)]" />
                  {selectedMember.email}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/80 hover:text-slate-600 cursor-pointer"
              aria-label="Close colleague details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[280px] max-h-[400px] bg-slate-50/40">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center px-4">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--lavender-soft)] text-[var(--lavender)]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-700">No messages yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Start the team conversation below. Click any name to view their job title.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender.id === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl border px-3.5 py-2.5 shadow-2xs ${
                    isMine
                      ? "bg-[var(--lavender-soft)] border-[var(--lavender-border)] text-slate-900"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleMemberCard(msg.sender)}
                      className="font-semibold text-[var(--lavender)] hover:underline cursor-pointer"
                      title="Click to view job title"
                    >
                      {msg.sender.name}
                      {isMine ? " (You)" : ""}
                    </button>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(msg.createdAt)}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed break-words">
                    {msg.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="border-t border-slate-100 bg-white p-3.5 space-y-2 rounded-b-2xl"
      >
        {error && (
          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-3 py-1.5 text-xs text-[var(--blush-pink)]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            aria-label="Write a team message"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder="Type a message to your team... (Press Enter to send)"
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--lavender)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--lavender)]/20"
          />
          <Button
            type="submit"
            disabled={sending || !draft.trim()}
            className="shrink-0 h-10 px-4"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
