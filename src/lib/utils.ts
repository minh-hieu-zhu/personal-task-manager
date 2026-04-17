import { clsx, type ClassValue } from "clsx";
import { format, isSameMonth, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const priorityLabelMap: Record<TaskPriority, string> = {
  low: "Thấp",
  medium: "Trung bình",
  high: "Cao",
  urgent: "Khẩn cấp",
};

export const statusLabelMap: Record<TaskStatus, string> = {
  todo: "Cần làm",
  in_progress: "Đang làm",
  done: "Hoàn thành",
  archived: "Lưu trữ",
};

export const statusColorMap: Record<TaskStatus, string> = {
  todo: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-100",
  in_progress: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-200",
  done: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  archived: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
};

export const priorityColorMap: Record<TaskPriority, string> = {
  low: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100",
  medium: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200",
  urgent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
};

export function formatDate(dateString?: string) {
  if (!dateString) return "Chưa đặt";
  return format(parseISO(dateString), "dd/MM/yyyy");
}

export function isOverdue(task: Task) {
  if (!task.dueDate || task.status === "done" || task.status === "archived") return false;
  return new Date(task.dueDate).getTime() < Date.now();
}

export function percentCompleted(tasks: Task[]) {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((task) => task.status === "done").length;
  return Math.round((done / tasks.length) * 100);
}

export function monthTasksCount(tasks: Task[], monthDate: Date) {
  return tasks.filter((task) => task.dueDate && isSameMonth(parseISO(task.dueDate), monthDate)).length;
}
