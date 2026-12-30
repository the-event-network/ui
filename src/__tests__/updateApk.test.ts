import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  APK_REL_PATH,
  COMMIT_MESSAGE_PREFIX,
  DEFAULT_EAS_TIMEOUT_MS,
  EAS_BUILDS_URL,
  EAS_CLI_VERSION,
  MANUAL_EAS_COMMAND,
  MAX_APK_DOWNLOAD_BYTES,
  MIN_APK_BYTES,
  USAGE_TEXT,
  authHeadersForUrl,
  formatMiB,
  parseBuildArtifactUrl,
  parseCliArgs,
  readResponseWithLimit,
  redactSecret,
  redactSensitiveText,
  redactSignedUrls,
  resolveTimeoutMs,
  runCommand,
  updateApk,
  validateApk,
  type CommandOptions,
  type CommandResult,
  type CommandRunner,
  type Downloader,
} from "../../scripts/update-apk";

jest.setTimeout(45000);

const OLD_APK_BYTES = Buffer.from("PK-old-apk-placeholder-bytes");
const TOKEN = "expo-secret-token-value-123";
const ARTIFACT_URL =
  "https://storage.googleapis.com/expo-artifacts/build.apk?signature=secret-sig";
const VALID_APK = Buffer.alloc(MIN_APK_BYTES + 1024, 7);
VALID_APK.write("PK\x03\x04", 0, "latin1");
const VALID_APK_SHA256 = createHash("sha256").update(VALID_APK).digest("hex");

const EAS_SUCCESS: CommandResult = {
  exitCode: 0,
  stdout: JSON.stringify([
    { status: "FINISHED", artifacts: { buildUrl: ARTIFACT_URL } },
  ]),
  stderr: "",
};

interface RecordedCall {
  command: string;
  args: string[];
  env: Record<string, string | undefined>;
  timeoutMs?: number;
}

interface RunnerHandlers {
  eas?: (options: CommandOptions) => CommandResult;
  git?: (args: readonly string[]) => CommandResult | undefined;
}

interface Harness {
  runner: CommandRunner;
  calls: RecordedCall[];
}

function createRunner(handlers: RunnerHandlers = {}): Harness {
  const calls: RecordedCall[] = [];
  const runner: CommandRunner = async (
    command: string,
    args: readonly string[],
    options: CommandOptions,
  ): Promise<CommandResult> => {
    calls.push({
      command,
      args: [...args],
      env: { ...options.env },
      timeoutMs: options.timeoutMs,
    });
    if (command === "git") {
      const override = handlers.git?.(args);
      if (override) {
        return override;
      }
      return runCommand(command, args, options);
    }
    if (handlers.eas) {
      return handlers.eas(options);
    }
    return { exitCode: 1, stdout: "", stderr: "" };
  };
  return { runner, calls };
}

function createDownloader(
  implementation: Downloader = async () => ({ status: 200, body: VALID_APK }),
): jest.MockedFunction<Downloader> {
  return jest.fn(implementation) as jest.MockedFunction<Downloader>;
}

const cleanupDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  cleanupDirs.push(dir);
  return dir;
}

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" });
}

function createRepo(): string {
  const dir = createTempDir("apk-update-repo-");
  mkdirSync(join(dir, "landing", "public", "apk"), { recursive: true });
  writeFileSync(join(dir, APK_REL_PATH), OLD_APK_BYTES);
  git(dir, ["init", "-q"]);
  git(dir, ["config", "user.email", "apk-test@example.com"]);
  git(dir, ["config", "user.name", "APK Test"]);
  git(dir, ["add", "--", APK_REL_PATH]);
  git(dir, ["commit", "-q", "-m", "initial"]);
  return dir;
}

function headCommit(cwd: string): string {
  return git(cwd, ["rev-parse", "HEAD"]).trim();
}

function commitCount(cwd: string): number {
  return Number(git(cwd, ["rev-list", "--count", "HEAD"]).trim());
}

