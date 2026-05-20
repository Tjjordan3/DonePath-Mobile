import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { FocusView } from "./components/FocusView";
import { ItemList } from "./components/ItemList";
import {
  SearchFacetsBar,
  type FacetState,
} from "./components/SearchFacetsBar";
import { QuickCreateForm } from "./components/QuickCreateForm";
import { CaptureForm } from "./components/CaptureForm";
import { ItemEditForm } from "./components/ItemEditForm";
import { MobileSettingsPanel } from "./components/MobileSettingsPanel";
import { getItemById } from "./lib/db/items";
import { searchWithFacets, type SearchResult } from "./lib/db/search";
import type { Item } from "./lib/db/types";
import type { QuickCreateItemType } from "./components/QuickCreateForm";
import type { FocusEntry } from "./lib/db/focus";

type Tab = "focus" | "inbox" | "settings";

const DEFAULT_FACETS: FacetState = {
  query: "",
  type: "all",
  tag: "all",
  status: "active",
  dateFrom: "",
  dateTo: "",
  dueSoon: false,
};

export default function App() {
  const [tab, setTab] = useState<Tab>("focus");
  const [facets, setFacets] = useState<FacetState>(DEFAULT_FACETS);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    kind: "success" | "error";
  } | null>(null);
  const [focusStatsTick, setFocusStatsTick] = useState(0);
  const [quickCreateType, setQuickCreateType] =
    useState<QuickCreateItemType | null>(null);
  const [captureOpen, setCaptureOpen] = useState(false);
  const toastHideRef = useRef<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string, kind: "success" | "error") => {
    if (toastHideRef.current != null) window.clearTimeout(toastHideRef.current);
    setToast({ message, kind });
    toastHideRef.current = window.setTimeout(() => {
      setToast(null);
      toastHideRef.current = null;
    }, 3800);
  }, []);

  const refreshInbox = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchWithFacets({
        query: facets.query,
        type: facets.type,
        tag: facets.tag,
        status: facets.status,
        dateFrom: facets.dateFrom || undefined,
        dateTo: facets.dateTo || undefined,
        dueSoon: facets.dueSoon,
      });
      setResults(data);
      if (selectedId) {
        const item = await getItemById(selectedId);
        setSelectedItem(item);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load items");
    } finally {
      setLoading(false);
    }
  }, [facets, selectedId]);

  useEffect(() => {
    if (tab === "inbox") void refreshInbox();
  }, [refreshInbox, tab]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedItem(null);
      setEditing(false);
      return;
    }
    void getItemById(selectedId).then(setSelectedItem);
  }, [selectedId]);

  useEffect(() => {
    const unlisten = listen("item:saved", () => {
      setFocusStatsTick((t) => t + 1);
      if (tab === "inbox") void refreshInbox();
    });
    return () => {
      void unlisten.then((fn) => fn());
    };
  }, [refreshInbox, tab]);

  function handleSelectFromFocus(id: string, _kind: FocusEntry["kind"]) {
    setSelectedId(id);
    setEditing(true);
    setTab("inbox");
  }

  function openQuickCreate(type: QuickCreateItemType) {
    setQuickCreateType(type);
    setTab("inbox");
  }

  function handleQuickCreateDone() {
    setQuickCreateType(null);
    setFocusStatsTick((t) => t + 1);
    void refreshInbox();
  }

  async function handleRestoreComplete() {
    setFocusStatsTick((t) => t + 1);
    setTab("focus");
    showToast("Database restored. Restart the app if lists look stale.", "success");
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-pds-bg text-pds-text">
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {tab === "focus" && (
          <FocusView
            statsTick={focusStatsTick}
            onSelectItem={handleSelectFromFocus}
            onQuickCreate={openQuickCreate}
            onToast={showToast}
          />
        )}

        {tab === "inbox" && !editing && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="border-b border-pds-border px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <h2 className="text-pds-base font-semibold">Inbox</h2>
            </div>
            <SearchFacetsBar
              facets={facets}
              searchRef={searchRef}
              onChange={(patch) =>
                setFacets((prev) => ({ ...prev, ...patch }))
              }
            />
            <ItemList
              results={results}
              loading={loading}
              error={error}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                setEditing(true);
              }}
              onChanged={() => void refreshInbox()}
              onToast={showToast}
              onEdit={(id) => {
                setSelectedId(id);
                setEditing(true);
              }}
            />
          </div>
        )}

        {tab === "inbox" && editing && selectedItem && (
          <div className="flex min-h-0 flex-1 flex-col overflow-auto">
            <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-pds-border bg-pds-bg px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setSelectedId(null);
                }}
                className="min-h-11 px-2 text-pds-sm text-pds-muted"
              >
                Back
              </button>
            </div>
            <ItemEditForm
              item={selectedItem}
              onSaved={(item) => {
                setSelectedItem(item);
                setEditing(false);
                setFocusStatsTick((t) => t + 1);
                void refreshInbox();
                showToast("Saved.", "success");
              }}
              onCancel={() => {
                setEditing(false);
              }}
              onToast={showToast}
            />
          </div>
        )}

        {tab === "inbox" && quickCreateType && !editing && (
          <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/50 p-0">
            <div className="max-h-[85dvh] overflow-auto rounded-t-xl border border-pds-border bg-pds-bg p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-pds-sm font-medium text-pds-text">
                  New {quickCreateType}
                </h3>
                <button
                  type="button"
                  onClick={() => setQuickCreateType(null)}
                  className="min-h-11 px-2 text-pds-sm text-pds-muted"
                >
                  Close
                </button>
              </div>
              <QuickCreateForm
                type={quickCreateType}
                onCreated={() => handleQuickCreateDone()}
                onToast={showToast}
              />
            </div>
          </div>
        )}

        {tab === "settings" && (
          <MobileSettingsPanel
            onToast={showToast}
            onRestored={() => void handleRestoreComplete()}
          />
        )}
      </main>

      {(tab === "focus" || tab === "inbox") && !editing && (
        <button
          type="button"
          aria-label="Quick capture"
          onClick={() => setCaptureOpen(true)}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl font-light text-white shadow-lg active:bg-emerald-700"
        >
          +
        </button>
      )}

      {captureOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-pds-bg">
          <div className="flex items-center justify-between border-b border-pds-border px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <h2 className="text-pds-base font-semibold">Quick capture</h2>
            <button
              type="button"
              onClick={() => setCaptureOpen(false)}
              className="min-h-11 px-2 text-pds-sm text-pds-muted"
            >
              Close
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4">
            <CaptureForm
              variant="inline"
              onClose={() => setCaptureOpen(false)}
              onSaved={() => {
                setCaptureOpen(false);
                setFocusStatsTick((t) => t + 1);
                if (tab === "inbox") void refreshInbox();
                showToast("Captured.", "success");
              }}
            />
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed left-4 right-4 top-[max(1rem,env(safe-area-inset-top))] z-50 rounded-lg px-4 py-3 text-pds-sm shadow-lg ${
            toast.kind === "success"
              ? "bg-emerald-900/90 text-emerald-100"
              : "bg-red-950/90 text-red-100"
          }`}
        >
          {toast.message}
        </div>
      )}

      <nav
        className="flex shrink-0 border-t border-pds-border bg-pds-panel pb-[max(0.25rem,env(safe-area-inset-bottom))]"
        aria-label="Main"
      >
        {(
          [
            ["focus", "Focus"],
            ["inbox", "Inbox"],
            ["settings", "Settings"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setEditing(false);
              setQuickCreateType(null);
            }}
            className={`flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 text-pds-caption font-medium ${
              tab === id
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-pds-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
