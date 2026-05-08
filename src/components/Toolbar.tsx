import { useServiceStore } from "../stores/serviceStore";

interface ToolbarProps {
  onAddService: () => void;
  onSettings: () => void;
}

export function Toolbar({ onAddService, onSettings }: ToolbarProps) {
  const { services, selectedServiceId, startService, stopService, restartService, startAll, stopAll } =
    useServiceStore();

  const selected = services.find((s) => s.id === selectedServiceId);
  const isRunning =
    selected?.status === "running" || selected?.status === "starting";

  const anyRunning = services.some(
    (s) => s.status === "running" || s.status === "starting"
  );
  const anyStopped = services.some(
    (s) => s.status === "stopped" || s.status === "crashed"
  );

  return (
    <header className="flex items-center gap-3 px-4 h-11 bg-surface-raised border-b border-surface-border flex-shrink-0">
      {/* App title */}
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-accent flex-shrink-0" />
        <span className="font-semibold text-white text-sm tracking-tight">
          DevDock
        </span>
      </div>

      {/* Global Start All / Stop All */}
      {services.length > 0 && (
        <>
          <div className="w-px h-4 bg-surface-border mx-1" />
          {anyStopped && (
            <ToolbarButton
              onClick={startAll}
              title="Start all services"
              variant="success"
              icon={<PlayIcon />}
              label="Start All"
            />
          )}
          {anyRunning && (
            <ToolbarButton
              onClick={stopAll}
              title="Stop all services"
              variant="danger"
              icon={<StopIcon />}
              label="Stop All"
            />
          )}
        </>
      )}

      {/* Per-service action buttons (shown when a service is selected) */}
      {selected && (
        <>
          <div className="w-px h-4 bg-surface-border mx-1" />

          {!isRunning ? (
            <ToolbarButton
              onClick={() => startService(selected.id)}
              title="Start service"
              variant="success"
              icon={<PlayIcon />}
              label="Start"
            />
          ) : (
            <ToolbarButton
              onClick={() => stopService(selected.id)}
              title="Stop service"
              variant="danger"
              icon={<StopIcon />}
              label="Stop"
            />
          )}

          <ToolbarButton
            onClick={() => restartService(selected.id)}
            title="Restart service"
            variant="neutral"
            icon={<RestartIcon />}
            label="Restart"
          />
        </>
      )}

      {/* Running count badge */}
      <div className="ml-auto flex items-center gap-3">
        {(() => {
          const running = services.filter((s) => s.status === "running").length;
          return running > 0 ? (
            <span className="text-xs text-status-running font-medium">
              {running} running
            </span>
          ) : null;
        })()}

        <button
          onClick={onAddService}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors"
        >
          <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
            <path d="M8 1a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5H1.75a.75.75 0 0 1 0-1.5h5.5V1.75A.75.75 0 0 1 8 1z" />
          </svg>
          Add Service
        </button>

        <button
          onClick={onSettings}
          title="Settings"
          className="flex items-center justify-center w-7 h-7 rounded text-gray-400 hover:text-white hover:bg-surface-overlay transition-colors"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
            <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
            <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115l.094-.319z"/>
          </svg>
        </button>
      </div>
    </header>
  );
}

interface ToolbarButtonProps {
  onClick: () => void;
  title: string;
  variant: "success" | "danger" | "neutral";
  icon: React.ReactNode;
  label: string;
}

function ToolbarButton({ onClick, title, variant, icon, label }: ToolbarButtonProps) {
  const variantClasses = {
    success:
      "text-status-running hover:bg-green-500/15 hover:text-green-400 border-status-running/30",
    danger:
      "text-status-crashed hover:bg-red-500/15 hover:text-red-400 border-status-crashed/30",
    neutral: "text-gray-400 hover:bg-surface-overlay hover:text-white border-surface-border",
  };

  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-medium transition-colors ${variantClasses[variant]}`}
    >
      {icon}
      {label}
    </button>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <path d="M3 2.5l10 5.5-10 5.5V2.5z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <rect x="3" y="3" width="10" height="10" rx="1" />
    </svg>
  );
}

function RestartIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
      <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
      <path d="M8 1.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1 0-1h2.5V2a.5.5 0 0 1 .5-.5z" />
    </svg>
  );
}
