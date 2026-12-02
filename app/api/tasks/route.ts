import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseDateEnd, parseDateStart } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import {
  computeTaskOverview,
  listAllTasks,
  serializeTask,
  taskWithRelationsInclude,
} from "@/lib/tasks";
import { taskCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") || "all";
    const status = searchParams.get("status") || "ALL";
    const assigneeId = searchParams.get("assigneeId") || "";
    const deadlineBefore = searchParams.get("deadlineBefore") || "";
    const query = (searchParams.get("q") || "").trim().toLowerCase();

    const allTasks = await listAllTasks();
    const overview = computeTaskOverview(allTasks);

    const filtered = allTasks.filter((task) => {
      if (scope === "available") {
        if (task.status === "COMPLETED" || task.assignees.length >= task.maxAssignees) {
          return false;
        }
      } else if (scope === "assigned_to_me") {
        if (!task.assignees.some((a) => a.id === user.id)) return false;
      } else if (scope === "assigned_by_me") {
        if (task.createdBy.id !== user.id) return false;
      } else if (scope === "overdue") {
        if (!task.isOverdue) return false;
      }

      if (status !== "ALL" && task.status !== status) return false;
      if (assigneeId && !task.assignees.some((a) => a.id === assigneeId)) return false;

      if (deadlineBefore) {
        const cutoff = parseDateEnd(deadlineBefore).getTime();
        if (new Date(task.deadline).getTime() > cutoff) return false;
      }

      if (query) {
        const haystack = `${task.title} ${task.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return NextResponse.json({ tasks: filtered, overview });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to load tasks." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const parsed = taskCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted task fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const uniqueAssigneeIds = Array.from(new Set(parsed.data.assigneeIds));
    if (uniqueAssigneeIds.length > 0) {
      const existingAssignees = await prisma.user.findMany({
        where: { id: { in: uniqueAssigneeIds } },
        select: { id: true },
      });

      if (existingAssignees.length !== uniqueAssigneeIds.length) {
        return NextResponse.json(
          { error: "One or more selected colleagues could not be found." },
          { status: 400 }
        );
      }
    }

    const effectiveMaxAssignees = Math.max(
      parsed.data.maxAssignees,
      uniqueAssigneeIds.length || 1
    );

    const created = await prisma.task.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        startDate: parseDateStart(parsed.data.startDate),
        deadline: parseDateEnd(parsed.data.deadline),
        status: parsed.data.status,
        maxAssignees: effectiveMaxAssignees,
        createdById: user.id,
        ...(uniqueAssigneeIds.length > 0
          ? {
              assignees: {
                create: uniqueAssigneeIds.map((userId) => ({ userId })),
              },
            }
          : {}),
        ...(parsed.data.milestones.length > 0
          ? {
              milestones: {
                create: parsed.data.milestones.map((title, idx) => ({
                  title,
                  position: idx,
                })),
              },
            }
          : {}),
      },
      include: taskWithRelationsInclude,
    });

    return NextResponse.json(
      {
        task: serializeTask(created),
        message:
          uniqueAssigneeIds.length > 0
            ? "Task created and assigned."
            : "Task created and opened for team selection.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to create task." }, { status: 500 });
  }
}
