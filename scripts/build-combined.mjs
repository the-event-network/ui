#!/usr/bin/env node
/**
 * Build the combined deployable site:
 *   /      -> landing (apps/ui/landing, Vite, assets under /landing/assets)
 *   /app   -> Expo web export (apps/ui)
 *
 * CWD-independent: every path is derived from this file's location and every
 * child process runs with cwd = apps/ui.
 */
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(scriptDir, "..");
const landingDir = join(appDir, "landing");
const landingDistDir = join(landingDir, "dist");
const distDir = join(appDir, "dist");

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";
const npxCmd = isWindows ? "npx.cmd" : "npx";

const API_URL_DEFAULT = "https://theeventnetwork.basilioalvarez.com/api";

function fail(message) {
  throw new Error(message);
}

function oneLine(message) {
  return String(message).replace(/\s*\r?\n\s*/g, " ").trim();
}

function run(command, args) {
  const options = { cwd: appDir, stdio: "inherit" };
  let result;
  if (isWindows) {
    // Node refuses to spawn .cmd files without a shell; wrap in cmd.exe so the
    // arguments stay an array and no user input reaches a shell string.
    result = spawnSync(
      process.env.ComSpec || "cmd.exe",
      ["/d", "/s", "/c", [command, ...args].join(" ")],
      options,
    );
  } else {
    result = spawnSync(command, args, options);
  }
  if (result.error) {
    fail(`failed to run ${command}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    fail(`${command} ${args.join(" ")} exited with code ${result.status}`);
  }
}

function walkFiles(root) {
  if (!existsSync(root)) return [];
  const out = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const full = join(root, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function requireFile(relativePath) {
  const full = join(appDir, relativePath);
  if (!existsSync(full)) fail(`missing required file: ${relativePath}`);
  return full;
}

function upsertEnv(values) {
  const envPath = join(appDir, ".env");
  let lines = existsSync(envPath)
    ? readFileSync(envPath, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
    : [];
  const seen = new Set();
  lines = lines.map((line) => {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line);
    if (match && Object.prototype.hasOwnProperty.call(values, match[1])) {
      seen.add(match[1]);
      return `${match[1]}=${values[match[1]]}`;
    }
    return line;
  });
  while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  for (const [key, value] of Object.entries(values)) {
    if (!seen.has(key)) lines.push(`${key}=${value}`);
  }
  writeFileSync(envPath, `${lines.join("\n")}\n`, "utf8");
}

const REDIRECTS = [
  "/api/* https://theeventnetwork.basilioalvarez.com/api/:splat 200",
  "/app /app/index.html 200!",
  "/app/* /app/index.html 200",
  "/* /index.html 200",
].join("\n");

const HEADERS = [
  "/landing/assets/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "/_expo/static/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "/assets/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "/index.html",
  "  Cache-Control: public, max-age=0, must-revalidate",
  "/app/index.html",
  "  Cache-Control: public, max-age=0, must-revalidate",
].join("\n");

function main() {
  // 1. Preflight, before touching dist or installing anything.
  requireFile("landing/index.html");
  requireFile("landing/package.json");
  requireFile("landing/package-lock.json");
  requireFile("landing/vite.config.ts");
  const apkPath = join(landingDir, "public", "apk", "the-event-network.apk");
  if (!existsSync(apkPath)) {
    fail("APK missing at landing/public/apk/the-event-network.apk");
  }
  if (statSync(apkPath).size <= 0) {
    fail("APK is empty at landing/public/apk/the-event-network.apk");
  }

  // 2. Clean only the combined output; landing/dist is Vite's own directory.
  rmSync(distDir, { recursive: true, force: true });
  mkdirSync(distDir, { recursive: true });

  // 3. Landing dependencies.
  const landingModules = join(landingDir, "node_modules");
  if (!existsSync(landingModules) || process.env.CI === "true") {
    run(npmCmd, ["--prefix", "landing", "ci"]);
  }

  // 4. Landing build + relocate the Vite bundle to /landing/assets.
  run(npmCmd, ["--prefix", "landing", "run", "build"]);

  const landingIndex = join(landingDistDir, "index.html");
  if (!existsSync(landingIndex)) {
    fail("landing build is missing landing/dist/index.html");
  }
  const landingAssets = join(landingDistDir, "assets");
  const relocatedAssets = join(landingDistDir, "landing", "assets");
  if (existsSync(relocatedAssets)) {
    rmSync(relocatedAssets, { recursive: true, force: true });
  }
  if (!existsSync(landingAssets)) {
    fail("landing build is missing landing/dist/assets");
  }
  renameSync(landingAssets, relocatedAssets);
  if (existsSync(landingAssets)) {
    fail("landing/dist/assets still exists after relocation");
  }
  const relocatedFiles = walkFiles(relocatedAssets);
  const hasJs = relocatedFiles.some((file) => file.endsWith(".js"));
  const hasCss = relocatedFiles.some((file) => file.endsWith(".css"));
  if (!hasJs || !hasCss) {
    fail("landing/dist/landing/assets has no .js/.css bundle");
  }

  // 5. Env for the Expo export (gitignored; unrelated keys preserved).
  upsertEnv({
    API_URL: process.env.API_URL ?? API_URL_DEFAULT,
    NODE_ENV: "production",
  });

  // 6. Expo web export owns apps/ui/dist.
  run(npxCmd, ["expo", "export", "--platform", "web"]);
  if (!existsSync(join(distDir, "index.html"))) {
    fail("expo export did not emit dist/index.html");
  }
  const expoBundles = walkFiles(join(distDir, "_expo", "static", "js", "web"));
  if (!expoBundles.some((file) => file.endsWith(".js"))) {
    fail("expo export did not emit dist/_expo/static/js/web/*.js");
  }

  // 7. Assemble: app under /app, landing at the root.
  const appOut = join(distDir, "app");
  mkdirSync(appOut, { recursive: true });
  for (const name of ["index.html", "metadata.json"]) {
    const source = join(distDir, name);
    if (existsSync(source)) renameSync(source, join(appOut, name));
  }
  for (const entry of readdirSync(landingDistDir)) {
    cpSync(join(landingDistDir, entry), join(distDir, entry), {
      recursive: true,
      force: true,
    });
  }

  // 8-9. Local routing and cache rules.
  writeFileSync(join(distDir, "_redirects"), `${REDIRECTS}\n`, "utf8");
  writeFileSync(join(distDir, "_headers"), `${HEADERS}\n`, "utf8");

  // 10. Post-checks.
  const rootIndexHtml = readFileSync(join(distDir, "index.html"), "utf8");
  if (!/\/landing\/assets\/[^"']+\.js/.test(rootIndexHtml)) {
    fail("dist/index.html does not reference /landing/assets/*.js");
  }
  if (!/\/landing\/assets\/[^"']+\.css/.test(rootIndexHtml)) {
    fail("dist/index.html does not reference /landing/assets/*.css");
  }
  if (/(src|href)="\/assets\//.test(rootIndexHtml)) {
    fail('dist/index.html has a (src|href)="/assets/ ..." tag');
  }

  const appIndexPath = join(appOut, "index.html");
  if (!existsSync(appIndexPath)) {
    fail("dist/app/index.html is missing");
  }
  const appIndexHtml = readFileSync(appIndexPath, "utf8");
  const bundleMatches = [
    ...appIndexHtml.matchAll(/\/_expo\/static\/js\/web\/[^"'<>]+\.js/g),
  ].map((match) => match[0]);
  if (bundleMatches.length === 0) {
    fail("dist/app/index.html does not reference /_expo/static/js/web/*.js");
  }
  for (const bundle of bundleMatches) {
    if (!existsSync(join(distDir, bundle))) {
      fail(`dist/app/index.html references a missing bundle: ${bundle}`);
    }
  }

  const apkOutput = join(distDir, "apk", "the-event-network.apk");
  if (!existsSync(apkOutput) || statSync(apkOutput).size <= 0) {
    fail("dist/apk/the-event-network.apk is missing or empty");
  }

  if (existsSync(join(distDir, "metadata.json"))) {
    fail("dist/metadata.json was not moved into dist/app/");
  }
}

try {
  main();
} catch (error) {
  const message = oneLine(error instanceof Error ? error.message : error);
  process.stderr.write(`build-combined: ${message}\n`);
  process.exitCode = 1;
}
