// Applies every migration twice to the database in DATABASE_URL, then checks
// row level security as the public role. Needs a throwaway Postgres database.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

const TABLES = [
  "sources", "clusters", "items", "stories", "facts", "story_checks", "editions",
  "topics", "story_topics", "tools", "prices", "glossary", "corrections",
  "jobs", "runs", "costs", "settings", "subscribers",
];
// Tables the public may read, and how many of the seeded rows it should see.
const PUBLIC_ROWS: Record<string, number> = {
  stories: 1, facts: 1, corrections: 1, editions: 1, topics: 1,
  story_topics: 1, tools: 1, prices: 1, glossary: 1,
};

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Point it at a throwaway Postgres database.");
    process.exit(2);
  }
  const db = new Client({ connectionString: url });
  await db.connect();

  // Supabase provides these roles. A plain Postgres needs them created.
  for (const role of ["anon", "authenticated"]) {
    await db.query(
      `do $$ begin if not exists (select 1 from pg_roles where rolname = '${role}') then create role ${role} nologin; end if; end $$`,
    );
  }

  const dir = join(process.cwd(), "supabase", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const pass of [1, 2]) {
    for (const file of files) {
      try {
        await db.query(readFileSync(join(dir, file), "utf8"));
        check(`migration ${file} applies, pass ${pass}`, true);
      } catch (error) {
        check(`migration ${file} applies, pass ${pass}`, false, String(error));
      }
    }
  }

  // Supabase grants the public roles broad table privileges and relies on row
  // level security. Mirror that, so the test proves the policies do the work.
  await db.query("grant usage on schema public to anon, authenticated");
  await db.query("grant select on all tables in schema public to anon, authenticated");

  const existing = await db.query(
    "select tablename, rowsecurity from pg_tables where schemaname = 'public'",
  );
  for (const table of TABLES) {
    const row = existing.rows.find((r) => r.tablename === table);
    check(`table ${table} exists`, Boolean(row));
    check(`table ${table} has row level security`, row?.rowsecurity === true);
  }
  const extra = existing.rows.filter((r) => !TABLES.includes(r.tablename));
  check("no table is missing from the test list", extra.length === 0, extra.map((r) => r.tablename).join(","));

  const settings = await db.query("select key, value from settings order by key");
  check(
    "settings seeded once, in review mode",
    settings.rowCount === 2 &&
      settings.rows.some((r) => r.key === "publish_mode" && r.value === "review"),
  );

  // Seed one published and one unpublished row of everything.
  await db.query("begin");
  const src = await db.query("insert into sources (name, tier) values ('Test source', 1) returning id");
  const sourceId = src.rows[0].id;
  await db.query("insert into items (source_id, headline, url, fingerprint) values ($1, 'h', 'https://example.com/a', 'fp-test')", [sourceId]);
  const story = (status: string, slug: string) =>
    db.query(
      "insert into stories (slug, category, headline, short_version, what_changed, does_it_matter, what_to_do, status) values ($1, 'tech', 'Headline', 's', 'w', 'd', 'a', $2) returning id",
      [slug, status],
    );
  const pub = (await story("published", "pub")).rows[0].id;
  const draft = (await story("draft", "draft")).rows[0].id;
  await story("held", "held");
  for (const id of [pub, draft]) {
    await db.query("insert into facts (story_id, statement, source_url, supporting_words) values ($1, 'f', 'https://example.com', 'w')", [id]);
    await db.query("insert into corrections (story_id, note) values ($1, 'n')", [id]);
    await db.query("insert into story_checks (story_id, story_version, check_name, passed) values ($1, 1, 'c', true)", [id]);
  }
  await db.query("insert into editions (edition_date, title, status) values ('2026-01-01', 't', 'published'), ('2026-01-02', 't', 'draft')");
  const topics = await db.query("insert into topics (slug, name, published) values ('on', 'On', true), ('off', 'Off', false) returning id");
  await db.query("insert into story_topics (story_id, topic_id) values ($1, $2), ($3, $2)", [pub, topics.rows[0].id, draft]);
  await db.query("insert into tools (slug, name, what_it_does, url, published) values ('on', 'On', 'x', 'https://example.com', true), ('off', 'Off', 'x', 'https://example.com', false)");
  await db.query("insert into prices (vendor, plan, unit, amount_usd, source_url, effective_from, published) values ('v', 'p', 'u', 1, 'https://example.com', '2026-01-01', true), ('v', 'p2', 'u', 1, 'https://example.com', '2026-01-01', false)");
  await db.query("insert into glossary (slug, term, definition, published) values ('on', 'On', 'd', true), ('off', 'Off', 'd', false)");
  await db.query("insert into jobs (kind) values ('test')");
  await db.query("insert into runs (job_name, status) values ('test', 'done')");
  await db.query("insert into costs (step, model) values ('test', 'test')");
  await db.query("insert into clusters default values");
  await db.query("insert into subscribers (email) values ('reader@example.com')");

  // A sample row can never be indexable.
  await db.query("savepoint sample");
  let refused = false;
  try {
    await db.query("insert into stories (slug, category, headline, short_version, what_changed, does_it_matter, what_to_do, is_sample, noindex) values ('bad-sample', 'tech', 'h', 's', 'w', 'd', 'a', true, false)");
  } catch {
    refused = true;
  }
  await db.query("rollback to savepoint sample");
  check("a sample story that is indexable is refused", refused);

  const found = await db.query("select count(*)::int as n from stories where search @@ websearch_to_tsquery('english', 'headline')");
  check("full text search finds stories by headline", found.rows[0].n === 3, `found ${found.rows[0].n}`);
  const missed = await db.query("select count(*)::int as n from stories where search @@ websearch_to_tsquery('english', 'zebra')");
  check("full text search returns nothing for a word no story has", missed.rows[0].n === 0);

  for (const role of ["anon", "authenticated"]) {
    await db.query(`set local role ${role}`);
    for (const table of TABLES) {
      const expected = PUBLIC_ROWS[table] ?? 0;
      const seen = await db.query(`select count(*)::int as n from ${table}`);
      check(`${role} sees ${expected} row(s) in ${table}`, seen.rows[0].n === expected, `saw ${seen.rows[0].n}`);
    }
    for (const sql of [
      "insert into settings (key, value) values ('x', 'true')",
      "update settings set value = '\"auto\"' where key = 'publish_mode'",
      "update stories set status = 'published'",
      "delete from stories",
      "insert into subscribers (email) values ('x@example.com')",
      "insert into stories (slug, category, headline, short_version, what_changed, does_it_matter, what_to_do, status) values ('evil', 'tech', 'h', 's', 'w', 'd', 'a', 'published')",
    ]) {
      await db.query("savepoint attempt");
      let denied = false;
      try {
        await db.query(sql);
      } catch {
        denied = true;
      }
      await db.query("rollback to savepoint attempt");
      check(`${role} cannot run: ${sql.slice(0, 40)}`, denied);
    }
    await db.query("savepoint health");
    let seen = -1;
    try {
      seen = (await db.query("select count(*)::int as n from source_health")).rows[0].n;
    } catch {
      seen = 0;
    }
    await db.query("rollback to savepoint health");
    check(`${role} sees no rows in source_health`, seen === 0, `saw ${seen}`);
    await db.query("savepoint grouping");
    let blocked = false;
    try {
      await db.query("select assign_clusters('[]'::jsonb)");
    } catch {
      blocked = true;
    }
    await db.query("rollback to savepoint grouping");
    check(`${role} cannot run assign_clusters`, blocked);
    for (const call of ["cost_since(now())", "skip_stale_clusters(now())"]) {
      await db.query("savepoint newsroom");
      let refused = false;
      try {
        await db.query(`select ${call}`);
      } catch {
        refused = true;
      }
      await db.query("rollback to savepoint newsroom");
      check(`${role} cannot run ${call.split("(")[0]}`, refused);
    }
    await db.query("reset role");
  }

  // Grouping: items join groups in one step, and a second run changes nothing.
  const feed = await db.query("insert into sources (name, feed_url, tier, kind, status) values ('Group test', 'https://group.example/feed', 1, 'official', 'active') returning id");
  const made = await db.query(
    "insert into items (source_id, headline, url, fingerprint) values ($1, 'One', 'https://group.example/1', 'gt1'), ($1, 'Two', 'https://group.example/2', 'gt2') returning id",
    [feed.rows[0].id],
  );
  const [one, two] = made.rows.map((r) => r.id);
  const g1 = "00000000-0000-4000-8000-000000000001";
  const g2 = "00000000-0000-4000-8000-000000000002";
  const pairs = JSON.stringify([{ item_id: one, cluster_id: g1 }, { item_id: two, cluster_id: g1 }]);
  const first = await db.query("select assign_clusters($1::jsonb) as n", [pairs]);
  check("assign_clusters groups two items", first.rows[0].n === 2, `changed ${first.rows[0].n}`);
  const second = await db.query("select assign_clusters($1::jsonb) as n", [JSON.stringify([{ item_id: one, cluster_id: g2 }])]);
  const kept = await db.query("select cluster_id from items where id = $1", [one]);
  const stray = await db.query("select count(*)::int as n from clusters where id = $1", [g2]);
  check("assign_clusters leaves a grouped item alone", second.rows[0].n === 0 && kept.rows[0].cluster_id === g1);
  check("assign_clusters removes a group left with no items", stray.rows[0].n === 0);
  const health = await db.query("select items_day, items_week from source_health where id = $1", [feed.rows[0].id]);
  check("source_health counts a source's items", Number(health.rows[0].items_day) === 2 && Number(health.rows[0].items_week) === 2);

  // Newsroom: old groups close without a model, and the cost total adds up.
  const oldGroup = "00000000-0000-4000-8000-000000000003";
  await db.query("insert into clusters (id) values ($1)", [oldGroup]);
  await db.query("insert into items (source_id, headline, url, fingerprint, cluster_id, published_at) values ($1, 'Old', 'https://group.example/3', 'gt3', $2, now() - interval '9 days')", [feed.rows[0].id, oldGroup]);
  const closed = await db.query("select skip_stale_clusters(now() - interval '2 days') as n");
  const states = await db.query("select id, status from clusters where id = any($1)", [[g1, oldGroup]]);
  const stateOf = (id: string) => states.rows.find((r) => r.id === id)?.status;
  check("skip_stale_clusters closes only groups with nothing recent", closed.rows[0].n >= 1 && stateOf(oldGroup) === "skipped" && stateOf(g1) === "new", `closed ${closed.rows[0].n}`);
  await db.query("insert into costs (step, model, input_tokens, output_tokens, usd) values ('draft', 'test-model', 1000, 100, 0.25), ('check', 'test-model', 1000, 100, 0.5)");
  const total = await db.query("select cost_since(now() - interval '1 hour') as usd");
  const steps = await db.query("select step, calls from cost_by_step(now() - interval '1 hour') where model = 'test-model' order by step");
  check("cost_since adds up recent spending", Number(total.rows[0].usd) === 0.75, `got ${total.rows[0].usd}`);
  check("cost_by_step lists each step", steps.rows.length === 2 && steps.rows[0].step === "check" && Number(steps.rows[0].calls) === 1);
  await db.query("rollback");
  await db.end();

  console.log(failures === 0 ? "\nAll database checks passed." : `\n${failures} database check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
