-- =============================================================================
-- Bezos Study — Admin Portal Schema, Roles & Row Level Security (Idempotent)
-- Run this in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ADD ROLE & EMAIL TO PROFILES
-- -----------------------------------------------------------------------------

alter table public.profiles
  add column if not exists role text not null default 'student';

alter table public.profiles
  add column if not exists email text not null default '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('student', 'admin'));
  end if;
end
$$;

-- Backfill email from auth.users for existing profiles
update public.profiles p
set email = coalesce(u.email, '')
from auth.users u
where p.id = u.id
  and (p.email is null or p.email = '');

-- Keep email synced on new sign-ups
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, school, level, avatar, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, 'student'), '@', 1)
    ),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'school'), ''), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'level'), ''), 'Undergraduate'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'avatar'), ''), 'indigo-owl'),
    'student'
  )
  on conflict (id) do update
  set email = excluded.email;
  return new;
end;
$$;

-- Helper to check if the current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- Prevent non-admin users from escalating their own role via client updates
create or replace function public.prevent_non_admin_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    -- Allow SQL Editor / postgres superuser (auth.uid() is null) or existing admins
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Only admins can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_non_admin_role_change on public.profiles;
create trigger trg_prevent_non_admin_role_change
  before update on public.profiles
  for each row execute function public.prevent_non_admin_role_change();

-- -----------------------------------------------------------------------------
-- 2. CURRICULUM TABLES: SUBJECTS, TOPICS, QUESTIONS
-- -----------------------------------------------------------------------------

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_name text not null default '',
  tagline text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, name)
);

create index if not exists idx_topics_subject_id on public.topics (subject_id);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete set null,
  question text not null,
  options jsonb not null default '["","","",""]'::jsonb,
  correct_index integer not null check (correct_index >= 0 and correct_index <= 3),
  explanation text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_questions_subject_id on public.questions (subject_id);
create index if not exists idx_questions_topic_id on public.questions (topic_id);

drop trigger if exists trg_subjects_updated_at on public.subjects;
create trigger trg_subjects_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_topics_updated_at on public.topics;
create trigger trg_topics_updated_at
  before update on public.topics
  for each row execute function public.set_updated_at();

drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at
  before update on public.questions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.pdfs enable row level security;
alter table public.quiz_results enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;

-- PROFILES: Students read/update only their own row; Admins read/update all
drop policy if exists "Profiles are viewable for leaderboard" on public.profiles;
drop policy if exists "Users can view own profile or admin all" on public.profiles;
create policy "Users can view own profile or admin all"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can update own profile or admin all" on public.profiles;
create policy "Users can update own profile or admin all"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- PDFS: Students own rows only; Admins can read & delete all
drop policy if exists "Users can view own pdfs" on public.pdfs;
create policy "Users can view own pdfs"
  on public.pdfs for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can delete own pdfs" on public.pdfs;
create policy "Users can delete own pdfs"
  on public.pdfs for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- STORAGE OBJECTS ("pdfs" bucket): Admins can also read/delete any file
drop policy if exists "Users can read own pdf files" on storage.objects;
create policy "Users can read own pdf files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'pdfs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "Users can delete own pdf files" on storage.objects;
create policy "Users can delete own pdf files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pdfs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- QUIZ_RESULTS: Students own rows only; Admins can read all
drop policy if exists "Users can view quiz results for own history" on public.quiz_results;
create policy "Users can view quiz results for own history"
  on public.quiz_results for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- SUBJECTS: Authenticated users can read; ONLY admins can insert/update/delete
drop policy if exists "Authenticated users can read subjects" on public.subjects;
create policy "Authenticated users can read subjects"
  on public.subjects for select
  to authenticated
  using (true);

drop policy if exists "Only admins can insert subjects" on public.subjects;
create policy "Only admins can insert subjects"
  on public.subjects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Only admins can update subjects" on public.subjects;
create policy "Only admins can update subjects"
  on public.subjects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete subjects" on public.subjects;
create policy "Only admins can delete subjects"
  on public.subjects for delete
  to authenticated
  using (public.is_admin());

-- TOPICS: Authenticated users can read; ONLY admins can insert/update/delete
drop policy if exists "Authenticated users can read topics" on public.topics;
create policy "Authenticated users can read topics"
  on public.topics for select
  to authenticated
  using (true);

drop policy if exists "Only admins can insert topics" on public.topics;
create policy "Only admins can insert topics"
  on public.topics for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Only admins can update topics" on public.topics;
create policy "Only admins can update topics"
  on public.topics for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete topics" on public.topics;
create policy "Only admins can delete topics"
  on public.topics for delete
  to authenticated
  using (public.is_admin());

-- QUESTIONS: Authenticated users can read; ONLY admins can insert/update/delete
drop policy if exists "Authenticated users can read questions" on public.questions;
create policy "Authenticated users can read questions"
  on public.questions for select
  to authenticated
  using (true);

drop policy if exists "Only admins can insert questions" on public.questions;
create policy "Only admins can insert questions"
  on public.questions for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Only admins can update questions" on public.questions;
create policy "Only admins can update questions"
  on public.questions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete questions" on public.questions;
create policy "Only admins can delete questions"
  on public.questions for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. PROMOTE YOUR ACCOUNT TO ADMIN BY EMAIL
-- Replace 'your-email@example.com' with your account email and run:
-- -----------------------------------------------------------------------------
-- update public.profiles
-- set role = 'admin'
-- where id = (
--   select id from auth.users
--   where lower(email) = lower('your-email@example.com')
--   limit 1
-- );
