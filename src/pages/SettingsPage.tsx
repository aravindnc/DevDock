import { useEffect, useState } from "react";
import { useSettingsStore, type AppSettings } from "../stores/settingsStore";
import { tauriApi } from "../services/tauriApi";

interface SettingsPageProps {
  onClose: () => void;
}

export function SettingsPage({ onClose }: SettingsPageProps) {
  const { settings, updateSetting, resetSettings } = useSettingsStore();
  const [dataDirPath, setDataDirPath] = useState<string>("");

  useEffect(() => {
    tauriApi.getDataDirPath().then(setDataDirPath).catch(() => {});
  }, [settings.configSaveDir]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-surface-border bg-surface-raised flex-shrink-0">
        <button
          onClick={onClose}
          className="flex items-center justify-center w-6 h-6 rounded text-gray-400 hover:text-white hover:bg-surface-overlay transition-colors"
          title="Back"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
            <path d="M6.78 1.97a.75.75 0 0 1 0 1.06L3.81 6h9.44a.75.75 0 0 1 0 1.5H3.81l2.97 2.97a.75.75 0 1 1-1.06 1.06L1.47 7.28a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0z" />
          </svg>
        </button>
        <h1 className="text-sm font-semibold text-white">Settings</h1>
        <button
          onClick={resetSettings}
          className="ml-auto text-xs text-gray-500 hover:text-white transition-colors px-2 py-1 rounded hover:bg-surface-overlay"
        >
          Reset to defaults
        </button>
      </div>

      {/* Settings content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-8 w-full max-w-none">
          {/* ── Logs ── */}
          <Section title="Logs">
            <SettingRow
              label="Max lines per service"
              description="Older lines are dropped when the buffer is full"
            >
              <select
                value={settings.maxLogsPerService}
                onChange={(e) => updateSetting("maxLogsPerService", Number(e.target.value))}
                className="bg-surface-overlay border border-surface-border rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-accent"
              >
                {[500, 1000, 2000, 5000, 10000].map((n) => (
                  <option key={n} value={n}>{n.toLocaleString()}</option>
                ))}
              </select>
            </SettingRow>

            <SettingRow
              label="Font size"
              description="Size of log text in the log panel"
            >
              <select
                value={settings.logFontSize}
                onChange={(e) => updateSetting("logFontSize", e.target.value as AppSettings["logFontSize"])}
                className="bg-surface-overlay border border-surface-border rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-accent"
              >
                <option value="xs">Small</option>
                <option value="sm">Medium</option>
                <option value="base">Large</option>
              </select>
            </SettingRow>

            <SettingRow
              label="Timestamp format"
              description="How timestamps appear in the log stream"
            >
              <select
                value={settings.timestampFormat}
                onChange={(e) => updateSetting("timestampFormat", e.target.value as AppSettings["timestampFormat"])}
                className="bg-surface-overlay border border-surface-border rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-accent"
              >
                <option value="24h">24-hour (21:39:04)</option>
                <option value="12h">12-hour (9:39:04 PM)</option>
                <option value="relative">Relative (2s ago)</option>
              </select>
            </SettingRow>

            <SettingRow
              label="Show stderr badge"
              description="Mark stderr lines with a red ! indicator"
            >
              <Toggle
                value={settings.showStderrBadge}
                onChange={(v) => updateSetting("showStderrBadge", v)}
              />
            </SettingRow>
          </Section>

          {/* ── Services ── */}
          <Section title="Services">
            <SettingRow
              label="Auto-start on launch"
              description="Automatically start all services when the app opens"
            >
              <Toggle
                value={settings.autoStartOnLaunch}
                onChange={(v) => updateSetting("autoStartOnLaunch", v)}
              />
            </SettingRow>

            <SettingRow
              label="Confirm before stopping"
              description="Show a confirmation dialog before stopping a running service"
            >
              <Toggle
                value={settings.confirmBeforeStop}
                onChange={(v) => updateSetting("confirmBeforeStop", v)}
              />
            </SettingRow>

            <SettingRow
              label="Confirm before removing"
              description="Show a confirmation dialog before deleting a service"
            >
              <Toggle
                value={settings.confirmBeforeRemove}
                onChange={(v) => updateSetting("confirmBeforeRemove", v)}
              />
            </SettingRow>
          </Section>

          {/* ── Storage ── */}
          <Section title="Storage">
            <SettingRow
              label="Config save location"
              description="Where services.json is stored. Settings always stay next to the exe."
            >
              <select
                value={settings.configSaveDir}
                onChange={(e) =>
                  updateSetting("configSaveDir", e.target.value as AppSettings["configSaveDir"])
                }
                className="bg-surface-overlay border border-surface-border rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-accent"
              >
                <option value="app">App directory (next to exe)</option>
                <option value="system">System directory (AppData)</option>
              </select>
            </SettingRow>
            {dataDirPath && (
              <div className="py-3">
                <p className="text-xs text-gray-500 mb-1">Current path</p>
                <p className="text-xs text-gray-400 font-mono break-all select-all">
                  {dataDirPath}
                </p>
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
        {title}
      </h2>
      <div className="space-y-1 divide-y divide-surface-border">
        {children}
      </div>
    </div>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3 gap-4">
      <div className="min-w-0">
        <p className="text-sm text-white">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={`relative inline-flex w-9 h-5 rounded-full transition-colors focus:outline-none ${
        value ? "bg-accent" : "bg-surface-overlay border border-surface-border"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
          value ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}
