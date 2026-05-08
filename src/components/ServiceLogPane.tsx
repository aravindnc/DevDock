import { useEffect, useRef, useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { useSettingsStore } from "../stores/settingsStore";
import { useConfirmStore } from "../stores/confirmStore";
import type { ServiceState } from "../types";

interface ServiceLogPaneProps {
  service: ServiceState;
  /** Show a header bar with the service name (used in split mode) */
  showHeader?: boolean;
  onToggleMinimize?: () => void;
}

function useUptime(startedAt: number | undefined): string {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  if (!startedAt) return "";
  const secs = Math.floor((Date.now() - startedAt) / 1000);
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return `${h}h ${m}m`;
}

export function ServiceLogPane({ service, showHeader = false, onToggleMinimize }: ServiceLogPaneProps) {
  const { clearLogs, startService, stopService, restartService, services, reorderService } = useServiceStore();
  const { settings } = useSettingsStore();
  const { confirm } = useConfirmStore();
  const [autoScroll, setAutoScroll] = useState(true);
  const uptime = useUptime(service.startedAt);

  async function handleStop() {
    if (settings.confirmBeforeStop) {
      const ok = await confirm({
        title: `Stop ${service.name}?`,
        message: `Are you sure you want to stop "${service.name}"?`,
        confirmLabel: "Stop",
        variant: "danger",
      });
      if (!ok) return;
    }
    stopService(service.id);
  }

  async function handleClearLogs() {
    const ok = await confirm({
      title: "Clear logs?",
      message: `Clear all logs for "${service.name}"? This cannot be undone.`,
      confirmLabel: "Clear",
      variant: "danger",
    });
    if (!ok) return;
    clearLogs(service.id);
  }
  const logsEndRef = useRef<HTMLDivElement>(null);
  const isRunning = service.status === "running" || service.status === "starting";
  
  const serviceIndex = services.findIndex(s => s.id === service.id);
  const canMoveLeft = serviceIndex > 0;
  const canMoveRight = serviceIndex !== -1 && serviceIndex < services.length - 1;

  const fontSizeClass = {
    xs: "text-xs",
    sm: "text-sm",
    base: "text-base",
  }[settings.logFontSize];

  useEffect(() => {
    if (autoScroll) {
      logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [service.logs.length, autoScroll]);

  return (
    <div className="flex flex-col min-h-0 flex-1 bg-surface border-r border-surface-border last:border-r-0">
      {/* Per-pane header (split mode) — two-row layout so buttons never crop */}
      {showHeader && (
        <div
          className={`flex flex-col px-3 py-2 gap-1.5 bg-surface-raised border-b border-surface-border flex-shrink-0 ${
            isRunning ? "running-pane-header" : ""
          }`}
        >
          {/* Row 1: service identity + metrics */}
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                isRunning ? "running-status-dot" : ""
              }`}
              style={{ backgroundColor: service.color }}
            />
            <span className="text-sm font-semibold text-white truncate flex-1">{service.name}</span>
            {isRunning && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {uptime && (
                  <span className="text-[10px] text-gray-400 tabular-nums" title="Uptime">
                    ⏱ {uptime}
                  </span>
                )}
                {service.metrics && (
                  <>
                    <span
                      className="text-[10px] tabular-nums"
                      style={{ color: service.metrics.cpuPercent > 80 ? "#f87171" : service.metrics.cpuPercent > 40 ? "#fbbf24" : "#6ee7b7" }}
                      title="CPU usage"
                    >
                      CPU {service.metrics.cpuPercent.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-gray-400 tabular-nums" title="Memory usage">
                      {service.metrics.memoryMb < 1024
                        ? `${service.metrics.memoryMb.toFixed(0)} MB`
                        : `${(service.metrics.memoryMb / 1024).toFixed(1)} GB`}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Row 2: action buttons */}
          <div className="flex items-center gap-1.5">
            {isRunning && (
              <button
                onClick={() => restartService(service.id)}
                title="Restart"
                className="h-7 px-3 rounded-md border border-surface-border text-xs font-semibold text-gray-300 hover:bg-surface-overlay hover:text-white transition-colors flex items-center gap-1"
              >
                <RestartMiniIcon />
                Restart
              </button>
            )}
            <button
              onClick={() => (isRunning ? handleStop() : startService(service.id))}
              title={isRunning ? "Stop" : "Start"}
              className={`h-7 px-3 rounded-md border text-xs font-semibold flex items-center gap-1 transition-colors ${
                isRunning
                  ? "text-red-300 border-red-500/40 hover:bg-red-500/20 running-action-btn"
                  : "text-green-300 border-green-500/40 hover:bg-green-500/20"
              }`}
            >
              {isRunning ? <StopMiniIcon /> : <PlayMiniIcon />}
              {isRunning ? "Stop" : "Start"}
            </button>
            <div className="flex-1" />
            <button
              onClick={() => reorderService(service.id, -1)}
              disabled={!canMoveLeft}
              title={canMoveLeft ? "Move Left" : ""}
              className={`h-7 px-2 rounded-md border text-xs font-semibold flex items-center transition-colors ${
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
              className={`h-7 px-2 rounded-md border text-xs font-semibold flex items-center transition-colors ${
                canMoveRight
                  ? "border-surface-border text-gray-400 hover:text-white hover:bg-surface-overlay"
                  : "border-transparent text-gray-600 cursor-not-allowed opacity-50"
              }`}
            >
              ▶
            </button>
            {onToggleMinimize && (
              <button
                onClick={onToggleMinimize}
                title="Minimize panel"
                className="h-7 px-3 rounded-md border border-surface-border text-xs font-semibold text-gray-400 hover:text-white hover:bg-surface-overlay transition-colors flex items-center gap-1"
              >
                <MinimizeIcon />
                Minimize
              </button>
            )}
            <button
              onClick={() => setAutoScroll((v) => !v)}
              title="Toggle auto-scroll"
              className={`h-7 px-3 rounded-md border text-xs font-semibold transition-colors flex items-center gap-1 ${
                autoScroll
                  ? "text-accent border-accent/40 hover:bg-accent/10"
                  : "text-gray-400 border-surface-border hover:text-white hover:bg-surface-overlay"
              }`}
            >
              ↓ Auto Scroll
            </button>
            <button
              onClick={handleClearLogs}
              className="h-7 px-3 rounded-md border border-surface-border text-xs font-semibold text-gray-400 hover:text-white hover:bg-surface-overlay transition-colors flex items-center gap-1"
              title="Clear logs"
            >
              ✕ Clear Logs
              {service.logs.length > 0 && (
                <span className="ml-1 px-1 py-0.5 rounded bg-surface-overlay text-[10px] tabular-nums text-gray-500">
                  {service.logs.length}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Log stream */}
      <div
        className={`flex-1 overflow-y-auto p-2 font-mono ${fontSizeClass} leading-relaxed min-h-0`}
        onScroll={(e) => {
          const el = e.currentTarget;
          const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
          setAutoScroll(atBottom);
        }}
      >
        {service.logs.length === 0 ? (
          <p className="text-gray-600 italic mt-4 text-center text-xs">
            No logs yet.
          </p>
        ) : (
          service.logs.map((entry, i) => (
            <div
              key={i}
              className="flex gap-2 hover:bg-surface-raised/40 px-1 rounded min-w-0"
            >
              <span className="text-gray-600 flex-shrink-0 tabular-nums">
                {formatTime(entry.timestamp, settings.timestampFormat)}
              </span>
              {settings.showStderrBadge && entry.stream === "stderr" && (
                <span className="flex-shrink-0 text-red-400">!</span>
              )}
              <span
                className={`break-all ${
                  entry.stream === "stderr" ? "text-red-300" : "text-gray-200"
                }`}
              >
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

function PlayMiniIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <path d="M3 2.5l10 5.5-10 5.5V2.5z" />
    </svg>
  );
}

function StopMiniIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <rect x="3" y="3" width="10" height="10" rx="1" />
    </svg>
  );
}

function RestartMiniIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
      <path d="M8 1.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1 0-1h2.5V2a.5.5 0 0 1 .5-.5z" />
    </svg>
  );
}

function MinimizeIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <rect x="2" y="7" width="12" height="2" rx="1" />
    </svg>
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
