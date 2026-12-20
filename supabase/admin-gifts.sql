-- =====================================================================
-- CREAFA 27 — admin gifts + safer coin saving
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run again.
-- (Also included at the end of schema.sql for fresh setups.)
-- =====================================================================

-- GIFTS: a record of everything an admin sends (also used for the "you got a gift" popup)
create table if not exists public.gifts (
  id         bigint generated always as identity primary key,
  to_user    uuid not null references auth.users (id) on delete cascade,
  from_user  uuid references auth.users (id) on delete set null,
  coins      integer not null default 0,
  player_ids text[] not null default '{}',
  message    text check (message is null or char_length(message) <= 140),
  seen       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists gifts_to_user_idx on public.gifts (to_user, seen);

-- Is the person calling this an admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce((select is_admin from public.profiles where id = auth.uid()), false) $$;

alter table public.gifts enable row level security;
drop policy if exists "gifts read"      on public.gifts;
drop policy if exists "gifts mark seen" on public.gifts;
create policy "gifts read"      on public.gifts for select using (auth.uid() = to_user or public.is_admin());
create policy "gifts mark seen" on public.gifts for update using (auth.uid() = to_user) with check (auth.uid() = to_user);
revoke all on public.gifts from anon, authenticated;
grant select on public.gifts to authenticated;
grant update (seen) on public.gifts to authenticated;

-- ADMIN: list every player (club, email, coins, number of cards)
create or replace function public.admin_list_players()
returns table (id uuid, email text, club_name text, coins integer, cards bigint, is_admin boolean, created_at timestamptz)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select p.id, u.email::text, p.club_name, p.coins,
           (select count(*) from public.owned_cards c where c.user_id = p.id),
           p.is_admin, p.created_at
    from public.profiles p join auth.users u on u.id = p.id
    order by p.created_at;
end;
$$;

-- ADMIN: send coins (negative takes coins away, never below 0) and/or cards to a player
create or replace function public.admin_gift(target uuid, add_coins integer default 0, give_players text[] default '{}', note text default null)
returns integer  -- the player's new coin balance
language plpgsql security definer set search_path = public
as $$
declare new_coins integer;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if not exists (select 1 from public.profiles where id = target) then raise exception 'Player not found'; end if;
  if coalesce(array_length(give_players, 1), 0) > 100 then raise exception 'Too many cards at once (max 100)'; end if;
  if abs(coalesce(add_coins, 0)) > 10000000 then raise exception 'Coin amount too large'; end if;

  update public.profiles set coins = greatest(0, coins + coalesce(add_coins, 0))
  where id = target returning coins into new_coins;

  insert into public.owned_cards (user_id, player_id)
  select target, pid from unnest(coalesce(give_players, '{}')) as pid;

  insert into public.gifts (to_user, from_user, coins, player_ids, message)
  values (target, auth.uid(), coalesce(add_coins, 0), coalesce(give_players, '{}'), nullif(left(trim(coalesce(note, '')), 140), ''));

  return new_coins;
end;
$$;

-- PLAYERS: change your own coins by an amount (so a gift that arrives while you're
-- playing isn't overwritten by an old balance)
create or replace function public.change_my_coins(delta integer)
returns integer
language sql security invoker set search_path = public
as $$
  update public.profiles set coins = greatest(0, coins + delta)
  where id = auth.uid()
  returning coins
$$;

revoke execute on function public.is_admin()                                 from public, anon;
revoke execute on function public.admin_list_players()                       from public, anon;
revoke execute on function public.admin_gift(uuid, integer, text[], text)    from public, anon;
revoke execute on function public.change_my_coins(integer)                   from public, anon;
grant  execute on function public.is_admin()                                 to authenticated;
grant  execute on function public.admin_list_players()                       to authenticated;
grant  execute on function public.admin_gift(uuid, integer, text[], text)    to authenticated;
grant  execute on function public.change_my_coins(integer)                   to authenticated;
