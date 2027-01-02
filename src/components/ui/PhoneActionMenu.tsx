import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { MoreVertical } from "lucide-react";
import { useTranslation } from "../../i18n/useTranslation";
import { typographyClass } from "../../i18n/typography";
import { IconButton } from "./IconButton";

export interface PhoneActionMenuItem {
  key: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

export interface PhoneActionMenuProps {
  label: string;
  items: PhoneActionMenuItem[];
}

export function PhoneActionMenu({ label, items }: PhoneActionMenuProps) {
  const { language } = useTranslation();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();
  const bodySmall = typographyClass(language, "bodySmall");

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const menu = menuRef.current;
      const width = menu?.offsetWidth ?? 176;
      const height = menu?.offsetHeight ?? Math.min(items.length * 36 + 8, 160);
      const margin = 8;
      const left = Math.min(
        Math.max(margin, rect.right - width),
        Math.max(margin, window.innerWidth - width - margin),
      );
      let top = rect.bottom + 4;
      if (top + height > window.innerHeight - margin && rect.top - height - 4 >= margin) {
        top = rect.top - height - 4;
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
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    menu?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')?.focus();

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (menuRef.current?.contains(event.target)) return;
      if (triggerRef.current?.contains(event.target)) return;
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      const active = document.activeElement;
      if (
        trigger?.isConnected &&
        (active === document.body || (active instanceof Node && menu?.contains(active)))
      ) {
        trigger.querySelector<HTMLElement>("button")?.focus();
      }
    };
  }, [open]);

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const nodes = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
    );
    if (nodes.length === 0) return;
    const currentIndex = nodes.findIndex((node) => node === document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      nodes[(currentIndex + 1) % nodes.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      nodes[(currentIndex - 1 + nodes.length) % nodes.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      nodes[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      nodes[nodes.length - 1]?.focus();
    }
  }

  return (
    <>
      <span ref={triggerRef} className="inline-flex">
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<MoreVertical />}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((current) => !current)}
        />
      </span>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={label}
              onKeyDown={handleMenuKeyDown}
              style={{
                top: position?.top ?? -9999,
                left: position?.left ?? -9999,
              }}
              className={[
                "fixed z-50 min-w-[176px] rounded-ds-8 border-ds-1 p-ds-1",
                "border-[var(--color-border-default)] bg-[var(--color-background-surface)] shadow-lg",
              ].join(" ")}
            >
              {items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return;
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={[
                    "flex w-full items-center rounded-ds-4 px-ds-3 py-ds-2 text-left transition-colors",
                    "focus-visible:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
                    item.disabled
                      ? "cursor-not-allowed text-[var(--color-text-disabled)]"
                      : item.destructive
                        ? "text-[var(--color-action-destructive-default)] hover:bg-[var(--color-background-surface-strong)]"
                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-background-surface-strong)]",
                    bodySmall,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export default PhoneActionMenu;
