import { useEffect, useMemo, useRef, useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { useSettingsStore } from "../stores/settingsStore";
import { ServiceLogPane } from "./ServiceLogPane";
import type { LogViewMode } from "../types";

interface MergedEntry {
  serviceId: string;
  serviceName: string;
  serviceColor: string;
  timestamp: number;
  line: string;
  stream: string;
}

interface TabbedLogsPanelProps {
  mode: LogViewMode;
}

export function TabbedLogsPanel({ mode }: TabbedLogsPanelProps) {
  if (mode === "tabs") return <TabsView />;
  if (mode === "split") return <SplitView />;
  return <MergedView />;
}

// ── Merged view ───────────────────────────────────────────────────────────────

function MergedView() {
  const { services } = useServiceStore();
  const enabledServices = useMemo(
    () => services.filter((s) => s.enabled !== false),
    [services]
  );
  const { settings } = useSettingsStore();
  // null = show all; otherwise filter to that service id
  const [filterId, setFilterId] = useState<string | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Build merged + sorted log stream
  const merged = useMemo<MergedEntry[]>(() => {
    const entries: MergedEntry[] = [];
    for (const s of enabledServices) {
      if (filterId && s.id !== filterId) continue;
      for (const log of s.logs) {
        entries.push({
          serviceId: s.id,
          serviceName: s.name,
          serviceColor: s.color,
          timestamp: log.timestamp,
          line: log.line,
          stream: log.stream,
        });
      }
    }
    entries.sort((a, b) => a.timestamp - b.timestamp);
    return entries;
  }, [enabledServices, filterId]);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (autoScroll) {
      logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [merged.length, autoScroll]);

  const totalLines = merged.length;
  const hasServices = enabledServices.length > 0;

  const fontSizeClass = {
    xs: "text-xs",
    sm: "text-sm",
    base: "text-base",
  }[settings.logFontSize];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface">
      {/* Filter bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-raised border-b border-surface-border overflow-x-auto flex-shrink-0">
        <button
          onClick={() => setFilterId(null)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
            filterId === null
              ? "bg-accent text-white"
              : "text-gray-400 hover:text-white hover:bg-surface-overlay"
          }`}
        >
          All
        </button>

        {enabledServices.map((s) => (
          <button
            key={s.id}
            onClick={() => setFilterId(filterId === s.id ? null : s.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
              filterId === s.id
                ? "bg-surface-overlay text-white border border-surface-border"
                : "text-gray-400 hover:text-white hover:bg-surface-overlay/60"
            }`}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: s.color }}
            />
            {s.name}
            <span className="text-gray-600 ml-0.5">{s.logs.length}</span>
          </button>
        ))}

        <div className="ml-auto flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-gray-600">{totalLines} lines</span>
          <button
            onClick={() => setAutoScroll((v) => !v)}
            title="Toggle auto-scroll"
            className={`text-xs px-2 py-0.5 rounded transition-colors ${
              autoScroll ? "text-accent hover:text-white" : "text-gray-500 hover:text-white"
            }`}
          >
            {autoScroll ? "↓ Auto" : "↓ Off"}
          </button>
          <button
            onClick={() => {
              const store = useServiceStore.getState();
              if (filterId) {
                store.clearLogs(filterId);
              } else {
                enabledServices.forEach((s) => store.clearLogs(s.id));
              }
            }}
            className="text-xs text-gray-500 hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-surface-overlay"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Log stream */}
      <div
        className={`flex-1 overflow-y-auto p-3 font-mono ${fontSizeClass} leading-relaxed`}
        onScroll={(e) => {
          const el = e.currentTarget;
          const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
          setAutoScroll(atBottom);
        }}
      >
        {!hasServices ? (
          <p className="text-gray-600 italic mt-4 text-center">
            Add a service to get started.
          </p>
        ) : merged.length === 0 ? (
          <p className="text-gray-600 italic mt-4 text-center">
            No logs yet. Start a service to see output here.
          </p>
        ) : (
          merged.map((entry, i) => (
            <div key={i} className="flex gap-2 hover:bg-surface-raised/40 px-1 rounded min-w-0">
              <span className="text-gray-600 flex-shrink-0 tabular-nums">
                {formatTime(entry.timestamp, settings.timestampFormat)}
              </span>
              {filterId === null && (
                <span
                  className="flex-shrink-0 text-[10px] font-semibold px-1.5 rounded"
                  style={{ color: entry.serviceColor, backgroundColor: entry.serviceColor + "22" }}
                >
                  {entry.serviceName}
                </span>
              )}
              {settings.showStderrBadge && entry.stream === "stderr" && (
                <span className="flex-shrink-0 text-red-400">!</span>
              )}
              <span className={`break-all ${entry.stream === "stderr" ? "text-red-300" : "text-gray-200"}`}>
                {entry.line}
              </span>
            </div>
          ))
        )}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
}

// ── Tabs view ─────────────────────────────────────────────────────────────────

function TabsView() {
  const { services } = useServiceStore();
  const enabledServices = useMemo(
    () => services.filter((s) => s.enabled !== false),
    [services]
  );
  const [activeId, setActiveId] = useState<string | null>(null);

  const resolvedId = activeId && enabledServices.find((s) => s.id === activeId)
    ? activeId
    : enabledServices[0]?.id ?? null;

  const activeService = enabledServices.find((s) => s.id === resolvedId) ?? null;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface">
      {/* Tab strip */}
      <div className="flex items-end gap-0 bg-surface-raised border-b border-surface-border overflow-x-auto flex-shrink-0 px-2 pt-1">
        {enabledServices.length === 0 ? (
          <span className="text-xs text-gray-600 px-2 py-2">No services yet.</span>
        ) : (
          enabledServices.map((s) => {
            const isActive = s.id === resolvedId;
            const isRunning = s.status === "running" || s.status === "starting";
            return (
              <button
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-t border-l border-r rounded-t transition-colors whitespace-nowrap -mb-px ${
                  isActive
                    ? "bg-surface text-white border-surface-border"
                    : "bg-transparent text-gray-400 border-transparent hover:text-white hover:bg-surface-overlay/40"
                } ${isRunning ? "shadow-[inset_0_-1px_0_0_rgba(64,192,87,0.55)]" : ""}`}
              >
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${isRunning ? "animate-pulse" : ""}`}
                  style={{ backgroundColor: s.color }}
                />
                {s.name}
                {isRunning && (
                  <span className="text-[10px] text-status-running animate-pulse">●</span>
                )}
                <span className="text-gray-600 text-[10px]">{s.logs.length}</span>
              </button>
            );
          })
        )}
      </div>

      {/* Active tab content */}
      {activeService ? (
        <ServiceLogPane service={activeService} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-600 text-sm italic">
          Add a service to get started.
        </div>
      )}
    </div>
  );
}

