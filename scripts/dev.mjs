import { spawn } from "node:child_process";
import { DATABASE_URL, ensureDatabase, migrate, run } from "./db.mjs";

console.log("Starting PostgreSQL…");
const stopDatabase = await ensureDatabase(DATABASE_URL);
migrate(DATABASE_URL);
run("seed", DATABASE_URL);

const env = { ...process.env, DATABASE_URL };
delete env.PORT; // each app uses its own port
const children = ["api", "web"].map((name) =>
  spawn(`npm run dev -w ${name} --silent`, {
    env,
    stdio: ["ignore", "inherit", "inherit"], // next dev hangs on an inherited stdin
    shell: true,
  }),
);

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  await stopDatabase();
  process.exit(code);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
for (const child of children) child.on("exit", (code) => stop(code ?? 0));
