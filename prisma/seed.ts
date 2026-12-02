import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || "Workflow@123";
  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  const alex = await prisma.user.upsert({
    where: { email: "alex@workflow.app" },
    update: {},
    create: {
      name: "Alex Rivera",
      email: "alex@workflow.app",
      passwordHash,
      jobTitle: "Full-Stack Developer",
      department: "Engineering",
      bio: "Focused on backend APIs and team collaboration tooling.",
    },
  });

  const priya = await prisma.user.upsert({
    where: { email: "priya@workflow.app" },
    update: {},
    create: {
      name: "Priya Nair",
      email: "priya@workflow.app",
      passwordHash,
      jobTitle: "Product Designer",
      department: "Design",
      bio: "Designing clean workflows and accessible dashboards.",
    },
  });

  await prisma.sharedNote.upsert({
    where: { slug: "team-notepad" },
    update: {},
    create: {
      slug: "team-notepad",
      title: "Team Shared Notepad",
      content:
        "Welcome to your team shared notepad.\n\nShare sprint goals, handoff notes, and daily reminders here. Every edit saves automatically to PostgreSQL.",
      updatedById: priya.id,
    },
  });

  const existingTasks = await prisma.task.count();
  if (existingTasks === 0) {
    const start = new Date();
    const deadline = new Date(start);
    deadline.setDate(start.getDate() + 4);

    await prisma.task.create({
      data: {
        title: "Review onboarding checklist",
        description: "Verify team member access, Supabase backup schedule, and Q4 sprint priorities.",
        startDate: start,
        deadline,
        status: "IN_PROGRESS",
        createdById: priya.id,
        assignees: {
          create: [{ userId: alex.id }, { userId: priya.id }],
        },
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
