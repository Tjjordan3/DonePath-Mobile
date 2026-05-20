# Releasing DonePath Mobile

## Version tags

Use app version tags: `v0.1.0`, `v0.1.1`, …

1. Bump `version` in `package.json` and `src-tauri/tauri.conf.json` (and `src-tauri/Cargo.toml`).
2. Commit and push.
3. `git tag v0.1.0 && git push origin v0.1.0`
4. GitHub Actions **Android Release** uploads an APK to the GitHub Release.

## Local Android build

```bash
npm ci
npm run tauri android build
```

APK path is under `src-tauri/gen/android/` (see workflow logs).

## Signing (later)

Play Store requires an upload key and AAB. v0.1 sideloads unsigned or debug APKs; document “unknown sources” for testers.

## Backup compatibility smoke test

With desktop **0.3.6** and mobile **0.1.0**:

1. Desktop: Settings → Export SQLite backup → `test-roundtrip.db`
2. Copy file to phone (or emulator shared storage)
3. Mobile: Settings → Import / restore → pick `test-roundtrip.db`
4. Verify Focus/Inbox show desktop items; create a task on mobile; export again
5. Desktop: Import that file; confirm the new task appears

Schema version in both apps must match (`CURRENT_SCHEMA_VERSION` in `src/lib/db/schema.ts`).

Automated check: `npm test` runs `schema-compat` against desktop when checked out as a sibling folder `../personal-data-spine`.
