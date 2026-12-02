import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrCreateTeamSharedNote } from "@/lib/notes";
import { prisma } from "@/lib/prisma";
import { sharedNoteUpdateSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const note = await getOrCreateTeamSharedNote();
    return NextResponse.json({ note });
  } catch (error) {
    console.error("GET /api/notes error:", error);
    return NextResponse.json({ error: "Failed to load shared note." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const parsed = sharedNoteUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid note data.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await prisma.sharedNote.upsert({
      where: { slug: "team-notepad" },
      update: {
        content: parsed.data.content,
        ...(parsed.data.title ? { title: parsed.data.title } : {}),
        updatedById: user.id,
      },
      create: {
        slug: "team-notepad",
        title: parsed.data.title || "Team Shared Notepad",
        content: parsed.data.content,
        updatedById: user.id,
      },
      include: {
        updatedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      note: {
        id: updated.id,
        slug: updated.slug,
        title: updated.title,
        content: updated.content,
        updatedBy: updated.updatedBy,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/notes error:", error);
    return NextResponse.json({ error: "Failed to save shared note." }, { status: 500 });
  }
}
