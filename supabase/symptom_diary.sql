-- Run once in Supabase SQL Editor to enable the personal wellbeing diary.
create table if not exists public.symptom_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  symptoms text[] not null,
  intensity text not null default 'Умеренно',
  note text,
  created_at timestamptz not null default now()
);

alter table public.symptom_logs enable row level security;

drop policy if exists "Own symptom logs" on public.symptom_logs;
create policy "Own symptom logs"
on public.symptom_logs
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert on table public.symptom_logs to authenticated;
grant usage, select on sequence public.symptom_logs_id_seq to authenticated;
