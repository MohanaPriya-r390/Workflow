import { Award } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { EmployeePerformanceItem } from "@/types";

export function EmployeePerformanceCard({
  items,
}: {
  items: EmployeePerformanceItem[];
}) {
  return (
    <Card>
      <CardHeader
        title="Employee Performance"
        description="Live task breakdown and completion rate per team member."
        action={
          <Badge tone="lavender">
            <Award className="h-3 w-3" />
            {items.length} {items.length === 1 ? "Member" : "Members"}
          </Badge>
        }
      />

      {items.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500">
          No team members registered yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3">Employee</th>
                <th className="px-4 py-3 text-center">Total Tasks</th>
                <th className="px-4 py-3 text-center">Completed</th>
                <th className="px-4 py-3 text-center">Pending</th>
                <th className="px-6 py-3 min-w-[180px]">Completion %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.user.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-slate-900">{item.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.user.jobTitle || item.user.email}
                      {item.user.department ? ` • ${item.user.department}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-center font-semibold text-slate-800">
                    {item.totalTasks}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Badge tone="sage">{item.completedTasks}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Badge tone="lavender">{item.pendingTasks}</Badge>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[var(--sage-green)] transition-all"
                          style={{ width: `${item.completionRate}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs font-semibold text-slate-700">
                        {item.completionRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
