"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppSettings, AppView, Task, TaskStatus } from "@/types/task";

interface TaskStore {
  tasks: Task[];
  search: string;
  selectedView: AppView;
  selectedStatus: "all" | TaskStatus;
  selectedPriority: "all" | Task["priority"];
  settings: AppSettings;
  createTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => void;
  updateTask: (id: string, payload: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  setSearch: (value: string) => void;
  setView: (value: AppView) => void;
  setStatusFilter: (value: "all" | TaskStatus) => void;
  setPriorityFilter: (value: "all" | Task["priority"]) => void;
  setSettings: (payload: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  theme: "system",
  density: "cozy",
  defaultView: "dashboard",
};

const demoTasks: Task[] = [
  {
    id: "seed-1",
    title: "Thiết kế wireframe màn hình dashboard",
    description: "Hoàn thiện bố cục và hierarchy cho trang tổng quan.",
    status: "in_progress",
    priority: "high",
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    tags: ["design", "ui"],
    repeat: "none",
    subtasks: [
      { id: "s1", title: "Vẽ quick sketch", done: true },
      { id: "s2", title: "Finalize component map", done: false },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-2",
    title: "Viết API CRUD task",
    description: "Chuẩn hóa payload và kiểm thử endpoint cơ bản.",
    status: "todo",
    priority: "urgent",
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    tags: ["backend", "api"],
    repeat: "none",
    subtasks: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: demoTasks,
      search: "",
      selectedView: "dashboard",
      selectedStatus: "all",
      selectedPriority: "all",
      settings: defaultSettings,
      createTask: (task) =>
        set((state) => ({
          tasks: [
            {
              ...task,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            ...state.tasks,
          ],
        })),
      updateTask: (id, payload) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...payload, updatedAt: new Date().toISOString() } : task,
          ),
        })),
      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
      moveTask: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status, updatedAt: new Date().toISOString() } : task,
          ),
        })),
      setSearch: (value) => set({ search: value }),
      setView: (value) => set({ selectedView: value }),
      setStatusFilter: (value) => set({ selectedStatus: value }),
      setPriorityFilter: (value) => set({ selectedPriority: value }),
      setSettings: (payload) =>
        set((state) => ({
          settings: { ...state.settings, ...payload },
        })),
    }),
    { name: "task-store-v1" },
  ),
);
