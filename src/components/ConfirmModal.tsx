import { useEffect } from "react";
import { useConfirmStore } from "../stores/confirmStore";

export function ConfirmModal() {
  const { pending } = useConfirmStore();

  // Keyboard: Escape = cancel, Enter = confirm
  useEffect(() => {
    if (!pending) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") pending!.onCancel();
      if (e.key === "Enter") pending!.onConfirm();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [pending]);

  if (!pending) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60"
      onClick={pending.onCancel}
    >
      <div
        className="w-[380px] bg-surface-raised border border-surface-border rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-white">{pending.title}</h2>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm text-gray-300">{pending.message}</p>
        </div>

        <div className="px-5 py-3 border-t border-surface-border flex justify-end gap-2">
          <button
            onClick={pending.onCancel}
            className="px-4 py-2 text-xs font-medium text-gray-300 hover:text-white bg-surface-overlay hover:bg-surface-border rounded transition-colors"
          >
            {pending.cancelLabel ?? "Cancel"}
          </button>
          <button
            onClick={pending.onConfirm}
            autoFocus
            className={`px-4 py-2 text-xs font-medium text-white rounded transition-colors ${
              pending.variant === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-accent hover:bg-accent-hover"
            }`}
          >
            {pending.confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
