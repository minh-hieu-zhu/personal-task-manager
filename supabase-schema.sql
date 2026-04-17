create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  description text default '',
  status text not null check (status in ('todo', 'in_progress', 'done', 'archived')),
  priority text not null check (priority in ('low', 'medium', 'high', 'urgent')),
  due_date timestamptz,
  start_date timestamptz,
  tags text[] default '{}',
  estimated_hours numeric,
  actual_hours numeric,
  reminder timestamptz,
  repeat_rule text not null default 'none',
  subtasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_user_id on public.tasks(user_id);
create index if not exists idx_tasks_status on public.tasks(status);