function expectTreeUnchanged(cwd: string): void {
  expect(git(cwd, ["status", "--porcelain"])).toBe("");
  expect(readFileSync(join(cwd, APK_REL_PATH)).equals(OLD_APK_BYTES)).toBe(
    true,
  );
  expect(readdirSync(join(cwd, "landing", "public", "apk"))).toEqual([
    "the-event-network.apk",
  ]);
}

async function captureErrorMessage(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
  return "";
}

function isPidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: unknown }).code
        : undefined;
    return code !== "ESRCH";
  }
}

async function waitForPidExit(
  pid: number,
  timeoutMs: number,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!isPidAlive(pid)) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return !isPidAlive(pid);
}

afterEach(() => {
  while (cleanupDirs.length > 0) {
    const dir = cleanupDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
    }
  }
});

describe("parseCliArgs", () => {
  it("parses no arguments", () => {
    expect(parseCliArgs([])).toEqual({});
  });

  it("parses --apk-file with space and equals forms", () => {
    expect(parseCliArgs(["--apk-file", "build.apk"])).toEqual({
      apkFile: "build.apk",
    });
    expect(parseCliArgs(["--apk-file=build.apk"])).toEqual({
      apkFile: "build.apk",
    });
  });

  it("parses --help and -h and exposes usage text", () => {
    expect(parseCliArgs(["--help"])).toEqual({ help: true });
    expect(parseCliArgs(["-h"])).toEqual({ help: true });
    expect(USAGE_TEXT).toContain("--apk-file <path>");
    expect(USAGE_TEXT).toContain("EXPO_TOKEN");
    expect(USAGE_TEXT).toContain("APK_UPDATE_TIMEOUT_MS");
  });

  it("rejects missing path and unknown arguments", () => {
    expect(() => parseCliArgs(["--apk-file"])).toThrow(/requires a path/);
    expect(() => parseCliArgs(["--apk-file="])).toThrow(/requires a path/);
    expect(() => parseCliArgs(["--wat"])).toThrow(/unknown argument/);
  });
});

describe("resolveTimeoutMs", () => {
  it("defaults to 90 minutes", () => {
    expect(resolveTimeoutMs({})).toBe(DEFAULT_EAS_TIMEOUT_MS);
    expect(DEFAULT_EAS_TIMEOUT_MS).toBe(90 * 60 * 1000);
  });

  it("honors APK_UPDATE_TIMEOUT_MS and APK_UPDATE_TIMEOUT_MIN", () => {
    expect(resolveTimeoutMs({ APK_UPDATE_TIMEOUT_MS: "1500" })).toBe(1500);
    expect(resolveTimeoutMs({ APK_UPDATE_TIMEOUT_MIN: "2" })).toBe(120000);
    expect(
      resolveTimeoutMs({
        APK_UPDATE_TIMEOUT_MS: "500",
        APK_UPDATE_TIMEOUT_MIN: "2",
      }),
    ).toBe(500);
  });

  it("rejects non-positive or non-numeric overrides", () => {
    expect(() => resolveTimeoutMs({ APK_UPDATE_TIMEOUT_MS: "0" })).toThrow(
      /APK_UPDATE_TIMEOUT_MS must be a positive number/,
    );
    expect(() => resolveTimeoutMs({ APK_UPDATE_TIMEOUT_MIN: "abc" })).toThrow(
      /APK_UPDATE_TIMEOUT_MIN must be a positive number/,
    );
  });
});

describe("parseBuildArtifactUrl", () => {
  it("extracts buildUrl from array and single object JSON", () => {
    expect(parseBuildArtifactUrl(EAS_SUCCESS.stdout)).toBe(ARTIFACT_URL);
    expect(
      parseBuildArtifactUrl(
        JSON.stringify({
          status: "FINISHED",
          artifacts: { buildUrl: ARTIFACT_URL },
        }),
      ),
    ).toBe(ARTIFACT_URL);
  });

  it("rejects invalid JSON, missing URL, non-https URL, invalid URL and failed status", () => {
    expect(() => parseBuildArtifactUrl("not json")).toThrow(/valid JSON/);
    expect(() =>
      parseBuildArtifactUrl(JSON.stringify([{ status: "FINISHED" }])),
    ).toThrow(/missing artifacts\.buildUrl/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([
          { artifacts: { buildUrl: "http://expo.dev/build.apk" } },
        ]),
      ),
    ).toThrow(/https is required/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([{ artifacts: { buildUrl: "file:///tmp/x.apk" } }]),
      ),
    ).toThrow(/invalid/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([{ artifacts: { buildUrl: "??" } }]),
      ),
    ).toThrow(/invalid/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([
          { status: "ERRORED", artifacts: { buildUrl: ARTIFACT_URL } },
        ]),
      ),
    ).toThrow("EAS build did not finish successfully (status ERRORED)");
  });
});

