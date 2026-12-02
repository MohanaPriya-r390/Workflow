export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  department: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ColleagueSummary {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  department: string | null;
}

export interface TaskMilestoneDTO {
  id: string;
  title: string;
  isCompleted: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDTO {
  id: string;
  title: string;
  description: string;
  startDate: string;
  deadline: string;
  status: TaskStatus;
  maxAssignees: number;
  isOverdue: boolean;
  createdBy: ColleagueSummary;
  assignees: ColleagueSummary[];
  milestones: TaskMilestoneDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployeePerformanceItem {
  user: ColleagueSummary;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completionRate: number;
}

export interface SharedNoteDTO {
  id: string;
  slug: string;
  title: string;
  content: string;
  updatedBy: { id: string; name: string; email: string } | null;
  updatedAt: string;
}

export interface ChatMessageDTO {
  id: string;
  content: string;
  createdAt: string;
  sender: ColleagueSummary;
}

export interface TaskOverviewStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}
