import { create } from "zustand";
import { tauriApi } from "../services/tauriApi";
import { useSettingsStore } from "./settingsStore";
import type { LogEntry, ProcessStatus, Service, ServiceState } from "../types";

interface ServiceStore {
  services: ServiceState[];
  selectedServiceId: string | null;
  viewingServiceIds: Set<string>;

  // ── Initialization ──────────────────────────────────────────────────────
  loadServices: () => Promise<void>;

  // ── Selection ───────────────────────────────────────────────────────────
  selectService: (id: string | null) => void;
  toggleViewService: (id: string) => void;

  // ── CRUD ────────────────────────────────────────────────────────────────
  addService: (params: {
    name: string;
    path: string;
    command: string;
    args: string[];
    color: string;
  }) => Promise<void>;
  updateService: (id: string, params: {
    name?: string;
    path?: string;
    command?: string;
    args?: string[];
    color?: string;
    enabled?: boolean;
  }) => Promise<void>;
  removeService: (id: string) => Promise<void>;
  reorderService: (id: string, direction: number) => Promise<void>;

  // ── Process Control ─────────────────────────────────────────────────────
  startService: (id: string) => Promise<void>;
  stopService: (id: string) => Promise<void>;
  restartService: (id: string) => Promise<void>;  startAll: () => Promise<void>;
  stopAll: () => Promise<void>;
  // ── Runtime State Updates (called from event listeners) ──────────────
  appendLog: (serviceId: string, entry: LogEntry) => void;
  updateStatus: (serviceId: string, status: ProcessStatus, pid?: number) => void;
  updateMetrics: (serviceId: string, cpuPercent: number, memoryMb: number) => void;
  clearLogs: (serviceId: string) => void;
}

function serviceToState(service: Service): ServiceState {
  return { ...service, status: "stopped", logs: [] };
}

export const useServiceStore = create<ServiceStore>((set) => ({
  services: [],
  selectedServiceId: null,
  viewingServiceIds: new Set(),

  loadServices: async () => {
    const services = await tauriApi.getServices();
    set({ services: services.map(serviceToState) });
  },

  selectService: (id) => set({ selectedServiceId: id, viewingServiceIds: id ? new Set([id]) : new Set() }),

  toggleViewService: (id) => {
    set((state) => {
      const newViewing = new Set(state.viewingServiceIds);
      if (newViewing.has(id)) {
        newViewing.delete(id);
      } else {
        newViewing.add(id);
      }
      return { viewingServiceIds: newViewing, selectedServiceId: id };
    });
  },

  addService: async (params) => {
    const service = await tauriApi.addService(params);
    set((state) => ({
      services: [...state.services, serviceToState(service)],
      selectedServiceId: service.id,
    }));
  },

  updateService: async (id, params) => {
    const updated = await tauriApi.updateService({ id, ...params });
    set((state) => ({
      services: state.services.map((s) =>
        s.id === id ? { ...s, ...updated, status: s.status, logs: s.logs, metrics: s.metrics, pid: s.pid, startedAt: s.startedAt } : s
      ),
    }));
  },

  removeService: async (id) => {
    await tauriApi.removeService(id);
    set((state) => ({
      services: state.services.filter((s) => s.id !== id),
      selectedServiceId:
        state.selectedServiceId === id ? null : state.selectedServiceId,
      viewingServiceIds: new Set(
        Array.from(state.viewingServiceIds).filter((sid) => sid !== id)
      ),
    }));
  },

  reorderService: async (id, direction) => {
    await tauriApi.reorderService(id, direction);
    set((state) => {
      const index = state.services.findIndex((s) => s.id === id);
      if (index === -1) return state;
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= state.services.length) return state;
      const newServices = [...state.services];
      const [service] = newServices.splice(index, 1);
      newServices.splice(newIndex, 0, service);
      return { services: newServices };
    });
  },

  startService: async (id) => {
    set((state) => ({
      services: state.services.map((s) =>
        s.id === id ? { ...s, status: "starting" as ProcessStatus } : s
      ),
    }));
    await tauriApi.startService(id);
  },

  stopService: async (id) => {
    await tauriApi.stopService(id);
  },

  restartService: async (id) => {
    set((state) => ({
      services: state.services.map((s) =>
        s.id === id ? { ...s, status: "starting" as ProcessStatus, logs: [] } : s
      ),
      viewingServiceIds: new Set([...state.viewingServiceIds, id]),
    }));
    await tauriApi.restartService(id);
  },

  startAll: async () => {
    const { services } = useServiceStore.getState();
    const stopped = services.filter(
      (s) => (s.status === "stopped" || s.status === "crashed") && s.enabled !== false
    );
    await Promise.allSettled(stopped.map((s) => tauriApi.startService(s.id)));
  },

  stopAll: async () => {
    const { services } = useServiceStore.getState();
    const running = services.filter(
      (s) => s.status === "running" || s.status === "starting"
    );
    await Promise.allSettled(running.map((s) => tauriApi.stopService(s.id)));
  },

  appendLog: (serviceId, entry) => {
    const maxLogs = useSettingsStore.getState().settings.maxLogsPerService;
    set((state) => ({
      services: state.services.map((s) => {
        if (s.id !== serviceId) return s;
        const logs =
          s.logs.length >= maxLogs
            ? [...s.logs.slice(-maxLogs + 1), entry]
            : [...s.logs, entry];
        return { ...s, logs };
      }),
    }));
  },

  updateStatus: (serviceId, status, pid) => {
    set((state) => ({
      services: state.services.map((s) => {
        if (s.id !== serviceId) return s;
        const isStopped = status === "stopped" || status === "crashed";
        return {
          ...s,
          status,
          pid: pid ?? s.pid,
          startedAt: status === "running" ? Date.now() : (isStopped ? undefined : s.startedAt),
          metrics: isStopped ? undefined : s.metrics,
        };
      }),
    }));
  },

  updateMetrics: (serviceId, cpuPercent, memoryMb) => {
    set((state) => ({
      services: state.services.map((s) =>
        s.id === serviceId ? { ...s, metrics: { cpuPercent, memoryMb } } : s
      ),
    }));
  },

  clearLogs: (serviceId: string) => {
    set((state) => ({
      services: state.services.map((s) =>
        s.id === serviceId ? { ...s, logs: [] } : s
      ),
    }));
  },
}));