describe("authHeadersForUrl", () => {
  it("sends the token only to Expo hosts", () => {
    expect(
      authHeadersForUrl("https://expo.dev/artifacts/a.apk", TOKEN),
    ).toEqual({
      Authorization: `Bearer ${TOKEN}`,
    });
    expect(authHeadersForUrl("https://api.expo.dev/v2/builds", TOKEN)).toEqual({
      Authorization: `Bearer ${TOKEN}`,
    });
    expect(
      authHeadersForUrl("https://storage.googleapis.com/expo/a.apk", TOKEN),
    ).toEqual({});
    expect(authHeadersForUrl("https://evil-expo.dev/a.apk", TOKEN)).toEqual({});
    expect(authHeadersForUrl("https://expo.dev.evil.com/a.apk", TOKEN)).toEqual(
      {},
    );
  });
});

describe("redaction helpers", () => {
  it("redacts every occurrence of the token", () => {
    expect(redactSecret(`token=${TOKEN} again ${TOKEN}`, TOKEN)).toBe(
      "token=[REDACTED] again [REDACTED]",
    );
    expect(redactSecret("nothing here", "")).toBe("nothing here");
  });

  it("redacts signed URL query strings without hiding plain URLs", () => {
    expect(
      redactSignedUrls(`see ${ARTIFACT_URL} and https://expo.dev/builds`),
    ).toBe(
      "see https://storage.googleapis.com/expo-artifacts/build.apk?[REDACTED] and https://expo.dev/builds",
    );
    expect(redactSensitiveText(`x ${ARTIFACT_URL} ${TOKEN}`, TOKEN)).toBe(
      "x https://storage.googleapis.com/expo-artifacts/build.apk?[REDACTED] [REDACTED]",
    );
  });

  it("formats sizes in MiB", () => {
    expect(formatMiB(MIN_APK_BYTES)).toBe("20.0 MiB");
    expect(MAX_APK_DOWNLOAD_BYTES).toBe(300 * 1024 * 1024);
  });
});

describe("readResponseWithLimit", () => {
  it("rejects Content-Length above the cap", async () => {
    const response = new Response("0123456789", {
      headers: { "content-length": "100" },
    });
    await expect(readResponseWithLimit(response, 10)).rejects.toThrow(
      /too large/,
    );
  });

  it("rejects streamed bodies that grow above the cap", async () => {
    const response = new Response("0123456789");
    await expect(readResponseWithLimit(response, 5)).rejects.toThrow(
      /too large/,
    );
  });

  it("returns the body when it fits", async () => {
    const response = new Response("0123456789");
    const body = await readResponseWithLimit(response, 10);
    expect(body.toString("utf8")).toBe("0123456789");
  });
});

describe("validateApk", () => {
  it("accepts a non-empty PK zip above the minimum size", () => {
    expect(() => validateApk(VALID_APK)).not.toThrow();
  });

  it("rejects empty files, bad magic and files below the minimum size", () => {
    expect(() => validateApk(Buffer.alloc(0))).toThrow(/empty/);
    expect(() => validateApk(Buffer.alloc(MIN_APK_BYTES, 0x41))).toThrow(
      /not a valid zip\/APK/,
    );
    expect(() => validateApk(Buffer.from("PK\x03\x04small"))).toThrow(
      /too small/,
    );
    expect(() => validateApk(Buffer.from("PK\x03\x04small"))).toThrow(
      /20\.0 MiB/,
    );
  });
});

