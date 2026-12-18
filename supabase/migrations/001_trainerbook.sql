begin;
-- Fail on name collisions instead of adopting or overwriting existing data.
create table public.trainerbook_entries (
 id bigint generated always as identity primary key,
 name varchar(24) not null default 'Anonymous Trainer' check (name ~ '[^[:space:]]'),
 trainer_avatar text not null,
 pokemon_id integer not null check (pokemon_id between 1 and 1025),
 card_theme text not null check (card_theme in ('Sapphire','Ruby','Emerald','Amethyst','Obsidian','Gold')),
 message text not null check (length(message) between 1 and 280 and message ~ '[^[:space:]]'),
 is_owner boolean not null default false,
 is_hidden boolean not null default false,
 created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp(),
 check ((is_owner and id=1 and trainer_avatar='red' and not is_hidden)
 or (not is_owner and id>1 and trainer_avatar in
 ('ethan','lyra','brendan','may','lucas','dawn','hilbert','hilda','nate','rosa','calem','serena')))
);
create unique index trainerbook_owner on public.trainerbook_entries(is_owner) where is_owner;
create index trainerbook_visible on public.trainerbook_entries(is_owner desc,created_at desc,id desc) where not is_hidden;
-- Fresh identity sequence reserves the first value in this transaction.
insert into public.trainerbook_entries(name,trainer_avatar,pokemon_id,card_theme,is_owner,message)
values ('Mayuresh','red',448,'Obsidian',true,'Welcome to MayuLabs! Every journey starts somewhere. Thanks for being part of mine.');

create schema trainerbook_private;
revoke all on schema trainerbook_private from public,anon,authenticated;
create function trainerbook_private.guard_entry() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='DELETE' then
   if old.is_owner then raise exception 'Owner is permanent'; end if;
   return old;
 end if;
 if (new.id,new.is_owner,new.created_at) is distinct from (old.id,old.is_owner,old.created_at)
 then raise exception 'Immutable trainer identity'; end if;
 new.updated_at := clock_timestamp();
 return new;
end $$;
create trigger guard_entry before update or delete on public.trainerbook_entries
for each row execute function trainerbook_private.guard_entry();

create table trainerbook_private.signings (
 client_hash text not null check(client_hash ~ '^[0-9a-f]{64}$'),
 request_id uuid primary key,
 signed_at timestamptz not null
);
create index signing_client on trainerbook_private.signings(client_hash,signed_at);
create index signing_expiry on trainerbook_private.signings(signed_at);
alter table public.trainerbook_entries enable row level security;
alter table trainerbook_private.signings enable row level security;
revoke all on public.trainerbook_entries,trainerbook_private.signings from public,anon,authenticated,service_role;
revoke all on sequence public.trainerbook_entries_id_seq from public,anon,authenticated;
grant select,insert on public.trainerbook_entries to service_role;
grant usage on sequence public.trainerbook_entries_id_seq to service_role;
grant usage on schema trainerbook_private to service_role;
grant select,insert,delete on trainerbook_private.signings to service_role;

create function public.sign_trainerbook(
 p_hash text,p_request uuid,p_name text,p_avatar text,p_partner integer,p_theme text,p_message text,
 p_minutes integer,p_daily integer
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 t timestamptz;
 total bigint;
 latest timestamptz;
 card public.trainerbook_entries;
begin
 -- Serialize decisions for this client. Take time after acquiring the lock.
 perform pg_advisory_xact_lock(hashtextextended(p_hash,0));
 t := clock_timestamp();
 delete from trainerbook_private.signings where signed_at<=t-interval '24 hours';
 select count(*),max(signed_at) into total,latest from trainerbook_private.signings
 where client_hash=p_hash and signed_at>t-interval '24 hours';
 if total>=p_daily then return '"daily"'::jsonb; end if;
 if latest>t-make_interval(mins=>p_minutes) then return '"recent"'::jsonb; end if;
 insert into trainerbook_private.signings values(p_hash,p_request,t) on conflict do nothing;
 if not found then return '"recent"'::jsonb; end if;
 insert into public.trainerbook_entries(name,trainer_avatar,pokemon_id,card_theme,message)
 values(p_name,p_avatar,p_partner,p_theme,p_message) returning * into card;
 return to_jsonb(card)-'is_hidden'-'updated_at';
end $$;
revoke execute on function trainerbook_private.guard_entry() from public,anon,authenticated;
revoke execute on function public.sign_trainerbook(text,uuid,text,text,integer,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.sign_trainerbook(text,uuid,text,text,integer,text,text,integer,integer) to service_role;
commit;
