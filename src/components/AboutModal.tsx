import { useEffect, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function getPlatform(): string {
  const p = navigator.platform.toLowerCase();
  if (p.includes("win")) return "Windows";
  if (p.includes("mac")) return "macOS";
  if (p.includes("linux")) return "Linux";
  return navigator.platform;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const [version, setVersion] = useState("1.0.0");

  useEffect(() => {
    if (!isOpen) return;
    getVersion().then(setVersion).catch(() => setVersion("1.0.0"));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[460px] bg-surface-raised border border-surface-border rounded-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-white">About</h2>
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

        <div className="px-5 py-5 space-y-4">
          <p className="text-sm text-gray-300">
            Desktop manager for running and monitoring multiple local Node.js services.
          </p>

          <div className="grid grid-cols-[130px_1fr] gap-y-2 text-sm">
            <span className="text-gray-500">App</span>
            <span className="text-white">DevDock</span>

            <span className="text-gray-500">Version</span>
            <span className="text-white">{version}</span>

            <span className="text-gray-500">Developer</span>
            <span className="text-white">Aravind</span>

            <span className="text-gray-500">Platform</span>
            <span className="text-white">{getPlatform()}</span>

          </div>

          <p className="text-[11px] text-gray-600 pt-1">
            © 2025 Aravind. All rights reserved.
          </p>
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
