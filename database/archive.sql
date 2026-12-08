alter table public.od_generation_requests add column if not exists favorite boolean not null default false;

CREATE OR REPLACE FUNCTION public.od_history(p_hash text, p_offset integer, p_favorites boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare g public.od_access_grants%rowtype; items jsonb; total bigint;
begin
 if p_offset is null or p_offset<0 or p_offset>100000 then return jsonb_build_object('error','invalid_request');end if;
 select * into g from public.od_access_grants where code_hash=p_hash;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 perform public.od_recover_stale(g.id);
 select count(*) into total from public.od_generation_requests where grant_id=g.id and client_request_id is not null and (not coalesce(p_favorites,false) or favorite);
 select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc,t."requestId" desc),'[]'::jsonb) into items from (
 select r.client_request_id as "requestId",r.created_at,r.state,r.image_count as requested,r.charged_units as charged,r.reserved_units-r.charged_units as refund,r.favorite,
 case when r.state='completed' then coalesce((select jsonb_agg(v.variant order by v.variant) from public.od_generation_variants v where v.request_id=r.id),case when r.result_b64 is not null then '[1]'::jsonb else '[]'::jsonb end) else '[]'::jsonb end as variants
 from public.od_generation_requests r where r.grant_id=g.id and r.client_request_id is not null and (not coalesce(p_favorites,false) or r.favorite)
 order by r.created_at desc,r.client_request_id desc limit 6 offset p_offset) t;
 select * into g from public.od_access_grants where id=g.id;
 return jsonb_build_object('items',items,'nextOffset',case when total>p_offset+6 then p_offset+6 else null end,'total',total,'balance',g.balance);
end $function$;

CREATE OR REPLACE FUNCTION public.od_history_favorite(p_hash text, p_request uuid, p_favorite boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare g public.od_access_grants%rowtype; rid uuid;
begin
 select * into g from public.od_access_grants where code_hash=p_hash;
 if not found or g.revoked_at is not null or g.expires_at<=now() then return jsonb_build_object('error','pilot_code');end if;
 if p_favorite is null then return jsonb_build_object('error','invalid_request');end if;
 update public.od_generation_requests set favorite=p_favorite where grant_id=g.id and client_request_id=p_request and state='completed' returning id into rid;
 if not found then return jsonb_build_object('error','unknown_request');end if;
 return jsonb_build_object('favorite',p_favorite);
end $function$;

revoke all on function public.od_history(text,integer,boolean),public.od_history_favorite(text,uuid,boolean) from public;

grant execute on function public.od_history(text,integer,boolean),public.od_history_favorite(text,uuid,boolean) to service_role;
