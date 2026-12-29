import { execFileSync, execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { connect } from "node:net";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";

const root = join(import.meta.dirname, "..");
const envFile = join(root, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Local-only bundled PostgreSQL. Set the two variables in .env to use your own server instead.
const PORT = 54329;
const bundled = (name) => `postgresql://postgres:postgres@127.0.0.1:${PORT}/${name}`;

export const DATABASE_URL = process.env.DATABASE_URL || bundled("quotes");
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || bundled("quotes_test");

const isListening = () =>
  new Promise((resolve) => {
    const socket = connect(PORT, "127.0.0.1");
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });

/** Starts the bundled server if `url` points to it and it is not running. Returns a stop function. */
export async function ensureDatabase(url) {
  const name = new URL(url).pathname.slice(1);
  if (url !== bundled(name)) return async () => {};

  const dir = join(root, ".data", "postgres");
  const pg = new EmbeddedPostgres({
    databaseDir: dir,
    user: "postgres",
    password: "postgres",
    port: PORT,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-c", "listen_addresses=127.0.0.1"],
    onLog: () => {},
    onError: (message) => message && process.env.DEBUG_DB && console.error(String(message)),
  });

  const alreadyRunning = await isListening();
  if (!alreadyRunning) {
    if (!existsSync(join(dir, "PG_VERSION"))) await pg.initialise();
    await pg.start();
  }

  const client = pg.getPgClient();
  await client.connect();
  const found = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
  if (found.rowCount === 0) await client.query(`CREATE DATABASE ${client.escapeIdentifier(name)}`);
  await client.end();

  return async () => {
    if (alreadyRunning) return;
    if (process.platform !== "win32") return pg.stop();
    // On Windows pg.stop() force-kills the server, which can leave a child process holding the port.
    const { pg_ctl } = await import("@embedded-postgres/windows-x64");
    execFileSync(pg_ctl, ["stop", "-D", dir, "-m", "fast", "-w"], { stdio: "ignore" });
    pg.process = undefined; // already stopped, so its exit hook has nothing to do
  };
}

export function run(command, url) {
  execSync(`npm run ${command} -w api --silent`, {
    cwd: root,
    // Clear the direct URL so a local run can never migrate a hosted database.
    env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: "" },
    stdio: ["ignore", process.env.DEBUG_DB ? "inherit" : "ignore", "inherit"],
  });
}

export const migrate = (url) => run("migrate", url);
