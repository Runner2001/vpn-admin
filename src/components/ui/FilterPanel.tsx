import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Select } from "./Select";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";
import type { TableLayout } from "../../utils/useTableLayout";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDefinition {
  key: string;
  label: string;
  allLabel: string;
  value: string;
  options: FilterOption[];
  /** Show this filter as an inline select on the full-width toolbar. */
  inline?: boolean;
}

export type FilterValues = Record<string, string>;

export interface FilterPanelProps {
  open: boolean;
  onClose: () => void;
  filters: FilterDefinition[];
  values: FilterValues;
  onApply: (values: FilterValues) => void;
  layout: TableLayout;
  /** Trigger element used to anchor the popover on medium table widths. */
  anchorRef?: RefObject<HTMLElement | null>;
  title?: string;
}

function emptyValues(filters: FilterDefinition[]): FilterValues {
  return Object.fromEntries(filters.map((filter) => [filter.key, ""]));
}

function initialDraft(filters: FilterDefinition[], values: FilterValues): FilterValues {
  return Object.fromEntries(
    filters.map((filter) => [filter.key, values[filter.key] ?? ""]),
  );
}

const POPOVER_WIDTH = 320;
const VIEWPORT_MARGIN = 16;

/**
 * Design-system Filter Panel matching Figma `04 — Components` (`Filter Panel`, 202-1471).
 *
 * Medium widths render a 320px popover anchored to the Filters button; phone
 * widths use the shared Modal bottom sheet. Edits stay in a draft until Apply
 * is pressed; Clear resets the draft to all options. Closing discards edits.
 */
export function FilterPanel({
  open,
  onClose,
  filters,
  values,
  onApply,
  layout,
  anchorRef,
  title,
}: FilterPanelProps) {
  const { t, language } = useTranslation();
  const [draft, setDraft] = useState<FilterValues>(() => initialDraft(filters, values));
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const compact = layout === "phone";
  const panelTitle = title ?? t("common.filters");

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraft(initialDraft(filters, values));
    }
    wasOpenRef.current = open;
  }, [open, filters, values]);

  useEffect(() => {
    if (!open || compact) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const panel = panelRef.current;
    if (panel) {
      const focusable = panel.querySelector<HTMLElement>("select, button, input");
      focusable?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (panelRef.current?.contains(event.target)) return;
      if (anchorRef?.current?.contains(event.target)) return;
      onClose();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      onClose();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, compact, onClose, anchorRef]);

  useLayoutEffect(() => {
    if (!open || compact) return;
    const anchor = anchorRef?.current;
    if (!anchor) return;
    const anchorElement: HTMLElement = anchor;

    function updatePosition() {
      const rect = anchorElement.getBoundingClientRect();
      const height = panelRef.current?.offsetHeight ?? 320;
      const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN);
      const left = Math.min(Math.max(VIEWPORT_MARGIN, rect.left), maxLeft);
      let top = rect.bottom + 8;
      if (top + height > window.innerHeight - VIEWPORT_MARGIN && rect.top - height - 8 >= VIEWPORT_MARGIN) {
        top = rect.top - height - 8;
      }
      setPosition({ top, left });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, compact, anchorRef]);

  function updateValue(key: string, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleClear() {
    setDraft(emptyValues(filters));
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  const fields = (
    <div className="flex flex-col gap-ds-3">
      {filters.map((filter) => (
        <Select
          key={filter.key}
          label={filter.label}
          size="md"
          value={draft[filter.key] ?? ""}
          onChange={(event) => updateValue(filter.key, event.target.value)}
        >
          <option value="">{filter.allLabel}</option>
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      ))}
    </div>
  );

  const footer = (
    <div className="flex items-center justify-end gap-ds-2">
      <Button variant="tertiary" size="sm" onClick={handleClear}>
        {t("common.clear")}
      </Button>
      <Button variant="primary" size="sm" onClick={handleApply}>
        {t("common.apply")}
      </Button>
    </div>
  );

  if (!open) return null;

  if (compact) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title={panelTitle}
        size="sm"
        footer={footer}
        presentation="sheet"
      >
        {fields}
      </Modal>
    );
  }

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label={panelTitle}
      style={{
        top: position?.top ?? -9999,
        left: position?.left ?? -9999,
      }}
      className={[
        "fixed z-50 flex w-[320px] max-w-[calc(100vw-32px)] flex-col gap-ds-3",
        "rounded-ds-8 border-ds-1 border-[var(--color-border-default)] bg-[var(--color-background-surface)]",
        "p-ds-4 shadow-lg",
      ].join(" ")}
    >
      <h2 className={[typographyClass(language, "titleSmall"), "text-[var(--color-text-primary)]"].join(" ")}>
        {panelTitle}
      </h2>
      {fields}
      <div className="pt-ds-1">{footer}</div>
    </div>,
    document.body,
  );
}

export default FilterPanel;
