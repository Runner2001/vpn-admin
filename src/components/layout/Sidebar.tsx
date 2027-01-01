import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import {
  NAV_GROUPS,
  SETTINGS_NAV_ITEM,
  staffCanVisit,
  type NavItem,
} from "../../utils/navigation";
import type { StaffSession } from "../../domain/staff/entities";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import logoForLightBg from "../../assets/Logo for Light bg.svg";

const COLLAPSED_STORAGE_KEY = "vpn-admin:sidebar-collapsed";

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
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      element.getAttribute("aria-hidden") !== "true" &&
      element.getClientRects().length > 0,
  );
}

function readCollapsedPreference(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  staff?: StaffSession;
}

interface SidebarItemProps {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}

function SidebarItem({ item, collapsed, onNavigate }: SidebarItemProps) {
  const { t, language } = useTranslation();
  const Icon = item.icon;
  const label = t(item.nameKey);

  return (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        [
          "flex h-10 w-full items-center rounded-ds-4 border transition-colors",
          "focus:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
          "active:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
          collapsed ? "justify-center px-0" : "gap-ds-2 px-ds-3",
          isActive
            ? "border-[var(--color-border-default)] bg-[var(--color-action-primary-subtle)] text-[var(--color-action-primary-hover)]"
            : "border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-background-surface-muted)] hover:text-[var(--color-text-primary)]",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={20}
            weight={isActive ? "fill" : "regular"}
            aria-hidden="true"
            className="shrink-0"
          />
          {!collapsed ? (
            <span className={`${typographyClass(language, "bodySmall")}`}>{label}</span>
          ) : null}
        </>
      )}
    </NavLink>
  );
}

function SidebarNav({
  collapsed,
  onNavigate,
  staff,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  staff?: StaffSession;
}) {
  const { t, language } = useTranslation();
  const baseId = useId();

  return (
    <nav
      aria-label={t("nav.mainMenu")}
      className="flex min-h-0 flex-1 flex-col gap-ds-4 overflow-y-auto px-ds-3 py-ds-4"
    >
      {NAV_GROUPS.map((group) => {
        const items = staff ? group.items.filter(item => staffCanVisit(item.path, staff)) : group.items;
        if (!items.length) return null;
        const labelId = `${baseId}-${group.id}`;
        return (
          <div
            key={group.id}
            role="group"
            aria-labelledby={labelId}
            className="flex flex-col gap-ds-3"
          >
            <p
              id={labelId}
              aria-hidden="true"
              className={[
                collapsed ? "sr-only" : "px-ds-3",
                typographyClass(language, "caption"),
                "text-[var(--color-text-muted)]",
              ].join(" ")}
            >
              {t(group.labelKey)}
            </p>
            <div className="flex flex-col gap-ds-2">
              {items.map((item) => (
                <SidebarItem
                  key={item.path}
                  item={item}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        );
      })}

      {!staff && <div className="flex flex-col gap-ds-2 border-t border-[var(--color-border-default)] pt-ds-4">
        <SidebarItem item={SETTINGS_NAV_ITEM} collapsed={collapsed} onNavigate={onNavigate} />
      </div>}
    </nav>
  );
}

function SidebarDrawer({ open, onClose, staff }: { open: boolean; onClose: () => void; staff?: StaffSession }) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    if (panel) {
      const focusables = getFocusableElements(panel);
      (focusables[0] ?? panel).focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const currentPanel = panelRef.current;
      if (!currentPanel) return;

      const focusables = getFocusableElements(currentPanel);
      if (focusables.length === 0) {
        event.preventDefault();
        currentPanel.focus();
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
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [onClose, open]);

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={[
        "fixed inset-0 z-50 flex min-[1200px]:hidden transition-opacity duration-300 ease-out motion-reduce:transition-none",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      ].join(" ")}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[var(--color-background-overlay)] transition-opacity duration-300 ease-out motion-reduce:transition-none"
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("nav.mainMenu")}
        tabIndex={-1}
        className={[
          "relative z-10 flex h-full w-[280px] flex-col border-r border-[var(--color-border-default)] bg-[var(--color-background-surface)] shadow-xl focus:outline-none",
          "transform-gpu transition-transform duration-300 ease-out motion-reduce:transition-none",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center justify-between px-ds-4 py-ds-3">
          <img
            src={logoForLightBg}
            alt={t("app.title")}
            className="h-12 w-12 object-contain"
          />
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("header.closeMenu")}
            onClick={onClose}
          />
        </div>
        <SidebarNav collapsed={false} onNavigate={onClose} staff={staff} />
      </aside>
    </div>
  );
}

/**
 * Responsive navigation. At 1200px and above it renders a persistent 240px
 * sidebar that can collapse to 64px and remembers that choice; below 1200px it
 * renders a 280px focus-trapped drawer opened from the header menu button.
 */
export function Sidebar({ open, setOpen, staff }: SidebarProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(readCollapsedPreference);
  const closeDrawer = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(collapsed));
    } catch {
      // Storage may be unavailable (private mode / blocked cookies); keep in-memory state.
    }
  }, [collapsed]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(min-width: 1200px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [setOpen]);

  return (
    <>
      <aside
        className={[
          "sticky top-[var(--size-layout-app-bar-standard)] hidden h-[calc(100vh-var(--size-layout-app-bar-standard))] shrink-0 flex-col border-r border-[var(--color-border-default)] bg-[var(--color-background-surface)] transition-[width] duration-200 min-[1200px]:flex",
          collapsed ? "w-[64px]" : "w-[240px]",
        ].join(" ")}
      >
        <SidebarNav collapsed={collapsed} staff={staff} />
        <div
          className={`shrink-0 p-ds-3 ${
            collapsed ? "flex justify-center" : ""
          }`}
        >
          {collapsed ? (
            <IconButton
              variant="tertiary"
              size="sm"
              icon={<PanelLeftOpen />}
              aria-label={t("sidebar.expandMenu")}
              title={t("sidebar.expandMenu")}
              onClick={() => setCollapsed(false)}
            />
          ) : (
            <Button
              variant="tertiary"
              size="sm"
              fullWidth
              leadingIcon={<PanelLeftClose size={16} />}
              onClick={() => setCollapsed(true)}
              className="!justify-start"
            >
              {t("sidebar.collapseMenu")}
            </Button>
          )}
        </div>
      </aside>

      {typeof document !== "undefined"
        ? createPortal(<SidebarDrawer open={open} onClose={closeDrawer} staff={staff} />, document.body)
        : null}
    </>
  );
}
