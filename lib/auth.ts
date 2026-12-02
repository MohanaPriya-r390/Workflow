import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getSession } from "./session";
import type { UserProfile } from "@/types";

const userSelect = {
  id: true,
  name: true,
  email: true,
  jobTitle: true,
  department: true,
  bio: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function serializeUserProfile(user: {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  department: string | null;
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
}): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    jobTitle: user.jobTitle,
    department: user.department,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const session = await getSession();
  if (!session.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: userSelect,
  });

  return user ? serializeUserProfile(user) : null;
}

export async function requireUser(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
