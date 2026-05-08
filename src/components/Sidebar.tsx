import { useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { useSettingsStore } from "../stores/settingsStore";
import { useConfirmStore } from "../stores/confirmStore";
import { StatusBadge } from "./StatusBadge";
import type { ServiceState } from "../types";

interface ServiceBarProps {
  onAddService: () => void;
}

export function Sidebar({ onAddService }: ServiceBarProps) {
  const { services, startService, stopService, restartService } =
    useServiceStore();
  const { settings } = useSettingsStore();
  const { confirm } = useConfirmStore();

  async function handleStop(service: ServiceState) {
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

  return (
    <div className="flex items-center gap-1 px-3 h-9 bg-surface-raised border-b border-surface-border flex-shrink-0 overflow-x-auto select-none">
      <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest pr-2 flex-shrink-0">
        Services
      </span>

      {services.length === 0 ? (
        <button
          onClick={onAddService}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          Add your first service
        </button>
      ) : (
        services
          .filter((s) => s.enabled !== false)
          .map((service) => (
            <ServicePill
              key={service.id}
              service={service}
              onStart={() => startService(service.id)}
              onStop={() => handleStop(service)}
            onRestart={() => restartService(service.id)}
          />
        ))
      )}

      {/* Add button at the end */}
      {services.length > 0 && (
        <button
          onClick={onAddService}
          title="Add service"
          className="flex-shrink-0 ml-1 flex items-center justify-center w-5 h-5 rounded text-gray-500 hover:text-white hover:bg-surface-overlay transition-colors"
        >
          <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
            <path d="M8 1a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5H1.75a.75.75 0 0 1 0-1.5h5.5V1.75A.75.75 0 0 1 8 1z" />
          </svg>
        </button>
      )}
    </div>
  );
}

interface ServicePillProps {
  service: ServiceState;
  onStart: () => void;
  onStop: () => void;
  onRestart: () => void;
}

function ServicePill({ service, onStart, onStop, onRestart }: ServicePillProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isRunning = service.status === "running" || service.status === "starting";

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center gap-1 px-2 h-6 rounded bg-surface-overlay/60 hover:bg-surface-overlay border border-surface-border/60 hover:border-surface-border transition-colors flex-shrink-0 group"
    >
      {/* Color dot */}
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: service.color }}
      />

      {/* Name */}
      <span className="text-xs text-gray-300 group-hover:text-white max-w-[120px] truncate">
        {service.name}
      </span>

      {/* Status or action buttons */}
      {isHovered ? (
        <div className="flex items-center gap-0.5 ml-0.5">
          <button
            onClick={isRunning ? onStop : onStart}
            title={isRunning ? "Stop" : "Start"}
            className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
              isRunning
                ? "text-red-400 hover:bg-red-500/20"
                : "text-green-500 hover:bg-green-500/20"
            }`}
          >
            {isRunning ? <StopIcon /> : <PlayIcon />}
          </button>
          <button
            onClick={onRestart}
            title="Restart"
            className="w-4 h-4 rounded flex items-center justify-center text-gray-400 hover:bg-surface-overlay hover:text-white transition-colors"
          >
            <RestartIcon />
          </button>
        </div>
      ) : (
        <div className="ml-0.5">
          <StatusBadge status={service.status} />
        </div>
      )}
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="9" height="9" fill="currentColor">
      <path d="M3 2.5l10 5.5-10 5.5V2.5z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 16 16" width="9" height="9" fill="currentColor">
      <rect x="3" y="3" width="10" height="10" rx="1" />
    </svg>
  );
}

function RestartIcon() {
  return (
    <svg viewBox="0 0 16 16" width="9" height="9" fill="currentColor">
      <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
      <path d="M8 1.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1 0-1h2.5V2a.5.5 0 0 1 .5-.5z" />
    </svg>
  );
}
