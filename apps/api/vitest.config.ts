import { defineConfig } from "vitest/config";
import { TEST_DATABASE_URL } from "../../scripts/db.mjs";

export default defineConfig({
  test: {
    globalSetup: "./test/setup.ts",
    env: { DATABASE_URL: TEST_DATABASE_URL },
    testTimeout: 15_000,
  },
});
