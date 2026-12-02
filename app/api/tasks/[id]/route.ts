import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseDateEnd, parseDateStart } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { serializeTask, taskWithRelationsInclude } from "@/lib/tasks";
import { taskUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: taskWithRelationsInclude,
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    return NextResponse.json({ task: serializeTask(task) });
  } catch (error) {
    console.error("GET /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch task." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.task.findUnique({
      where: { id },
      include: taskWithRelationsInclude,
    });

    if (!existing) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const parsed = taskUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted task fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const nextStart = parsed.data.startDate
      ? parseDateStart(parsed.data.startDate)
      : existing.startDate;
    const nextDeadline = parsed.data.deadline
      ? parseDateEnd(parsed.data.deadline)
      : existing.deadline;

    if (nextDeadline < nextStart) {
      return NextResponse.json(
        { error: "Deadline cannot be earlier than the starting date." },
        { status: 400 }
      );
    }

    const uniqueAssigneeIds = parsed.data.assigneeIds
      ? Array.from(new Set(parsed.data.assigneeIds))
      : null;

    if (uniqueAssigneeIds && uniqueAssigneeIds.length > 0) {
      const foundUsers = await prisma.user.findMany({
        where: { id: { in: uniqueAssigneeIds } },
        select: { id: true },
      });
      if (foundUsers.length !== uniqueAssigneeIds.length) {
        return NextResponse.json(
          { error: "One or more selected colleagues could not be found." },
          { status: 400 }
        );
      }
    }

    const finalAssigneeCount = uniqueAssigneeIds
      ? uniqueAssigneeIds.length
      : existing.assignees.length;
    const requestedMax = parsed.data.maxAssignees ?? existing.maxAssignees;
    const effectiveMaxAssignees = Math.max(requestedMax, finalAssigneeCount || 1);

    const updated = await prisma.$transaction(async (tx) => {
      if (uniqueAssigneeIds) {
        await tx.taskAssignment.deleteMany({ where: { taskId: id } });
      }

      return tx.task.update({
        where: { id },
        data: {
          ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
          ...(parsed.data.description !== undefined
            ? { description: parsed.data.description }
            : {}),
          ...(parsed.data.startDate !== undefined ? { startDate: nextStart } : {}),
          ...(parsed.data.deadline !== undefined ? { deadline: nextDeadline } : {}),
          ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
          maxAssignees: effectiveMaxAssignees,
          ...(uniqueAssigneeIds && uniqueAssigneeIds.length > 0
            ? {
                assignees: {
                  create: uniqueAssigneeIds.map((userId) => ({ userId })),
                },
              }
            : {}),
        },
        include: taskWithRelationsInclude,
      });
    });

    return NextResponse.json({
      task: serializeTask(updated),
      message: "Task updated successfully.",
    });
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to update task." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ message: "Task deleted successfully." });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete task." }, { status: 500 });
  }
}
