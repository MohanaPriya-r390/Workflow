import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeTask, taskWithRelationsInclude } from "@/lib/tasks";
import { milestoneUpdateSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; milestoneId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, milestoneId } = await context.params;
    const existing = await prisma.taskMilestone.findFirst({
      where: { id: milestoneId, taskId: id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Milestone not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = milestoneUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid milestone update." }, { status: 400 });
    }

    await prisma.taskMilestone.update({
      where: { id: milestoneId },
      data: {
        ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
        ...(parsed.data.isCompleted !== undefined
          ? { isCompleted: parsed.data.isCompleted }
          : {}),
      },
    });

    const updated = await prisma.task.findUniqueOrThrow({
      where: { id },
      include: taskWithRelationsInclude,
    });

    return NextResponse.json({ task: serializeTask(updated) });
  } catch (error) {
    console.error("PATCH /api/tasks/[id]/milestones/[milestoneId] error:", error);
    return NextResponse.json({ error: "Failed to update milestone." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; milestoneId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, milestoneId } = await context.params;
    const existing = await prisma.taskMilestone.findFirst({
      where: { id: milestoneId, taskId: id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Milestone not found." }, { status: 404 });
    }

    await prisma.taskMilestone.delete({ where: { id: milestoneId } });

    const updated = await prisma.task.findUniqueOrThrow({
      where: { id },
      include: taskWithRelationsInclude,
    });

    return NextResponse.json({ task: serializeTask(updated) });
  } catch (error) {
    console.error("DELETE /api/tasks/[id]/milestones/[milestoneId] error:", error);
    return NextResponse.json({ error: "Failed to delete milestone." }, { status: 500 });
  }
}
