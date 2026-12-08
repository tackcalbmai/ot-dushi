-- Scale old whole credits to integer units (1 old credit = 10 new credits).
-- No payment amounts, access codes or original images are changed.
create table if not exists public.od_credit_scale(id integer primary key check(id=1),scale integer not null check(scale=10));
alter table public.od_credit_scale enable row level security;
revoke all on public.od_credit_scale from public;
alter table public.od_generation_requests add column if not exists reserved_units integer not null default 10 check(reserved_units between 10 and 120);
alter table public.od_generation_requests add column if not exists image_count integer not null default 1 check(image_count between 1 and 12);
alter table public.od_generation_requests add column if not exists charged_units integer not null default 0 check(charged_units between 0 and 120);
create table if not exists public.od_generation_variants(
 request_id uuid not null references public.od_generation_requests(id), variant integer not null check(variant between 1 and 4),
 image_b64 text not null check(length(image_b64)<=5600000 and image_b64 ~ '^iVBORw0KGgo'),
 primary key(request_id,variant)
);
alter table public.od_generation_variants enable row level security;
revoke all on public.od_generation_variants from public;
grant select,insert on public.od_generation_variants to service_role;
do $$ begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='od_generation_variants' and policyname='od_variants_service') then
 create policy od_variants_service on public.od_generation_variants for all to service_role using (true) with check (true);
 end if;
 if not exists(select 1 from public.od_credit_scale where id=1) then
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 if exists(select 1 from public.od_generation_requests where state='reserved') then raise exception 'Pending generation; do not migrate'; end if;
 if exists(select 1 from public.od_access_grants where balance>100000000) then raise exception 'Balance out of range';end if;
 update public.od_access_grants set balance=balance*10;
 update public.od_credit_events set delta=delta*10;
 update public.od_generation_requests set reserved_units=credits*10,image_count=credits,charged_units=case when state='completed' then credits*10 else 0 end;
 insert into public.od_credit_scale values(1,10);
 end if;
end $$;
create or replace function public.od_batch_price(n integer) returns integer language sql immutable set search_path='' as $$select case n when 0 then 0 when 1 then 10 when 2 then 18 when 3 then 25 when 4 then 30 else null end$$;

