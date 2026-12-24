-- =============================================================================
-- BezosStudy — Phase 2 Supabase Database Schema & Row Level Security (RLS)
-- Paste this entire script into: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- Enable UUID generation (usually enabled by default on Supabase)
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

-- profiles: public leaderboard fields + user metadata linked 1:1 to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  school text not null default '',
  level text not null default 'Undergraduate',
  avatar text not null default 'indigo-owl',
  points integer not null default 0 check (points >= 0),
  streak_days integer not null default 0 check (streak_days >= 0),
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_points_desc on public.profiles (points desc);

-- pdfs: private per-user PDF metadata & generated study artifacts
create table if not exists public.pdfs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  file_name text not null,
  storage_path text not null unique,
  file_size bigint not null check (file_size > 0 and file_size <= 10485760), -- max 10MB
  page_count integer not null default 0 check (page_count >= 0),
  rights_confirmed boolean not null default false check (rights_confirmed = true),
  extracted_text text not null default '',
  summary_json jsonb not null default '{}'::jsonb,
  flashcards_json jsonb not null default '[]'::jsonb,
  quiz_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pdfs_user_id_created on public.pdfs (user_id, created_at desc);

-- quiz_results: individual quiz attempt history & points breakdown
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pdf_id uuid references public.pdfs (id) on delete set null,
  pdf_title text not null default 'Study Quiz',
  correct_answers integer not null check (correct_answers >= 0),
  total_questions integer not null check (total_questions > 0),
  points_from_answers integer not null default 0 check (points_from_answers >= 0),
  bonus_finish_points integer not null default 0 check (bonus_finish_points >= 0),
  bonus_streak_points integer not null default 0 check (bonus_streak_points >= 0),
  total_points integer not null check (total_points >= 0),
  completed_at timestamptz not null default now()
);

create index if not exists idx_quiz_results_user_completed on public.quiz_results (user_id, completed_at desc);
create index if not exists idx_quiz_results_completed_desc on public.quiz_results (completed_at desc);

-- -----------------------------------------------------------------------------
-- 2. TRIGGERS & FUNCTIONS
-- -----------------------------------------------------------------------------

-- Keep updated_at fresh automatically
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_pdfs_updated_at on public.pdfs;
create trigger trg_pdfs_updated_at
  before update on public.pdfs
  for each row execute function public.set_updated_at();

-- Auto-create a profile row whenever a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, school, level, avatar)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'school'), ''), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'level'), ''), 'Undergraduate'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'avatar'), ''), 'indigo-owl')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 3. LEADERBOARD RPC (aggregates "This Week" & "All Time" safely)
-- -----------------------------------------------------------------------------
create or replace function public.get_leaderboard(period text default 'all')
returns table (
  user_id uuid,
  name text,
  school text,
  level text,
  avatar text,
  streak_days integer,
  points bigint,
  rank bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with scored as (
    select
      p.id as user_id,
      coalesce(nullif(trim(p.name), ''), 'Student') as name,
      coalesce(p.school, '') as school,
      coalesce(p.level, 'Undergraduate') as level,
      coalesce(p.avatar, 'indigo-owl') as avatar,
      coalesce(p.streak_days, 0) as streak_days,
      case
        when lower(period) = 'week' then
          coalesce((
            select sum(qr.total_points)::bigint
            from public.quiz_results qr
            where qr.user_id = p.id
              and qr.completed_at >= date_trunc('week', now())
          ), 0::bigint)
        else
          p.points::bigint
      end as points
    from public.profiles p
  )
  select
    s.user_id,
    s.name,
    s.school,
    s.level,
    s.avatar,
    s.streak_days,
    s.points,
    dense_rank() over (order by s.points desc, s.streak_days desc, s.name asc) as rank
  from scored s
  where lower(period) <> 'week' or s.points > 0
  order by rank asc, s.name asc
  limit 100;
$$;

grant execute on function public.get_leaderboard(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.pdfs enable row level security;
alter table public.quiz_results enable row level security;

-- PROFILES policies
-- Anyone can read public leaderboard fields (no email/secrets are stored here)
drop policy if exists "Profiles are viewable for leaderboard" on public.profiles;
create policy "Profiles are viewable for leaderboard"
  on public.profiles for select
  using (true);

-- Users can only insert their own profile row
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can only update their own profile row
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- PDFS policies (strictly private per user)
drop policy if exists "Users can view own pdfs" on public.pdfs;
create policy "Users can view own pdfs"
  on public.pdfs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own pdfs" on public.pdfs;
create policy "Users can insert own pdfs"
  on public.pdfs for insert
  to authenticated
  with check (auth.uid() = user_id and rights_confirmed = true);

drop policy if exists "Users can update own pdfs" on public.pdfs;
create policy "Users can update own pdfs"
  on public.pdfs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own pdfs" on public.pdfs;
create policy "Users can delete own pdfs"
  on public.pdfs for delete
  to authenticated
  using (auth.uid() = user_id);

-- QUIZ_RESULTS policies (readable for leaderboard stats, writable only by owner)
drop policy if exists "Users can view quiz results for own history" on public.quiz_results;
create policy "Users can view quiz results for own history"
  on public.quiz_results for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own quiz results" on public.quiz_results;
create policy "Users can insert own quiz results"
  on public.quiz_results for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own quiz results" on public.quiz_results;
create policy "Users can delete own quiz results"
  on public.quiz_results for delete
  to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. SUPABASE STORAGE BUCKET ("pdfs" — private per user)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pdfs',
  'pdfs',
  false, -- private bucket
  10485760, -- 10 MB limit
  array['application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: users can only read/upload/update/delete files inside "<their-uid>/..."
drop policy if exists "Users can read own pdf files" on storage.objects;
create policy "Users can read own pdf files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'pdfs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can upload own pdf files" on storage.objects;
create policy "Users can upload own pdf files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'pdfs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own pdf files" on storage.objects;
create policy "Users can update own pdf files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'pdfs'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'pdfs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own pdf files" on storage.objects;
create policy "Users can delete own pdf files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pdfs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
