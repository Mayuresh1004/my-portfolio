-- Fresh disposable database with migrations 001 and 002.
begin;
set local role service_role;
do $$
declare
 first_result jsonb;
 retry jsonb;
begin
 first_result:=public.sign_trainerbook_timed(repeat('c',64),gen_random_uuid(),'A','may',25,'Gold','Test',5,5);
 retry:=public.sign_trainerbook_timed(repeat('c',64),gen_random_uuid(),'A','may',25,'Gold','Next',5,5);
 assert retry->>'result'='recent' and retry->>'retry_at'=first_result->>'retry_at';
 assert (retry->>'retry_at')::timestamptz between now()+interval '5 minutes' and now()+interval '6 minutes';
 first_result:=public.sign_trainerbook_timed(repeat('d',64),gen_random_uuid(),'A','may',25,'Gold','Test',5,1);
 retry:=public.sign_trainerbook_timed(repeat('d',64),gen_random_uuid(),'A','may',25,'Gold','Next',5,1);
 assert retry->>'result'='daily' and retry->>'retry_at'=first_result->>'retry_at';
 assert (retry->>'retry_at')::timestamptz>=now()+interval '24 hours';
 assert not has_function_privilege('anon','public.sign_trainerbook_timed(text,uuid,text,text,integer,text,text,integer,integer)','execute');
end $$;
rollback;
