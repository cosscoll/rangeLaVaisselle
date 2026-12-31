-- Plouf V7 · Exécuter dans un projet Supabase dédié.
begin;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9_]{3,18}$'),
  best jsonb not null default '{}'::jsonb,
  level_max integer not null default 0,
  stars integer not null default 0,
  average numeric(5,3) not null default 0
);
create unique index if not exists plouf_unique_name on public.profiles(lower(nickname));
create index if not exists plouf_ranking on public.profiles(level_max desc,stars desc,average desc,nickname);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant update(best) on public.profiles to authenticated;
drop policy if exists plouf_read on public.profiles;
create policy plouf_read on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
drop policy if exists plouf_write on public.profiles;
create policy plouf_write on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.plouf_join() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,nickname)
  values(new.id, btrim(new.raw_user_meta_data->>'nickname'));
  return new;
end $$;
revoke all on function public.plouf_join() from public, anon, authenticated;
drop trigger if exists plouf_new_user on auth.users;
create trigger plouf_new_user after insert on auth.users
  for each row execute function public.plouf_join();

-- c1..c300 campagne, f1..f300 libre, o1..o300 personnel.
-- Chaque écriture conserve le maximum avec la ligne verrouillée par UPDATE.
create or replace function public.plouf_merge() returns trigger
language plpgsql set search_path = '' as $$
declare
  merged jsonb := old.best;
  k text;
  v jsonb;
  points numeric;
begin
  if jsonb_typeof(new.best) is distinct from 'object' or octet_length(new.best::text)>24000 then
    raise exception 'Invalid progress';
  end if;
  for k,v in select * from jsonb_each(new.best) loop
    if k !~ '^[cfo]([1-9]|[1-9][0-9]|[12][0-9]{2}|300)$' or jsonb_typeof(v)<>'number' then
      raise exception 'Invalid level';
    end if;
    points := v::text::numeric;
    if points<0 or points>10 or round(points,1)<>points then raise exception 'Invalid score'; end if;
    if points>coalesce((merged->>k)::numeric,-1) then
      merged := jsonb_set(merged,array[k],v);
    end if;
  end loop;
  new.best := merged;
  select coalesce(max(substring(key from 2)::integer),0),
    coalesce(sum(case when value::numeric>=9.5 then 3 when value::numeric>=8 then 2 else 1 end),0),
    coalesce(round(avg(value::numeric),3),0)
  into new.level_max,new.stars,new.average
  from jsonb_each_text(merged) where left(key,1)='c' and value::numeric>=6;
  return new;
end $$;
revoke all on function public.plouf_merge() from public, anon, authenticated;
drop trigger if exists plouf_before_update on public.profiles;
create trigger plouf_before_update before update on public.profiles
  for each row execute function public.plouf_merge();

-- Aucune identité passée par le client.
create or replace function public.plouf_sync(payload jsonb)
returns table(nickname text,best jsonb)
language sql security invoker set search_path = '' as $$
  update public.profiles as p set best=payload where p.id=auth.uid()
  returning p.nickname,p.best
$$;
revoke all on function public.plouf_sync(jsonb) from public,anon,authenticated;
grant execute on function public.plouf_sync(jsonb) to authenticated;

create or replace function public.plouf_available(candidate text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists(select 1 from public.profiles p where lower(p.nickname)=lower(candidate))
$$;
create or replace function public.plouf_board()
returns table("position" bigint,nickname text,level_max integer,stars integer,average numeric,mine boolean)
language sql stable security definer set search_path = '' as $$
  with ranked as (
    select row_number() over(order by p.level_max desc,p.stars desc,p.average desc,p.nickname) as pos,
      p.nickname,p.level_max,p.stars,p.average,coalesce(p.id=auth.uid(),false) as mine
    from public.profiles p
  )
  select * from ranked where pos<=50 or mine order by pos
$$;
revoke all on function public.plouf_available(text),public.plouf_board() from public,anon,authenticated;
grant execute on function public.plouf_available(text),public.plouf_board() to anon,authenticated;
commit;
