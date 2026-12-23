-- Supabase SQL Editor'e yapıştırıp "Run" diyerek çalıştırın.
-- Bu tablo her kullanıcının verilerini Row Level Security (RLS) ile sadece kendisine özel saklar.

create table if not exists public.zei_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.zei_data enable row level security;

revoke all on table public.zei_data from anon;
grant select, insert, update, delete on table public.zei_data to authenticated;

drop policy if exists "Users can read own zei data" on public.zei_data;
create policy "Users can read own zei data"
  on public.zei_data for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own zei data" on public.zei_data;
create policy "Users can insert own zei data"
  on public.zei_data for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own zei data" on public.zei_data;
create policy "Users can update own zei data"
  on public.zei_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
