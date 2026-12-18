-- Run only against a disposable, freshly migrated test database.
begin;
set local role service_role;
do $$
declare
 result jsonb;
 rid uuid:=gen_random_uuid();
 ids bigint[];
begin
 assert (select is_owner and trainer_avatar='red' and pokemon_id=448 from public.trainerbook_entries where id=1);
 result:=public.sign_trainerbook(repeat('a',64),rid,'A','may',25,'Gold','Hello',5,5);
 assert result->>'id'='2' and (result->>'created_at')::timestamptz>=now();
 assert public.sign_trainerbook(repeat('b',64),rid,'B','may',25,'Gold','Repeat',5,5)='"recent"';
 assert public.sign_trainerbook(repeat('a',64),gen_random_uuid(),'A','may',25,'Gold','Again',5,5)='"recent"';
 assert public.sign_trainerbook(repeat('a',64),gen_random_uuid(),'A','may',25,'Gold','Daily',5,1)='"daily"';
end $$;
reset role;
insert into public.trainerbook_entries(trainer_avatar,pokemon_id,card_theme,message,created_at)
select 'may',25,'Gold','Test',clock_timestamp()+interval '1 hour' from generate_series(1,13);
update public.trainerbook_entries set is_hidden=true where id=14;
do $$
declare ids bigint[];
begin
 select array_agg(id order by is_owner desc,created_at desc,id desc) into ids
 from public.trainerbook_entries where not is_hidden;
 assert cardinality(ids)=14 and ids[1]=1 and ids[2]=15 and ids[13]=3 and not 14=any(ids);
 assert not has_table_privilege('anon','public.trainerbook_entries','insert');
 assert not has_table_privilege('authenticated','public.trainerbook_entries','select');
 assert not has_function_privilege('anon','public.sign_trainerbook(text,uuid,text,text,integer,text,text,integer,integer)','execute');
end $$;
rollback;
