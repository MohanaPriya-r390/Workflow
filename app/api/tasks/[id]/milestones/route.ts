import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeTask, taskWithRelationsInclude } from "@/lib/tasks";
import { milestoneCreateSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const taskExists = await prisma.task.findUnique({
      where: { id },
      select: { id: true, _count: { select: { milestones: true } } },
    });

    if (!taskExists) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = milestoneCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors.title?.[0] || "Invalid milestone." },
        { status: 400 }
      );
    }

    await prisma.taskMilestone.create({
      data: {
        taskId: id,
        title: parsed.data.title,
        position: taskExists._count.milestones,
      },
    });

    const updated = await prisma.task.findUniqueOrThrow({
      where: { id },
      include: taskWithRelationsInclude,
    });

    return NextResponse.json({ task: serializeTask(updated) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks/[id]/milestones error:", error);
    return NextResponse.json({ error: "Failed to add milestone." }, { status: 500 });
  }
}
