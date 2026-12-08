create table if not exists public.od_voice_attempts(id uuid primary key default gen_random_uuid(),grant_id uuid not null references public.od_access_grants(id),created_at timestamptz not null default now(),seconds integer not null check(seconds between 1 and 45));

alter table public.od_voice_attempts enable row level security;

revoke all on public.od_voice_attempts from public;

grant select,insert on public.od_voice_attempts to service_role;

do $$ begin if not exists(select 1 from pg_policies where schemaname='public' and tablename='od_voice_attempts' and policyname='od_voice_service') then create policy od_voice_service on public.od_voice_attempts for all to service_role using(true) with check(true);end if;end $$;

create index if not exists od_voice_attempts_created_idx on public.od_voice_attempts(created_at);

create index if not exists od_voice_attempts_grant_created_idx on public.od_voice_attempts(grant_id,created_at);

CREATE OR REPLACE FUNCTION public.od_voice_reserve(p_hash text, p_seconds integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare g public.od_access_grants%rowtype;
begin
 if p_seconds is null or p_seconds not between 1 and 45 then return jsonb_build_object('error','invalid_audio');end if;
 perform pg_catalog.pg_advisory_xact_lock(81047624);
 select * into g from public.od_access_grants where code_hash=p_hash;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 if (select count(*) from public.od_voice_attempts where grant_id=g.id and created_at>=now()-interval '1 day')>=8 or (select count(*) from public.od_voice_attempts where created_at>=now()-interval '1 day')>=20 or (select count(*) from public.od_voice_attempts where created_at>=now()-interval '30 days')>=100 then return jsonb_build_object('error','voice_limit');end if;
 insert into public.od_voice_attempts(grant_id,seconds) values(g.id,p_seconds);
 return jsonb_build_object('allowed',true);
end $function$;

revoke all on function public.od_voice_reserve(text,integer) from public;

grant execute on function public.od_voice_reserve(text,integer) to service_role;
