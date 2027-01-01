import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const landingDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const appDir = resolve(landingDir, "..");
const distDir = join(appDir, "dist");
const sourceDir = join(landingDir, "src");

const BANNED_PHRASES = [
  "Shared Funds",
  "Smart Reminders",
  "Share Everywhere",
  "Collaborative Funding",
  "fund your events",
  "manage funds",
  "real-time",
  "Fondos compartidos",
  "Recordatorios inteligentes",
  "Comparte en todas partes",
  "Financiamiento colaborativo",
  "financia tus eventos",
  "gestiona fondos",
  "tiempo real",
];
const LEGAL_ROUTES = ["/privacy", "/terms", "/account-deletion"];
const SUPPORT_EMAIL = "alvarezbasilio97@gmail.com";
const EXPECTED_STORE_URL = (process.env.EXPECT_PLAY_STORE_URL ?? "").trim();
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".apk": "application/vnd.android.package-archive",
};

function fail(message) {
  throw new Error(message);
}

function walkFiles(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const full = join(root, entry.name);
    return entry.isDirectory() ? walkFiles(full) : [full];
  });
}

function readAll(files) {
  return files.map((file) => readFileSync(file, "utf8")).join("\n");
}

function assertNoBannedPhrases(files, label) {
  const text = readAll(files).toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (text.includes(phrase.toLowerCase())) {
      fail(`${label} contains banned phrase: ${phrase}`);
    }
  }
}

function landingBundleFiles() {
  const assetsDir = join(distDir, "landing", "assets");
  const assets = walkFiles(assetsDir).filter((file) =>
    [".js", ".css"].includes(extname(file)),
  );
  if (assets.length === 0)
    fail("missing landing bundle in dist/landing/assets");
  return [join(distDir, "index.html"), ...assets];
}

function resolveRequestFile(urlPath) {
  if (urlPath === "/app" || urlPath.startsWith("/app/")) {
    return join(distDir, "app", "index.html");
  }
  const candidate = join(distDir, decodeURIComponent(urlPath));
  if (
    (candidate === distDir || candidate.startsWith(`${distDir}${sep}`)) &&
    existsSync(candidate) &&
    statSync(candidate).isFile()
  ) {
    return candidate;
  }
  return join(distDir, "index.html");
}

async function requestRoute(baseUrl, route) {
  const response = await fetch(`${baseUrl}${route}`);
  return { status: response.status, body: await response.text() };
}

function assertDist(landingIndex, bundleText) {
  if (!/\/landing\/assets\/[^"']+\.js/.test(landingIndex)) {
    fail("dist/index.html does not reference /landing/assets/*.js");
  }
  if (!/\/landing\/assets\/[^"']+\.css/.test(landingIndex)) {
    fail("dist/index.html does not reference /landing/assets/*.css");
  }
  if (/(src|href)="\/assets\//.test(landingIndex)) {
    fail("dist/index.html has a tag pointing to /assets/");
  }
  for (const route of LEGAL_ROUTES) {
    if (!bundleText.includes(route))
      fail(`landing bundle is missing route ${route}`);
  }
  if (!bundleText.includes(SUPPORT_EMAIL) || !bundleText.includes("mailto:")) {
    fail("landing bundle is missing the support mailto link");
  }
  if (EXPECTED_STORE_URL) {
    if (!bundleText.includes(EXPECTED_STORE_URL)) {
      fail("landing bundle is missing the expected Play Store URL");
    }
    if (
      !bundleText.includes("noopener noreferrer") ||
      !bundleText.includes("_blank")
    ) {
      fail(
        "Play Store anchor is missing target=_blank or rel=noopener noreferrer",
      );
    }
  } else if (bundleText.includes("play.google.com")) {
    fail(
      "landing bundle has a Play Store link while VITE_PLAY_STORE_URL is unset",
    );
  }
}

async function assertStaticServe(landingIndex) {
  const server = createServer((req, res) => {
    const urlPath = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    const file = resolveRequestFile(urlPath);
    if (!existsSync(file)) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    const type = CONTENT_TYPES[extname(file)] ?? "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(readFileSync(file));
  });
  await new Promise((resolveListen) =>
    server.listen(0, "127.0.0.1", resolveListen),
  );
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    for (const route of [...LEGAL_ROUTES, "/", "/unknown-route"]) {
      const { status, body } = await requestRoute(baseUrl, route);
      if (status !== 200 || body !== landingIndex) {
        fail(`single-page serve did not return the landing index for ${route}`);
      }
    }
    const app = await requestRoute(baseUrl, "/app");
    if (app.status !== 200 || !app.body.includes("/_expo/static/js/web/")) {
      fail("single-page serve did not return the Expo export for /app");
    }
  } finally {
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

async function main() {
  if (!existsSync(join(distDir, "index.html"))) {
    fail("run npm run build:combined from apps/ui before this check");
  }
  const sourceFiles = [...walkFiles(sourceDir), join(landingDir, "index.html")];
  assertNoBannedPhrases(sourceFiles, "landing sources");

  const bundleFiles = landingBundleFiles();
  assertNoBannedPhrases(bundleFiles, "built landing bundle");

  const landingIndex = readFileSync(join(distDir, "index.html"), "utf8");
  const bundleText = readAll(bundleFiles);
  assertDist(landingIndex, bundleText);
  await assertStaticServe(landingIndex);

  if (!existsSync(join(distDir, "app", "index.html"))) {
    fail("missing dist/app/index.html");
  }
  process.stdout.write("verify-landing: ok\n");
}

main().catch((error) => {
  process.stderr.write(
    `verify-landing: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
