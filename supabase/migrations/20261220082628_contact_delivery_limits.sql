create table public.contact_limits (
  bucket text primary key,
  expires_at timestamptz not null,
  hits integer not null
);
alter table public.contact_limits enable row level security;
revoke all on public.contact_limits from public,anon,authenticated;
grant select,insert,update,delete on public.contact_limits to service_role;

create function public.contact_permit(sender_hash text) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  if sender_hash is null or sender_hash !~ '^[0-9a-f]{64}$' then return false; end if;
  delete from public.contact_limits where expires_at <= now();
  insert into public.contact_limits values ('global',now()+interval '1 hour',1)
    on conflict (bucket) do update set hits=public.contact_limits.hits+1
    where public.contact_limits.hits<15 returning hits into n;
  if n is null then return false; end if;
  insert into public.contact_limits values (sender_hash,now()+interval '15 minutes',1)
    on conflict (bucket) do update set hits=public.contact_limits.hits+1
    where public.contact_limits.hits<3 returning hits into n;
  if n is null then
    update public.contact_limits set hits=hits-1 where bucket='global';
    return false;
  end if;
  return true;
end; $$;
revoke all on function public.contact_permit(text) from public,anon,authenticated;
grant execute on function public.contact_permit(text) to service_role;
