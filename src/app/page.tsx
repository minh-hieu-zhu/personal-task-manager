"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DndContext, DragEndEvent, useDroppable, useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CheckCircle2, ListTodo, Moon, PlusCircle, Search, Sun, Trash2 } from "lucide-react";
import { addDays, eachDayOfInterval, endOfMonth, format, isSameDay, startOfMonth } from "date-fns";
import { z } from "zod";
import { toast } from "sonner";
import { useTaskStore } from "@/store/useTaskStore";
import { cn, formatDate, isOverdue, percentCompleted, priorityColorMap, priorityLabelMap, statusColorMap, statusLabelMap } from "@/lib/utils";
import type { AppView, TaskStatus } from "@/types/task";

const taskSchema = z.object({
  title: z.string().min(3, "Tiêu đề tối thiểu 3 ký tự"),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done", "archived"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.string().optional(),
  tags: z.string().optional(),
});

type TaskFormInput = z.infer<typeof taskSchema>;

const views: { id: AppView; label: string; icon: typeof ListTodo }[] = [
  { id: "dashboard", label: "Dashboard", icon: CheckCircle2 },
  { id: "list", label: "Danh sách", icon: ListTodo },
  { id: "kanban", label: "Kanban", icon: PlusCircle },
  { id: "calendar", label: "Lịch", icon: CalendarDays },
  { id: "settings", label: "Cài đặt", icon: Sun },
];

