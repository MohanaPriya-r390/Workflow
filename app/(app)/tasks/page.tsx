import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listAllTasks, listColleagues } from "@/lib/tasks";
import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const user = await requireUser();
  const [tasks, colleagues] = await Promise.all([
    listAllTasks(),
    listColleagues(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <TasksWorkspace
        currentUserId={user.id}
        initialTasks={tasks}
        colleagues={colleagues}
      />
    </Suspense>
  );
}
