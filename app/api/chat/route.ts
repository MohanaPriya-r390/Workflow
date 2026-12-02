import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listChatMessages } from "@/lib/chat";
import { prisma } from "@/lib/prisma";
import { colleagueSelect } from "@/lib/tasks";
import { chatMessageCreateSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const messages = await listChatMessages();
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET /api/chat error:", error);
    return NextResponse.json({ error: "Failed to load chat messages." }, { status: 500 });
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

    const parsed = chatMessageCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.flatten().fieldErrors.content?.[0] || "Invalid message.",
        },
        { status: 400 }
      );
    }

    const created = await prisma.chatMessage.create({
      data: {
        content: parsed.data.content,
        senderId: user.id,
      },
      include: {
        sender: { select: colleagueSelect },
      },
    });

    return NextResponse.json(
      {
        message: {
          id: created.id,
          content: created.content,
          createdAt: created.createdAt.toISOString(),
          sender: created.sender,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
