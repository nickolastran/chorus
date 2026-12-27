-- Behavioural check for 0001_chorus_social.sql. Run via scripts/test-schema.sh.
-- Asserts the constraints that the app relies on but cannot enforce itself.
\set ON_ERROR_STOP on

insert into auth.users (email) values ('nick@example.com'), ('nick@other.com');
do $$ begin
  assert (select count(*) from public.profiles) = 2, 'trigger did not create both profiles';
  assert (select count(distinct username) from public.profiles) = 2, 'usernames collided';
end $$;

-- Ratings are half-stars between 0.5 and 5.
do $$
declare u uuid := (select id from public.profiles order by username limit 1);
begin
  begin
    insert into public.entries (user_id, album_id, album_name, artist_name, rating)
    values (u, 'a1', 'Album', 'Artist', 3.25);
    raise exception 'quarter-star rating was accepted';
  exception when check_violation then null; end;

  begin
    insert into public.entries (user_id, album_id, album_name, artist_name, rating)
    values (u, 'a2', 'Album', 'Artist', 5.5);
    raise exception '5.5 rating was accepted';
  exception when check_violation then null; end;
end $$;

-- One entry per user per album, so "log again" is an update.
do $$
declare u uuid := (select id from public.profiles order by username limit 1);
begin
  insert into public.entries (user_id, album_id, album_name, artist_name, rating, body)
  values (u, 'alb', 'Kid A', 'Radiohead', 4.5, 'Still sounds like the future.');
  begin
    insert into public.entries (user_id, album_id, album_name, artist_name)
    values (u, 'alb', 'Kid A', 'Radiohead');
    raise exception 'duplicate entry for same album was accepted';
  exception when unique_violation then null; end;
end $$;

do $$
declare u uuid := (select id from public.profiles order by username limit 1);
begin
  begin
    insert into public.follows (follower_id, following_id) values (u, u);
    raise exception 'self-follow was accepted';
  exception when check_violation then null; end;
end $$;

-- Views must aggregate interaction counts and ratings.
do $$
declare b uuid := (select id from public.profiles order by username desc limit 1);
        e uuid := (select id from public.entries limit 1);
begin
  insert into public.likes (entry_id, user_id) values (e, b);
  insert into public.comments (entry_id, user_id, body) values (e, b, 'agreed');
  insert into public.entries (user_id, album_id, album_name, artist_name, rating)
  values (b, 'alb', 'Kid A', 'Radiohead', 3.5);

  assert (select like_count from public.entry_details where id = e) = 1, 'like_count wrong';
  assert (select comment_count from public.entry_details where id = e) = 1, 'comment_count wrong';
  assert (select avg_rating from public.album_stats where album_id = 'alb') = 4.00, 'avg_rating wrong';
  assert (select rating_count from public.album_stats where album_id = 'alb') = 2, 'rating_count wrong';
end $$;

-- Deleting an entry must take its likes and comments with it.
do $$
declare e uuid := (select id from public.entries where body is not null);
begin
  delete from public.entries where id = e;
  assert (select count(*) from public.likes    where entry_id = e) = 0, 'likes not cascaded';
  assert (select count(*) from public.comments where entry_id = e) = 0, 'comments not cascaded';
end $$;


-- A long address still gets a username inside the 24-character limit.
insert into auth.users (email) values ('a.very.long.address.for.one.person@example.com');
do $$ begin
  assert (select max(char_length(username)) from public.profiles) <= 24, 'username too long';
end $$;

-- A picture can only be stored under your own id.
do $$
declare
  me uuid := (select id from public.profiles order by username limit 1);
  other uuid := (select id from public.profiles order by username desc limit 1);
begin
  perform set_config('request.jwt.claim.sub', me::text, true);
  set local role authenticated;
  insert into storage.objects (bucket_id, name) values ('avatars', me || '/avatar');
  begin
    insert into storage.objects (bucket_id, name) values ('avatars', other || '/avatar');
    raise exception 'stored a picture for somebody else';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects (bucket_id, name) values ('avatars', me || '/something-else');
    raise exception 'stored a second file';
  exception when insufficient_privilege then null; end;
  reset role;
end $$;

select 'ALL SCHEMA CHECKS PASSED' as result;
