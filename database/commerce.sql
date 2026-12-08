-- Apply after access.sql, only to the dedicated No sirds database. Sandbox payments only.
alter table public.od_generation_requests add column if not exists client_request_id uuid;
alter table public.od_generation_requests add column if not exists request_hash text;
alter table public.od_generation_requests add column if not exists result_b64 text;
alter table public.od_generation_requests add column if not exists error_code text;
create unique index if not exists od_generation_client_idx on public.od_generation_requests(grant_id,client_request_id);
alter table public.od_access_grants drop constraint if exists od_access_grants_balance_check;
alter table public.od_access_grants add constraint od_access_grants_balance_check check(balance between 0 and 1000000000);
create table if not exists public.od_provider_state(
 id integer primary key check(id=1), blocked_until timestamptz not null default '-infinity', reason text not null default '', updated_at timestamptz not null default now()
);
insert into public.od_provider_state(id) values(1) on conflict do nothing;
create table if not exists public.od_orders(
 id uuid primary key default gen_random_uuid(), grant_id uuid not null references public.od_access_grants(id),
 client_request_id uuid not null, plan text not null check(plan in ('small','medium','large')),
 credits integer not null check(credits in (10,30,60)), amount integer not null check(amount in (199,499,949)),
 currency text not null default 'eur' check(currency='eur')¶»§q«^