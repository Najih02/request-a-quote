import { mkdir, rm, writeFile } from "node:fs/promises";
import { build } from "esbuild";

// Bundles the API into one file in Vercel's Build Output format:
// https://vercel.com/docs/build-output-api
const output = `${import.meta.dirname}/.vercel/output`;
const fn = `${output}/functions/index.func`;

await rm(output, { recursive: true, force: true });
await mkdir(fn, { recursive: true });

await build({
  entryPoints: [`${import.meta.dirname}/src/vercel.ts`],
  outfile: `${fn}/index.mjs`,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  external: ["pg-native"], // optional, not used
  // Express is CommonJS and needs `require` inside an ES module.
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
});

const json = (path, value) => writeFile(path, JSON.stringify(value, null, 2));
await json(`${fn}/.vc-config.json`, {
  runtime: "nodejs24.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
  shouldAddHelpers: false,
  regions: ["sin1"],
});
await json(`${output}/config.json`, { version: 3, routes: [{ src: "/.*", dest: "/index" }] });
console.log("API bundled for Vercel.");
