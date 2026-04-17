## TaskFlow - Personal Task Manager

Website quản lý công việc cá nhân hiện đại, responsive, có dashboard, list, kanban, calendar, dark mode, animation và quản lý trạng thái bằng Zustand.

## Stack chính

- Next.js 16 + App Router + TypeScript
- Tailwind CSS v4
- Zustand (persist local storage)
- React Hook Form + Zod
- Framer Motion
- dnd-kit (kanban drag-drop)
- Sonner toast

## Tính năng đã có

- Tạo/xóa task, lọc theo trạng thái/độ ưu tiên, tìm kiếm
- Dashboard thống kê task hôm nay, quá hạn, tỷ lệ hoàn thành
- List view + Kanban drag-drop + Calendar month view
- Theme sáng/tối/system và mật độ giao diện
- Seed demo task, dữ liệu lưu local
- Motion transitions và toast UX

## Cấu trúc chính

- `src/app/page.tsx`: UI chính + các view
- `src/store/useTaskStore.ts`: state và business logic task
- `src/types/task.ts`: model dữ liệu
- `src/lib/utils.ts`: helper/format/map màu
- `supabase-schema.sql`: schema DB tham chiếu
- `.env.example`: biến môi trường mẫu

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`.

## Build production

```bash
npm run build
npm run start
```

## Tích hợp Supabase (bước tiếp theo)

1. Tạo project Supabase
2. Copy `.env.example` thành `.env.local` và điền key thật
3. Chạy `supabase-schema.sql` trong SQL Editor
4. Viết API route hoặc server actions để thay local store bằng DB thật
