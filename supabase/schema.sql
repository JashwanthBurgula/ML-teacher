-- MR.B's AI Academy — Supabase Postgres Schema & Row Level Security
-- Run this in the Supabase SQL Editor for your project.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  xp integer not null default 0,
  streak integer not null default 0,
  last_active date,
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  status text not null check (status in ('not_started', 'in_progress', 'completed')),
  quiz_score integer,
  exercise_passed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  answers jsonb not null,
  score integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  code text not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- Enable Row Level Security on every table
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.badges enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Lesson progress policies
create policy "Users can view own lesson progress"
  on public.lesson_progress for select
  using (auth.uid() = user_id);

create policy "Users can upsert own lesson progress"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own lesson progress"
  on public.lesson_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Quiz attempts policies
create policy "Users can view own quiz attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id);

-- Exercise attempts policies
create policy "Users can view own exercise attempts"
  on public.exercise_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own exercise attempts"
  on public.exercise_attempts for insert
  with check (auth.uid() = user_id);

-- Badges policies
create policy "Users can view own badges"
  on public.badges for select
  using (auth.uid() = user_id);

create policy "Users can insert own badges"
  on public.badges for insert
  with check (auth.uid() = user_id);
