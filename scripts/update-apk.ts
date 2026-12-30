import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

export const APK_REL_PATH = "landing/public/apk/the-event-network.apk";
export const EAS_CLI_VERSION = "28.5.0";
export const MIN_APK_BYTES = 20 * 1024 * 1024;
export const COMMIT_MESSAGE_PREFIX = "chore: update Android APK";

const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;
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

export type CommandEnv = Record<string, string | undefined>;

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface CommandOptions {
  cwd: string;
  env: CommandEnv;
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
}

export interface UpdateApkResult {
  mode: "eas" | "apk-file";
  sourceSha: string;
  bytes: number;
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
    });
    child.stdin.end();
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    const stdoutState = { size: 0 };
    const stderrState = { size: 0 };
    let settled = false;
    const finish = (result: CommandResult): void => {
      if (settled) {
        return;
      }
      settled = true;
      resolvePromise(result);
    };
    child.stdout.on("data", (chunk: Buffer) => {
      appendLimited(stdoutChunks, chunk, stdoutState);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      appendLimited(stderrChunks, chunk, stderrState);
    });
    child.on("error", () => {
      finish({ exitCode: 127, stdout: "", stderr: "" });
    });
    child.on("close", (code) => {
      finish({
        exitCode: code ?? 1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr: Buffer.concat(stderrChunks).toString("utf8"),
      });
    });
  });

export const downloadApk: Downloader = async (url, headers) => {
  const response = await fetch(url, { headers, redirect: "follow" });
  const body = Buffer.from(await response.arrayBuffer());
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
    throw new ApkUpdateError(`EAS build finished with status ${build.status}`);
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
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new ApkUpdateError("EAS build artifact URL is invalid");
  }
  return artifacts.buildUrl;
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
      `APK file is too small (${bytes.byteLength} bytes; minimum ${MIN_APK_BYTES})`,
    );
  }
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
  let created = false;
  try {
    writeFileSync(tempPath, bytes, { flag: "wx" });
    created = true;
    renameSync(tempPath, targetPath);
  } catch (error) {
    if (created) {
      removeIfExists(tempPath);
    }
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

function readLocalApk(cwd: string, apkFile: string): Buffer {
  const filePath = resolve(cwd, apkFile);
  if (!existsSync(filePath)) {
    throw new ApkUpdateError(`APK file not found: ${apkFile}`);
  }
  if (!statSync(filePath).isFile()) {
    throw new ApkUpdateError(`APK file is not a regular file: ${apkFile}`);
  }
  return readFileSync(filePath);
}

export function parseCliArgs(argv: readonly string[]): { apkFile?: string } {
  let apkFile: string | undefined;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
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
): Promise<CommandResult> {
  const result = await runner("git", args, { cwd, env });
  if (result.exitCode !== 0) {
    throw new ApkUpdateError(
      `${failureMessage} (exit code ${result.exitCode})`,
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
  const token = env.EXPO_TOKEN?.trim();

  if (options.apkFile === undefined && (!token || token.length === 0)) {
    throw new ApkUpdateError(
      "EXPO_TOKEN is required for apk:update (or pass --apk-file <path> for offline mode)",
    );
  }

  const statusResult = await runner("git", ["status", "--porcelain"], {
    cwd,
    env,
  });
  if (statusResult.exitCode !== 0) {
    throw new ApkUpdateError("not a git repository");
  }
  if (statusResult.stdout.trim().length > 0) {
    throw new ApkUpdateError(
      "working tree is not clean; commit or stash changes before updating the APK",
    );
  }

  const headResult = await runGitChecked(
    runner,
    ["rev-parse", "--short", "HEAD"],
    cwd,
    env,
    "failed to resolve HEAD commit",
  );
  const sourceSha = headResult.stdout.trim();
  if (sourceSha.length === 0) {
    throw new ApkUpdateError("failed to resolve HEAD commit");
  }

  let apkBytes: Buffer;
  let mode: UpdateApkResult["mode"];

  if (options.apkFile !== undefined) {
    mode = "apk-file";
    apkBytes = readLocalApk(cwd, options.apkFile);
    validateApk(apkBytes);
  } else {
    mode = "eas";
    const liveToken = token ?? "";
    info(
      `Building Android preview APK with eas-cli@${EAS_CLI_VERSION} for HEAD ${sourceSha}`,
    );
    const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
    const buildResult = await runner(npxCommand, EAS_ARGS, {
      cwd,
      env: { ...env, EXPO_TOKEN: liveToken },
    });
    if (buildResult.exitCode !== 0) {
      throw new ApkUpdateError(
        `EAS build failed (exit code ${buildResult.exitCode})`,
      );
    }
    const artifactUrl = parseBuildArtifactUrl(buildResult.stdout);
    info("Downloading APK artifact");
    let downloaded: DownloadResponse;
    try {
      downloaded = await download(
        artifactUrl,
        authHeadersForUrl(artifactUrl, liveToken),
      );
    } catch {
      throw new ApkUpdateError("APK download failed");
    }
    if (downloaded.status < 200 || downloaded.status >= 300) {
      throw new ApkUpdateError(
        `APK download failed (HTTP ${downloaded.status})`,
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

  const commitMessage = `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`;
  let replaced = false;
  let gitTouched = false;

  try {
    writeFileAtomically(apkPath, apkBytes);
    replaced = true;
    info(`Replaced ${APK_REL_PATH} (${apkBytes.byteLength} bytes)`);

    gitTouched = true;
    await runGitChecked(
      runner,
      ["add", "--", APK_REL_PATH],
      cwd,
      env,
      "git add failed",
    );
    await runGitChecked(
      runner,
      ["commit", "-m", commitMessage, "--", APK_REL_PATH],
      cwd,
      env,
      "git commit failed",
    );
  } catch (error) {
    const rollbackFailures: string[] = [];
    if (gitTouched) {
      const resetResult = await runner(
        "git",
        ["reset", "-q", "HEAD", "--", APK_REL_PATH],
        { cwd, env },
      );
      if (resetResult.exitCode !== 0) {
        rollbackFailures.push("git reset failed");
      }
    }
    if (replaced) {
      try {
        restorePreviousApk(apkPath, previous);
      } catch {
        rollbackFailures.push("restoring previous APK failed");
      }
    }
    const originalMessage =
      error instanceof Error ? error.message : "unexpected error";
    throw new ApkUpdateError(
      rollbackFailures.length > 0
        ? `${originalMessage}; rollback: ${rollbackFailures.join(", ")}`
        : originalMessage,
    );
  }

  info(`Committed ${commitMessage}`);
  return {
    mode,
    sourceSha,
    bytes: apkBytes.byteLength,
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
    const { apkFile } = parseCliArgs(argv);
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
