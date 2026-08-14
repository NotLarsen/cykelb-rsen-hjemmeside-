"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";

/**
 * Both overlays are built on the native `<dialog>` element, which gives us
 * focus trapping, focus restoration, Escape handling and inertness of the
 * background for free — all things hand-rolled modals usually get wrong.
 */
function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  return ref;
}

/** Clicks that land on the dialog element itself are backdrop clicks. */
function backdropHandler(onClose: () => void) {
  return (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Hide the title visually but keep it as the accessible name. */
  hideTitle?: boolean;
  description?: string;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  hideTitle,
  description,
  children,
  className,
  footer,
}: ModalProps) {
  const ref = useNativeDialog(open, onClose);

  return (
    <dialog
      ref={ref}
      onClick={backdropHandler(onClose)}
      aria-label={title}
      className={cn(
        "m-auto w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0",
        "text-ink shadow-overlay backdrop:animate-fade-in open:animate-fade-up",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className={cn("text-h3", hideTitle && "sr-only")}>{title}</h2>
          {description && <p className="mt-1 text-small text-ink-muted">{description}</p>}
        </div>
        <IconButton label="Luk" onClick={onClose} className="-mr-2 -mt-1.5 shrink-0">
          <CloseIcon />
        </IconButton>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      {footer && (
        <div className="border-t border-line bg-canvas px-5 py-4 sm:px-6">{footer}</div>
      )}
    </dialog>
  );
}

export interface SheetProps extends Omit<ModalProps, "className"> {
  /** Sticky action row pinned to the bottom of the sheet. */
  footer?: ReactNode;
}

/**
 * Bottom sheet on small screens, right-hand panel from `md` up. Used for
 * marketplace filters, where the desktop sidebar isn't available.
 */
export function Sheet({ open, onClose, title, description, children, footer }: SheetProps) {
  const ref = useNativeDialog(open, onClose);

  return (
    <dialog
      ref={ref}
      onClick={backdropHandler(onClose)}
      aria-label={title}
      className={cn(
        "m-0 max-h-none w-full max-w-none bg-transparent p-0 backdrop:animate-fade-in",
        "mt-auto md:ml-auto md:mt-0 md:h-full md:w-[26rem]",
      )}
    >
      <div
        className={cn(
          "flex max-h-[88vh] flex-col rounded-t-2xl border-t border-line bg-surface",
          "animate-sheet-in shadow-overlay",
          "md:h-full md:max-h-none md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0",
        )}
      >
        <div className="relative shrink-0 border-b border-line px-5 pb-4 pt-3">
          <span
            aria-hidden
            className="mx-auto mb-3 block h-1 w-10 rounded-full bg-line-strong md:hidden"
          />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-h3">{title}</h2>
              {description && (
                <p className="mt-0.5 text-small text-ink-muted">{description}</p>
              )}
            </div>
            <IconButton label="Luk" onClick={onClose} className="-mr-2 -mt-1.5 shrink-0">
              <CloseIcon />
            </IconButton>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-line bg-surface px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
