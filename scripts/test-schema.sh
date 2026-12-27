#!/usr/bin/env bash
# Applies the migrations to a throwaway Postgres and runs the behavioural
# checks. Needs a local postgres 15 binary; touches nothing in Supabase.
set -euo pipefail

PGBIN=${PGBIN:-/usr/lib/postgresql/15/bin}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WORK=$(mktemp -d)
trap '"$PGBIN/pg_ctl" -D "$WORK/pg" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT

"$PGBIN/initdb" -D "$WORK/pg" -U postgres >/dev/null
"$PGBIN/pg_ctl" -D "$WORK/pg" -o "-p 55432 -k $WORK -c listen_addresses=''" -l "$WORK/pg.log" start >/dev/null
for _ in $(seq 15); do "$PGBIN/pg_isready" -h "$WORK" -p 55432 >/dev/null 2>&1 && break; sleep 1; done

psql() { "$PGBIN/psql" -h "$WORK" -p 55432 -U postgres -v ON_ERROR_STOP=1 -X -q "$@"; }

# Stand in for the pieces of Supabase the migration references.
psql -c "
create schema if not exists auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create or replace function auth.uid() returns uuid language sql stable as \$\$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$\$;
create role authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, unique (bucket_id, name));
alter table storage.objects enable row level security;
grant usage on schema storage, auth to authenticated;
grant all on storage.objects to authenticated;
" >/dev/null

# Twice, because the setup guide says that is safe.
for _ in 1 2; do
  for migration in "$ROOT"/supabase/migrations/*.sql; do
    psql -f "$migration" >/dev/null 2>"$WORK/err" || { cat "$WORK/err"; exit 1; }
  done
done
psql -t -A -f "$ROOT/supabase/tests/schema_test.sql"
