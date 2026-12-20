create table public.contact_codes (
 sender text primary key, challenge uuid not null, proof text,
 issued timestamptz not null default now(), tries int not null default 0
);
alter table public.contact_codes enable row level security;
revoke all on public.contact_codes from public,anon,authenticated;
grant select,insert,update,delete on public.contact_codes to service_role;

create function public.contact_code(op text, s text, c uuid, p text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare valid boolean;
begin
 if op='request' then
   perform pg_advisory_xact_lock(28745631);
   delete from public.contact_codes where issued <= now()-interval '10 minutes';
   if exists(select from public.contact_codes where sender=s and issued>now()-interval '60 seconds') then return false; end if;
   if not public.contact_permit(s) then return false; end if;
   insert into public.contact_codes(sender,challenge,proof) values(s,c,p)
    on conflict(sender) do update set challenge=c,proof=p,issued=now(),tries=0;
   return true;
 elsif op='verify' then
   select proof=p into valid from public.contact_codes where sender=s and challenge=c
    and proof is not null and tries<5 and issued>clock_timestamp()-interval '10 minutes' for update;
   if not found then return false; end if;
   update public.contact_codes set tries=tries+1,
    proof=case when valid or tries>=4 then null else proof end where sender=s;
   return valid;
 end if;
 return false;
end; $$;
revoke all on function public.contact_code(text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.contact_code(text,text,uuid,text) to service_role;
