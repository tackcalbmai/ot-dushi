-- Dedicated No sirds database only. Apply after access.sql. Test payments only.
alter table public.od_generation_requests add column if not exists client_request_id uuid;
alter table public.od_generation_requests add column if not exists request_hash text;
alter table public.od_generation_requests add column if not exists result_b64 text;
alter table public.od_generation_requests add column if not exists error_code text;
create unique index if not exists od_gen_client_idx on public.od_generation_requests(grant_id,client_request_id);
alter table public.od_access_grants drop constraint if exists od_access_grants_balance_check;
alter table public.od_access_grants add constraint od_access_grants_balance_check check(balance between 0 and 1000000000);
create table if not exists public.od_provider_state(
 id integer primary key check(id=1), blocked_until timestamptz not null default '-infinity', reason text not null default '', updated_at timestamptz not null default now());
insert into public.od_provider_state(id) values(1) on conflict do nothing;
create table if not exists public.od_orders(
 id uuid primary key default gen_random_uuid(), grant_id uuid not null references public.od_access_grants(id),
 client_request_id uuid not null, plan text not null check(plan in ('small','medium','large')),
 credits integer not null check(credits in (10,30,60)), amount integer not null check(amount in (199,499,949)),
 currency text not null default 'eur' check(currency='eur'), test_mode boolean not null default true check(test_mode),
 state text not null default 'pending' check(state in ('pending','paid','expired','failed')),
 stripe_session text unique, payment_intent text unique, created_at timestamptz not null default now(), paid_at timestamptz,
 unique(grant_id,client_request_id), check((plan='small' and credits=10 and amount=199) or (plan='medium' and credits=30 and amount=499) or (plan='large' and credits=60 and amount=949)));
create table if not exists public.od_credit_events(
 id bigint generated always as identity primary key, grant_id uuid not null references public.od_access_grants(id),
 kind text not null check(kind in ('issue','reserve','refund','purchase')), source_id uuid not null,
 delta integer not null, created_at timestamptz not null default now(), unique(kind,source_id));
alter table public.od_provider_state enable row level security;
alter table public.od_orders enable row level security;
alter table public.od_credit_events enable row level security;
revoke all on public.od_provider_state,public.od_orders,public.od_credit_events from public,anon,authenticated;
grant select,insert,update on public.od_provider_state,public.od_orders to service_role;
grant select,insert on public.od_credit_events to service_role;
grant usage,select on sequence public.od_credit_events_id_seq to service_role;
create or replace function public.od_issue_event() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(new.id,'issue',new.id,new.balance) on conflict do nothing;
 return new;
