import { useEffect, useRef } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { StatusBadge } from "./StatusBadge";

export function LogsPanel() {
  const { services, selectedServiceId } = useServiceStore();
  const logsEndRef = useRef<HTMLDivElement>(null);

  const selected = services.find((s) => s.id === selectedServiceId);

  // Auto-scroll to bottom when logs update
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selected?.logs.length]);

  if (!selected) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface">
        <div className="text-center">
          <div className="text-4xl mb-3 opacity-20">⬛</div>
          <p className="text-sm text-gray-500">Select a service to view logs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface">
      {/* Log panel header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-border bg-surface-raised flex-shrink-0">
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: selected.color }}
        />
        <span className="font-semibold text-white text-sm">{selected.name}</span>
        <StatusBadge status={selected.status} showLabel />
        {selected.pid && selected.status === "running" && (
          <span className="text-xs text-gray-500 ml-1">PID {selected.pid}</span>
        )}

        {/* Log line count */}
        <span className="ml-auto text-xs text-gray-500">
          {selected.logs.length} lines
        </span>

        {/* Clear logs button */}
        <button
          onClick={() =>
            useServiceStore.getState().clearLogs(selected.id)
          }
          title="Clear logs"
          className="text-xs text-gray-500 hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-surface-overlay"
        >
          Clear
        </button>
      </div>

      {/* Log output */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed">
        {selected.logs.length === 0 ? (
          <p className="text-gray-600 italic">
            {selected.status === "running" || selected.status === "starting"
              ? "Waiting for output..."
              : "No logs. Start the service to see output here."}
          </p>
        ) : (
          selected.logs.map((entry, i) => (
            <div key={i} className="flex gap-3 hover:bg-surface-raised/40 px-1 rounded">
              <span className="text-gray-600 flex-shrink-0 tabular-nums">
                {formatTime(entry.timestamp)}
              </span>
              <span
                className={`flex-shrink-0 w-3 text-center ${
                  entry.stream === "stderr" ? "text-red-400" : "text-gray-600"
                }`}
              >
                {entry.stream === "stderr" ? "!" : "›"}
              </span>
              <span
                className={
                  entry.stream === "stderr" ? "text-red-300" : "text-gray-200"
                }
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

function formatTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
