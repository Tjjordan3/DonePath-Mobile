import { useState, type MouseEvent } from "react";
import { emit } from "@tauri-apps/api/event";
import { setItemStatus, updateItem } from "../lib/db/items";
import type { Item } from "../lib/db/types";
import {
  FOCUS_SCHEDULE_BTN,
  TaskScheduleActions,
} from "./TaskScheduleActions";

interface FocusTaskActionsProps {
  task: Item;
  onChanged: () => void;
  onToast?: (message: string, kind: "success" | "error") => void;
}

const btn =
  "min-h-11 rounded border border-pds-border px-2 py-1 text-pds-caption text-pds-muted hover:bg-pds-panel-2 hover:text-pds-text";

export function FocusTaskActions({
  task,
  onChanged,
  onToast,
}: FocusTaskActionsProps) {
  const [busy, setBusy] = useState(false);

  async function notifySaved() {
    await emit("item:saved", {});
    onChanged();
  }

  async function handleDone() {
    setBusy(true);
    try {
      await setItemStatus(task.id, "done");
      await notifySaved();
      onToast?.("Task marked done.", "success");
    } catch (err) {
      onToast?.(
        err instanceof Error ? err.message : "Could not mark done",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleLogOutcome() {
    const note = window.prompt("Log outcome (one line):", "");
    if (note === null) return;
    setBusy(true);
    try {
      await updateItem(task.id, {
        metadata: {
          outcome: note.trim() || null,
        },
      });
      await setItemStatus(task.id, "done");
      await notifySaved();
      onToast?.("Outcome saved.", "success");
    } catch (err) {
      onToast?.(
        err instanceof Error ? err.message : "Could not save outcome",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="flex flex-col gap-1"
      onClick={(e: MouseEvent) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleDone()}
          className={btn}
        >
          Done
        </button>
        <TaskScheduleActions
          task={task}
          onChanged={onChanged}
          onToast={onToast}
          buttonClassName={FOCUS_SCHEDULE_BTN}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleLogOutcome()}
          className={btn}
          title="Mark done and save a one-line outcome"
        >
          Log outcome
        </button>
      </div>
    </div>
  );
}