export default function Home() {
  const {
    tasks,
    selectedView,
    search,
    selectedPriority,
    selectedStatus,
    setSearch,
    setPriorityFilter,
    setStatusFilter,
    setView,
    createTask,
    deleteTask,
    moveTask,
    settings,
    setSettings,
  } = useTaskStore();

  const [openForm, setOpenForm] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") root.classList.add("dark");
    if (settings.theme === "light") root.classList.remove("dark");
    if (settings.theme === "system") {
      const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", dark);
    }
  }, [settings.theme]);

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      const matchSearch = task.title.toLowerCase().includes(search.toLowerCase()) || task.description.toLowerCase().includes(search.toLowerCase());
      const matchPriority = selectedPriority === "all" || task.priority === selectedPriority;
      const matchStatus = selectedStatus === "all" || task.status === selectedStatus;
      return matchSearch && matchPriority && matchStatus;
    });
  }, [tasks, search, selectedPriority, selectedStatus]);

  const dashboard = useMemo(() => {
    const overdue = filtered.filter(isOverdue).length;
    const todayCount = filtered.filter((task) => task.dueDate && isSameDay(new Date(task.dueDate), new Date())).length;
    return { overdue, todayCount, progress: percentCompleted(filtered) };
  }, [filtered]);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<TaskFormInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: { status: "todo", priority: "medium" },
  });

  const onSubmit = (data: TaskFormInput) => {
    createTask({
      title: data.title,
      description: data.description || "",
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate || undefined,
      tags: data.tags ? data.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : [],
      repeat: "none",
      subtasks: [],
    });
    toast.success("Đã tạo task mới");
    reset();
    setOpenForm(false);
  };

  const onDragEnd = (event: DragEndEvent) => {
    if (!event.over) return;
    const taskId = String(event.active.id).replace("task-", "");
    const nextStatus = String(event.over.id).replace("col-", "") as TaskStatus;
    moveTask(taskId, nextStatus);
  };

  return (
    <div className={cn("min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100", settings.density === "compact" ? "text-sm" : "text-base")}>
      <div className="mx-auto max-w-7xl p-4 md:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h1 className="text-2xl font-semibold">TaskFlow Cá Nhân</h1>
            <p className="text-slate-500">Quản lý công việc hiện đại, nhanh và trực quan</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
              className="rounded-xl border border-slate-200 p-2 dark:border-slate-700"
            >
              {settings.theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              onClick={() => setOpenForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-500"
            >
              <PlusCircle size={18} /> Task mới
            </button>
          </div>
        </header>

        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <label className="col-span-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
            <Search size={16} className="text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm task..." className="w-full bg-transparent outline-none" />
          </label>
          <select value={selectedStatus} onChange={(e) => setStatusFilter(e.target.value as "all" | TaskStatus)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
            <option value="all">Tất cả trạng thái</option>
            <option value="todo">Cần làm</option>
            <option value="in_progress">Đang làm</option>
            <option value="done">Hoàn thành</option>
            <option value="archived">Lưu trữ</option>
          </select>
          <select value={selectedPriority} onChange={(e) => setPriorityFilter(e.target.value as typeof selectedPriority)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
            <option value="all">Tất cả ưu tiên</option>
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
            <option value="urgent">Khẩn cấp</option>
          </select>
        </div>

        <nav className="mb-4 flex flex-wrap gap-2">
          {views.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setView(id)} className={cn("inline-flex items-center gap-2 rounded-xl px-4 py-2 transition", selectedView === id ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800")}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait">
          <motion.section key={selectedView} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            {selectedView === "dashboard" && (
              <div className="grid gap-4 md:grid-cols-3">
                <StatCard label="Task hôm nay" value={String(dashboard.todayCount)} />
                <StatCard label="Task quá hạn" value={String(dashboard.overdue)} />
                <StatCard label="Tiến độ hoàn thành" value={`${dashboard.progress}%`} />
              </div>
            )}

            {selectedView === "list" && (
              <div className="space-y-3">
                {filtered.map((task) => (
                  <TaskCard key={task.id} title={task.title} status={task.status} priority={task.priority} dueDate={task.dueDate} onDelete={() => { deleteTask(task.id); toast.success("Đã xóa task"); }} />
                ))}
              </div>
            )}

            {selectedView === "kanban" && (
              <DndContext onDragEnd={onDragEnd}>
                <div className="grid gap-4 md:grid-cols-4">
                  {(["todo", "in_progress", "done", "archived"] as TaskStatus[]).map((status) => (
                    <KanbanColumn key={status} id={`col-${status}`} title={statusLabelMap[status]}>
                      {filtered.filter((t) => t.status === status).map((task) => (
                        <DraggableTask key={task.id} id={`task-${task.id}`} task={task} />
                      ))}
                    </KanbanColumn>
                  ))}
                </div>
              </DndContext>
            )}

            {selectedView === "calendar" && <CalendarView />}

            {selectedView === "settings" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-lg font-semibold">Cài đặt hiển thị</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <select value={settings.theme} onChange={(e) => setSettings({ theme: e.target.value as "light" | "dark" | "system" })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                    <option value="system">Theme hệ thống</option>
                    <option value="light">Sáng</option>
                    <option value="dark">Tối</option>
                  </select>
                  <select value={settings.density} onChange={(e) => setSettings({ density: e.target.value as "compact" | "cozy" })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                    <option value="cozy">Mật độ thoải mái</option>
                    <option value="compact">Mật độ gọn</option>
                  </select>
                </div>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {openForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
            <motion.form initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }} onSubmit={handleSubmit(onSubmit)} className="w-full max-w-lg space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <h3 className="text-lg font-semibold">Tạo task mới</h3>
              <input {...register("title")} placeholder="Tiêu đề" className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800" />
              {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              <textarea {...register("description")} placeholder="Mô tả" className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800" />
              <div className="grid gap-3 md:grid-cols-2">
                <Controller control={control} name="status" render={({ field }) => (
                  <select {...field} className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                    <option value="todo">Cần làm</option>
                    <option value="in_progress">Đang làm</option>
                    <option value="done">Hoàn thành</option>
                    <option value="archived">Lưu trữ</option>
                  </select>
                )} />
                <Controller control={control} name="priority" render={({ field }) => (
                  <select {...field} className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao</option>
                    <option value="urgent">Khẩn cấp</option>
                  </select>
                )} />
              </div>
              <input type="date" {...register("dueDate")} className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
              <input {...register("tags")} placeholder="Tags, cách nhau bởi dấu phẩy" className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpenForm(false)} className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700">Hủy</button>
                <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-white">Lưu task</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-slate-500">{label}</p><p className="text-2xl font-semibold">{value}</p></div>;
}

function TaskCard({ title, status, priority, dueDate, onDelete }: { title: string; status: TaskStatus; priority: "low" | "medium" | "high" | "urgent"; dueDate?: string; onDelete: () => void }) {
  return (
    <motion.article layout whileHover={{ y: -2 }} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="font-medium">{title}</h4>
        <button onClick={onDelete} className="text-slate-400 transition hover:text-red-500"><Trash2 size={16} /></button>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className={cn("rounded-full px-2 py-1", statusColorMap[status])}>{statusLabelMap[status]}</span>
        <span className={cn("rounded-full px-2 py-1", priorityColorMap[priority])}>{priorityLabelMap[priority]}</span>
        <span className="text-slate-500">Deadline: {formatDate(dueDate)}</span>
      </div>
    </motion.article>
  );
}

function KanbanColumn({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={cn("min-h-80 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900", isOver && "ring-2 ring-indigo-400")}>
      <h3 className="mb-3 text-sm font-semibold uppercase text-slate-500">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function DraggableTask({ id, task }: { id: string; task: { title: string; priority: "low" | "medium" | "high" | "urgent" } }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = { transform: CSS.Translate.toString(transform) };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="cursor-grab rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 text-sm font-medium">{task.title}</p>
      <span className={cn("rounded-full px-2 py-1 text-xs", priorityColorMap[task.priority])}>{priorityLabelMap[task.priority]}</span>
    </div>
  );
}

function CalendarView() {
  const tasks = useTaskStore((s) => s.tasks);
  const monthStart = startOfMonth(new Date());
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthStart) });
  const paddedDays = [...Array(monthStart.getDay()).fill(null), ...days];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 text-lg font-semibold">Lịch tháng {format(new Date(), "MM/yyyy")}</h3>
      <div className="grid grid-cols-7 gap-2 text-sm">
        {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((d) => <div key={d} className="text-center font-semibold text-slate-500">{d}</div>)}
        {paddedDays.map((day, index) => {
          if (!day) return <div key={index} className="h-20 rounded-lg bg-slate-50 dark:bg-slate-800" />;
          const dayTasks = tasks.filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), day));
          return (
            <div key={day.toISOString()} className="h-20 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
              <p className="mb-1 text-xs font-semibold">{format(day, "d")}</p>
              {dayTasks.slice(0, 2).map((task) => <div key={task.id} className="truncate rounded bg-indigo-100 px-1 text-xs text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">{task.title}</div>)}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-500">30 ngày tới có {tasks.filter((t) => t.dueDate && new Date(t.dueDate) <= addDays(new Date(), 30)).length} task đến hạn.</p>
    </div>
  );
}