create or replace function public.od_service_status(p_limit integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.od_provider_state%rowtype; used bigint;
begin
 if p_limit is null or p_limit not between 1 and 20 then return jsonb_build_object('available',false,'reason','configuration');end if;
 select * into s from public.od_provider_state where id=1;
 select coalesce(sum(image_count),0) into used from public.od_generation_requests where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
 return jsonb_build_object('available',coalesce(s.blocked_until<=now() and s.reason not in ('provider_quota','provider_access','owner_pause') and used<p_limit,false),'reason',case when s.blocked_until>now() or s.reason in ('provider_quota','provider_access','owner_pause') then s.reason when used>=p_limit then 'monthly_limit' else '' end,'remaining',greatest(0,p_limit-used),'retryAt',case when s.blocked_until>now() then s.blocked_until else null end);
end $$;

create or replace function public.od_store_variant(p_id uuid,p_variant integer,p_image text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.od_generation_requests%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into r from public.od_generation_requests where id=p_id for update;
 if not found or r.state<>'reserved' then return jsonb_build_object('error','unknown_request');end if;
 if p_variant is null or p_variant not between 1 and least(4,r.image_count) or p_image is null or length(p_image)>5600000 or p_image !~ '^iVBORw0KGgo' then return jsonb_build_object('error','invalid_image');end if;
 insert into public.od_generation_variants(request_id,variant,image_b64) values(r.id,p_variant,p_image) on conflict do nothing;
 return jsonb_build_object('stored',true);
end $$;
create or replace function public.od_finish_batch(p_id uuid,p_usage jsonb,p_error text,p_block integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.od_generation_requests%rowtype; delivered integer; cost integer; refund integer; bal integer; variants jsonb;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into r from public.od_generation_requests where id=p_id for update;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 select count(*)::integer,coalesce(jsonb_agg(variant order by variant),'[]'::jsonb) into delivered,variants from public.od_generation_variants where request_id=r.id;
 if r.state='reserved' then
 cost:=public.od_batch_price(delivered);if cost is null or cost>r.reserved_units then return jsonb_build_object('error','invalid_result');end if;
 refund:=r.reserved_units-cost;
 update public.od_generation_requests set state=case when delivered>0 then 'completed' else 'failed' end,settled_at=now(),usage_json=p_usage,charged_units=cost,error_code=case when delivered<image_count then left(coalesce(p_error,'partial_result'),80) else null end where id=r.id;
 if refund>0 then
 update public.od_access_grants set balance=balance+refund where id=r.grant_id;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(r.grant_id,'refund',r.id,refund) on conflict do nothing;
 end if;
 if p_block>0 then update public.od_provider_state set blocked_until=greatest(blocked_until,now()+make_interval(secs=>least(p_block,86400))),reason=left(p_error,80),updated_at=now() where id=1;end if;
 end if;
 select * into r from public.od_generation_requests where id=p_id;
 select balance into bal from public.od_access_grants where id=r.grant_id;
 return jsonb_build_object('state',r.state,'balance',bal,'requested',r.image_count,'delivered',delivered,'variants',variants,'charged',r.charged_units,'refundedUnits',r.reserved_units-r.charged_units,'errorCode',r.error_code);
end $$;
create or replace function public.od_recover_stale(p_grant uuid) returns void language plpgsql security invoker set search_path='' as $$
declare r record;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 for r in select id from public.od_generation_requests where grant_id=p_grant and state='reserved' and created_at<=now()-interval '10 minutes' for update loop
 perform public.od_finish_batch(r.id,null,'interrupted',0);
 end loop;
end $$;

create or replace function public.od_wallet(p_hash text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; latest uuid; pending uuid;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select client_request_id into latest from public.od_generation_requests where grant_id=g.id and state='completed' and (result_b64 is not null or exists(select 1 from public.od_generation_variants v where v.request_id=od_generation_requests.id)) order by created_at desc limit 1;
 select client_request_id into pending from public.od_generation_requests where grant_id=g.id and state='reserved' order by created_at desc limit 1;
 select * into g from public.od_access_grants where id=g.id;
 return jsonb_build_object('balance',g.balance,'expiresAt',g.expires_at,'latest',latest,'pending',pending);
end $$;

create or replace function public.od_start_batch(p_hash text,p_request uuid,p_fingerprint text,p_limit integer,p_count integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; r public.od_generation_requests%rowtype; a jsonb; rid uuid; cost integer;
begin
 cost:=public.od_batch_price(p_count); if cost is null or p_count<1 then return jsonb_build_object('error','invalid_request');end if;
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
 if (a->>'remaining')::integer<p_count then return jsonb_build_object('error','monthly_limit');end if;
 if g.balance<cost then return jsonb_build_object('error','no_credits');end if;
 update public.od_access_grants set balance=balance-cost where id=g.id;
 insert into public.od_generation_requests(grant_id,credits,client_request_id,request_hash,reserved_units,image_count) values(g.id,1,p_request,p_fingerprint,cost,p_count) returning id into rid;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(g.id,'reserve',rid,-cost);
 return jsonb_build_object('id',rid,'state','new','balance',g.balance-cost);
end $$;
create or replace function public.od_start_generation(p_hash text,p_request uuid,p_fingerprint text,p_limit integer) returns jsonb language sql security invoker set search_path='' as $$select public.od_start_batch(p_hash,p_request,p_fingerprint,p_limit,1)$$;
create or replace function public.od_finish_generation(p_id uuid,p_success boolean,p_usage jsonb,p_image text,p_error text,p_block integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare stored jsonb; r public.od_generation_requests%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into r from public.od_generation_requests where id=p_id for update;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 if r.state='reserved' and p_success then
 stored:=public.od_store_variant(p_id,1,p_image);if stored ? 'error' then return stored;end if;
 end if;
 return public.od_finish_batch(p_id,p_usage,p_error,p_block);
end $$;
create or replace function public.od_batch_info(p_hash text,p_request uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; r public.od_generation_requests%rowtype; n integer; variants jsonb;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into g from public.od_access_grants where code_hash=p_hash for update;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select * into r from public.od_generation_requests where grant_id=g.id and client_request_id=p_request;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 select balance into g.balance from public.od_access_grants where id=g.id;
 select count(*)::integer,coalesce(jsonb_agg(variant order by variant),'[]'::jsonb) into n,variants from public.od_generation_variants where request_id=r.id;
 if n=0 and r.state='completed' and r.result_b64 is not null then n:=1;variants:='[1]'::jsonb;end if;
 return jsonb_build_object('state',r.state,'balance',g.balance,'requested',r.image_count,'delivered',case when r.state='completed' then n else 0 end,'variants',case when r.state='completed' then variants else '[]'::jsonb end,'charged',r.charged_units,'refundedUnits',case when r.state='reserved' then 0 else r.reserved_units-r.charged_units end,'errorCode',r.error_code);
end $$;
create or replace function public.od_batch_image(p_hash text,p_request uuid,p_variant integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; r public.od_generation_requests%rowtype; img text;
begin
 select * into g from public.od_access_grants where code_hash=p_hash;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 select * into r from public.od_generation_requests where grant_id=g.id and client_request_id=p_request and state='completed';
 if not found then return jsonb_build_object('error','unknown_request');end if;
 select image_b64 into img from public.od_generation_variants where request_id=r.id and variant=p_variant;
 if img is null and p_variant=1 then img:=r.result_b64;end if;
 if img is null then return jsonb_build_object('error','unknown_request');end if;
 return jsonb_build_object('image',img,'balance',g.balance,'state','completed');
end $$;
create or replace function public.od_get_generation(p_hash text,p_request uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare info jsonb; img jsonb;
begin
 info:=public.od_batch_info(p_hash,p_request);
 if info->>'state'='completed' then img:=public.od_batch_image(p_hash,p_request,(info->'variants'->>0)::integer);return info||img;end if;
 return info;
end $$;

create or replace function public.od_credit_order(p_order uuid,p_session text,p_intent text,p_amount integer,p_currency text,p_test boolean) returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.od_orders%rowtype; b integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 select * into o from public.od_orders where id=p_order for update;
 if not found or p_test is distinct from true or p_currency is distinct from o.currency or p_amount is distinct from o.amount or p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9]+$' or p_intent is null or p_intent !~ '^pi_[a-zA-Z0-9]+$' or (o.stripe_session is not null and o.stripe_session<>p_session) or (o.payment_intent is not null and o.payment_intent<>p_intent) then return jsonb_build_object('error','payment_mismatch');end if;
 if o.state<>'paid' then
 update public.od_orders set state='paid',stripe_session=p_session,payment_intent=p_intent,paid_at=now() where id=o.id;
 update public.od_access_grants set balance=balance+o.credits*10,expires_at=greatest(expires_at,now()+interval '365 days') where id=o.grant_id;
 insert into public.od_credit_events(grant_id,kind,source_id,delta) values(o.grant_id,'purchase',o.id,o.credits*10);
 end if;
 select balance into b from public.od_access_grants where id=o.grant_id;
 return jsonb_build_object('state','paid','balance',b);
end $$;

-- The previous reserve/settle API is no longer used. Revoke its service access.
revoke execute on function public.od_reserve_generation(text,integer,integer) from service_role;
revoke execute on function public.od_settle_generation(uuid,boolean,jsonb) from service_role;
do $$ declare f record; begin
 for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('od_batch_price','od_store_variant','od_finish_batch','od_recover_stale','od_batch_info','od_batch_image','od_start_batch','od_start_generation','od_finish_generation','od_get_generation','od_service_status','od_wallet','od_credit_order') loop
 execute format('revoke all on function %s from public',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
