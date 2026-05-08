import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  AppSettings,
  LogLineEvent,
  MetricsEvent,
  Service,
  StatusChangedEvent,
} from "../types";

// ─── Commands ────────────────────────────────────────────────────────────────

export const tauriApi = {
  getServices(): Promise<Service[]> {
    return invoke<Service[]>("get_services");
  },

  addService(params: {
    name: string;
    path: string;
    command: string;
    args: string[];
    color: string;
  }): Promise<Service> {
    return invoke<Service>("add_service", params);
  },

  updateService(params: {
    id: string;
    name?: string;
    path?: string;
    command?: string;
    args?: string[];
    color?: string;
    enabled?: boolean;
  }): Promise<Service> {
    return invoke<Service>("update_service", params);
  },

  removeService(id: string): Promise<void> {
    return invoke<void>("remove_service", { id });
  },

  reorderService(id: string, direction: number): Promise<void> {
    return invoke<void>("reorder_service", { id, direction });
  },

  startService(id: string): Promise<void> {
    return invoke<void>("start_service", { id });
  },

  stopService(id: string): Promise<void> {
    return invoke<void>("stop_service", { id });
  },

  restartService(id: string): Promise<void> {
    return invoke<void>("restart_service", { id });
  },

  getSettings(): Promise<AppSettings> {
    return invoke<AppSettings>("get_settings");
  },

  saveSettings(settings: AppSettings): Promise<void> {
    return invoke<void>("save_settings_cmd", { settings });
  },

  getDataDirPath(): Promise<string> {
    return invoke<string>("get_data_dir_path");
  },

  pickDirectory(): Promise<string> {
    return invoke<string>("pick_directory");
  },
};

// ─── Event Subscriptions ─────────────────────────────────────────────────────

export function subscribeToLogs(
  callback: (event: LogLineEvent) => void
): Promise<UnlistenFn> {
  return listen<LogLineEvent>("log-line", (e) => callback(e.payload));
}

export function subscribeToStatusChanges(
  callback: (event: StatusChangedEvent) => void
): Promise<UnlistenFn> {
  return listen<StatusChangedEvent>("service-status-changed", (e) =>
    callback(e.payload)
  );
}

export function subscribeToMetrics(
  callback: (event: MetricsEvent) => void
): Promise<UnlistenFn> {
  return listen<MetricsEvent>("service-metrics", (e) => callback(e.payload));
}
