-- Chorus: social music review platform
-- Run this once in the Supabase SQL editor (or `supabase db push`).
--
-- Album/artist facts are denormalised onto entries on purpose: feeds would
-- otherwise need an N+1 Spotify round-trip per row just to draw a cover.

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique not null check (username ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text check (char_length(display_name) <= 60),
  bio          text check (char_length(bio) <= 300),
  avatar_url   text,
  created_at   timestamptz not null default now()
);

-- Every auth user gets a profile immediately, so nothing in the app has to
-- cope with a signed-in user that has no row. The uuid suffix makes the
-- generated username collision-proof without a retry loop.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    lower(
      left(
        coalesce(
          nullif(regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z0-9_]', '', 'g'), ''),
          'listener'
        ),
        20
      )
    ) || substr(md5(new.id::text), 1, 4)
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------- entries
-- One row = one logged listen. Rating and body are both optional, so a bare
-- log, a rating, and a full review are the same shape.
create table if not exists public.entries (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  album_id     text not null,
  album_name   text not null,
  artist_name  text not null,
  artist_id    text,
  image_url    text,
  release_date text,
  rating       numeric(2,1) check (rating between 0.5 and 5 and (rating * 2) = floor(rating * 2)),
  body         text check (char_length(body) <= 5000),
  listened_on  date not null default current_date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, album_id)
);

create index if not exists entries_recent_idx  on public.entries (created_at desc);
create index if not exists entries_album_idx   on public.entries (album_id);
create index if not exists entries_author_idx  on public.entries (user_id, created_at desc);

-- ---------------------------------------------------------------- comments
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  entry_id   uuid not null references public.entries (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists comments_entry_idx on public.comments (entry_id, created_at);

-- ------------------------------------------------------------------- likes
create table if not exists public.likes (
  entry_id   uuid not null references public.entries (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, user_id)
);

-- ----------------------------------------------------------------- follows
create table if not exists public.follows (
  follower_id  uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);
create index if not exists follows_following_idx on public.follows (following_id);

-- -------------------------------------------------------------- top albums
create table if not exists public.top_albums (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  position    smallint not null check (position between 1 and 5),
  album_id    text not null,
  album_name  text not null,
  artist_name text not null,
  image_url   text,
  primary key (user_id, position)
);

-- ------------------------------------------------------------------- views
-- security_invoker keeps RLS applying to the caller rather than the view owner.
create or replace view public.entry_details with (security_invoker = on) as
  select e.*,
         p.username,
         p.display_name,
         p.avatar_url,
         (select count(*) from public.likes    l where l.entry_id = e.id) as like_count,
         (select count(*) from public.comments c where c.entry_id = e.id) as comment_count
  from public.entries e
  join public.profiles p on p.id = e.user_id;

create or replace view public.album_stats with (security_invoker = on) as
  select album_id,
         count(*)                                          as entry_count,
         count(rating)                                     as rating_count,
         round(avg(rating), 2)                             as avg_rating
  from public.entries
  group by album_id;

-- --------------------------------------------------------------------- RLS
-- Chorus is a public platform: anyone may read, only the owner may write.
alter table public.profiles   enable row level security;
alter table public.entries    enable row level security;
alter table public.comments   enable row level security;
alter table public.likes      enable row level security;
alter table public.follows    enable row level security;
alter table public.top_albums enable row level security;

drop policy if exists "profiles are public"      on public.profiles;
drop policy if exists "own profile update"       on public.profiles;
create policy "profiles are public" on public.profiles for select using (true);
create policy "own profile update"  on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "entries are public" on public.entries;
drop policy if exists "own entry write"    on public.entries;
create policy "entries are public" on public.entries for select using (true);
create policy "own entry write"    on public.entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "comments are public" on public.comments;
drop policy if exists "own comment write"   on public.comments;
create policy "comments are public" on public.comments for select using (true);
create policy "own comment write"   on public.comments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "likes are public" on public.likes;
drop policy if exists "own like write"   on public.likes;
create policy "likes are public" on public.likes for select using (true);
create policy "own like write"   on public.likes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "follows are public" on public.follows;
drop policy if exists "own follow write"   on public.follows;
create policy "follows are public" on public.follows for select using (true);
create policy "own follow write"   on public.follows for all
  using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

drop policy if exists "top albums are public" on public.top_albums;
drop policy if exists "own top album write"   on public.top_albums;
create policy "top albums are public" on public.top_albums for select using (true);
create policy "own top album write"   on public.top_albums for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------- backfill
-- The trigger only fires for new signups, so anyone who registered before
-- this migration ran needs a profile too.
insert into public.profiles (id, username)
select u.id,
       lower(
         left(
           coalesce(
             nullif(regexp_replace(split_part(u.email, '@', 1), '[^a-zA-Z0-9_]', '', 'g'), ''),
             'listener'
           ),
           20
         )
       ) || substr(md5(u.id::text), 1, 4)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
