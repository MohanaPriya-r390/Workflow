import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listColleagues } from "@/lib/tasks";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await listColleagues();
    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to load team members." }, { status: 500 });
  }
}
