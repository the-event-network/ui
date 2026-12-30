import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  existsSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { StringDecoder } from "node:string_decoder";

export const APK_REL_PATH = "landing/public/apk/the-event-network.apk";
export const EAS_CLI_VERSION = "28.5.0";
export const MIN_APK_BYTES = 20 * 1024 * 1024;
export const MAX_APK_DOWNLOAD_BYTES = 300 * 1024 * 1024;
export const DEFAULT_EAS_TIMEOUT_MS = 90 * 60 * 1000;
export const COMMIT_MESSAGE_PREFIX = "chore: update Android APK";
export const EAS_BUILDS_URL =
  "https://expo.dev/accounts/basilio61/projects/ceiboFront/builds";

const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;
const MAX_TAIL_LINES = 15;
const MAX_TAIL_CHARS = 4000;
const EAS_ARGS = [
  "--yes",
  `eas-cli@${EAS_CLI_VERSION}`,
  "build",
  "--platform",
  "android",
  "--profile",
  "preview",
  "--non-interactive",
  "--wait",
  "--json",
];
export const MANUAL_EAS_COMMAND = `npx ${EAS_ARGS.join(" ")}`;

export const USAGE_TEXT = [
  "Usage: npm run apk:update -- [options]",
  "",
  "Options:",
  "  --apk-file <path>  Replace the APK from a local file (offline mode; no EXPO_TOKEN, EAS or network)",
  "  -h, --help         Show this help",
  "",
  "Live mode requires EXPO_TOKEN in the environment and a clean git tree.",
  "The script commits only landing/public/apk/the-event-network.apk locally and never pushes.",
  "Timeout: default 90 minutes; override with APK_UPDATE_TIMEOUT_MS or APK_UPDATE_TIMEOUT_MIN.",
].join("\n");

export type CommandEnv = Record<string, string | undefined>;

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  spawnFailed?: boolean;
  timedOut?: boolean;
}

export interface CommandOptions {
  cwd: string;
  env: CommandEnv;
  timeoutMs?: number;
  onStderrLine?: (line: string) => void;
  transformStderrLine?: (text: string) => string;
  stderrRedactionLookbehind?: number;
}

export type CommandRunner = (
  command: string,
  args: readonly string[],
  options: CommandOptions,
) => Promise<CommandResult>;

export interface DownloadResponse {
  status: number;
  body: Buffer;
}

export type Downloader = (
  url: string,
  headers: Record<string, string>,
) => Promise<DownloadResponse>;

export interface UpdateApkOptions {
  cwd: string;
  env?: CommandEnv;
  apkFile?: string;
  runner?: CommandRunner;
  download?: Downloader;
  info?: (message: string) => void;
  timeoutMs?: number;
  maxDownloadBytes?: number;
}

export interface UpdateApkResult {
  mode: "eas" | "apk-file";
  sourceSha: string;
  bytes: number;
  apkSha256: string;
  commitMessage: string;
}

export class ApkUpdateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApkUpdateError";
  }
}

function appendLimited(
  chunks: Buffer[],
  chunk: Buffer,
  state: { size: number },
): void {
  if (state.size >= MAX_OUTPUT_BYTES) {
    return;
  }
  const remaining = MAX_OUTPUT_BYTES - state.size;
  const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
  chunks.push(slice);
  state.size += slice.length;
}

function appendTailLimited(
  chunks: Buffer[],
  chunk: Buffer,
  state: { size: number },
): void {
  chunks.push(chunk);
  state.size += chunk.length;
  while (state.size > MAX_OUTPUT_BYTES && chunks.length > 0) {
    const excess = state.size - MAX_OUTPUT_BYTES;
    const first = chunks[0];
    if (first.length <= excess) {
      chunks.shift();
      state.size -= first.length;
    } else {
      chunks[0] = first.subarray(excess);
      state.size -= excess;
    }
  }
}

function quoteCmdArg(arg: string): string {
  if (/^[A-Za-z0-9_./:=@-]+$/.test(arg)) {
    return arg;
  }
  return `"${arg.replace(/"/g, '""')}"`;
}