end $$;
drop trigger if exists od_issue_event on public.od_access_grants;
create trigger od_issue_event after insert on public.od_access_grants for each row execute function public.od_issue_event();
create or replace function public.od_service_status(p_limit integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.od_provider_state%rowtype; used bigint;
begin
 if p_limit is null or p_limit not between 1 and 20 then return jsonb_build_object('available',false,'reason','configuration');end if;
 select * into s from public.od_provider_state where id=1;
 select coalesce(sum(credits),0) into used from public.od_generation_requests where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
 return jsonb_build_object('available',coalesce(s.blocked_until<=now() and used<p_limit,false),'reason',case when s.blocked_until>now() then s.reason when used>=p_limit then 'monthly_limit' else '' end,'remaining',greatest(0,p_limit-used),'retryAt',case when s.blocked_until>now() then s.blocked_until else null end);
end $$;
create or replace function public.od_recover_stale(p_grant uuid) returns void language plpgsql security invoker set search_path='' as $$
declare r record;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 for r in update public.od_generation_requests set state='failed',settled_at=now(),error_code='interrupted' where grant_id=p_grant and state='reserved' and created_at<=now()-interval '10 minutes' returning id,credits loop
 update public.od_access_grants set balance=balance+r.credits where id=p_grant;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(p_grant,'refund',r.id,r.credits) on conflict do nothing;
 end loop;
end $$;
create or replace function public.od_wallet(p_hash text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; latest uuid; pending uuid;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select client_request_id into latest from public.od_generation_requests where grant_id=g.id and state='completed' and result_b64 is not null order by created_at desc limit 1;
 select client_request_id into pending from public.od_generation_requests where grant_id=g.id and state='reserved' order by created_at desc limit 1;
 select * into g from public.od_access_grants where id=g.id;
 return jsonb_build_object('balance',g.balance,'expiresAt',g.expires_at,'latest',latest,'pending',pending);
end $$;
create or replace function public.od_start_generation(p_hash text,p_request uuid,p_fingerprint text,p_limit integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; r public.od_generation_requests%rowtype; a jsonb; rid uuid;
begin
 if p_request is null or p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{64}$' then return jsonb_build_object('error','invalid_request');end if;
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select * into g from public.od_access_grants where id=g.id;
 select * into r from public.od_generation_requests where grant_id=g.id and client_request_id=p_request;
 if found then
 if r.request_hash<>p_fingerprint then return jsonb_build_object('error','request_conflict');end if;
 return jsonb_build_object('id',r.id,'state',r.state,'balance',g.balance,'errorCode',r.error_code);
 end if;
 a:=public.od_service_status(p_limit);
 if not coalesce((a->>'available')::boolean,false) then return jsonb_build_object('error',coalesce(a->>'reason','service_unavailable'));end if;
 if exists(select 1 from public.od_generation_requests where grant_id=g.id and state='reserved') then return jsonb_build_object('error','generation_busy');end if;
 if g.balance<1 then return jsonb_build_object('error','no_credits');end if;
 update public.od_access_grants set balance=balance-1 where id=g.id;
 insert into public.od_generation_requests(grant_id,credits,client_request_id,request_hash) values(g.id,1,p_request,p_fingerprint) returning id into rid;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(g.id,'reserve',rid,-1);
 return jsonb_build_object('id',rid,'state','new','balance',g.balance-1);
end $$;
create or replace function public.od_finish_generation(p_id uuid,p_success boolean,p_usage jsonb,p_image text,p_error text,p_block integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.od_generation_requests%rowtype; bal integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into r from public.od_generation_requests where id=p_id for update;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 if r.state='reserved' then
 if p_success and (p_image is null or length(p_image)>5600000 or p_image !~ '^iVBORw0KGgo') then return jsonb_build_object('error','invalid_image');end if;
 update public.od_generation_requests set state=case when p_success then 'completed' else 'failed' end,settled_at=now(),usage_json=p_usage,result_b64=case when p_success then p_image else null end,error_code=case when p_success then null else left(p_error,80) end where id=r.id;
 if not p_success then
 update public.od_access_grants set balance=balance+r.credits where id=r.grant_id;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(r.grant_id,'refund',r.id,r.credits) on conflict do nothing;
 if p_block>0 then update public.od_provider_state set blocked_until=greatest(blocked_until,now()+make_interval(secs=>least(p_block,86400))),reason=left(p_error,80),updated_at=now() where id=1;end if;
 end if;
 end if;
 select balance into bal from public.od_access_grants where id=r.grant_id;
 select * into r from public.od_generation_requests where id=p_id;
 return jsonb_build_object('balance',bal,'state',r.state);
end $$;
create or replace function public.od_get_generation(p_hash text,p_request uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; r public.od_generation_requests%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select * into r from public.od_generation_requests where grant_id=g.id and client_request_id=p_request;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 select * into g from public.od_access_grants where id=g.id;
 return jsonb_build_object('state',r.state,'balance',g.balance,'image',r.result_b64,'errorCode',r.error_code);
end $$;
create or replace function public.od_start_order(p_hash text,p_request uuid,p_plan text,p_limit integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; o public.od_orders%rowtype; a jsonb; c integer; price integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 select * into o from public.od_orders where grant_id=g.id and client_request_id=p_request;
 if found then
 if o.plan<>p_plan then return jsonb_build_object('error','request_conflict');end if;
 return to_jsonb(o);
 end if;
 a:=public.od_service_status(p_limit);
 if not coalesce((a->>'available')::boolean,false) then return jsonb_build_object('error',coalesce(a->>'reason','service_unavailable'));end if;
 if p_plan='small' then c:=10;price:=199;elsif p_plan='medium' then c:=30;price:=499;elsif p_plan='large' then c:=60;price:=949;else return jsonb_build_object('error','invalid_plan');end if;
 if p_request is null then return jsonb_build_object('error','invalid_request');end if;
 if exists(select 1 from public.od_orders where grant_id=g.id and state='pending' and created_at>now()-interval '24 hours') then return jsonb_build_object('error','payment_pending');end if;
 insert into public.od_orders(grant_id,client_request_id,plan,credits,amount) values(g.id,p_request,p_plan,c,price) returning * into o;
 return to_jsonb(o);
end $$;
create or replace function public.od_bind_order(p_order uuid,p_session text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.od_orders%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into o from public.od_orders where id=p_order for update;
 if not found or p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9]+$' or (o.stripe_session is not null and o.stripe_session<>p_session) then return jsonb_build_object('error','payment_mismatch');end if;
 update public.od_orders set stripe_session=p_session where id=o.id returning * into o;
 return to_jsonb(o);
end $$;
create or replace function public.od_credit_order(p_order uuid,p_session text,p_intent text,p_amount integer,p_currency text,p_test boolean) returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.od_orders%rowtype; b integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into o from public.od_orders where id=p_order for update;
 if not found or p_test is distinct from true or p_currency is distinct from o.currency or p_amount is distinct from o.amount or p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9]+$' or p_intent is null or p_intent !~ '^pi_[a-zA-Z0-9]+$' or (o.stripe_session is not null and o.stripe_session<>p_session) or (o.payment_intent is not null and o.payment_intent<>p_intent) then return jsonb_build_object('error','payment_mismatch');end if;
 if o.state<>'paid' then
 update public.od_orders set state='paid',stripe_session=p_session,payment_intent=p_intent,paid_at=now() where id=o.id;
 update public.od_access_grants set balance=balance+o.credits,expires_at=greatest(expires_at,now()+interval '365 days') where id=o.grant_id;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(o.grant_id,'purchase',o.id,o.credits);
 end if;
 select balance into b from public.od_access_grants where id=o.grant_id;
 return jsonb_build_object('state','paid','balance',b);
end $$;
create or replace function public.od_close_order(p_order uuid,p_session text,p_state text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.od_orders%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into o from public.od_orders where id=p_order for update;
 if not found or p_state not in ('expired','failed') or p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9]+$' or (o.stripe_session is not null and o.stripe_session<>p_session) then return jsonb_build_object('error','payment_mismatch');end if;
 if o.state='pending' then update public.od_orders set state=p_state,stripe_session=p_session where id=o.id;end if;
 return jsonb_build_object('state',case when o.state='pending' then p_state else o.state end);
end $$;
do $$ declare f record; begin
 for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('od_issue_event','od_service_status','od_recover_stale','od_wallet','od_start_generation','od_finish_generation','od_get_generation','od_start_order','od_bind_order','od_credit_order','od_close_order') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
