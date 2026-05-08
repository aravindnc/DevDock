import { useEffect } from "react";

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS: { section: string; items: { label: string; keys: string[] }[] }[] = [
  {
    section: "Services",
    items: [
      { label: "Add Service", keys: ["Ctrl", "N"] },
      { label: "Start All Services", keys: ["Ctrl", "Shift", "S"] },
      { label: "Stop All Services", keys: ["Ctrl", "Shift", "Q"] },
      { label: "Clear All Logs", keys: ["Ctrl", "Shift", "K"] },
    ],
  },
  {
    section: "View",
    items: [
      { label: "Merged Log Stream", keys: ["Ctrl", "1"] },
      { label: "Tabbed View", keys: ["Ctrl", "2"] },
      { label: "Split Panels", keys: ["Ctrl", "3"] },
    ],
  },
  {
    section: "App",
    items: [
      { label: "Preferences", keys: ["Ctrl", ","] },
      { label: "Keyboard Shortcuts", keys: ["?"] },
      { label: "Close Dialog", keys: ["Esc"] },
    ],
  },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[480px] bg-surface-raised border border-surface-border rounded-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-white">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
            title="Close"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06z" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-4 space-y-5 max-h-[70vh] overflow-y-auto">
          {SHORTCUTS.map((section) => (
            <div key={section.section}>
              <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-2">
                {section.section}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{item.label}</span>
                    <div className="flex items-center gap-1">
                      {item.keys.map((key, i) => (
                        <span key={i} className="px-1.5 py-0.5 text-[10px] font-mono bg-surface-overlay border border-surface-border rounded text-gray-300">
                          {key}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-surface-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
