import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeTask, taskWithRelationsInclude } from "@/lib/tasks";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    const result = await prisma.$transaction(async (tx) => {
      // Lock the task row so concurrent claims cannot exceed maxAssignees
      const locked = await tx.$queryRaw<
        Array<{ id: string; maxAssignees: number; status: string }>
      >`SELECT id, "maxAssignees", status::text FROM "Task" WHERE id = ${id} FOR UPDATE`;

      const taskRow = locked[0];
      if (!taskRow) {
        return { error: "Task not found.", status: 404 as const };
      }

      if (taskRow.status === "COMPLETED") {
        return { error: "Completed tasks cannot be claimed.", status: 409 as const };
      }

      const existingAssignments = await tx.taskAssignment.findMany({
        where: { taskId: id },
        select: { userId: true },
      });

      if (existingAssignments.some((a) => a.userId === user.id)) {
        return { error: "You have already taken this task.", status: 409 as const };
      }

      if (existingAssignments.length >= taskRow.maxAssignees) {
        return {
          error: "This task has already been taken by the required team member(s).",
          status: 409 as const,
        };
      }

      await tx.taskAssignment.create({
        data: { taskId: id, userId: user.id },
      });

      const updated = await tx.task.findUniqueOrThrow({
        where: { id },
        include: taskWithRelationsInclude,
      });

      return { task: serializeTask(updated) };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({
      task: result.task,
      message: "Task claimed successfully.",
    });
  } catch (error) {
    console.error("POST /api/tasks/[id]/claim error:", error);
    return NextResponse.json({ error: "Failed to claim task." }, { status: 500 });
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

    await prisma.taskAssignment.deleteMany({
      where: { taskId: id, userId: user.id },
    });

    const updated = await prisma.task.findUniqueOrThrow({
      where: { id },
      include: taskWithRelationsInclude,
    });

    return NextResponse.json({
      task: serializeTask(updated),
      message: "Task released back to available queue.",
    });
  } catch (error) {
    console.error("DELETE /api/tasks/[id]/claim error:", error);
    return NextResponse.json({ error: "Failed to release task." }, { status: 500 });
  }
}