describe("runCommand", () => {
  it("reports spawn failures distinctly", async () => {
    const result = await runCommand(
      "definitely-not-a-real-command-apk-update",
      [],
      { cwd: process.cwd(), env: {} },
    );
    expect(result.spawnFailed).toBe(true);
    expect(result.exitCode).toBe(127);
  });

  it("kills a child that exceeds timeoutMs", async () => {
    const result = await runCommand(
      process.execPath,
      ["-e", "setTimeout(() => undefined, 10000)"],
      { cwd: process.cwd(), env: {}, timeoutMs: 100 },
    );
    expect(result.timedOut).toBe(true);
    expect(result.exitCode).toBe(124);
  });

  it("kills grandchildren holding stdio open on timeout without hanging", async () => {
    const script = `
const { spawn } = require("node:child_process");
const grandchild = spawn(process.execPath, ["-e", "setTimeout(() => undefined, 30000)"], { stdio: "inherit" });
process.stdout.write(String(grandchild.pid) + "\\n");
setTimeout(() => undefined, 30000);
`;
    const startedAt = Date.now();
    const result = await runCommand(process.execPath, ["-e", script], {
      cwd: process.cwd(),
      env: {},
      timeoutMs: 700,
    });
    const elapsedMs = Date.now() - startedAt;

    expect(result.timedOut).toBe(true);
    expect(result.exitCode).toBe(124);
    expect(elapsedMs).toBeLessThan(8000);
    const grandchildPid = Number(result.stdout.trim().split(/\r?\n/)[0] ?? "");
    expect(Number.isInteger(grandchildPid) && grandchildPid > 0).toBe(true);
    expect(await waitForPidExit(grandchildPid, 3000)).toBe(true);
  });

  it("line-buffers stderr across chunk boundaries and flushes on close", async () => {
    const script = `
const chunks = [
  Buffer.from("first-line\\nsecond-"),
  Buffer.from("part\\ncrlf-\\r"),
  Buffer.from("\\nafter-crlf\\n"),
  Buffer.from([0xf0, 0x9f]),
  Buffer.from([0x98, 0x80]),
  Buffer.from(" utf8\\n"),
  Buffer.from("x".repeat(2500) + "\\n"),
  Buffer.from("tail-without-newline"),
];
(async () => {
  for (const chunk of chunks) {
    process.stderr.write(chunk);
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
})();
`;
    const lines: string[] = [];
    const result = await runCommand(process.execPath, ["-e", script], {
      cwd: process.cwd(),
      env: {},
      onStderrLine: (line) => lines.push(line),
    });

    expect(result.exitCode).toBe(0);
    expect(lines).toEqual([
      "first-line",
      "second-part",
      "crlf-",
      "after-crlf",
      "😀 utf8",
      "x".repeat(2000),
      "x".repeat(500),
      "tail-without-newline",
    ]);
  });

  it("applies the stderr transform before slicing long lines so secrets at the boundary are redacted", async () => {
    const script = `
const first = "a".repeat(1990) + ${JSON.stringify(TOKEN)} + "c".repeat(60);
process.stderr.write(first);
setTimeout(() => {
  process.stderr.write("\\n");
}, 40);
`;
    const lines: string[] = [];
    const result = await runCommand(process.execPath, ["-e", script], {
      cwd: process.cwd(),
      env: {},
      transformStderrLine: (text) => redactSecret(text, TOKEN),
      stderrRedactionLookbehind: TOKEN.length,
      onStderrLine: (line) => lines.push(line),
    });
    const joined = lines.join("\n");

    expect(result.exitCode).toBe(0);
    expect(joined).not.toContain(TOKEN);
    expect(joined).toContain("[REDACTED]");
    expect(lines).toEqual(["a".repeat(1990) + "[REDACTED]", "c".repeat(60)]);
  });

  it("keeps the rolling stderr tail instead of the first bytes", async () => {
    const script = `const fs = require("node:fs");
fs.writeSync(2, "x".repeat(5 * 1024 * 1024));
fs.writeSync(2, "\\nTAIL-MARK\\n");
`;
    const result = await runCommand(process.execPath, ["-e", script], {
      cwd: process.cwd(),
      env: {},
    });

    expect(result.exitCode).toBe(0);
    expect(result.stderr.length).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(result.stderr.trimEnd().endsWith("TAIL-MARK")).toBe(true);
  });

  it("only treats first-line missing-command output as a spawn failure", async () => {
    const script = `process.stderr.write("log line\\ncommand not found\\n"); process.exit(2);`;
    const result = await runCommand(process.execPath, ["-e", script], {
      cwd: process.cwd(),
      env: {},
    });

    expect(result.exitCode).toBe(2);
    expect(result.spawnFailed).toBe(false);
    expect(result.stderr).toContain("command not found");
  });
});

