# eventnetwork

## Updating the Android APK before push (`npm run apk:update`)

`npm run apk:update` refreshes the downloadable APK at
`landing/public/apk/the-event-network.apk` for the current committed HEAD. Run it
on a clean working tree after your feature commits and before pushing the branch
or opening/updating a PR.

It runs, in order:

1. Verifies the git working tree is clean (`git status --porcelain` is empty) and
   resolves the HEAD short SHA. A dirty tree fails before any build or host change.
2. Requires `EXPO_TOKEN` in the environment and fails with a clear message if it
   is missing. The token value is never printed, and it is only sent to Expo
   artifact hosts if the download requires auth.
3. Runs a non-interactive EAS Android `preview` APK build for HEAD with the
   pinned `eas-cli` version (`npx --yes eas-cli@28.5.0 build --platform android
--profile preview --non-interactive --wait --json`) and reads the artifact URL
   from EAS's JSON output.
4. Downloads the APK and validates it: non-empty, zip `PK` magic, and at least
   20 MiB (rejects HTML/error pages).
5. Atomically replaces `landing/public/apk/the-event-network.apk` (temp file in
   the same directory plus rename) and commits only that file with a message
   starting `chore: update Android APK` that includes the source short SHA.
6. Never pushes. Any failure exits non-zero with a short message on stderr and
   leaves the previous APK byte-identical, creates no commit, and leaves no temp
   file in the APK directory.

EAS builds typically take 10–30 minutes. The first live run requires a valid
`EXPO_TOKEN` for the Expo account that owns the EAS project.

### Offline test mode (`--apk-file`)

To validate the replace/commit flow without `EXPO_TOKEN`, EAS or network, pass a
local APK file:

```sh
npm run apk:update -- --apk-file /path/to/app.apk
```

It applies the same clean-tree check, APK validation, atomic replace and
single-file commit. Use a scratch branch or clone for experiments; a missing or
invalid file fails like any other error.

### Factoria pre-push integration

In factoria jobs, `npm run apk:update` is the app's `prePushCommand`. After the
approver returns `APPROVE` and **before** pushing the `factory/<id>` branch or
opening/updating the PR, factoria runs it in `apps/ui` with `EXPO_TOKEN` present.
If it fails, factoria does not push or open the PR and reports the script message
to the human.
