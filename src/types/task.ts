export type TaskStatus = "todo" | "in_progress" | "done" | "archived";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type AppView = "dashboard" | "list" | "kanban" | "calendar" | "settings";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  startDate?: string;
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
  reminder?: string;
  repeat: "none" | "daily" | "weekly" | "monthly";
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  density: "cozy" | "compact";
  defaultView: AppView;
}