export const runCommand: CommandRunner = (command, args, options) =>
  new Promise<CommandResult>((resolvePromise) => {
    const useShellShim =
      process.platform === "win32" && /\.(cmd|bat)$/i.test(command);
    const spawnCommand = useShellShim
      ? process.env.ComSpec || "cmd.exe"
      : command;
    const spawnArgs = useShellShim
      ? ["/d", "/s", "/c", [command, ...args].map(quoteCmdArg).join(" ")]
      : [...args];
    const child = spawn(spawnCommand, spawnArgs, {
      cwd: options.cwd,
      env: options.env as NodeJS.ProcessEnv,
      stdio: "pipe",
      windowsHide: true,
      detached: process.platform !== "win32",
    });
    child.stdin.end();
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    const stdoutState = { size: 0 };
    const stderrState = { size: 0 };
    const stderrDecoder = new StringDecoder("utf8");
    let pendingLine = "";
    let settled = false;
    let timedOut = false;
    let timer: NodeJS.Timeout | undefined;
    const applyStderrTransform = (text: string): string =>
      options.transformStderrLine ? options.transformStderrLine(text) : text;
    const holdBack = options.stderrRedactionLookbehind ?? 0;
    const emitLine = (line: string): void => {
      const text = line.trimEnd();
      if (text.length > 0) {
        options.onStderrLine?.(text);
      }
    };
    const flushLine = (line: string): void => {
      const safe = applyStderrTransform(line);
      let remaining = safe;
      while (remaining.length > 2000) {
        emitLine(remaining.slice(0, 2000));
        remaining = remaining.slice(2000);
      }
      emitLine(remaining);
    };
    const processStderrText = (text: string): void => {
      if (!options.onStderrLine) {
        return;
      }
      pendingLine += text;
      const parts = pendingLine.split(/\r?\n/);
      pendingLine = parts.pop() ?? "";
      for (const part of parts) {
        flushLine(part);
      }
      while (pendingLine.length > 2000 + holdBack) {
        const safe = applyStderrTransform(pendingLine);
        if (safe.length <= 2000) {
          pendingLine = safe;
          break;
        }
        emitLine(safe.slice(0, 2000));
        pendingLine = safe.slice(2000);
      }
    };
    const finish = (result: CommandResult): void => {
      if (settled) {
        return;
      }
      settled = true;
      if (timer) {
        clearTimeout(timer);
      }
      resolvePromise(result);
    };
    const terminateChild = (): void => {
      const pid = child.pid;
      if (pid === undefined) {
        child.kill();
        return;
      }
      if (process.platform === "win32") {
        const killer = spawn("taskkill", ["/pid", String(pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true,
        });
        killer.on("error", () => {
          child.kill();
        });
        killer.on("close", (code) => {
          if (code !== 0) {
            child.kill();
          }
        });
        return;
      }
      try {
        process.kill(-pid, "SIGKILL");
      } catch {
        child.kill();
      }
    };
    if (options.timeoutMs !== undefined && options.timeoutMs > 0) {
      timer = setTimeout(() => {
        timedOut = true;
        terminateChild();
      }, options.timeoutMs);
    }
    child.stdout.on("data", (chunk: Buffer) => {
      appendLimited(stdoutChunks, chunk, stdoutState);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      appendTailLimited(stderrChunks, chunk, stderrState);
      processStderrText(stderrDecoder.write(chunk));
    });
    child.on("error", () => {
      finish({ exitCode: 127, stdout: "", stderr: "", spawnFailed: true });
    });
    child.on("close", (code) => {
      if (options.onStderrLine) {
        processStderrText(stderrDecoder.end());
        if (pendingLine.trim().length > 0) {
          flushLine(pendingLine);
        }
      }
      const stderr = Buffer.concat(stderrChunks).toString("utf8");
      const firstLine = nonEmptyLines(stderr)[0] ?? "";
      const spawnFailed =
        code === 9009 ||
        code === 127 ||
        /is not recognized as an internal or external command/i.test(
          firstLine,
        ) ||
        /command not found/i.test(firstLine);
      finish({
        exitCode: timedOut ? 124 : (code ?? 1),
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr,
        spawnFailed,
        timedOut,
      });
    });
  });

export async function readResponseWithLimit(
  response: Response,
  maxBytes: number = MAX_APK_DOWNLOAD_BYTES,
): Promise<Buffer> {
  const contentLength = response.headers.get("content-length");
  if (contentLength !== null) {
    const length = Number(contentLength);
    if (Number.isFinite(length) && length > maxBytes) {
      throw new ApkUpdateError(
        `APK artifact is too large (${formatMiB(length)}; maximum ${formatMiB(maxBytes)})`,
      );
    }
  }
  const reader = response.body?.getReader();
  if (!reader) {
    const body = Buffer.from(await response.arrayBuffer());
    if (body.byteLength > maxBytes) {
      throw new ApkUpdateError(
        `APK artifact is too large (${formatMiB(body.byteLength)}; maximum ${formatMiB(maxBytes)})`,
      );
    }
    return body;
  }
  const chunks: Buffer[] = [];
  let total = 0;
  let done = false;
  while (!done) {
    const result = await reader.read();
    done = result.done;
    if (!result.done) {
      total += result.value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new ApkUpdateError(
          `APK artifact is too large (more than ${formatMiB(maxBytes)})`,
        );
      }
      chunks.push(Buffer.from(result.value));
    }
  }
  return Buffer.concat(chunks, total);
}

