import "server-only";
import { prisma } from "./prisma";
import { colleagueSelect } from "./tasks";
import type { ChatMessageDTO } from "@/types";

export async function listChatMessages(limit = 100): Promise<ChatMessageDTO[]> {
  const rows = await prisma.chatMessage.findMany({
    take: limit,
    orderBy: { createdAt: "asc" },
    include: {
      sender: { select: colleagueSelect },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    sender: row.sender,
  }));
}
