import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { IconButton } from "./IconButton";
import { useTranslation } from "../../i18n/useTranslation";

export type ModalSize = "sm" | "md" | "lg";
export type ModalPresentation = "dialog" | "sheet";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  size?: ModalSize;
  children: ReactNode;
  footer?: ReactNode;
  busy?: boolean;
  /**
   * `dialog` (default) renders as a centered dialog from 600px upward and a
   * bottom sheet below 600px. `sheet` keeps the bottom-sheet presentation at
   * every viewport width, for table-area-driven phone layouts.
   */
  presentation?: ModalPresentation;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "ds-medium:max-w-[400px]",
  md: "ds-medium:max-w-[600px]",
  lg: "ds-medium:max-w-[800px]",
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']",
].join(",");

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (element) =>
      element.tabIndex >= 0 &&
      element.getAttribute("aria-hidden") !== "true" &&
      element.getClientRects().length > 0,
  );
}

/**
 * Shared design-system Modal.
 *
 * On viewports below 600px every size renders as a full-width bottom sheet.
 * The panel is capped to the viewport height (`dvh`); only the body scrolls.
 * Focus moves into the dialog on open, is trapped while open, and is restored
 * on close. Escape and the close button call `onClose` unless `busy` is set.
 */
export function Modal({
  open,
  onClose,
  title,
  size = "md",
  children,
  footer,
  busy = false,
  presentation = "dialog",
}: ModalProps) {
  const { language, t } = useTranslation();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isMyanmar = language === "my";
  const forceSheet = presentation === "sheet";

  const titleTypography = isMyanmar
    ? "font-ds-myanmar text-ds-myanmar-title-small font-ds-medium"
    : "font-ds-english text-ds-english-title-small font-ds-medium";
  const bodyTypography = isMyanmar
    ? "font-ds-myanmar text-ds-myanmar-body-small font-ds-regular"
    : "font-ds-english text-ds-english-body-small font-ds-regular";

  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    if (panel) {
      const focusables = getFocusableElements(panel);
      (focusables[0] ?? panel).focus();
    }
    return () => {
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;
      const panel = panelRef.current;
      if (!panel) return;

      if (event.key === "Escape") {
        if (busy) return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusables = getFocusableElements(panel);
      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const activeIndex = active ? focusables.indexOf(active) : -1;

      if (event.shiftKey) {
        if (activeIndex <= 0) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeIndex === -1 || activeIndex === focusables.length - 1) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  function handleClose() {
    if (busy) return;
    onClose();
  }

  return createPortal(
    <div
      className={[
        "fixed inset-0 z-50 flex justify-center bg-ds-background-overlay",
        forceSheet ? "items-end" : "items-end ds-medium:items-center ds-medium:p-ds-4",
      ].join(" ")}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={busy || undefined}
        tabIndex={-1}
        className={[
          "flex max-h-[100dvh] w-full flex-col overflow-hidden",
          "border-ds-1 border-ds-border-default bg-ds-background-surface",
          forceSheet
            ? "rounded-t-ds-8 rounded-b-none pb-[env(safe-area-inset-bottom)]"
            : "rounded-t-ds-8 rounded-b-none pb-[env(safe-area-inset-bottom)] ds-medium:max-h-[calc(100dvh-var(--space-8))] ds-medium:rounded-ds-8",
          forceSheet ? "" : SIZE_CLASSES[size],
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center justify-between gap-ds-4 border-b-ds-1 border-ds-border-default bg-ds-background-surface-muted p-ds-4">
          <h2 id={titleId} className={`min-w-0 break-words text-ds-text-primary ${titleTypography}`}>
            {title}
          </h2>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("common.close")}
            onClick={handleClose}
            disabled={busy}
          />
        </div>
        <div
          className={`min-h-0 flex-1 overflow-y-auto p-ds-4 text-ds-text-secondary ${bodyTypography}`}
        >
          {children}
        </div>
        {footer ? (
          <div className="flex shrink-0 items-center justify-end gap-ds-2 p-ds-4">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
