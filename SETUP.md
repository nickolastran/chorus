# Chorus — setup

Discover works with just the Spotify keys. Accounts, reviews, follows, feeds
and profile pictures need the Supabase steps below.

---

## 1. Create the database tables (required)

Everything social is blocked on this. It takes about a minute.

1. Open your project: **https://supabase.com/dashboard/project/bmsmtafycrkfgmtcziht**
2. Left sidebar → **SQL Editor** → **New query**
3. Open `supabase/migrations/0001_chorus_social.sql` in this repo, copy the
   **entire** file, paste it into the editor
4. Click **Run** (or Ctrl+Enter)
5. Do the same with `supabase/migrations/0002_avatars.sql`, which adds storage
   for profile pictures

Supabase warns about "destructive operations" because the scripts replace
their own access rules. They never drop a table or delete a row.

You should see `Success. No rows returned`. Some `NOTICE: ... does not exist,
skipping` lines are expected — the script drops old policies before recreating
them, and on a fresh database there is nothing to drop.

**Verify it worked.** Sidebar → **Table Editor**. You should now see six
tables: `profiles`, `entries`, `comments`, `likes`, `follows`, `top_albums`.

The script is safe to run twice — every statement is `if not exists` or
`drop ... if exists` first.

### What each table is for

| Table | Holds |
|---|---|
| `profiles` | username, display name, bio, avatar — one row per account |
| `entries` | a logged listen: album + optional rating + optional review |
| `comments` | replies on an entry |
| `likes` | who liked which entry |
| `follows` | who follows whom |
| `top_albums` | the curated Top 5 on a profile |

`entries` is one table on purpose. A log, a rating, and a full review are the
same row with more fields filled in — that's how Letterboxd models it, and it
means the diary and the review list never drift apart.

There are also two views, `entry_details` and `album_stats`, which pre-join the
author and pre-count likes/comments/averages so feeds are a single query.

---

## 2. Make sure signup gives you a profile

The migration installs a trigger that creates a `profiles` row automatically
whenever someone signs up, and it backfills anyone who registered *before* you
ran it. So after step 1:

- Existing accounts already have profiles
- New signups get one automatically

New accounts go to **/welcome** to add a photo, a name and a username. Anyone
who skips it gets a username made from their email (`nick@…` → `nick8f2c`), and
can change it at **/settings** — that also changes the profile URL.

---

## 3. Check email confirmation (recommended)

If signup seems to hang or login fails right after registering, email
confirmation is on and you never clicked the link.

**Dashboard → Authentication → Sign In / Providers → User Signups**

- Leave **Confirm email** ON for production
- Turn it OFF while developing, so test accounts work instantly

---

## 4. Events (optional)

`/events` says listings are switched off until you add a key.

1. Make a free account at **https://serpapi.com/users/sign_up?plan=free**
2. Copy your key from **https://serpapi.com/manage-api-key**
3. Add it to `.env.local`:
   ```
   SERPAPI_KEY=your_key_here
   ```
4. Restart the dev server — env vars are only read at boot

The free plan is 250 searches a month. Each city or artist is looked up at most
once a day per tab (concerts, festivals, raves), however many people ask.

---

## Verifying the whole thing works

After step 1, with `npm run dev` running:

1. Sign up or log in
2. Search an album in the header → open it
3. Give it stars, write a review, **Save review**
4. Visit **/feed** — your entry should be there
5. Click through to the review page — like it, comment on it, copy the
   share link and open it in a private window (it should render logged out)
6. Visit **/settings** — set a bio and pick your Top 5

If a section is empty but the page renders, the query returned nothing rather
than failing — that's the intended fallback. If the whole page 500s, check the
terminal.

---

## Useful commands

```bash
npm run dev          # develop
npm run build        # production build
npm run test:schema  # apply the migrations to a throwaway Postgres and
                     # assert its constraints (needs local postgres 15)
```

---

## Where the music data comes from

Spotify's Nov 2024 API deprecation removed app-token access to editorial
playlists (Global Top 50, New Music Friday), `browse/featured-playlists`,
and `recommendations`. `browse/new-releases` still responds but is frozen on
an April 2024 snapshot.

So Discover is built from `search` + `albums?ids=` instead:

- **New releases** — releases from the last 90 days, ranked by popularity.
  Not two weeks: Spotify's popularity score takes time to accrue, so a
  fortnight-wide window is 90% albums with a score of 0, which is why the row
  used to be full of artists nobody recognised.
- **Genre filter** — `genre:` is an artist attribute. Spotify honours it on
  *track* search but returns zero albums for every genre, so a genre's albums
  are reached through its tracks. Only certain tokens work: `hip hop` does,
  `hip-hop` / `rap` / `k-pop` / `alternative` all silently return nothing.
- **Market** — everything is pinned to `US`.
