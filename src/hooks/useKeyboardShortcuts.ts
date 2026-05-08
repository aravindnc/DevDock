import { useEffect, useRef } from "react";
import type { LogViewMode } from "../types";

export interface ShortcutActions {
  onAddService: () => void;
  onSettings: () => void;
  onStartAll: () => void;
  onStopAll: () => void;
  onClearAllLogs: () => void;
  onLogViewMode: (mode: LogViewMode) => void;
  onShowShortcuts: () => void;
}

export function useKeyboardShortcuts(actions: ShortcutActions) {
  // Keep a ref so the handler always sees the latest callbacks
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Skip when typing in an input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      const a = actionsRef.current;

      // Ctrl+N → Add Service
      if (ctrl && !shift && e.key === "n") {
        e.preventDefault();
        a.onAddService();
        return;
      }
      // Ctrl+, → Preferences
      if (ctrl && !shift && e.key === ",") {
        e.preventDefault();
        a.onSettings();
        return;
      }
      // Ctrl+Shift+S → Start All
      if (ctrl && shift && e.key === "S") {
        e.preventDefault();
        a.onStartAll();
        return;
      }
      // Ctrl+Shift+Q → Stop All
      if (ctrl && shift && e.key === "Q") {
        e.preventDefault();
        a.onStopAll();
        return;
      }
      // Ctrl+Shift+K → Clear All Logs
      if (ctrl && shift && e.key === "K") {
        e.preventDefault();
        a.onClearAllLogs();
        return;
      }
      // Ctrl+1/2/3 → View modes
      if (ctrl && !shift && e.key === "1") {
        e.preventDefault();
        a.onLogViewMode("merged");
        return;
      }
      if (ctrl && !shift && e.key === "2") {
        e.preventDefault();
        a.onLogViewMode("tabs");
        return;
      }
      if (ctrl && !shift && e.key === "3") {
        e.preventDefault();
        a.onLogViewMode("split");
        return;
      }
      // ? → Shortcuts help
      if (!ctrl && !shift && e.key === "?") {
        e.preventDefault();
        a.onShowShortcuts();
        return;
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []); // empty deps — actions are read from ref
}
