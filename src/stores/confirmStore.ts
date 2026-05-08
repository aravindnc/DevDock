import { create } from "zustand";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
}

interface ConfirmStore {
  pending: (ConfirmOptions & { onConfirm: () => void; onCancel: () => void }) | null;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

export const useConfirmStore = create<ConfirmStore>((set) => ({
  pending: null,

  confirm: (opts) =>
    new Promise<boolean>((resolve) => {
      set({
        pending: {
          ...opts,
          onConfirm: () => {
            set({ pending: null });
            resolve(true);
          },
          onCancel: () => {
            set({ pending: null });
            resolve(false);
          },
        },
      });
    }),
}));
