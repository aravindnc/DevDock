import { useEffect, useRef, useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { useConfirmStore } from "../stores/confirmStore";
import type { LogViewMode } from "../types";

interface MenuBarProps {
  logViewMode: LogViewMode;
  onLogViewMode: (mode: LogViewMode) => void;
  onAddService: () => void;
  onSettings: () => void;
  onAbout: () => void;
  onShowShortcuts: () => void;
  onManageServices: () => void;
}

export function MenuBar({ logViewMode, onLogViewMode, onAddService, onSettings, onAbout, onShowShortcuts, onManageServices }: MenuBarProps) {
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function toggle(menu: string) {
    setOpen((prev) => (prev === menu ? null : menu));
  }

  return (
    <div
      ref={barRef}
      className="flex items-center h-7 bg-surface-raised border-b border-surface-border text-xs select-none flex-shrink-0 px-1"
    >
      <MenuItem label="File" open={open === "File"} onToggle={() => toggle("File")}>
        <DropdownItem onClick={() => { onAddService(); setOpen(null); }} hint="Ctrl+N">
          <span className="opacity-40 w-4 inline-block">+</span> Add Service
        </DropdownItem>
        <Separator />
        <DropdownItem onClick={() => { onSettings(); setOpen(null); }} hint="Ctrl+,">
          <span className="opacity-40 w-4 inline-block">⚙</span> Preferences
        </DropdownItem>
      </MenuItem>

      <MenuItem label="Services" open={open === "Services"} onToggle={() => toggle("Services")}>
        <DropdownItem onClick={() => { onManageServices(); setOpen(null); }}>
          <span className="opacity-40 w-4 inline-block">📋</span> Manage Services
        </DropdownItem>
        <Separator />
        <StartStopAllItems onDone={() => setOpen(null)} />
        <Separator />
        <ClearLogsItem onDone={() => setOpen(null)} />
      </MenuItem>

      <MenuItem label="View" open={open === "View"} onToggle={() => toggle("View")}>
        <div className="px-3 py-1 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
          Log View
        </div>
        <DropdownItem
          onClick={() => { onLogViewMode("merged"); setOpen(null); }}
          checked={logViewMode === "merged"}
          hint="Ctrl+1"
        >
          <span className="opacity-40 w-4 inline-block">≡</span> Merged Stream
        </DropdownItem>
        <DropdownItem
          onClick={() => { onLogViewMode("tabs"); setOpen(null); }}
          checked={logViewMode === "tabs"}
          hint="Ctrl+2"
        >
          <span className="opacity-40 w-4 inline-block">⊟</span> Tabbed View
        </DropdownItem>
        <DropdownItem
          onClick={() => { onLogViewMode("split"); setOpen(null); }}
          checked={logViewMode === "split"}
          hint="Ctrl+3"
        >
          <span className="opacity-40 w-4 inline-block">⊞</span> Split Panels
        </DropdownItem>
        <Separator />
        <ClearLogsItem onDone={() => setOpen(null)} />
      </MenuItem>

      <MenuItem label="Help" open={open === "Help"} onToggle={() => toggle("Help")}>
        <DropdownItem onClick={() => { onShowShortcuts(); setOpen(null); }} hint="?">
          <span className="opacity-40 w-4 inline-block">⌨</span> Keyboard Shortcuts
        </DropdownItem>
        <Separator />
        <DropdownItem onClick={() => { onAbout(); setOpen(null); }}>
          <span className="opacity-40 w-4 inline-block">i</span> About
        </DropdownItem>
      </MenuItem>

      {/* Right side: view mode quick toggle */}
      <div className="ml-auto flex items-center gap-0.5 pr-1">
        <ViewModeButton
          title="Merged stream"
          active={logViewMode === "merged"}
          onClick={() => onLogViewMode("merged")}
          icon={<MergedIcon />}
        />
        <ViewModeButton
          title="Tabbed view"
          active={logViewMode === "tabs"}
          onClick={() => onLogViewMode("tabs")}
          icon={<TabsIcon />}
        />
        <ViewModeButton
          title="Split panels"
          active={logViewMode === "split"}
          onClick={() => onLogViewMode("split")}
          icon={<SplitIcon />}
        />
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MenuItem({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`px-3 h-7 transition-colors rounded-sm ${
          open ? "bg-surface-overlay text-white" : "text-gray-300 hover:text-white hover:bg-surface-overlay/60"
        }`}
      >
        {label}
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-px z-50 min-w-[200px] bg-surface-raised border border-surface-border rounded shadow-lg py-1">
          {children}
        </div>
      )}
    </div>
  );
}

