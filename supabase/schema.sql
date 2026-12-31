-- Kotoba v258: execute in your own Supabase SQL Editor.
-- Each item has an independent version and a tombstone (value = JSON null).
create table if not exists public.kotoba_records_v258 (
  user_id uuid not null references auth.users(id) on delete cascade,
  record_key text not null check (char_length(record_key) between 3 and 300),
  stamp text not null check (stamp ~ '^[0-9]{16}:[A-Za-z0-9-]{1,64}$'),
  value jsonb not null,
  primary key (user_id, record_key)
);
alter table public.kotoba_records_v258 enable row level security;
revoke all on table public.kotoba_records_v258 from anon, public;
grant select, insert, update on table public.kotoba_records_v258 to authenticated;
drop policy if exists kotoba_select_own on public.kotoba_records_v258;
create policy kotoba_select_own on public.kotoba_records_v258 for select to authenticated using (auth.uid() = user_id);
drop policy if exists kotoba_insert_own on public.kotoba_records_v258;
create policy kotoba_insert_own on public.kotoba_records_v258 for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists kotoba_update_own on public.kotoba_records_v258;
create policy kotoba_update_own on public.kotoba_records_v258 for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function public.kotoba_merge_v258(p_records jsonb, p_return boolean default true)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
  if uid is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if jsonb_typeof(p_records) is distinct from 'object' or (select count(*) from jsonb_each(p_records)) > 300 then
    raise exception 'invalid records';
  end if;
  if exists(select 1 from jsonb_each(p_records) as item(k,r)
    where char_length(k)>300 or k !~ '^(w|f|s|p):' or jsonb_typeof(r) is distinct from 'object'
    or coalesce(r->>'t','') !~ '^[0-9]{16}:[A-Za-z0-9-]{1,64}$' or not (r ? 'v')
    or octet_length((r->'v')::text)>65536) then
    raise exception 'invalid record';
  end if;
  insert into public.kotoba_records_v258 as current_record(user_id,record_key,stamp,value)
  select uid, k, r->>'t', r->'v' from jsonb_each(p_records) as item(k,r)
  on conflict(user_id,record_key) do update
    set stamp=excluded.stamp,value=excluded.value
    where (excluded.stamp collate "C") > (current_record.stamp collate "C");
  if not p_return then return '{}'::jsonb; end if;
  select coalesce(jsonb_object_agg(record_key,jsonb_build_object('t',stamp,'v',value)),'{}'::jsonb)
  into result from public.kotoba_records_v258 where user_id=uid;
  return result;
end $$;
revoke all on function public.kotoba_merge_v258(jsonb,boolean) from public, anon;
grant execute on function public.kotoba_merge_v258(jsonb,boolean) to authenticated;
