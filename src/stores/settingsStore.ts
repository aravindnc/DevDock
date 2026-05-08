import { create } from "zustand";
import type { AppSettings } from "../types";
import { tauriApi } from "../services/tauriApi";

export type { AppSettings };

const DEFAULTS: AppSettings = {
  maxLogsPerService: 2000,
  logFontSize: "xs",
  timestampFormat: "24h",
  confirmBeforeStop: false,
  confirmBeforeRemove: true,
  autoStartOnLaunch: false,
  showStderrBadge: true,
  configSaveDir: "app",
};

interface SettingsStore {
  settings: AppSettings;
  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULTS,

  loadSettings: async () => {
    try {
      const loaded = await tauriApi.getSettings();
      set({ settings: loaded });
    } catch (e) {
      console.error("Failed to load settings:", e);
    }
  },

  updateSetting: async (key, value) => {
    const updated = { ...get().settings, [key]: value };
    set({ settings: updated });
    try {
      await tauriApi.saveSettings(updated);
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  },

  resetSettings: async () => {
    set({ settings: DEFAULTS });
    try {
      await tauriApi.saveSettings(DEFAULTS);
    } catch (e) {
      console.error("Failed to reset settings:", e);
    }
  },
}));