// ── Split view ────────────────────────────────────────────────────────────────

function SplitView() {
  const { services } = useServiceStore();
  const enabledServices = useMemo(
    () => services.filter((s) => s.enabled !== false),
    [services]
  );
  const [minimizedIds, setMinimizedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Remove ids that no longer exist after service edits/deletions.
    setMinimizedIds((prev) => {
      const serviceIds = new Set(enabledServices.map((s) => s.id));
      const next = new Set(Array.from(prev).filter((id) => serviceIds.has(id)));
      return next;
    });
  }, [enabledServices]);

  function toggleMinimized(serviceId: string) {
    setMinimizedIds((prev) => {
      const next = new Set(prev);
      if (next.has(serviceId)) {
        next.delete(serviceId);
      } else {
        next.add(serviceId);
      }
      return next;
    });
  }

  if (enabledServices.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600 text-sm italic bg-surface">
        Add a service to get started.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-row min-h-0 bg-surface overflow-hidden">
      {enabledServices.map((s) => {
        if (minimizedIds.has(s.id)) {
          return (
            <MinimizedServicePane
              key={s.id}
              service={s}
              onRestore={() => toggleMinimized(s.id)}
            />
          );
        }

        return (
          <ServiceLogPane
            key={s.id}
            service={s}
            showHeader
            onToggleMinimize={() => toggleMinimized(s.id)}
          />
        );
      })}
    </div>
  );
}

function MinimizedServicePane({
  service,
  onRestore,
}: {
  service: { id: string; name: string; color: string; logs: { line: string }[]; status: string };
  onRestore: () => void;
}) {
  const { services, reorderService } = useServiceStore();
  const serviceIndex = services.findIndex(s => s.id === service.id);
  const canMoveLeft = serviceIndex > 0;
  const canMoveRight = serviceIndex !== -1 && serviceIndex < services.length - 1;

  const isRunning = service.status === "running" || service.status === "starting";

  return (
    <div className="w-[130px] min-w-[130px] flex-shrink-0 border-r border-surface-border bg-surface-raised/60 p-2 flex flex-col gap-2">
      <div className="flex gap-1 w-full">
        <button
          onClick={onRestore}
          title={`Restore ${service.name}`}
          className="h-7 flex-1 rounded-md border border-surface-border text-xs font-semibold text-gray-300 hover:text-white hover:bg-surface-overlay transition-colors"
        >
          Restore
        </button>
        <button
          onClick={() => reorderService(service.id, -1)}
          disabled={!canMoveLeft}
          title={canMoveLeft ? "Move Left" : ""}
          className={`h-7 px-1.5 rounded-md border text-xs font-semibold flex items-center transition-colors ${
            canMoveLeft
              ? "border-surface-border text-gray-400 hover:text-white hover:bg-surface-overlay"
              : "border-transparent text-gray-600 cursor-not-allowed opacity-50"
          }`}
        >
          ◀
        </button>
        <button
          onClick={() => reorderService(service.id, 1)}
          disabled={!canMoveRight}
          title={canMoveRight ? "Move Right" : ""}
          className={`h-7 px-1.5 rounded-md border text-xs font-semibold flex items-center transition-colors ${
            canMoveRight
              ? "border-surface-border text-gray-400 hover:text-white hover:bg-surface-overlay"
              : "border-transparent text-gray-600 cursor-not-allowed opacity-50"
          }`}
        >
          ▶
        </button>
      </div>
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${isRunning ? "animate-pulse" : ""}`}
          style={{ backgroundColor: service.color }}
        />
        <span className="text-xs text-gray-200 truncate">{service.name}</span>
      </div>
      <span className="text-[10px] text-gray-500 tabular-nums">{service.logs.length} lines</span>
    </div>
  );
}

function formatTime(ms: number, format: "24h" | "12h" | "relative"): string {
  if (format === "relative") {
    const diff = Math.floor((Date.now() - ms) / 1000);
    if (diff < 5) return "just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }
  const d = new Date(ms);
  return d.toLocaleTimeString("en-US", {
    hour12: format === "12h",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

