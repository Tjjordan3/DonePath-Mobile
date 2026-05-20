# DonePath Mobile (Android-first)

**DonePath Mobile** is the Android companion to [DonePath Desktop](https://github.com/Tjjordan3/personal-data-spine) (`personal-data-spine` on branch `v7`). Same local-first SQLite model: Focus stream, Inbox search, in-app capture, and backup import/export.

| App | Version | Bundle ID |
|-----|---------|-----------|
| Desktop | 0.3.6 | `com.tjord.personal-data-spine` |
| Mobile (this repo) | **0.1.0** | `com.tjord.donepath.mobile` |

Mobile and desktop can be installed side by side. Move data between devices by exporting a `.db` file on one app and importing on the other (see Settings).

## Prerequisites

- **Node.js** 22+
- **Rust** stable (`rustup`)
- **Android Studio** with SDK, NDK, and platform tools
- **Java** 17 (Android Gradle)
- **Windows:** Visual Studio Build Tools for Rust (desktop dev only)

## Development

```bash
npm install
npm run tauri android init   # once, after clone
npm run tauri android dev    # emulator or USB device
```

Desktop-only dev (no Android):

```bash
npm run tauri dev
```

## v0.1 scope

- **Focus** — today stream, mark done, snooze, quick capture
- **Inbox** — search + facets, edit items
- **Settings** — theme, SQLite export/import, schema info

Not in v0.1: global shortcuts, floating capture window, graph, Pomodoro, meetings hub, LLM.

## Sync with desktop

When desktop `src/lib/db` or shared UI changes, follow [SYNC_FROM_DESKTOP.md](SYNC_FROM_DESKTOP.md). Keep `CURRENT_SCHEMA_VERSION` identical in both repos.

## Releases

Tag `v0.1.0` (etc.) to build an APK via GitHub Actions (see [.github/workflows/android-release.yml](.github/workflows/android-release.yml)). v0.1 APKs may be unsigned; enable “Install unknown apps” for sideloading.

## License

MIT — see [LICENSE](LICENSE).