describe("updateApk live mode", () => {
  it("builds with pinned eas-cli, downloads, validates, replaces and commits only the APK", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner, calls } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader();
    const infoMessages: string[] = [];

    const result = await updateApk({
      cwd,
      env: { EXPO_TOKEN: TOKEN, expo_token: "lowercase-secret" },
      runner,
      download,
      info: (message) => infoMessages.push(message),
    });

    const sourceSha = git(cwd, ["rev-parse", "--short", beforeHead]).trim();
    expect(result).toEqual({
      mode: "eas",
      sourceSha,
      bytes: VALID_APK.byteLength,
      apkSha256: VALID_APK_SHA256,
      commitMessage: `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`,
    });
    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(VALID_APK)).toBe(true);
    expect(git(cwd, ["status", "--porcelain"])).toBe("");
    expect(commitCount(cwd)).toBe(2);
    expect(git(cwd, ["log", "-1", "--pretty=%s"]).trim()).toBe(
      result.commitMessage,
    );
    expect(git(cwd, ["log", "-1", "--pretty=%s"]).trim()).toMatch(
      /^chore: update Android APK/,
    );
    expect(
      git(cwd, ["show", "--name-only", "--pretty=format:", "HEAD"]).trim(),
    ).toBe(APK_REL_PATH);
    expect(readdirSync(join(cwd, "landing", "public", "apk"))).toEqual([
      "the-event-network.apk",
    ]);

    const easCall = calls.find((call) => call.command !== "git");
    expect(easCall).toBeDefined();
    expect(easCall?.command).toMatch(/^npx(\.cmd)?$/);
    expect(easCall?.args).toEqual([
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
    ]);
    expect(easCall?.env.EXPO_TOKEN).toBe(TOKEN);
    expect(easCall?.timeoutMs).toBe(DEFAULT_EAS_TIMEOUT_MS);
    const gitCalls = calls.filter((call) => call.command === "git");
    expect(gitCalls.length).toBeGreaterThan(0);
    for (const call of gitCalls) {
      expect(call.env.EXPO_TOKEN).toBeUndefined();
      expect(call.env.expo_token).toBeUndefined();
    }
    expect(calls.some((call) => call.args.includes("push"))).toBe(false);

    expect(download).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledWith(ARTIFACT_URL, {});
    const output = infoMessages.join("\n");
    expect(output).toContain("Waiting for EAS build");
    expect(output).toContain("10–30 min");
    expect(output).toContain(`APK SHA-256: ${VALID_APK_SHA256}`);
    expect(output).toContain("20.0 MiB");
    expect(output).toContain("created locally; nothing was pushed.");
    expect(output).not.toContain(TOKEN);
    expect(output).not.toContain("lowercase-secret");
    expect(output).not.toContain(ARTIFACT_URL);
    expect(output).not.toContain("signature=");
  });

  it("relays EAS stderr progress while redacting the token and signed URLs", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({
      eas: (options) => {
        options.onStderrLine?.(
          `uploading artifact ${ARTIFACT_URL} token=${TOKEN}`,
        );
        options.onStderrLine?.("build queued");
        return EAS_SUCCESS;
      },
    });
    const download = createDownloader();
    const infoMessages: string[] = [];

    await updateApk({
      cwd,
      env: { EXPO_TOKEN: TOKEN },
      runner,
      download,
      info: (message) => infoMessages.push(message),
    });

    const output = infoMessages.join("\n");
    expect(output).toContain(
      "uploading artifact https://storage.googleapis.com/expo-artifacts/build.apk?[REDACTED] token=[REDACTED]",
    );
    expect(output).toContain("build queued");
    expect(output).not.toContain(TOKEN);
    expect(output).not.toContain("signature=");
  });

  it("sends the token to expo.dev artifact hosts only", async () => {
    const cwd = createRepo();
    const expoUrl = "https://expo.dev/artifacts/build.apk";
    const { runner } = createRunner({
      eas: () => ({
        exitCode: 0,
        stdout: JSON.stringify([
          { status: "FINISHED", artifacts: { buildUrl: expoUrl } },
        ]),
        stderr: "",
      }),
    });
    const download = createDownloader();

    await updateApk({
      cwd,
      env: { EXPO_TOKEN: TOKEN },
      runner,
      download,
    });

    expect(download).toHaveBeenCalledWith(expoUrl, {
      Authorization: `Bearer ${TOKEN}`,
    });
  });

  it("fails without EXPO_TOKEN naming the variable and leaves the tree untouched", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner, calls } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader();

    await expect(updateApk({ cwd, env: {}, runner, download })).rejects.toThrow(
      /EXPO_TOKEN/,
    );

    expect(calls).toHaveLength(0);
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });

  it("refuses a dirty working tree listing dirty paths without building", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    writeFileSync(join(cwd, "untracked.txt"), "dirty");
    const { runner, calls } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toMatch(/not clean/);
    expect(message).toContain("untracked.txt");
    expect(calls.some((call) => call.command !== "git")).toBe(false);
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(OLD_APK_BYTES)).toBe(
      true,
    );
    expect(git(cwd, ["status", "--porcelain"])).toContain("untracked.txt");
  });

  it("fails when the EAS build exits non-zero with a redacted stderr tail and re-run command", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const stderrLines = Array.from(
      { length: 20 },
      (_, index) =>
        `line-${index + 1}${index === 19 ? ` token=${TOKEN} artifact=${ARTIFACT_URL}` : ""}`,
    );
    const { runner } = createRunner({
      eas: () => ({
        exitCode: 2,
        stdout: "",
        stderr: stderrLines.join("\n"),
      }),
    });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toContain("EAS build failed (exit code 2)");
    expect(message).toContain("line-20 token=[REDACTED]");
    expect(message).toContain(
      "artifact=https://storage.googleapis.com/expo-artifacts/build.apk?[REDACTED]",
    );
    expect(message).not.toContain("line-5\n");
    expect(message).toContain(`Re-run manually: ${MANUAL_EAS_COMMAND}`);
    expect(message).not.toContain(TOKEN);
    expect(message).not.toContain(ARTIFACT_URL);
    expect(message).not.toContain("signature=");
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });

  it("fails clearly when npx cannot start", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => ({
        exitCode: 127,
        stdout: "",
        stderr: "",
        spawnFailed: true,
      }),
    });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toBe(
      "failed to start npx; is Node/npm installed and on PATH?",
    );
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });

  it("times out with the builds URL and leaves the tree untouched", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    let observedTimeout: number | undefined;
    const { runner } = createRunner({
      eas: (options) => {
        observedTimeout = options.timeoutMs;
        return { exitCode: 124, stdout: "", stderr: "", timedOut: true };
      },
    });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({
        cwd,
        env: { EXPO_TOKEN: TOKEN },
        runner,
        download,
        timeoutMs: 120000,
      }),
    );

    expect(observedTimeout).toBe(120000);
    expect(message).toContain("EAS build timed out after 2 min");
    expect(message).toContain(EAS_BUILDS_URL);
    expect(message).toContain(MANUAL_EAS_COMMAND);
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });

  it("honors APK_UPDATE_TIMEOUT_MIN for the live build timeout", async () => {
    const cwd = createRepo();
    let observedTimeout: number | undefined;
    const { runner } = createRunner({
      eas: (options) => {
        observedTimeout = options.timeoutMs;
        return { exitCode: 124, stdout: "", stderr: "", timedOut: true };
      },
    });
    const download = createDownloader();

    await expect(
      updateApk({
        cwd,
        env: { EXPO_TOKEN: TOKEN, APK_UPDATE_TIMEOUT_MIN: "1" },
        runner,
        download,
      }),
    ).rejects.toThrow(/timed out after 1 min/);

    expect(observedTimeout).toBe(60000);
    expectTreeUnchanged(cwd);
  });

  it("fails on unparseable EAS JSON and leaves the tree untouched", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => ({ exitCode: 0, stdout: "not json at all", stderr: "" }),
    });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/valid JSON/);

    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });

  it("fails when the artifact URL is missing from EAS JSON", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({
      eas: () => ({
        exitCode: 0,
        stdout: JSON.stringify([{ status: "FINISHED", artifacts: {} }]),
        stderr: "",
      }),
    });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/missing artifacts\.buildUrl/);

    expect(download).not.toHaveBeenCalled();
    expectTreeUnchanged(cwd);
  });

  it("fails on a non-2xx download and keeps the old APK", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => ({
      status: 500,
      body: Buffer.from("server error"),
    }));

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/HTTP 500/);

    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });

  it("gives a token-access hint on HTTP 401/403 without leaking secrets", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => ({
      status: 403,
      body: Buffer.alloc(0),
    }));

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toContain("artifact URL rejected (HTTP 403)");
    expect(message).toContain("Expo token may not have access");
    expect(message).not.toContain(TOKEN);
    expect(message).not.toContain(ARTIFACT_URL);
    expectTreeUnchanged(cwd);
  });

  it("fails when the downloader rejects including the cause code without leaking token or URL", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => {
      const networkError = Object.assign(
        new Error(`network error ${ARTIFACT_URL} ${TOKEN}`),
        { code: "ETIMEDOUT" },
      );
      throw networkError;
    });

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toContain("APK download failed (ETIMEDOUT)");
    expect(message).not.toContain(TOKEN);
    expect(message).not.toContain(ARTIFACT_URL);
    expect(message).not.toContain("signature=");
    expectTreeUnchanged(cwd);
  });

  it("rejects an invalid APK body and keeps the old APK", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => ({
      status: 200,
      body: Buffer.from("PK\x03\x04too-small"),
    }));

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/too small/);

    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });

  it("rejects an oversized downloaded APK body", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => ({
      status: 200,
      body: Buffer.alloc(50, 0x50),
    }));

    await expect(
      updateApk({
        cwd,
        env: { EXPO_TOKEN: TOKEN },
        runner,
        download,
        maxDownloadBytes: 10,
      }),
    ).rejects.toThrow(/too large/);

    expectTreeUnchanged(cwd);
  });

  it("rolls back the APK and index when git commit fails, reporting redacted git stderr", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => EAS_SUCCESS,
      git: (args) =>
        args[0] === "commit"
          ? {
              exitCode: 128,
              stdout: "",
              stderr: `fatal: Author identity unknown\nleaked ${TOKEN}`,
            }
          : undefined,
    });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toContain("git commit failed (exit code 128)");
    expect(message).toContain("fatal: Author identity unknown");
    expect(message).toContain("leaked [REDACTED]");
    expect(message).toContain("previous APK restored, no commit created");
    expect(message).not.toContain(TOKEN);
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });

  it("rolls back the APK when git add fails", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => EAS_SUCCESS,
      git: (args) =>
        args[0] === "add"
          ? { exitCode: 128, stdout: "", stderr: "fatal: add failed" }
          : undefined,
    });
    const download = createDownloader();

    const message = await captureErrorMessage(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    );

    expect(message).toContain("git add failed (exit code 128)");
    expect(message).toContain("fatal: add failed");
    expect(message).toContain("previous APK restored, no commit created");
    expect(headCommit(cwd)).toBe(beforeHead);
    expectTreeUnchanged(cwd);
  });
});

