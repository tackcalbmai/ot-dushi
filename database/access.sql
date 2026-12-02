-- Run ONLY against a dedicated Ot Dushi database.
create table if not exists public.od_access_grants (
 id uuid primary key default gen_random_uuid(),
 label text not null check(length(label) between 1 and 120),
 code_hash text not null unique check(code_hash ~ '^[0-9a-f]{64}$'),
 balance integer not null check(balance between 0 and 10000),
 expires_at timestamptz not null,
 revoked_at timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.od_generation_requests (
 id uuid primary key default gen_random_uuid(),
 grant_id uuid not null references public.od_access_grants(id),
 credits integer not null check(credits between 1 and 12),
 state text not null default 'reserved' check(state in ('reserved','completed','failed')),
 created_at timestamptz not null default now(),
 settled_at timestamptz,
 usage_json jsonb
);
alter table public.od_generation_requests drop constraint if exists od_generation_requests_credits_check;
alter table public.od_generation_requests add constraint od_generation_requests_credits_check check(credits between 1 and 12);
create index if not exists od_generation_created_idx on public.od_generation_requests(created_at);
alter table public.od_access_grants enable row level security;
alter table public.od_generation_requests enable row level security;
revoke all on public.od_access_grants,public.od_generation_requests from public,anon,authenticated;
grant select,insert,update on public.od_access_grants,public.od_generation_requests to service_role;
create or replace function public.od_reserve_generation(p_hash text,p_credits integer,p_monthly_limit integer)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; spent bigint; req_id uuid;
begin
 if p_credits is null or p_monthly_limit is null or p_credits not between 1 and 12 or p_monthly_limit not between 1 and 10000 then return jsonb_build_object('error','invalid_request'); end if;
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code'); end if;
 if exists(select 1 from public.od_generation_requests where grant_id=g.id and state='reserved' and created_at>now()-interval '10 minutes') then return jsonb_build_object('error','generation_busy'); end if;
 -- A stale reservation may be billed upstream; keep it in the monthly budget and refund only the user's credits.
 with stale as (update public.od_generation_requests set state='failed',settled_at=now() where grant_id=g.id and state='reserved' and created_at<=now()-interval '10 minutes' returning credits) update public.od_access_grants set balance=balance+coalesce((select sum(credits)::integer from stale),0) where id=g.id returning * into g;
 if g.balance<p_credits then return jsonb_build_object('error','no_credits'); end if;
 select coalesce(sum(credits),0) into spent from public.od_generation_requests where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
 if spent+p_credits>p_monthly_limit then return jsonb_build_object('error','monthly_limit'); end if;
 update public.od_access_grants set balance=balance-p_credits where id=g.id;
 insert into public.od_generation_requests(grant_id,credits) values(g.id,p_credits) returning id into req_id;
 return jsonb_build_object('id',req_id,'balance',g.balance-p_credits);
end $$;
create or replace function public.od_settle_generation(p_id uuid,p_success boolean,p_usage jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.od_generation_requests%rowtype; remain integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into r from public.od_generation_requests where id=p_id for update;
 if not found then return jsonb_build_object('error','unknown_request'); end if;
 if r.state='reserved' then
 update public.od_generation_requests set state=case when p_success then 'completed' else 'failed' end,settled_at=now(),usage_json=p_usage where id=p_id;
 if not p_success then update public.od_access_grants set balance=balance+r.credits where id=r.grant_id; end if;
 end if;
 select balance into remain from public.od_access_grants where id=r.grant_id;
 return jsonb_build_object('balance',remain);
end $$;
revoke all on function public.od_reserve_generation(text,integer,integer) from public,anon,authenticated;
revoke all on function public.od_settle_generation(uuid,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.od_reserve_generation(text,integer,integer) to service_role;
grant execute on function public.od_settle_generation(uuid,boolean,jsonb) to service_role;
