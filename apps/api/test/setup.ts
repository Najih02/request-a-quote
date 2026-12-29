import { ensureDatabase, migrate, TEST_DATABASE_URL } from "../../../scripts/db.mjs";

// Tests use real PostgreSQL, in a database of their own.
export default async function setup() {
  const stop = await ensureDatabase(TEST_DATABASE_URL);
  migrate(TEST_DATABASE_URL);
  return stop;
}
