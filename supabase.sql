create table if not exists public.app_data (key text primary key, value jsonb not null);
alter table public.app_data enable row level security;
grant select, insert, update on public.app_data to service_role;