function DropdownItem({
  onClick,
  checked,
  hint,
  children,
}: {
  onClick: () => void;
  checked?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-surface-overlay transition-colors text-gray-200 hover:text-white"
    >
      <span className="w-3 flex-shrink-0 text-accent">
        {checked ? "✓" : ""}
      </span>
      <span className="flex-1">{children}</span>
      {hint && <span className="text-[10px] text-gray-500 flex-shrink-0 ml-4">{hint}</span>}
    </button>
  );
}

function Separator() {
  return <div className="my-1 border-t border-surface-border" />;
}

function ClearLogsItem({ onDone }: { onDone: () => void }) {
  const { services, clearLogs } = useServiceStore();
  const { confirm } = useConfirmStore();
  return (
    <DropdownItem
      hint="⇧+K"
      onClick={async () => {
        onDone();
        const ok = await confirm({
          title: "Clear all logs?",
          message: "Clear logs for all services? This cannot be undone.",
          confirmLabel: "Clear All",
          variant: "danger",
        });
        if (ok) services.forEach((s) => clearLogs(s.id));
      }}
    >
      <span className="opacity-40 w-4 inline-block">✕</span> Clear All Logs
    </DropdownItem>
  );
}

function StartStopAllItems({ onDone }: { onDone: () => void }) {
  const { services, startAll, stopAll } = useServiceStore();
  const { confirm } = useConfirmStore();
  const anyRunning = services.some((s) => s.status === "running" || s.status === "starting");
  const anyStopped = services.some((s) => s.status === "stopped" || s.status === "crashed");

  return (
    <>
      {anyStopped && (
        <DropdownItem
          hint="⇧+S"
          onClick={() => {
            startAll();
            onDone();
          }}
        >
          <span className="opacity-40 w-4 inline-block">▶</span> Start All
        </DropdownItem>
      )}
      {anyRunning && (
        <DropdownItem
          hint="⇧+Q"
          onClick={async () => {
            onDone();
            const ok = await confirm({
              title: "Stop all services?",
              message: "Stop all currently running services?",
              confirmLabel: "Stop All",
              variant: "danger",
            });
            if (ok) stopAll();
          }}
        >
          <span className="opacity-40 w-4 inline-block">■</span> Stop All
        </DropdownItem>
      )}
    </>
  );
}

function ViewModeButton({
  title,
  active,
  onClick,
  icon,
}: {
  title: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`flex items-center justify-center w-6 h-5 rounded transition-colors ${
        active
          ? "bg-accent/20 text-accent"
          : "text-gray-500 hover:text-gray-200 hover:bg-surface-overlay/60"
      }`}
    >
      {icon}
    </button>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────

function MergedIcon() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="2" width="12" height="10" rx="1" />
      <line x1="1" y1="5" x2="13" y2="5" />
      <line x1="1" y1="8" x2="13" y2="8" />
    </svg>
  );
}

function TabsIcon() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="5" width="12" height="8" rx="1" />
      <path d="M1 5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1" />
      <path d="M6 5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1" />
    </svg>
  );
}

function SplitIcon() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="2" width="5.5" height="10" rx="1" />
      <rect x="7.5" y="2" width="5.5" height="10" rx="1" />
    </svg>
  );
}
