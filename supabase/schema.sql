create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  status text not null check (status in ('good', 'normal', 'bad')),
  timestamp timestamptz not null default now()
);

create index if not exists checkins_timestamp_idx on checkins (timestamp desc);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('visit', 'checkin', 'call')),
  timestamp timestamptz not null default now()
);

alter table checkins enable row level security;
alter table events enable row level security;

create policy "anon read checkins" on checkins for select to anon using (true);
create policy "anon write checkins" on checkins for insert to anon with check (true);
create policy "anon write events" on events for insert to anon with check (true);
