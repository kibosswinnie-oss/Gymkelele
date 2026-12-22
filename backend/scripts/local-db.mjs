/**
 * Development-only helper: starts a local PostgreSQL server for testing.
 *
 * Use this when no Postgres is installed. On a normal machine, point
 * DATABASE_URL at your own Postgres instead. Data lives in backend/.pgdata.
 *
 *   node scripts/local-db.mjs
 */
import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";

const port = Number(process.env.LOCAL_PG_PORT ?? 5433);
const databaseDir = path.resolve(".pgdata");

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "postgres",
  password: "postgres",
  port,
  persistent: true,
});

await pg.initialise().catch(() => {
  // Already initialised on a previous run.
});
await pg.start();
await pg.createDatabase("gymflow").catch(() => {
  // Already exists.
});

console.log(`[local-db] postgres ready on port ${port}, database "gymflow"`);
console.log("[local-db] DATABASE_URL=postgresql://postgres:postgres@localhost:" + port + "/gymflow?schema=public");
console.log("[local-db] press Ctrl+C to stop");

const stop = async () => {
  await pg.stop().catch(() => {});
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
