-- =====================================================================
-- CREAFA 27 — database setup for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run again: it only creates what is missing.
-- =====================================================================

-- 1. PROFILES: one row per account (club name, coins, starter pack, admin flag)
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  club_name       text not null default 'My Club' check (char_length(club_name) between 1 and 24),
  coins           integer not null default 10000 check (coins >= 0),
  starter_claimed boolean not null default false,
  is_admin        boolean not null default false,
  created_at      timestamptz not null default now()
);

-- 2. OWNED CARDS: every card pulled from a pack is its own row (duplicates allowed)
create table if not exists public.owned_cards (
  uid         bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  player_id   text not null,
  obtained_at timestamptz not null default now()
);
create index if not exists owned_cards_user_idx on public.owned_cards (user_id);

-- 3. SQUADS: the real squad and the fantasy lineup, one row each per account
create table if not exists public.squads (
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('real', 'fantasy')),
  formation  text not null default '4-4-2',
  slots      jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);

-- 4. SECURITY: everyone can only see and change their OWN rows
alter table public.profiles    enable row level security;
alter table public.owned_cards enable row level security;
alter table public.squads      enable row level security;

drop policy if exists "own profile read"   on public.profiles;
drop policy if exists "own profile update" on public.profiles;
create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own cards read"   on public.owned_cards;
drop policy if exists "own cards add"    on public.owned_cards;
drop policy if exists "own cards remove" on public.owned_cards;
create policy "own cards read"   on public.owned_cards for select using (auth.uid() = user_id);
create policy "own cards add"    on public.owned_cards for insert with check (auth.uid() = user_id);
create policy "own cards remove" on public.owned_cards for delete using (auth.uid() = user_id);

drop policy if exists "own squads all" on public.squads;
create policy "own squads all" on public.squads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own profile create" on public.profiles;
create policy "own profile create" on public.profiles for insert with check (auth.uid() = id);

-- 5. API ACCESS: newer Supabase projects don't expose tables automatically, so grant
--    logged-in players access explicitly (the row rules above still limit them to
--    their own rows). Guests ("anon") get nothing.
grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.owned_cards, public.squads from anon;
grant select, insert, delete on public.owned_cards to authenticated;
grant select, insert, update, delete on public.squads to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Profiles: players can read their own, create it if missing, and update only these
-- three columns — so nobody can make themselves admin (is_admin can only be
-- changed from the dashboard or this SQL editor).
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant insert (id) on public.profiles to authenticated;
grant update (club_name, coins, starter_claimed) on public.profiles to authenticated;

-- 6. NEW ACCOUNTS: create the profile automatically (10,000 coins, starter pack unclaimed)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that already existed before this script: give them a profile too
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- 7. ADMIN GIFTS + SAFER COIN SAVING (same as supabase/admin-gifts.sql)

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

-- =====================================================================
-- MAKE YOURSELF ADMIN (shows the admin tools in My Club):
-- after you've signed up on the site, run this with YOUR email:
--
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'you@example.com');
-- =====================================================================
