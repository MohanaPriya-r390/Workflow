import { ListTodo, Clock, Loader, CheckCircle2, AlertTriangle } from "lucide-react";
import type { TaskOverviewStats } from "@/types";

export function TaskOverviewCards({ stats }: { stats: TaskOverviewStats }) {
  const items = [
    {
      label: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      cardClass: "border-slate-200 bg-white",
      iconClass: "bg-slate-100 text-slate-700",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      cardClass: "border-[var(--lavender-border)] bg-white",
      iconClass: "bg-[var(--lavender-soft)] text-[var(--lavender)]",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Loader,
      cardClass: "border-[var(--baby-blue-border)] bg-white",
      iconClass: "bg-[var(--baby-blue-soft)] text-[var(--baby-blue)]",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      cardClass: "border-[var(--sage-green-border)] bg-white",
      iconClass: "bg-[var(--sage-green-soft)] text-[var(--sage-green)]",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      icon: AlertTriangle,
      cardClass: "border-[var(--blush-pink-border)] bg-white",
      iconClass: "bg-[var(--blush-pink-soft)] text-[var(--blush-pink)]",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`rounded-2xl border p-4 shadow-xs transition-colors ${item.cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">{item.label}</span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
