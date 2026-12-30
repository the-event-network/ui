import { execFileSync } from "node:child_process";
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
  EAS_CLI_VERSION,
  MIN_APK_BYTES,
  authHeadersForUrl,
  parseBuildArtifactUrl,
  parseCliArgs,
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
}

interface RunnerHandlers {
  eas?: () => CommandResult;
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
    calls.push({ command, args: [...args], env: { ...options.env } });
    if (command === "git") {
      const override = handlers.git?.(args);
      if (override) {
        return override;
      }
      return runCommand(command, args, options);
    }
    if (handlers.eas) {
      return handlers.eas();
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

  it("rejects missing path and unknown arguments", () => {
    expect(() => parseCliArgs(["--apk-file"])).toThrow(/requires a path/);
    expect(() => parseCliArgs(["--apk-file="])).toThrow(/requires a path/);
    expect(() => parseCliArgs(["--wat"])).toThrow(/unknown argument/);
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

  it("rejects invalid JSON, missing URL, non-http URL and failed status", () => {
    expect(() => parseBuildArtifactUrl("not json")).toThrow(/valid JSON/);
    expect(() =>
      parseBuildArtifactUrl(JSON.stringify([{ status: "FINISHED" }])),
    ).toThrow(/missing artifacts\.buildUrl/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([{ artifacts: { buildUrl: "file:///tmp/x.apk" } }]),
      ),
    ).toThrow(/invalid/);
    expect(() =>
      parseBuildArtifactUrl(
        JSON.stringify([
          { status: "ERRORED", artifacts: { buildUrl: ARTIFACT_URL } },
        ]),
      ),
    ).toThrow(/ERRORED/);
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
      env: { EXPO_TOKEN: TOKEN },
      runner,
      download,
      info: (message) => infoMessages.push(message),
    });

    const sourceSha = git(cwd, ["rev-parse", "--short", beforeHead]).trim();
    expect(result).toEqual({
      mode: "eas",
      sourceSha,
      bytes: VALID_APK.byteLength,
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
    expect(calls.some((call) => call.args.includes("push"))).toBe(false);

    expect(download).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledWith(ARTIFACT_URL, {});
    const output = infoMessages.join("\n");
    expect(output).not.toContain(TOKEN);
    expect(output).not.toContain(ARTIFACT_URL);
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

  it("refuses a dirty working tree without building", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    writeFileSync(join(cwd, "untracked.txt"), "dirty");
    const { runner, calls } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/not clean/);

    expect(calls.some((call) => call.command !== "git")).toBe(false);
    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(OLD_APK_BYTES)).toBe(
      true,
    );
    expect(git(cwd, ["status", "--porcelain"])).toContain("untracked.txt");
  });

  it("fails when the EAS build exits non-zero and leaves the tree untouched", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => ({ exitCode: 2, stdout: "", stderr: "build error" }),
    });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/EAS build failed/);

    expect(download).not.toHaveBeenCalled();
    expect(headCommit(cwd)).toBe(beforeHead);
    expect(commitCount(cwd)).toBe(1);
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

  it("fails when the downloader rejects without leaking token or URL", async () => {
    const cwd = createRepo();
    const { runner } = createRunner({ eas: () => EAS_SUCCESS });
    const download = createDownloader(async () => {
      throw new Error(`network error ${ARTIFACT_URL} ${TOKEN}`);
    });

    let message = "";
    try {
      await updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download });
    } catch (error: unknown) {
      message = error instanceof Error ? error.message : String(error);
    }

    expect(message).toMatch(/APK download failed/);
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

  it("rolls back the APK and index when git commit fails", async () => {
    const cwd = createRepo();
    const beforeHead = headCommit(cwd);
    const { runner } = createRunner({
      eas: () => EAS_SUCCESS,
      git: (args) =>
        args[0] === "commit"
          ? { exitCode: 128, stdout: "", stderr: "commit failed" }
          : undefined,
    });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/git commit failed/);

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
          ? { exitCode: 128, stdout: "", stderr: "add failed" }
          : undefined,
    });
    const download = createDownloader();

    await expect(
      updateApk({ cwd, env: { EXPO_TOKEN: TOKEN }, runner, download }),
    ).rejects.toThrow(/git add failed/);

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

    const result = await updateApk({
      cwd,
      env: {},
      apkFile: sourcePath,
      runner,
      download,
    });

    const sourceSha = git(cwd, ["rev-parse", "--short", beforeHead]).trim();
    expect(result.mode).toBe("apk-file");
    expect(result.commitMessage).toBe(
      `${COMMIT_MESSAGE_PREFIX} (source ${sourceSha})`,
    );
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

    expect(readFileSync(join(cwd, APK_REL_PATH)).equals(OLD_APK_BYTES)).toBe(
      true,
    );
    expect(existsSync(join(cwd, "dirty.txt"))).toBe(true);
  });
});