describe("updateApk --apk-file mode", () => {
  it("replaces and commits from a local file without token, EAS or network", async () => {
    const cwd = createRepo();
    const externalDir = createTempDir("apk-update-local-");
    const sourcePath = join(externalDir, "local.apk");
    writeFileSync(sourcePath, VALID_APK);
    const beforeHead = headCommit(cwd);
    const { runner, calls } = createRunner();
    const download = createDownloader();
    const infoMessages: string[] = [];

    const result = await updateApk({
      cwd,
      env: {},
      apkFile: sourcePath,
      runner,
      download,
      info: (message) => infoMessages.push(message),
    });

    const sourceSha = git(cwd, ["rev-parse", "--short", beforeHead]).trim();
    expect(result).toEqual({
      mode: "apk-file",
      sourceSha,
      bytes: VALID_APK.byteLength,
      apkSha256: VALID_APK_SHA256,
      commitMessage: `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`,
    });
    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(VALID_APK)).toBe(true);
    expect(git(cwd, ["status", "--porcelain"])).toBe("");
    expect(commitCount(cwd)).toBe(2);
    expect(git(cwd, ["log", "-1", "--pretty=%s"]).trim()).toBe(
      `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`,
    );
    expect(
      git(cwd, ["show", "--name-only", "--pretty=format:", "HEAD"]).trim(),
    ).toBe(APK_REL_PATH);
    expect(download).not.toHaveBeenCalled();
    expect(calls.some((call) => call.command !== "git")).toBe(false);
    expect(readFileSync(sourcePath).equals(VALID_APK)).toBe(true);
    expect(readdirSync(join(cwd, "landing", "public", "apk"))).toEqual([
      "the-event-network.apk",
    ]);
    const output = infoMessages.join("\n");
    expect(output).toContain("Using local APK file");
    expect(output).toContain("offline mode");
    expect(output).toContain(`APK SHA-256: ${VALID_APK_SHA256}`);
    expect(output).toContain("created locally; nothing was pushed.");
  });

  it("fails for a missing local file without touching the tree", async () => {
    const cwd = createRepo();
    const { runner } = createRunner();
    const download = createDownloader();

    await expect(
      updateApk({
        cwd,
        env: {},
        apkFile: join(cwd, "missing.apk"),
        runner,
        download,
      }),
    ).rejects.toThrow(/APK file not found/);

    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });

  it("fails for an invalid local file without touching the tree", async () => {
    const cwd = createRepo();
    const externalDir = createTempDir("apk-update-local-");
    const sourcePath = join(externalDir, "bad.apk");
    writeFileSync(sourcePath, Buffer.from("<html>error</html>"));
    const { runner } = createRunner();

    await expect(
      updateApk({ cwd, env: {}, apkFile: sourcePath, runner }),
    ).rejects.toThrow(/not a valid zip\/APK/);

    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });

  it("still refuses a dirty tree in --apk-file mode", async () => {
    const cwd = createRepo();
    const externalDir = createTempDir("apk-update-local-");
    const sourcePath = join(externalDir, "local.apk");
    writeFileSync(sourcePath, VALID_APK);
    writeFileSync(join(cwd, "dirty.txt"), "dirty");
    const { runner } = createRunner();

    await expect(
      updateApk({ cwd, env: {}, apkFile: sourcePath, runner }),
    ).rejects.toThrow(/not clean/);

    expect(commitCount(cwd)).toBe(1);
    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(OLD_APK_BYTES)).toBe(
      true,
    );
    expect(existsSync(join(cwd, "dirty.txt"))).toBe(true);
  });

  it("rejects an oversized local APK file", async () => {
    const cwd = createRepo();
    const externalDir = createTempDir("apk-update-local-");
    const sourcePath = join(externalDir, "large.apk");
    writeFileSync(sourcePath, Buffer.alloc(50, 0x50));
    const { runner } = createRunner();

    await expect(
      updateApk({
        cwd,
        env: {},
        apkFile: sourcePath,
        runner,
        maxDownloadBytes: 10,
      }),
    ).rejects.toThrow(/too large/);

    expect(commitCount(cwd)).toBe(1);
    expectTreeUnchanged(cwd);
  });
});
