import { useState } from "react";
import { MenuBar } from "../components/MenuBar";
import { TabbedLogsPanel } from "../components/TabbedLogsPanel";
import { AddServiceModal } from "../components/AddServiceModal";
import { AboutModal } from "../components/AboutModal";
import { ConfirmModal } from "../components/ConfirmModal";
import { ShortcutsModal } from "../components/ShortcutsModal";
import { SettingsPage } from "./SettingsPage";
import { ServicesManagePage } from "./ServicesManagePage";
import { useServiceStore } from "../stores/serviceStore";
import { useConfirmStore } from "../stores/confirmStore";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import type { LogViewMode } from "../types";

export function MainLayout() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showServicesManage, setShowServicesManage] = useState(false);
  const [logViewMode, setLogViewMode] = useState<LogViewMode>("merged");

  const { services, startAll, stopAll, clearLogs } = useServiceStore();
  const { confirm } = useConfirmStore();

  useKeyboardShortcuts({
    onAddService: () => setIsModalOpen(true),
    onSettings: () => setShowSettings((v) => !v),
    onStartAll: () => startAll(),
    onStopAll: async () => {
      const anyRunning = services.some((s) => s.status === "running" || s.status === "starting");
      if (!anyRunning) return;
      const ok = await confirm({
        title: "Stop all services?",
        message: "Stop all currently running services?",
        confirmLabel: "Stop All",
        variant: "danger",
      });
      if (ok) stopAll();
    },
    onClearAllLogs: async () => {
      const ok = await confirm({
        title: "Clear all logs?",
        message: "Clear logs for all services? This cannot be undone.",
        confirmLabel: "Clear All",
        variant: "danger",
      });
      if (ok) services.forEach((s) => clearLogs(s.id));
    },
    onLogViewMode: setLogViewMode,
    onShowShortcuts: () => setIsShortcutsOpen(true),
  });

  return (
    <div className="flex flex-col h-screen bg-surface text-white overflow-hidden">
      <MenuBar
        logViewMode={logViewMode}
        onLogViewMode={setLogViewMode}
        onAddService={() => setIsModalOpen(true)}
        onSettings={() => setShowSettings((v) => !v)}
        onAbout={() => setIsAboutOpen(true)}
        onShowShortcuts={() => setIsShortcutsOpen(true)}
        onManageServices={() => setShowServicesManage((v) => !v)}
      />

      <div className="flex flex-col flex-1 min-h-0">
        {showSettings ? (
          <SettingsPage onClose={() => setShowSettings(false)} />
        ) : showServicesManage ? (
          <ServicesManagePage onClose={() => setShowServicesManage(false)} />
        ) : (
          <TabbedLogsPanel mode={logViewMode} />
        )}
      </div>

      <AddServiceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
      <ConfirmModal />
    </div>
  );
}
