import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { emit } from "@tauri-apps/api/event";
import {
  exportSqliteBackup,
  formatLastBackup,
  importSqliteRestore,
} from "../lib/backup";
import { getSchemaVersion, CURRENT_SCHEMA_VERSION } from "../lib/db/schema";
import { loadSettings } from "../lib/settings";
import { ThemeToggle } from "./ThemeToggle";

interface MobileSettingsPanelProps {
  onToast: (message: string, kind: "success" | "error") => void;
  onRestored: () => void;
}

export function MobileSettingsPanel({
  onToast,
  onRestored,
}: MobileSettingsPanelProps) {
  const [dbPath, setDbPath] = useState<string | null>(null);
  const [schemaVersion, setSchemaVersion] = useState<number | null>(null);
  const [backupBusy, setBackupBusy] = useState(false);
  const appSettings = loadSettings();

  useEffect(() => {
    void invoke<string>("get_db_path").then(setDbPath).catch(() => {});
    void getSchemaVersion().then(setSchemaVersion).catch(() => {});
  }, []);

  async function handleExportSqlite() {
    setBackupBusy(true);
    try {
      const path = await exportSqliteBackup();
      if (path) onToast("SQLite backup saved.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Export failed", "error");
    } finally {
      setBackupBusy(false);
    }
  }

  async function handleRestore() {
    const ok = window.confirm(
      "Restore will replace your entire local database with the chosen backup file. Continue?",
    );
    if (!ok) return;
    setBackupBusy(true);
    try {
      const restored = await importSqliteRestore();
      if (!restored) return;
      await emit("item:saved", {});
      onRestored();
      onToast("Database restored.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Restore failed", "error");
    } finally {
      setBackupBusy(false);
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-auto px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <h2 className="text-pds-base font-semibold text-pds-text">Settings</h2>
      <p className="mt-1 text-pds-sm text-pds-muted">DonePath Mobile v0.1.0</p>

      <section className="mt-6 space-y-3 rounded-lg border border-pds-border p-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-pds-muted">
          Appearance
        </h3>
        <ThemeToggle />
      </section>

      <section className="mt-4 space-y-2 rounded-lg border border-pds-border p-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-pds-muted">
          Backup &amp; data
        </h3>
        <p className="text-pds-caption leading-relaxed text-pds-subtle">
          Your data lives in a local SQLite file on this device. To move data
          from{" "}
          <a
            href="https://github.com/Tjjordan3/personal-data-spine"
            className="text-emerald-700 underline dark:text-emerald-400"
          >
            DonePath Desktop
          </a>
          , export a <code className="text-pds-text">.db</code> file on your PC,
          transfer it to this phone, then import here (or the reverse).
        </p>
        {dbPath && (
          <p className="break-all text-pds-caption text-pds-muted">
            <span className="font-medium text-pds-text">Database: </span>
            {dbPath}
          </p>
        )}
        <p className="text-pds-caption text-pds-muted">
          Schema v{schemaVersion ?? "…"}
          {schemaVersion !== null &&
            schemaVersion < CURRENT_SCHEMA_VERSION &&
            ` (migrating to v${CURRENT_SCHEMA_VERSION}…)`}
        </p>
        <p className="text-pds-caption text-pds-muted">
          Last backup: {formatLastBackup(appSettings.lastBackupAt)}
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={backupBusy}
            onClick={() => void handleExportSqlite()}
            className="pds-btn-primary min-h-11 px-4 py-2 text-pds-sm disabled:opacity-50"
          >
            Export SQLite backup
          </button>
          <button
            type="button"
            disabled={backupBusy}
            onClick={() => void handleRestore()}
            className="min-h-11 rounded border border-red-800/60 px-4 py-2 text-pds-sm text-red-500 disabled:opacity-50"
          >
            Import / restore…
          </button>
        </div>
        <p className="text-pds-caption text-red-400/90">
          Restore overwrites your current database. Export first if unsure.
        </p>
      </section>

      <section className="mt-4 space-y-2 rounded-lg border border-pds-border p-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-pds-muted">
          Privacy
        </h3>
        <p className="text-pds-caption leading-relaxed text-pds-muted">
          DonePath Mobile v0.1 does not enable cloud LLM features. All task and
          focus data stays on your device unless you export a backup file.
        </p>
      </section>
    </div>
  );
}
