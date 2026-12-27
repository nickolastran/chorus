-- Profile pictures, and a fix for long email addresses.
-- Run this once in the Supabase SQL editor, after 0001. Safe to run twice.

-- ---------------------------------------------------------------- pictures
-- Public, because profiles are. The app shrinks a picture before sending it;
-- the limits here are for anyone who goes around the app.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- One file per account, at <user id>/avatar, and only its owner may touch it.
drop policy if exists "own avatar" on storage.objects;
create policy "own avatar" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and name = auth.uid()::text || '/avatar')
  with check (bucket_id = 'avatars' and name = auth.uid()::text || '/avatar');

-- ---------------------------------------------------------------- usernames
-- 0001 first shipped without the cut to 20, so an address with more than 20
-- letters before the @ made a username over the limit and sign-up failed.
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
