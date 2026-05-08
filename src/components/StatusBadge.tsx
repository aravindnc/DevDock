import type { ProcessStatus } from "../types";

interface StatusBadgeProps {
  status: ProcessStatus;
  showLabel?: boolean;
}

const STATUS_CONFIG: Record<
  ProcessStatus,
  { label: string; color: string; pulse: boolean }
> = {
  running: { label: "running", color: "bg-status-running", pulse: true },
  stopped: { label: "stopped", color: "bg-status-stopped", pulse: false },
  starting: { label: "starting", color: "bg-status-starting", pulse: true },
  crashed: { label: "crashed", color: "bg-status-crashed", pulse: false },
};

export function StatusBadge({ status, showLabel = false }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative flex h-2 w-2">
        {config.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full ${config.color} opacity-60`}
          />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${config.color}`}
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium" style={{ color: getTextColor(status) }}>
          {config.label}
        </span>
      )}
    </span>
  );
}

function getTextColor(status: ProcessStatus): string {
  switch (status) {
    case "running":
      return "#40c057";
    case "stopped":
      return "#868e96";
    case "starting":
      return "#fab005";
    case "crashed":
      return "#fa5252";
  }
}
