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
const DESKTOP_SCALE_PRELUDE = "@media (min-width: 80rem)";
const SCALED_TITLE_CLASSES = [
  ".hero-title",
  ".section-title",
  ".cta-banner-title-lg",
  ".page-hero-title",
  ".feature-title",
  ".feature-row-title",
  ".download-card-title",
];
const FIT_CONTENT_TITLE_CLASSES = [
  ".section-title",
  ".cta-banner-title",
  ".page-hero-title",
  ".feature-title",
  ".feature-row-title",
  ".download-card-title",
];
const WRAPPING_CLASSES = [
  ".legal-paragraph",
  ".legal-list",
  ".footer-copy",
  ".footer-support",
  ".btn",
  ".store-cta-link",
  ".store-cta-pending",
  ".feature-desc",
  ".feature-row-desc",
  ".download-card-desc",
];
const ZERO_MIN_WIDTH_CLASSES = [
  ".hero-text",
  ".hero-visual",
  ".feature-card",
  ".download-card",
  ".feature-row",
];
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

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function ruleBody(css, selector) {
  const match = new RegExp(
    `(?:^|\\n)${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`,
  ).exec(css);
  return match ? match[1] : null;
}

function mediaBlock(css, prelude) {
  const index = css.indexOf(prelude);
  if (index === -1) return null;
  let depth = 0;
  let start = -1;
  for (let i = index; i < css.length; i += 1) {
    if (css[i] === "{") {
      if (depth === 0) start = i + 1;
      depth += 1;
    } else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(start, i);
    }
  }
  return null;
}

function assertScalesOnlyInsideDesktopQuery(css) {
  const stack = [];
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "{") {
      const start =
        Math.max(css.lastIndexOf("}", i - 1), css.lastIndexOf("{", i - 1)) + 1;
      stack.push(css.slice(start, i).trim());
    } else if (ch === "}") {
      stack.pop();
    } else if (/^scale[XY]\(/.test(css.slice(i, i + 8))) {
      const insideDesktop = stack.some((prelude) =>
        /^@media\s*\(\s*min-width:\s*80rem\s*\)$/.test(prelude),
      );
      if (!insideDesktop) {
        const near = css
          .slice(Math.max(0, i - 80), i + 20)
          .replace(/\s+/g, " ");
        fail(
          `CSS scales a title outside the desktop-only media query near: ${near}`,
        );
      }
    }
  }
}

function assertResponsiveCss(css) {
  assertScalesOnlyInsideDesktopQuery(css);

  const legalTitle = ruleBody(css, ".legal-title");
  if (!legalTitle || !/transform:\s*none/.test(legalTitle)) {
    fail(".legal-title must keep transform: none");
  }

  const desktop = mediaBlock(css, DESKTOP_SCALE_PRELUDE);
  if (!desktop) {
    fail(`landing CSS is missing ${DESKTOP_SCALE_PRELUDE}`);
  }
  for (const selector of SCALED_TITLE_CLASSES) {
    if (!desktop.includes(selector)) {
      fail(
        `${DESKTOP_SCALE_PRELUDE} is missing the title scale for ${selector}`,
      );
    }
  }

  for (const selector of FIT_CONTENT_TITLE_CLASSES) {
    const body = ruleBody(css, selector);
    if (!body) fail(`landing CSS is missing the base rule for ${selector}`);
    if (/transform:/.test(body)) {
      fail(
        `${selector} must not transform its text outside ${DESKTOP_SCALE_PRELUDE}`,
      );
    }
    if (!/width:\s*fit-content/.test(body)) {
      fail(`${selector} must shrink-wrap its text with width: fit-content`);
    }
    if (!/max-width:\s*100%/.test(body)) {
      fail(`${selector} must cap its width with max-width: 100%`);
    }
  }

  const heroTitle = ruleBody(css, ".hero-title");
  if (!heroTitle || /transform:/.test(heroTitle)) {
    fail(
      ".hero-title must not transform its text outside the desktop media query",
    );
  }

  const wrappingSelectors = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => /overflow-wrap:\s*anywhere/.test(match[2]))
    .map((match) => match[1])
    .join(" ");
  for (const selector of WRAPPING_CLASSES) {
    if (!wrappingSelectors.includes(selector)) {
      fail(`${selector} is missing overflow-wrap: anywhere`);
    }
  }

  for (const selector of ["html", "body", ".page-layout"]) {
    const body = ruleBody(css, selector);
    if (body && /overflow/.test(body)) {
      fail(
        `${selector} must not hide overflow; fix the overflowing elements instead`,
      );
    }
  }

  const glowLayer = ruleBody(css, ".glow-layer");
  if (
    !glowLayer ||
    !/position:\s*fixed/.test(glowLayer) ||
    !/overflow:\s*hidden/.test(glowLayer)
  ) {
    fail(".glow-layer must clip the decorative orbs inside the viewport");
  }
  for (const selector of [".glow-orb-1", ".glow-orb-2"]) {
    if (!ruleBody(css, selector))
      fail(`decorative ${selector} must stay defined`);
  }

  const ringLayer = ruleBody(css, ".hero-ring-layer");
  if (!ringLayer || !/overflow:\s*hidden/.test(ringLayer)) {
    fail(".hero-ring-layer must clip the hero glow ring");
  }
  const ring = ruleBody(css, ".hero-glow-ring");
  if (!ring || !/width:\s*min\(/.test(ring)) {
    fail(".hero-glow-ring must bound its width with min(...)");
  }

  for (const selector of ZERO_MIN_WIDTH_CLASSES) {
    const body = ruleBody(css, selector);
    if (!body || !/min-width:\s*0/.test(body)) {
      fail(`${selector} must declare min-width: 0`);
    }
  }
  if (!/minmax\(0,\s*1fr\)/.test(css)) {
    fail("landing grids must use minmax(0, 1fr) tracks");
  }
}

function assertNoInlineTitleTransforms(files) {
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    if (/scale[XY]\(/.test(text) || /transform\s*:/.test(text)) {
      fail(`inline title scaling is forbidden: ${file}`);
    }
  }
}

function assertResponsiveBundle(bundleCss) {
  if (!bundleCss.includes("overflow-wrap:anywhere")) {
    fail("built landing CSS is missing the overflow-wrap safety rules");
  }
  if (!bundleCss.includes("minmax(0,1fr)")) {
    fail("built landing CSS is missing the minmax(0, 1fr) grid tracks");
  }
  if (!bundleCss.includes("min-width:80rem")) {
    fail(
      "built landing CSS is missing the desktop-only title scale media query",
    );
  }
  if (
    !bundleCss.includes("glow-layer") ||
    !bundleCss.includes("hero-ring-layer")
  ) {
    fail("built landing CSS is missing the decorative clipping layers");
  }
  for (const match of bundleCss.matchAll(/(?:^|[};])(html|body)\{([^}]*)\}/g)) {
    if (/overflow/.test(match[2])) {
      fail(`built landing CSS hides overflow on ${match[1]}`);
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

  assertNoInlineTitleTransforms(
    sourceFiles.filter((file) => [".ts", ".tsx"].includes(extname(file))),
  );
  assertResponsiveCss(
    readFileSync(join(sourceDir, "styles", "index.css"), "utf8"),
  );

  const bundleFiles = landingBundleFiles();
  assertNoBannedPhrases(bundleFiles, "built landing bundle");
  assertResponsiveBundle(
    readAll(bundleFiles.filter((file) => extname(file) === ".css")),
  );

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
