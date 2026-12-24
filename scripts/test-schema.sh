#!/usr/bin/env bash
# Applies the migration to a throwaway Postgres and runs the behavioural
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
" >/dev/null

psql -f "$ROOT/supabase/migrations/0001_chorus_social.sql" >/dev/null 2>&1
psql -t -A -f "$ROOT/supabase/tests/schema_test.sql"
