import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  jobTitle: z.string().trim().max(100).optional().or(z.literal("")),
  department: z.string().trim().max(100).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    jobTitle: z.string().trim().max(100).optional().or(z.literal("")),
    department: z.string().trim().max(100).optional().or(z.literal("")),
    bio: z.string().trim().max(500).optional().or(z.literal("")),
    currentPassword: z.string().optional().or(z.literal("")),
    newPassword: z.string().optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.newPassword && data.newPassword.length > 0) {
        return data.newPassword.length >= 8 && Boolean(data.currentPassword);
      }
      return true;
    },
    {
      message:
        "Current password is required and new password must be at least 8 characters",
      path: ["newPassword"],
    }
  );

export const taskCreateSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(180),
    description: z.string().trim().min(1, "Description is required").max(4000),
    startDate: z.string().min(1, "Start date is required"),
    deadline: z.string().min(1, "Deadline is required"),
    status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).default("PENDING"),
    maxAssignees: z.coerce.number().int().min(1, "At least 1 person is required").max(50).default(1),
    assigneeIds: z.array(z.string().min(1)).default([]),
    milestones: z
      .array(z.string().trim().min(1, "Milestone cannot be empty").max(200))
      .max(30)
      .default([]),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.deadline);
      return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
    },
    {
      message: "Deadline cannot be earlier than the starting date",
      path: ["deadline"],
    }
  );

export const taskUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(180).optional(),
    description: z.string().trim().min(1, "Description is required").max(4000).optional(),
    startDate: z.string().min(1).optional(),
    deadline: z.string().min(1).optional(),
    status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
    maxAssignees: z.coerce.number().int().min(1).max(50).optional(),
    assigneeIds: z.array(z.string().min(1)).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.deadline) {
        return new Date(data.deadline) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: "Deadline cannot be earlier than the starting date",
      path: ["deadline"],
    }
  );

export const milestoneCreateSchema = z.object({
  title: z.string().trim().min(1, "Milestone title is required").max(200),
});

export const milestoneUpdateSchema = z.object({
  title: z.string().trim().min(1, "Milestone title is required").max(200).optional(),
  isCompleted: z.boolean().optional(),
});

export const sharedNoteUpdateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160).optional(),
  content: z.string().max(50000),
});

export const chatMessageCreateSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message must be 2000 characters or fewer"),
});
