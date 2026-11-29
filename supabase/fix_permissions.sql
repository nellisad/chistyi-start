-- Run this once in Supabase SQL Editor to fix authenticated table permissions.
grant usage on schema public to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert on table public.daily_checkins to authenticated;
grant select, insert on table public.relapses to authenticated;
grant usage, select on all sequences in schema public to authenticated;
