create table if not exists settings (
  id int primary key default 1,
  parent_name text default 'Ba/Mẹ',
  parent_photo text default '',
  parent_phone text default '',
  updated_at timestamptz not null default now(),
  constraint settings_singleton check (id = 1)
);

insert into settings (id) values (1) on conflict (id) do nothing;

alter table settings enable row level security;

drop policy if exists "anon read settings" on settings;
drop policy if exists "anon update settings" on settings;

create policy "anon read settings" on settings for select to anon using (true);
create policy "anon update settings" on settings for update to anon using (true) with check (true);
