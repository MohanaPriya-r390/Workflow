import "server-only";
import { prisma } from "./prisma";
import type { SharedNoteDTO } from "@/types";

const TEAM_NOTEPAD_SLUG = "team-notepad";

export async function getOrCreateTeamSharedNote(): Promise<SharedNoteDTO> {
  const note = await prisma.sharedNote.upsert({
    where: { slug: TEAM_NOTEPAD_SLUG },
    update: {},
    create: {
      slug: TEAM_NOTEPAD_SLUG,
      title: "Team Shared Notepad",
      content: "",
    },
    include: {
      updatedBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return {
    id: note.id,
    slug: note.slug,
    title: note.title,
    content: note.content,
    updatedBy: note.updatedBy,
    updatedAt: note.updatedAt.toISOString(),
  };
}
