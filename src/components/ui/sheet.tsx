import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  side?: "left" | "bottom";
  children: ReactNode;
};

export function Sheet({ open, onOpenChange, title, description, side = "left", children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/70 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed z-50 flex flex-col border-border bg-surface shadow-none outline-none",
            "data-[state=closed]:animate-out data-[state=open]:animate-in",
            side === "left" &&
              "inset-y-0 left-0 w-72 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
            side === "bottom" &&
              "inset-x-0 bottom-0 max-h-[75dvh] rounded-t-xl border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
          )}
        >
          <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <Dialog.Title className="text-sm font-medium text-fg">{title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted">{description}</Dialog.Description>
            </div>
            <Dialog.Close className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-2 hover:text-fg">
              Close
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
