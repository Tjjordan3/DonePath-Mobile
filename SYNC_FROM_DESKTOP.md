# Sync from DonePath Desktop

Desktop repo: [personal-data-spine](https://github.com/Tjjordan3/personal-data-spine) (branch `v7`).

When desktop changes, cherry-pick or copy into this repo. **Never bump `CURRENT_SCHEMA_VERSION` in only one repo.**

| Area | Desktop path | Action |
|------|----------------|--------|
| Schema | `src/lib/db/schema.ts` | **Must** merge manually; test migrations on both apps |
| DB helpers | `src/lib/db/*.ts` | Copy items, focus, search, links, types, database, fts |
| Settings / theme | `src/lib/settings.ts`, `src/lib/theme.ts`, `src/index.css` | Copy; tune mobile touch targets in CSS if needed |
| Backup | `src/lib/backup.ts` | Copy; verify dialog/fs still work on Android |
| Focus UI | `src/components/FocusView.tsx` | Adapt (no Pomodoro / global shortcut) |
| Inbox UI | `SearchFacetsBar.tsx`, `ItemList.tsx`, `ItemEditForm.tsx` | Copy if in mobile nav |
| Capture | `CaptureForm.tsx`, `QuickCreateForm.tsx` | Copy |
| Settings backup block | `SettingsPanel.tsx` | Compare with `MobileSettingsPanel.tsx` |
| Rust backup commands | `src-tauri/src/lib.rs` | Keep `get_db_path`, `export_database`, `import_database` in sync |

## Versioning

- Mobile app version (`package.json`, `tauri.conf.json`): **0.1.x** — independent from desktop **0.3.x**
- Database file name: `personal_spine.db` (same as desktop)
- Schema version in DB: must match desktop `CURRENT_SCHEMA_VERSION`

## Components not synced (desktop-only)

`GraphView`, `MeetingsView`, `ProjectsView`, `SubscriptionsView`, `FocusTimerBar`, `CommandPalette`, `windows/Capture.tsx`, `tauri-plugin-global-shortcut`.
