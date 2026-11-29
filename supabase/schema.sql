create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  quit_date timestamptz not null default now(),
  vape_price numeric default 0,
  puffs_per_day integer default 0,
  created_at timestamptz default now()
);
create table public.daily_checkins (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  checkin_date date not null default current_date,
  created_at timestamptz default now(),
  unique(user_id, checkin_date)
);
create table public.relapses (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  relapse_date timestamptz not null default now(),
  note text
);
alter table public.profiles enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.relapses enable row level security;
create policy "Own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Own checkins" on public.daily_checkins for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own relapses" on public.relapses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();