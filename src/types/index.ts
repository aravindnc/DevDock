export type ProcessStatus = "running" | "stopped" | "starting" | "crashed";

/** Persisted service configuration */
export interface Service {
  id: string;
  name: string;
  /** Absolute path to the working directory */
  path: string;
  /** Executable (e.g. "node", "npm") */
  command: string;
  /** Arguments passed to the executable */
  args: string[];
  /** Hex color for visual differentiation */
  color: string;
  /** Whether the service is enabled (true by default) */
  enabled?: boolean;
}

/** A single log line from stdout or stderr */
export interface LogEntry {
  timestamp: number;
  line: string;
  stream: "stdout" | "stderr";
}

/** Service with runtime state (in-memory only) */
export interface ServiceState extends Service {
  status: ProcessStatus;
  pid?: number;
  startedAt?: number;
  logs: LogEntry[];
  metrics?: {
    cpuPercent: number;
    memoryMb: number;
  };
}

/** Payload of the "log-line" Tauri event */
export interface LogLineEvent {
  serviceId: string;
  line: string;
  timestamp: number;
  stream: "stdout" | "stderr";
}

/** Payload of the "service-status-changed" Tauri event */
export interface StatusChangedEvent {
  serviceId: string;
  status: ProcessStatus;
  pid?: number;
}

/** Payload of the "service-metrics" Tauri event */
export interface MetricsEvent {
  serviceId: string;
  cpuPercent: number;
  memoryMb: number;
}

/** How the log panel displays service output */
export type LogViewMode = "merged" | "tabs" | "split";

/** Form data when adding a new service */
export interface AddServiceForm {
  name: string;
  path: string;
  command: string;
  args: string;
  color: string;
}

/** Persisted application settings */
export interface AppSettings {
  maxLogsPerService: number;
  logFontSize: "xs" | "sm" | "base";
  timestampFormat: "24h" | "12h" | "relative";
  confirmBeforeStop: boolean;
  confirmBeforeRemove: boolean;
  autoStartOnLaunch: boolean;
  showStderrBadge: boolean;
  /** Where to store services.json: "app" = next to exe, "system" = OS app-data dir */
  configSaveDir: "app" | "system";
}
