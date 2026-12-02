import type { TaskStatus } from "@/types";

type BadgeTone = "lavender" | "blue" | "sage" | "blush" | "slate";

const toneClasses: Record<BadgeTone, string> = {
  lavender: "bg-[var(--lavender-soft)] text-[var(--lavender)] border-[var(--lavender-border)]",
  blue: "bg-[var(--baby-blue-soft)] text-[var(--baby-blue)] border-[var(--baby-blue-border)]",
  sage: "bg-[var(--sage-green-soft)] text-[var(--sage-green)] border-[var(--sage-green-border)]",
  blush: "bg-[var(--blush-pink-soft)] text-[var(--blush-pink)] border-[var(--blush-pink-border)]",
  slate: "bg-slate-100 text-slate-600 border-slate-200",
};

export function Badge({
  children,
  tone = "slate",
  className = "",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  if (status === "COMPLETED") return <Badge tone="sage">Completed</Badge>;
  if (status === "IN_PROGRESS") return <Badge tone="blue">In Progress</Badge>;
  return <Badge tone="lavender">Pending</Badge>;
}
