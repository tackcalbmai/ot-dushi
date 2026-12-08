create table if not exists public.od_account_links(subject text primary key check(length(subject) between 1 and 200),grant_id uuid unique not null references public.od_access_grants(id),created_at timestamptz not null default now());

create table if not exists public.od_consumed_pilot_codes(code_hash text primary key check(code_hash ~ '^[a-f0-9]{64}$'),claimed_at timestamptz not null default now());

alter table public.od_account_links enable row level security;

alter table public.od_consumed_pilot_codes enable row level security;

revoke all on public.od_account_links,public.od_consumed_pilot_codes from public;

grant select,insert on public.od_account_links,public.od_consumed_pilot_codes to service_role;

do $$ begin if not exists(select 1 from pg_policies where schemaname='public' and tablename='od_account_links' and policyname='od_accounts_service') then create policy od_accounts_service on public.od_account_links for all to service_role using(true) with check(true);end if;if not exists(select 1 from pg_policies where schemaname='public' and tablename='od_consumed_pilot_codes' and policyname='od_consumed_service') then create policy od_consumed_service on public.od_consumed_pilot_codes for all to service_role using(true) with check(true);end if;end $$;

create or replace function public.od_account_resolve(p_subject text) returns jsonb language sql security invoker set search_path='' as $$select coalesce((select jsonb_build_object('grantId',g.id,'codeHash',g.code_hash,'balance',g.balance) from public.od_account_links l join public.od_access_grants g on g.id=l.grant_id where l.subject=p_subject and g.revoked_at is null and g.expires_at>now()),jsonb_build_object('error','account_not_linked'))$$;

create or replace function public.od_account_claim(p_subject text,p_old_hash text,p_new_hash text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare g public.od_access_grants%rowtype; a jsonb;
begin
 if p_subject is null or length(p_subject) not between 1 and 200 or p_new_hash is null or p_new_hash !~ '^[a-f0-9]{64}$' or (p_old_hash is not null and (p_old_hash !~ '^[a-f0-9]{64}$' or p_old_hash=p_new_hash)) then return jsonb_build_object('error','invalid_request');end if;
 perform pg_catalog.pg_advisory_xact_lock(81047623);
 if exists(select 1 from public.od_account_links where subject=p_subject) then
  if p_old_hash is not null then return jsonb_build_object('error','account_already_linked');end if;
  return public.od_account_resolve(p_subject);
 end if;
 if exists(select 1 from public.od_access_grants where code_hash=p_new_hash) or exists(select 1 from public.od_consumed_pilot_codes where code_hash=p_new_hash) then return jsonb_build_object('error','invalid_request');end if;
 if p_old_hash is not null then
  select * into g from public.od_access_grants where code_hash=p_old_hash for update;
  if not found or g.revoked_at is not null or g.expires_at<=now() or exists(select 1 from public.od_account_links where grant_id=g.id) or exists(select 1 from public.od_consumed_pilot_codes where code_hash=p_old_hash) then return jsonb_build_object('error','pilot_code');end if;
  perform public.od_recover_stale(g.id);
  if exists(select 1 from public.od_generation_requests where grant_id=g.id and state='reserved') then return jsonb_build_object('error','generation_busy');end if;
  update public.od_access_grants set code_hash=p_new_hash,expires_at=greatest(expires_at,'2099-12-31'::timestamptz) where id=g.id returning * into g;
  insert into public.od_consumed_pilot_codes(code_hash) values(p_old_hash);
 else
  insert into public.od_access_grants(label,balance,code_hash,expires_at) values('Account',0,p_new_hash,'2099-12-31'::timestamptz) returning * into g;
 end if;
 insert into public.od_account_links(subject,grant_id) values(p_subject,g.id);
 return public.od_account_resolve(p_subject);
end $$;

revoke all on function public.od_account_resolve(text),public.od_account_claim(text,text,text) from public;

grant execute on function public.od_account_resolve(text),public.od_account_claim(text,text,text) to service_role;
