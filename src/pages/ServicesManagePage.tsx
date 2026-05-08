import { useState } from "react";
import { useServiceStore } from "../stores/serviceStore";
import { useConfirmStore } from "../stores/confirmStore";
import type { ServiceState } from "../types";

interface ServicesManagePageProps {
  onClose: () => void;
}

export function ServicesManagePage({ onClose }: ServicesManagePageProps) {
  const { services, updateService, removeService } = useServiceStore();
  const { confirm } = useConfirmStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ServiceState> | null>(null);

  const startEdit = (service: ServiceState) => {
    setEditingId(service.id);
    setEditForm({ ...service });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const saveEdit = async () => {
    if (!editingId || !editForm) return;
    try {
      await updateService(editingId, {
        name: editForm.name,
        path: editForm.path,
        command: editForm.command,
        args: editForm.args,
        color: editForm.color,
        enabled: editForm.enabled,
      });
      setEditingId(null);
      setEditForm(null);
    } catch (err) {
      console.error("Failed to update service:", err);
    }
  };

  const handleRemove = async (service: ServiceState) => {
    const ok = await confirm({
      title: `Remove ${service.name}?`,
      message: `Are you sure you want to remove "${service.name}"? This cannot be undone.`,
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (ok) {
      await removeService(service.id);
    }
  };

  const handleToggleEnabled = async (service: ServiceState) => {
    await updateService(service.id, {
      enabled: !service.enabled,
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-border flex items-center justify-between flex-shrink-0">
        <h2 className="text-lg font-semibold text-white">Manage Services</h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
            <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06z" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {services.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-gray-400">No services yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {services.map((service) => (
              <div
                key={service.id}
                className="px-6 py-4 hover:bg-surface-overlay/30 transition-colors"
              >
                {editingId === service.id && editForm ? (
                  <ServiceEditForm
                    form={editForm}
                    onFormChange={setEditForm}
                    onSave={saveEdit}
                    onCancel={cancelEdit}
                  />
                ) : (
                  <ServiceRow
                    service={service}
                    onEdit={startEdit}
                    onToggleEnabled={handleToggleEnabled}
                    onRemove={handleRemove}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ServiceRowProps {
  service: ServiceState;
  onEdit: (service: ServiceState) => void;
  onToggleEnabled: (service: ServiceState) => void;
  onRemove: (service: ServiceState) => void;
}

function ServiceRow({ service, onEdit, onToggleEnabled, onRemove }: ServiceRowProps) {
  const isEnabled = service.enabled !== false;

  return (
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          {/* Color dot */}
          <span
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: service.color }}
          />

          {/* Name */}
          <h3 className={`text-sm font-medium ${isEnabled ? "text-white" : "text-gray-500"}`}>
            {service.name}
          </h3>

          {/* Status indicator */}
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              service.status === "running"
                ? "bg-green-500/20 text-green-400"
                : service.status === "crashed"
                  ? "bg-red-500/20 text-red-400"
                  : service.status === "starting"
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "bg-gray-500/20 text-gray-400"
            }`}
          >
            {service.status}
          </span>

          {/* Disabled badge */}
          {!isEnabled && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-700/50 text-gray-400">
              Disabled
            </span>
          )}
        </div>

        <p className="text-xs text-gray-500 mb-1">
          <span className="font-mono bg-surface-overlay/50 px-1.5 py-0.5 rounded">
            {service.command} {service.args.join(" ")}
          </span>
        </p>

        <p className="text-xs text-gray-600 truncate">{service.path}</p>
      </div>

      {/* Actions */}
      <div className="flex gap-2 ml-4 flex-shrink-0">
        <button
          onClick={() => onToggleEnabled(service)}
          title={isEnabled ? "Disable" : "Enable"}
          className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
            isEnabled
              ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
              : "bg-gray-500/20 text-gray-400 hover:bg-gray-500/30"
          }`}
        >
          {isEnabled ? "Enabled" : "Disabled"}
        </button>

        <button
          onClick={() => onEdit(service)}
          className="px-2 py-1 text-xs rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors font-medium"
        >
          Edit
        </button>

        <button
          onClick={() => onRemove(service)}
          className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-medium"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

interface ServiceEditFormProps {
  form: Partial<ServiceState>;
  onFormChange: (form: Partial<ServiceState>) => void;
  onSave: () => void;
  onCancel: () => void;
}

function ServiceEditForm({ form, onFormChange, onSave, onCancel }: ServiceEditFormProps) {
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

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {/* Name */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Name</label>
          <input
            type="text"
            value={form.name || ""}
            onChange={(e) => onFormChange({ ...form, name: e.target.value })}
            className="w-full bg-surface-overlay border border-surface-border text-white text-xs rounded px-2 py-1 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
          />
        </div>

        {/* Command */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Command</label>
          <input
            type="text"
            value={form.command || ""}
            onChange={(e) => onFormChange({ ...form, command: e.target.value })}
            className="w-full bg-surface-overlay border border-surface-border text-white text-xs rounded px-2 py-1 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
          />
        </div>
      </div>

      {/* Path */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Working Directory</label>
        <input
          type="text"
          value={form.path || ""}
          onChange={(e) => onFormChange({ ...form, path: e.target.value })}
          className="w-full bg-surface-overlay border border-surface-border text-white text-xs rounded px-2 py-1 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
        />
      </div>

      {/* Arguments */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Arguments</label>
        <input
          type="text"
          value={form.args?.join(" ") || ""}
          onChange={(e) =>
            onFormChange({
              ...form,
              args: e.target.value
                .split(/\s+/)
                .map((a) => a.trim())
                .filter(Boolean),
            })
          }
          className="w-full bg-surface-overlay border border-surface-border text-white text-xs rounded px-2 py-1 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
        />
      </div>

      {/* Color picker */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Color</label>
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onFormChange({ ...form, color: c })}
              className={`w-5 h-5 rounded-full transition-transform ${
                form.color === c
                  ? "ring-2 ring-white ring-offset-2 ring-offset-surface-raised scale-110"
                  : "hover:scale-110"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={onSave}
          className="flex-1 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded transition-colors"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="flex-1 px-3 py-1.5 bg-surface-overlay hover:bg-surface-border text-gray-400 hover:text-white text-xs font-medium rounded transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
