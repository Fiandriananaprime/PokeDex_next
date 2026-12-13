create table public.pokemon_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  pokemon_id integer not null check (pokemon_id between 1 and 1025),
  created_at timestamptz not null default now(),
  primary key (user_id, pokemon_id)
);

create table public.pokemon_teams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  pokemon_ids integer[] not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pokemon_teams_user_updated_idx
  on public.pokemon_teams (user_id, updated_at desc);

create function public.validate_pokemon_team()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  pokemon_id integer;
  seen integer[] := '{}';
begin
  if cardinality(new.pokemon_ids) > 6 then
    raise exception 'A team cannot contain more than six Pokémon';
  end if;
  foreach pokemon_id in array new.pokemon_ids loop
    if pokemon_id is null or pokemon_id < 1 or pokemon_id > 1025 then
      raise exception 'Invalid Pokémon id';
    end if;
    if pokemon_id = any(seen) then
      raise exception 'A team cannot contain duplicate Pokémon';
    end if;
    seen := array_append(seen, pokemon_id);
  end loop;
  new.updated_at := now();
  return new;
end;
$$;

create trigger validate_pokemon_team_before_write
before insert or update of name, pokemon_ids, user_id
on public.pokemon_teams
for each row execute function public.validate_pokemon_team();

alter table public.pokemon_favorites enable row level security;
alter table public.pokemon_teams enable row level security;

create policy "Users can read their own favorites"
  on public.pokemon_favorites for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can add their own favorites"
  on public.pokemon_favorites for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can remove their own favorites"
  on public.pokemon_favorites for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own teams"
  on public.pokemon_teams for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own teams"
  on public.pokemon_teams for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own teams"
  on public.pokemon_teams for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own teams"
  on public.pokemon_teams for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on public.pokemon_favorites to authenticated;
grant select, insert, update, delete on public.pokemon_teams to authenticated;
