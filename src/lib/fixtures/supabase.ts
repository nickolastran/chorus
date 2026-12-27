import type { cookies } from "next/headers";
import * as seed from "./data";
import { FIXTURE_FAIL_COOKIE, FIXTURE_ME, FIXTURE_USER_COOKIE } from "./flag";

// An in-memory stand-in for the slice of supabase-js that queries.ts,
// actions.ts and session.ts use. Faking the client rather than the queries
// means the real queries and the real validation run against the fixtures.

type Row = Record<string, unknown>;
type Tables = Record<string, Row[]>;

// Pages, actions and route handlers are separate module graphs in dev, so the
// data lives on globalThis or a like in one would be invisible to the others.
const store = globalThis as typeof globalThis & { __chorusFixtures?: Tables };
const db = (store.__chorusFixtures ??= structuredClone({
  profiles: seed.profiles,
  entries: seed.entries,
  comments: seed.comments,
  likes: seed.likes,
  follows: seed.follows,
  top_albums: seed.top_albums,
}) as unknown as Tables);

const author = (id: unknown) => {
  const p = db.profiles.find((x) => x.id === id);
  return {
    username: p?.username,
    display_name: p?.display_name ?? null,
    avatar_url: p?.avatar_url ?? null,
  };
};

/** Mirrors the two views in the migration. */
function rows(table: string): Row[] {
  if (table === "entry_details") {
    return db.entries.map((e) => ({
      ...e,
      ...author(e.user_id),
      like_count: db.likes.filter((l) => l.entry_id === e.id).length,
      comment_count: db.comments.filter((c) => c.entry_id === e.id).length,
    }));
  }
  if (table === "album_stats") {
    return [...new Set(db.entries.map((e) => e.album_id))].map((album_id) => {
      const all = db.entries.filter((e) => e.album_id === album_id);
      const rated = all.filter((e) => e.rating != null);
      const sum = rated.reduce((n, e) => n + Number(e.rating), 0);
      return {
        album_id,
        entry_count: all.length,
        rating_count: rated.length,
        avg_rating: rated.length
          ? Math.round((sum / rated.length) * 100) / 100
          : null,
      };
    });
  }
  if (table === "comments")
    return db.comments.map((c) => ({ ...c, profiles: author(c.user_id) }));
  return db[table];
}

type WriteError = { message: string; code?: string };

class Query implements PromiseLike<{
  data: unknown;
  count: number | null;
  error: WriteError | null;
}> {
  private tests: ((r: Row) => boolean)[] = [];
  private sort: [string, boolean] | null = null;
  private max = Infinity;
  private single = false;
  private head = false;
  private write: (() => void | WriteError) | null = null;

  constructor(
    private table: string,
    private failing: boolean,
  ) {}

  select(_columns?: string, options?: { count?: string; head?: boolean }) {
    this.head = Boolean(options?.head);
    return this;
  }
  eq(key: string, value: unknown) {
    this.tests.push((r) => r[key] === value);
    return this;
  }
  not(key: string, _operator: string, value: unknown) {
    this.tests.push((r) => r[key] !== value);
    return this;
  }
  in(key: string, values: unknown[]) {
    this.tests.push((r) => values.includes(r[key]));
    return this;
  }
  /** Only `a.ilike.%x%,b.ilike.%x%`, which is all the app sends. */
  or(filter: string) {
    const parts = filter
      .split(",")
      .map((p) => p.match(/^(\w+)\.ilike\.%(.*)%$/)!);
    this.tests.push((r) =>
      parts.some(([, key, text]) =>
        String(r[key] ?? "")
          .toLowerCase()
          .includes(text.toLowerCase()),
      ),
    );
    return this;
  }
  order(key: string, options?: { ascending?: boolean }) {
    this.sort = [key, options?.ascending ?? true];
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  maybeSingle() {
    this.single = true;
    return this;
  }

  insert(row: Row) {
    this.write = () =>
      void db[this.table].push({
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...row,
      });
    return this;
  }
  upsert(row: Row, { onConflict }: { onConflict: string }) {
    const keys = onConflict.split(",");
    this.write = () => {
      const existing = db[this.table].find((r) =>
        keys.every((k) => r[k] === row[k]),
      );
      if (existing) Object.assign(existing, row);
      else
        db[this.table].push({
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          ...row,
        });
    };
    return this;
  }
  update(patch: Row) {
    this.write = () => {
      // The one unique column an update can collide on.
      const taken = db[this.table].some(
        (r) =>
          patch.username && r.username === patch.username && !this.matches(r),
      );
      if (taken) return { code: "23505", message: "duplicate key value" };
      db[this.table]
        .filter((r) => this.matches(r))
        .forEach((r) => Object.assign(r, patch));
    };
    return this;
  }
  delete() {
    this.write = () => {
      db[this.table] = db[this.table].filter((r) => !this.matches(r));
    };
    return this;
  }

  private matches = (r: Row) => this.tests.every((t) => t(r));

  private run() {
    if (this.write) {
      if (this.failing)
        return {
          data: null,
          count: null,
          error: { message: "Fixture failure: the write was refused." },
        };
      return { data: null, count: null, error: this.write() ?? null };
    }
    let found = rows(this.table).filter(this.matches);
    const count = found.length;
    if (this.sort) {
      const [key, up] = this.sort;
      found = [...found].sort(
        (a, b) => (String(a[key]) < String(b[key]) ? -1 : 1) * (up ? 1 : -1),
      );
    }
    found = found.slice(0, this.max);
    // Cloned, so a page can't mutate the store by accident.
    const data = this.head
      ? null
      : structuredClone(this.single ? (found[0] ?? null) : found);
    return { data, count, error: null };
  }

  then<A, B>(
    ok?: ((v: ReturnType<Query["run"]>) => A | PromiseLike<A>) | null,
    bad?: ((e: unknown) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    return new Promise<ReturnType<Query["run"]>>((resolve) =>
      resolve(this.run()),
    ).then(ok, bad);
  }
}

const pictures = new Map<string, string>();

export function fixtureClient(jar: Awaited<ReturnType<typeof cookies>>) {
  const id = jar.get(FIXTURE_USER_COOKIE)?.value;
  const user = db.profiles.some((p) => p.id === id) ? { id: id! } : null;
  const failing = jar.get(FIXTURE_FAIL_COOKIE)?.value === "1";
  return {
    from: (table: string) => new Query(table, failing),
    storage: {
      from: () => ({
        upload: async (path: string, file: File) => {
          if (failing) return { error: { message: "Fixture failure" } };
          const data = Buffer.from(await file.arrayBuffer()).toString("base64");
          // The "#" swallows the "?v=" the app adds to beat caches.
          pictures.set(path, `data:${file.type};base64,${data}#`);
          return { error: null };
        },
        remove: async (paths: string[]) => {
          paths.forEach((path) => pictures.delete(path));
          return { error: null };
        },
        getPublicUrl: (path: string) => ({
          data: { publicUrl: pictures.get(path) ?? "" },
        }),
      }),
    },
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      signOut: async () => {
        jar.delete(FIXTURE_USER_COOKIE);
        return { error: null };
      },
      exchangeCodeForSession: async () => {
        jar.set(FIXTURE_USER_COOKIE, FIXTURE_ME, { path: "/" });
        return { error: null };
      },
    },
  };
}
