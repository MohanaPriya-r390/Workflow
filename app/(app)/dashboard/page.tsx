import { requireUser } from "@/lib/auth";
import { listChatMessages } from "@/lib/chat";
import { listAllTasks, listColleagues } from "@/lib/tasks";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const [tasks, colleagues, messages] = await Promise.all([
    listAllTasks(),
    listColleagues(),
    listChatMessages(),
  ]);

  return (
    <DashboardClient
      currentUserId={user.id}
      initialTasks={tasks}
      colleagues={colleagues}
      initialMessages={messages}
    />
  );
}
