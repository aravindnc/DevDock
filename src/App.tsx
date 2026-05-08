import { useEffect } from "react";
import { MainLayout } from "./pages/MainLayout";
import { useServiceStore } from "./stores/serviceStore";
import { useSettingsStore } from "./stores/settingsStore";
import { subscribeToLogs, subscribeToMetrics, subscribeToStatusChanges } from "./services/tauriApi";

export default function App() {
  const { loadServices, appendLog, updateStatus, updateMetrics, startService } = useServiceStore();
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    loadSettings().then(() => {
      loadServices().then(() => {
        const s = useSettingsStore.getState().settings;
        if (s.autoStartOnLaunch) {
          const { services } = useServiceStore.getState();
          services
            .filter((svc) => svc.enabled !== false)
            .forEach((svc) => startService(svc.id).catch(() => {}));
        }
      }).catch(console.error);
    }).catch(console.error);

    // Subscribe to real-time events from the Rust backend
    let unlistenLogs: (() => void) | null = null;
    let unlistenStatus: (() => void) | null = null;
    let unlistenMetrics: (() => void) | null = null;

    subscribeToLogs((event) => {
      appendLog(event.serviceId, {
        timestamp: event.timestamp,
        line: event.line,
        stream: event.stream,
      });
    })
      .then((fn) => { unlistenLogs = fn; })
      .catch(console.error);

    subscribeToStatusChanges((event) => {
      updateStatus(event.serviceId, event.status, event.pid);
    })
      .then((fn) => { unlistenStatus = fn; })
      .catch(console.error);

    subscribeToMetrics((event) => {
      updateMetrics(event.serviceId, event.cpuPercent, event.memoryMb);
    })
      .then((fn) => { unlistenMetrics = fn; })
      .catch(console.error);

    return () => {
      unlistenLogs?.();
      unlistenStatus?.();
      unlistenMetrics?.();
    };
  }, []);

  return <MainLayout />;
}
