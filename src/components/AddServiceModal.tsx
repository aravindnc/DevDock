import { useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { tauriApi } from "../services/tauriApi";
import type { AddServiceForm } from "../types";

const PRESET_COLORS = [
  "#228be6",
  "#40c057",
  "#fab005",
  "#fa5252",
  "#be4bdb",
  "#fd7e14",
  "#15aabf",
  "#f06595",
];

const DEFAULT_FORM: AddServiceForm = {
  name: "",
  path: "",
  command: "node",
  args: "",
  color: PRESET_COLORS[0],
};

interface AddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddServiceModal({ isOpen, onClose }: AddServiceModalProps) {
  const { addService } = useServiceStore();
  const [form, setForm] = useState<AddServiceForm>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.path.trim() || !form.command.trim()) {
      setError("Name, working directory, and command are required.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const args = form.args
        .split(/\s+/)
        .map((a) => a.trim())
        .filter(Boolean);

      await addService({
        name: form.name.trim(),
        path: form.path.trim(),
        command: form.command.trim(),
        args,
        color: form.color,
      });
      setForm(DEFAULT_FORM);
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={handleBackdropClick}
    >
      <div className="w-[480px] bg-surface-raised border border-surface-border rounded-lg shadow-2xl">
        {/* Modal header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold text-white">Add Service</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06z" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          {/* Name */}
          <Field label="Service Name" required>
            <input
              type="text"
              placeholder="My API Server"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              autoFocus
            />
          </Field>

          {/* Working directory */}
          <Field label="Working Directory" required hint="Absolute path to your project root">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="C:\projects\my-api"
                value={form.path}
                onChange={(e) => setForm({ ...form, path: e.target.value })}
                className={inputClass}
              />
              <button
                type="button"
                onClick={async () => {
                  try {
                    const selected = await tauriApi.pickDirectory();
                    if (selected) {
                      setForm({ ...form, path: selected });
                    }
                  } catch (err) {
                    console.error("Failed to pick directory:", err);
                  }
                }}
                className="px-3 py-2 bg-surface-overlay border border-surface-border text-gray-400 hover:text-white hover:border-accent text-xs font-medium rounded transition-colors flex-shrink-0"
                title="Browse for directory"
              >
                Browse
              </button>
            </div>
          </Field>

          {/* Command + Args on one row */}
          <div className="grid grid-cols-5 gap-3">
            <div className="col-span-2">
              <Field label="Command" required>
                <input
                  type="text"
                  placeholder="node"
                  value={form.command}
                  onChange={(e) => setForm({ ...form, command: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="col-span-3">
              <Field label="Arguments" hint="Space-separated">
                <input
                  type="text"
                  placeholder="server.js --port 3000"
                  value={form.args}
                  onChange={(e) => setForm({ ...form, args: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          {/* Command preview */}
          {(form.command || form.args) && (
            <div className="rounded bg-surface-overlay px-3 py-2 font-mono text-xs text-gray-400">
              <span className="text-gray-500">$ </span>
              {form.command} {form.args}
            </div>
          )}

          {/* Color picker */}
          <Field label="Color">
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    form.color === c
                      ? "ring-2 ring-white ring-offset-2 ring-offset-surface-raised scale-110"
                      : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </Field>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-gray-400 hover:text-white rounded hover:bg-surface-overlay transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Adding..." : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputClass =
  "w-full bg-surface-overlay border border-surface-border text-white text-xs rounded px-3 py-2 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-gray-600 transition-colors";

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block mb-1.5">
        <span className="text-xs font-medium text-gray-300">{label}</span>
        {required && <span className="text-red-400 ml-0.5">*</span>}
        {hint && <span className="text-gray-500 ml-1.5 font-normal">— {hint}</span>}
      </label>
      {children}
    </div>
  );
}
