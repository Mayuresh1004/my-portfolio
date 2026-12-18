begin;
-- Keep 001's transaction lock, deduplication, limits and public card projection.
-- The advisory lock taken inside sign_trainerbook lasts through this wrapper.
create or replace function public.sign_trainerbook_timed(
 p_hash text,p_request uuid,p_name text,p_avatar text,p_partner integer,p_theme text,p_message text,
 p_minutes integer,p_daily integer
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 result jsonb;
 recent_until timestamptz;
 daily_until timestamptz;
begin
 result:=public.sign_trainerbook(p_hash,p_request,p_name,p_avatar,p_partner,p_theme,p_message,p_minutes,p_daily);
 select max(signed_at)+make_interval(mins=>p_minutes) into recent_until
 from trainerbook_private.signings where client_hash=p_hash;
 -- The Nth newest signing must leave the rolling window before the next one.
 select signed_at+interval '24 hours' into daily_until
 from trainerbook_private.signings where client_hash=p_hash
 order by signed_at desc offset (p_daily-1) limit 1;
 return jsonb_build_object('result',result,'retry_at',greatest(recent_until,daily_until),
   'daily',daily_until is not null);
end $$;
revoke execute on function public.sign_trainerbook_timed(text,uuid,text,text,integer,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.sign_trainerbook_timed(text,uuid,text,text,integer,text,text,integer,integer) to service_role;
commit;