export const downloadApk: Downloader = async (url, headers) => {
  const response = await fetch(url, { headers, redirect: "follow" });
  if (response.status < 200 || response.status >= 300) {
    if (response.body) {
      await response.body.cancel();
    }
    return { status: response.status, body: Buffer.alloc(0) };
  }
  const body = await readResponseWithLimit(response);
  return { status: response.status, body };
};

export function authHeadersForUrl(
  rawUrl: string,
  token: string,
): Record<string, string> {
  const hostname = new URL(rawUrl).hostname.toLowerCase();
  const isExpoHost = ["expo.dev", "expo.io"].some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
  );
  return isExpoHost ? { Authorization: `Bearer ${token}` } : {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseBuildArtifactUrl(stdout: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stdout.trim());
  } catch {
    throw new ApkUpdateError("EAS build did not return valid JSON");
  }
  const entries: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
  const build = entries[0];
  if (!isRecord(build)) {
    throw new ApkUpdateError("EAS build JSON has an unexpected shape");
  }
  if (typeof build.status === "string" && build.status !== "FINISHED") {
    throw new ApkUpdateError(
      `EAS build did not finish successfully (status ${build.status})`,
    );
  }
  const artifacts = build.artifacts;
  if (
    !isRecord(artifacts) ||
    typeof artifacts.buildUrl !== "string" ||
    artifacts.buildUrl.trim() === ""
  ) {
    throw new ApkUpdateError("EAS build JSON is missing artifacts.buildUrl");
  }
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(artifacts.buildUrl);
  } catch {
    throw new ApkUpdateError("EAS build artifact URL is invalid");
  }
  if (parsedUrl.protocol !== "https:") {
    throw new ApkUpdateError(
      "EAS build artifact URL is invalid; https is required",
    );
  }
  return artifacts.buildUrl;
}

export function formatMiB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

export function validateApk(bytes: Uint8Array): void {
  if (bytes.byteLength === 0) {
    throw new ApkUpdateError("APK file is empty");
  }
  if (bytes.byteLength < 2 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new ApkUpdateError("APK file is not a valid zip/APK");
  }
  if (bytes.byteLength < MIN_APK_BYTES) {
    throw new ApkUpdateError(
      `APK file is too small (${formatMiB(bytes.byteLength)}; minimum ${formatMiB(MIN_APK_BYTES)})`,
    );
  }
}

export function redactSecret(text: string, secret: string): string {
  if (secret.length === 0) {
    return text;
  }
  return text.split(secret).join("[REDACTED]");
}

export function redactSignedUrls(text: string): string {
  return text.replace(/https?:\/\/[^\s"'<>]+/gi, (rawUrl) => {
    try {
      const url = new URL(rawUrl);
      if (url.search.length > 0) {
        return `${url.origin}${url.pathname}?[REDACTED]`;
      }
      return rawUrl;
    } catch {
      return "[REDACTED_URL]";
    }
  });
}

export function redactSensitiveText(text: string, secret: string): string {
  return redactSignedUrls(redactSecret(text, secret));
}

function nonEmptyLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);
}

function headLines(text: string, maxLines: number): string {
  return nonEmptyLines(text).slice(0, maxLines).join("\n");
}

function tailText(
  text: string,
  secret: string,
  maxLines: number,
  maxChars: number,
): string {
  const joined = nonEmptyLines(redactSensitiveText(text, secret))
    .slice(-maxLines)
    .join("\n");
  return joined.length > maxChars
    ? joined.slice(joined.length - maxChars)
    : joined;
}

function extractErrorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4; depth += 1) {
    if (typeof current === "object" && current !== null) {
      const record = current as Record<string, unknown>;
      if (typeof record.code === "string" && record.code.length > 0) {
        return record.code;
      }
      if ("cause" in record) {
        current = record.cause;
        continue;
      }
    }
    return undefined;
  }
  return undefined;
}

function envWithoutSecret(env: CommandEnv, secretKey: string): CommandEnv {
  const filtered: CommandEnv = {};
  const secretLower = secretKey.toLowerCase();
  for (const key of Object.keys(env)) {
    if (key.toLowerCase() !== secretLower) {
      filtered[key] = env[key];
    }
  }
  return filtered;
}

export function resolveTimeoutMs(env: CommandEnv): number {
  const rawMs = env.APK_UPDATE_TIMEOUT_MS?.trim();
  if (rawMs && rawMs.length > 0) {
    return parsePositiveTimeout(rawMs, "APK_UPDATE_TIMEOUT_MS");
  }
  const rawMin = env.APK_UPDATE_TIMEOUT_MIN?.trim();
  if (rawMin && rawMin.length > 0) {
    return parsePositiveTimeout(rawMin, "APK_UPDATE_TIMEOUT_MIN") * 60000;
  }
  return DEFAULT_EAS_TIMEOUT_MS;
}

function parsePositiveTimeout(raw: string, name: string): number {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new ApkUpdateError(`${name} must be a positive number`);
  }
  return value;
}

function formatDuration(ms: number): string {
  if (ms >= 60000) {
    return `${Math.round(ms / 60000)} min`;
  }
  if (ms >= 1000) {
    return `${Math.round(ms / 1000)} s`;
  }
  return `${Math.round(ms)} ms`;
}

function removeIfExists(filePath: string): void {
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}

function createTempPath(targetPath: string): string {
  const suffix = `${process.pid}-${randomBytes(6).toString("hex")}`;
  return join(dirname(targetPath), `.${basename(targetPath)}.tmp-${suffix}`);
}

function writeFileAtomically(targetPath: string, bytes: Uint8Array): void {
  const tempPath = createTempPath(targetPath);
  try {
    writeFileSync(tempPath, bytes, { flag: "wx" });
    renameSync(tempPath, targetPath);
  } catch (error) {
    removeIfExists(tempPath);
    throw error instanceof ApkUpdateError
      ? error
      : new ApkUpdateError("failed to replace APK file");
  }
}

function restorePreviousApk(apkPath: string, previous: Buffer | null): void {
  if (previous === null) {
    removeIfExists(apkPath);
    return;
  }
  writeFileAtomically(apkPath, previous);
}

function readLocalApk(cwd: string, apkFile: string, maxBytes: number): Buffer {
  const filePath = resolve(cwd, apkFile);
  if (!existsSync(filePath)) {
    throw new ApkUpdateError(`APK file not found: ${apkFile}`);
  }
  const stats = statSync(filePath);
  if (!stats.isFile()) {
    throw new ApkUpdateError(`APK file is not a regular file: ${apkFile}`);
  }
  if (stats.size > maxBytes) {
    throw new ApkUpdateError(
      `APK artifact is too large (${formatMiB(stats.size)}; maximum ${formatMiB(maxBytes)})`,
    );
  }
  const bytes = readFileSync(filePath);
  if (bytes.byteLength > maxBytes) {
    throw new ApkUpdateError(
      `APK artifact is too large (${formatMiB(bytes.byteLength)}; maximum ${formatMiB(maxBytes)})`,
    );
  }
  return bytes;
}

export function parseCliArgs(argv: readonly string[]): {
  apkFile?: string;
  help?: boolean;
} {
  let apkFile: string | undefined;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      return { help: true };
    }
    if (arg === "--apk-file") {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new ApkUpdateError("--apk-file requires a path");
      }
      apkFile = value;
      index += 1;
    } else if (arg.startsWith("--apk-file=")) {
      const value = arg.slice("--apk-file=".length);
      if (value.length === 0) {
        throw new ApkUpdateError("--apk-file requires a path");
      }
      apkFile = value;
    } else {
      throw new ApkUpdateError(`unknown argument: ${arg}`);
    }
  }
  return apkFile === undefined ? {} : { apkFile };
}

