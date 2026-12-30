# eventnetwork

## Updating the Android APK before push (`npm run apk:update`)

`npm run apk:update` refreshes the downloadable APK at
`landing/public/apk/the-event-network.apk` for the current committed HEAD. Run it
on a clean working tree after your feature commits and before pushing the branch
or opening/updating a PR.

### Prerequisites

- Node satisfying `eas-cli@28.5.0`: `^20.18.3 || >=22` (the script invokes the
  pinned `npx --yes eas-cli@28.5.0`; no global `eas` install is needed).
- Dependencies installed in `apps/ui` (`npm install`) so `tsx` and `npx` are
  available.
- A configured git identity (`git config user.name` / `user.email`), because the
  script creates a commit.
- Live mode only: `EXPO_TOKEN` in the environment. It must be an Expo access
  token for the account that owns EAS project
  `5522a113-7eb0-410c-9860-359118306f85` (`basilio61`). The token value is never
  printed, and it is only sent to Expo hosts (`expo.dev` / `expo.io`), never to
  other artifact hosts.

### What it does, in order

1. In live mode, requires `EXPO_TOKEN` and fails with a clear message if it is
   missing. `--apk-file` mode skips this check.
2. Verifies the git working tree is clean (`git status --porcelain` is empty;
   ignored files such as `dist/`, `.env` and `node_modules/` do not count) and
   resolves the HEAD short SHA. A dirty tree fails before any build or host
   change, listing the first few dirty paths.
3. Runs a non-interactive EAS Android `preview` APK build for HEAD with the
   pinned CLI:

   ```sh
   npx --yes eas-cli@28.5.0 build --platform android --profile preview --non-interactive --wait --json
   ```

   The build typically takes 10–30 minutes. The script prints an expectation
   line, relays EAS progress from stderr (redacting the token and signed URL
   query strings), keeps JSON stdout pure, and reads the artifact URL from
   `artifacts.buildUrl` in that JSON.

4. Applies a timeout to the EAS command: default 90 minutes, configurable with
   `APK_UPDATE_TIMEOUT_MS` or `APK_UPDATE_TIMEOUT_MIN`. On expiry it kills the
   child and points at
   `https://expo.dev/accounts/basilio61/projects/ceiboFront/builds`.
5. Downloads the APK over https, with a 300 MiB size cap (Content-Length and
   streaming), then validates it: non-empty, zip `PK` magic, and at least 20 MiB
   (rejects HTML/error pages).
6. Atomically replaces `landing/public/apk/the-event-network.apk` (temp file in
   the same directory plus rename) and commits only that file with a message
   starting `chore: update Android APK` that includes the source short SHA. It
   prints the new APK SHA-256 and uses MiB in size messages.
7. Prints that the commit was created locally and nothing was pushed. It never
   pushes.

Any failure exits non-zero with a short message on stderr, leaves the previous
APK byte-identical, creates no commit, and leaves no temp file in the APK
directory. EAS failures include a bounded, token-redacted stderr tail and the
manual re-run command; git add/commit failures include git's redacted stderr and
confirm the previous APK was restored and no commit was created. Download
errors include a cause code (never the URL or token) and a specific hint for
HTTP 401/403.

`npm run apk:update -- --help` (or `-h`) prints short usage.

### Repository growth warning

Each live run permanently adds another ~85 MB APK blob to git history (the APK
is tracked in git, no Git LFS). Expect the repository to grow with every run.

### Offline test mode (`--apk-file`)

To validate the replace/commit flow without `EXPO_TOKEN`, EAS or network, pass a
local APK file:

```sh
npm run apk:update -- --apk-file /path/to/app.apk
```

It prints an offline-mode header and applies the same clean-tree check, APK
validation, atomic replace and single-file commit. Use a scratch branch or clone
for experiments (the CLI warns not to run it on a production branch); a missing
or invalid file fails like any other error.

### Recovery after an interrupted run

If a run is killed between replacing the APK and committing, restore the tracked
file and remove any leftover temp file.

POSIX:

```sh
git checkout -- landing/public/apk/the-event-network.apk
rm -f landing/public/apk/.the-event-network.apk.tmp-*
```

Windows PowerShell:

```powershell
git checkout -- landing/public/apk/the-event-network.apk
Remove-Item landing/public/apk/.the-event-network.apk.tmp-* -ErrorAction SilentlyContinue
```

### Factoria pre-push integration

In factoria jobs, `npm run apk:update` is the app's `prePushCommand`. After the
approver returns `APPROVE` and **before** pushing the `factory/<id>` branch or
opening/updating the PR, factoria runs it in `apps/ui` with `EXPO_TOKEN` present.
If it fails, factoria does not push or open the PR and reports the script message
to the human.