async function runGitChecked(
  runner: CommandRunner,
  args: readonly string[],
  cwd: string,
  env: CommandEnv,
  failureMessage: string,
  secret: string,
): Promise<CommandResult> {
  const result = await runner("git", args, { cwd, env });
  if (result.exitCode !== 0) {
    const tail = tailText(
      result.stderr,
      secret,
      MAX_TAIL_LINES,
      MAX_TAIL_CHARS,
    );
    throw new ApkUpdateError(
      `${failureMessage} (exit code ${result.exitCode})${tail ? `\n${tail}` : ""}`,
    );
  }
  return result;
}

export async function updateApk(
  options: UpdateApkOptions,
): Promise<UpdateApkResult> {
  const cwd = resolve(options.cwd);
  const env = options.env ?? process.env;
  const runner = options.runner ?? runCommand;
  const download = options.download ?? downloadApk;
  const info = options.info ?? ((): void => undefined);
  const token = env.EXPO_TOKEN?.trim() ?? "";
  const gitEnv = envWithoutSecret(env, "EXPO_TOKEN");

  if (options.apkFile === undefined && token.length === 0) {
    throw new ApkUpdateError(
      "EXPO_TOKEN is required for apk:update (or pass --apk-file <path> for offline mode)",
    );
  }

  const statusResult = await runner("git", ["status", "--porcelain"], {
    cwd,
    env: gitEnv,
  });
  if (statusResult.exitCode !== 0) {
    throw new ApkUpdateError("not a git repository");
  }
  if (statusResult.stdout.trim().length > 0) {
    const dirtyLines = headLines(statusResult.stdout, 5);
    throw new ApkUpdateError(
      `working tree is not clean; commit or stash changes before updating the APK${dirtyLines ? `\n${dirtyLines}` : ""}`,
    );
  }

  const headResult = await runGitChecked(
    runner,
    ["rev-parse", "--short", "HEAD"],
    cwd,
    gitEnv,
    "failed to resolve HEAD commit",
    token,
  );
  const sourceSha = headResult.stdout.trim();
  if (sourceSha.length === 0) {
    throw new ApkUpdateError("failed to resolve HEAD commit");
  }

  const maxDownloadBytes = options.maxDownloadBytes ?? MAX_APK_DOWNLOAD_BYTES;
  let apkBytes: Buffer;
  let mode: UpdateApkResult["mode"];

  if (options.apkFile !== undefined) {
    mode = "apk-file";
    info(
      `Using local APK file ${options.apkFile} (offline mode; no EAS build; do not run this on a production branch)`,
    );
    apkBytes = readLocalApk(cwd, options.apkFile, maxDownloadBytes);
    validateApk(apkBytes);
  } else {
    mode = "eas";
    const timeoutMs = options.timeoutMs ?? resolveTimeoutMs(env);
    info(
      `Waiting for EAS build with eas-cli@${EAS_CLI_VERSION} for HEAD ${sourceSha} (typically 10–30 min); EAS output below`,
    );
    const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
    const buildResult = await runner(npxCommand, EAS_ARGS, {
      cwd,
      env: { ...env, EXPO_TOKEN: token },
      timeoutMs,
      transformStderrLine: (text) => redactSensitiveText(text, token),
      stderrRedactionLookbehind: token.length,
      onStderrLine: (line) => {
        info(redactSensitiveText(line, token));
      },
    });
    if (buildResult.timedOut) {
      throw new ApkUpdateError(
        `EAS build timed out after ${formatDuration(timeoutMs)}; check the build at ${EAS_BUILDS_URL} or re-run: ${MANUAL_EAS_COMMAND}`,
      );
    }
    const buildDidNotStart =
      buildResult.spawnFailed === true ||
      (buildResult.exitCode === 127 && buildResult.stderr.trim().length === 0);
    if (buildDidNotStart) {
      throw new ApkUpdateError(
        "failed to start npx; is Node/npm installed and on PATH?",
      );
    }
    if (buildResult.exitCode !== 0) {
      const tail = tailText(
        buildResult.stderr,
        token,
        MAX_TAIL_LINES,
        MAX_TAIL_CHARS,
      );
      throw new ApkUpdateError(
        [
          `EAS build failed (exit code ${buildResult.exitCode})`,
          tail,
          `Re-run manually: ${MANUAL_EAS_COMMAND}`,
        ]
          .filter((part) => part.length > 0)
          .join("\n"),
      );
    }
    const artifactUrl = parseBuildArtifactUrl(buildResult.stdout);
    info("Downloading APK artifact");
    let downloaded: DownloadResponse;
    try {
      downloaded = await download(
        artifactUrl,
        authHeadersForUrl(artifactUrl, token),
      );
    } catch (error) {
      if (error instanceof ApkUpdateError) {
        throw error;
      }
      const code = extractErrorCode(error);
      throw new ApkUpdateError(
        `APK download failed${code ? ` (${code})` : ""}`,
      );
    }
    if (downloaded.status === 401 || downloaded.status === 403) {
      throw new ApkUpdateError(
        `artifact URL rejected (HTTP ${downloaded.status}); the Expo token may not have access to this artifact`,
      );
    }
    if (downloaded.status < 200 || downloaded.status >= 300) {
      throw new ApkUpdateError(
        `APK download failed (HTTP ${downloaded.status})`,
      );
    }
    if (downloaded.body.byteLength > maxDownloadBytes) {
      throw new ApkUpdateError(
        `APK artifact is too large (${formatMiB(downloaded.body.byteLength)}; maximum ${formatMiB(maxDownloadBytes)})`,
      );
    }
    apkBytes = downloaded.body;
    validateApk(apkBytes);
  }

  const apkPath = join(cwd, APK_REL_PATH);
  let previous: Buffer | null = null;
  if (existsSync(apkPath)) {
    try {
      previous = readFileSync(apkPath);
    } catch {
      throw new ApkUpdateError("failed to read existing APK");
    }
  }

  const apkSha256 = createHash("sha256").update(apkBytes).digest("hex");
  const commitMessage = `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`;
  let replaced = false;
  let gitTouched = false;

  try {
    writeFileAtomically(apkPath, apkBytes);
    replaced = true;
    info(`Replaced ${APK_REL_PATH} (${formatMiB(apkBytes.byteLength)})`);
    info(`APK SHA-256: ${apkSha256}`);

    gitTouched = true;
    await runGitChecked(
      runner,
      ["add", "--", APK_REL_PATH],
      cwd,
      gitEnv,
      "git add failed",
      token,
    );
    await runGitChecked(
      runner,
      ["commit", "-m", commitMessage, "--", APK_REL_PATH],
      cwd,
      gitEnv,
      "git commit failed",
      token,
    );
  } catch (error) {
    const rollbackFailures: string[] = [];
    let resetOk = true;
    if (gitTouched) {
      const resetResult = await runner(
        "git",
        ["reset", "-q", "HEAD", "--", APK_REL_PATH],
        { cwd, env: gitEnv },
      );
      if (resetResult.exitCode !== 0) {
        resetOk = false;
        rollbackFailures.push("git reset failed");
      }
    }
    let restored = !replaced;
    if (replaced) {
      try {
        restorePreviousApk(apkPath, previous);
        restored = true;
      } catch {
        rollbackFailures.push("restoring previous APK failed");
      }
    }
    const originalMessage =
      error instanceof Error ? error.message : "unexpected error";
    let suffix = "";
    if (rollbackFailures.length > 0) {
      suffix = `; rollback: ${rollbackFailures.join(", ")}`;
    } else if (replaced && restored && resetOk) {
      suffix = "; previous APK restored, no commit created";
    }
    throw new ApkUpdateError(`${originalMessage}${suffix}`);
  }

  const headAfter = await runner("git", ["rev-parse", "--short", "HEAD"], {
    cwd,
    env: gitEnv,
  });
  const newCommitSha = headAfter.exitCode === 0 ? headAfter.stdout.trim() : "";
  const commitLabel = newCommitSha ? `commit ${newCommitSha}` : "commit";
  info(`Done: ${commitLabel} created locally; nothing was pushed.`);
  return {
    mode,
    sourceSha,
    bytes: apkBytes.byteLength,
    apkSha256,
    commitMessage,
  };
}

function isMainModule(): boolean {
  if (typeof require === "undefined" || require.main !== module) {
    return false;
  }
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  return resolve(entry) === resolve(__filename);
}

async function main(argv: readonly string[]): Promise<number> {
  try {
    const { apkFile, help } = parseCliArgs(argv);
    if (help === true) {
      process.stdout.write(`${USAGE_TEXT}\n`);
      return 0;
    }
    await updateApk({
      cwd: process.cwd(),
      env: process.env,
      apkFile,
      info: (message) => {
        process.stdout.write(`${message}\n`);
      },
    });
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    process.stderr.write(`apk:update: ${message}\n`);
    return 1;
  }
}

if (isMainModule()) {
  void main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
