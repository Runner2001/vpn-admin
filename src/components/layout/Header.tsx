import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import type { AuthUser } from "../../services/api";
import { LanguageSwitcher } from "../../i18n/LanguageSwitcher";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";
import { useMediaQuery } from "../../utils/useMediaQuery";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { UserAvatar } from "./UserAvatar";
import logoForDarkBg from "../../assets/Logo for Dark bg.svg";

interface HeaderProps {
  search: string;
  setSearch: (value: string) => void;
  showSearch: boolean;
  setOpen: (open: boolean) => void;
  user: AuthUser;
  onLogout: () => void;
}

type OpenMenu = "notifications" | "account" | null;

// The gradient end color has no generated token yet; kept here as the single commented provisional value.
const HEADER_GRADIENT =
  "linear-gradient(180deg, var(--color-action-primary-default) 0%, #008494 100%)";

/**
 * Full-width application header with search, notifications, language control,
 * and the account menu. At 1200px and above search is centered; 768–1199px uses
 * a 280px search without a shortcut hint; below 768px search opens as a
 * full-width field and language moves into the account menu.
 */
export function Header({
  search,
  setSearch,
  showSearch,
  setOpen,
  user,
  onLogout,
}: HeaderProps) {
  const { t, language, setLanguage } = useTranslation();
  const location = useLocation();
  const isDesktop = useMediaQuery("(min-width: 1200px)");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = !isDesktop && !isMobile;

  const headerRef = useRef<HTMLElement | null>(null);
  const rightClusterRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchTriggerRef = useRef<HTMLSpanElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);

  const [menuState, setMenuState] = useState<{ path: string; menu: OpenMenu }>({
    path: location.pathname,
    menu: null,
  });
  const [mobileSearchState, setMobileSearchState] = useState<{
    path: string;
    open: boolean;
  }>({ path: location.pathname, open: false });

  // Menus and mobile search close automatically when the route changes.
  const openMenu = menuState.path === location.pathname ? menuState.menu : null;
  const mobileSearchOpen =
    mobileSearchState.path === location.pathname &&
    mobileSearchState.open &&
    isMobile &&
    showSearch;

  const setOpenMenu = (next: OpenMenu | ((current: OpenMenu) => OpenMenu)) => {
    setMenuState((previous) => {
      const current = previous.path === location.pathname ? previous.menu : null;
      return {
        path: location.pathname,
        menu: typeof next === "function" ? next(current) : next,
      };
    });
  };

  const setMobileSearchOpen = (open: boolean) => {
    setMobileSearchState({ path: location.pathname, open });
  };

  const notificationsPanelId = useId();
  const accountMenuId = useId();

  const displayName = user.name || t("sidebar.administrator");
  const roleLabel =
    user.role === "Admin" || !user.role
      ? t(user.role ? "header.roleAdmin" : "sidebar.superAdmin")
      : user.role;
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const searchShortcut = isMac ? "⌘K" : "Ctrl + K";

  useEffect(() => {
    if (!isMobile || !mobileSearchOpen || !showSearch) return;
    mobileSearchInputRef.current?.focus();
  }, [isMobile, mobileSearchOpen, showSearch]);

  // Restore focus to the header search trigger after the mobile field closes.
  const mobileSearchWasOpenRef = useRef(false);
  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchWasOpenRef.current = true;
      return;
    }
    if (!mobileSearchWasOpenRef.current) return;
    mobileSearchWasOpenRef.current = false;
    mobileSearchTriggerRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (!showSearch) return;

    function handleShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (isMobile) {
        setMobileSearchState({ path: location.pathname, open: true });
      } else {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [isMobile, showSearch, location.pathname]);

  useEffect(() => {
    if (!openMenu) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && rightClusterRef.current?.contains(event.target)) return;
      setMenuState({ path: location.pathname, menu: null });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMenuState({ path: location.pathname, menu: null });
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu, location.pathname]);

  function closeMobileSearch() {
    setMobileSearchOpen(false);
  }

  function toggleLanguage() {
    setOpenMenu(null);
    setLanguage(language === "en" ? "my" : "en");
  }

  function handleMenuClick() {
    setOpenMenu(null);
    setOpen(true);
  }

  function handleLogout() {
    setOpenMenu(null);
    onLogout();
  }

  const searchField = (withShortcut: boolean) => (
    <div className="relative w-full">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white"
      />
      <Input
        ref={searchInputRef}
        variant="header"
        size="md"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t("common.searchEllipsis")}
        aria-label={t("header.search")}
        className={withShortcut ? "pl-9 pr-16" : "pl-9 pr-3"}
        containerClassName="w-full"
      />
      {withShortcut ? (
        <kbd
          aria-hidden="true"
          className={`pointer-events-none absolute right-3 top-1/2 inline-flex h-6 -translate-y-1/2 items-center rounded-[4px] border border-white/20 bg-black/20 px-2 text-white/90 ${typographyClass(language, "caption")}`}
        >
          {searchShortcut}
        </kbd>
      ) : null}
    </div>
  );

  return (
    <header
      ref={headerRef}
      style={{ backgroundImage: HEADER_GRADIENT }}
      className="sticky top-0 z-40 h-ds-layout-app-bar-standard w-full shrink-0 px-4 py-3 text-white min-[1200px]:px-6"
    >
      {isMobile && mobileSearchOpen && showSearch ? (
        <div className="flex h-full w-full items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white"
            />
            <Input
              ref={mobileSearchInputRef}
              variant="header"
              size="md"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closeMobileSearch();
                }
              }}
              placeholder={t("common.searchEllipsis")}
              aria-label={t("header.search")}
              className="pl-9 pr-3"
              containerClassName="w-full"
            />
          </div>
          <IconButton
            variant="onPrimary"
            icon={<X />}
            aria-label={t("header.closeSearch")}
            onClick={closeMobileSearch}
          />
        </div>
      ) : (
        <div className="relative flex h-full items-center gap-4">
          <div className="flex min-w-0 items-center gap-2">
            {!isDesktop ? (
              <IconButton
                variant="onPrimary"
                className="shrink-0"
                icon={<Menu />}
                aria-label={t("header.openMenu")}
                onClick={handleMenuClick}
              />
            ) : null}

            <img
              src={logoForDarkBg}
              alt={t("app.title")}
              className="h-11 w-11 shrink-0 object-contain"
            />
          </div>

          {isDesktop && showSearch ? (
            <div
              role="search"
              className="absolute left-1/2 top-1/2 w-full max-w-[493px] -translate-x-1/2 -translate-y-1/2"
            >
              {searchField(true)}
            </div>
          ) : null}

          {isTablet && showSearch ? (
            <div
              role="search"
              className="absolute left-1/2 top-1/2 w-[280px] max-w-[calc(100%-220px)] -translate-x-1/2 -translate-y-1/2"
            >
              {searchField(false)}
            </div>
          ) : null}

          <div
            ref={rightClusterRef}
            className="relative z-10 ml-auto flex shrink-0 items-center gap-4"
          >
            {isMobile && showSearch && !mobileSearchOpen ? (
              <span ref={mobileSearchTriggerRef} className="inline-flex">
                <IconButton
                  variant="onPrimary"
                  icon={<Search />}
                  aria-label={t("header.search")}
                  onClick={() => {
                    setOpenMenu(null);
                    setMobileSearchOpen(true);
                  }}
                />
              </span>
            ) : null}

            <div className="relative">
              <IconButton
                variant="onPrimary"
                icon={<Bell />}
                aria-label={t("header.notifications")}
                aria-haspopup="dialog"
                aria-expanded={openMenu === "notifications"}
                aria-controls={openMenu === "notifications" ? notificationsPanelId : undefined}
                onClick={() =>
                  setOpenMenu((current) =>
                    current === "notifications" ? null : "notifications"
                  )
                }
              />
              {openMenu === "notifications" ? (
                <div
                  id={notificationsPanelId}
                  role="status"
                  className="absolute right-0 top-[calc(100%+8px)] w-64 max-w-[calc(100vw-32px)] rounded-ds-8 border border-[var(--color-border-default)] bg-[var(--color-background-surface)] p-4 text-[var(--color-text-primary)] shadow-lg"
                >
                  <p className={typographyClass(language, "bodySmall")}>
                    {t("header.noNotifications")}
                  </p>
                </div>
              ) : null}
            </div>

            {!isMobile ? (
              <Button
                variant="onPrimary"
                size="sm"
                onClick={toggleLanguage}
                aria-label={t("header.switchLanguage")}
                title={t("header.switchLanguage")}
              >
                {language === "en" ? "EN" : "MY"}
              </Button>
            ) : null}

            {isDesktop ? (
              <span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/30" />
            ) : null}

            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === "account"}
                aria-controls={openMenu === "account" ? accountMenuId : undefined}
                aria-label={`${t("header.accountMenu")}: ${displayName}`}
                onClick={() =>
                  setOpenMenu((current) => (current === "account" ? null : "account"))
                }
                className="flex h-10 items-center gap-2 rounded-[4px] text-white focus:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-action-primary-hover),0_0_0_3px_var(--color-background-surface)]"
              >
                <UserAvatar name={displayName} photoURL={user.photoURL} />
                <span
                  className={`hidden max-w-[120px] truncate min-[1200px]:block ${typographyClass(
                    language,
                    "bodySmall"
                  )}`}
                >
                  {displayName}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`hidden shrink-0 transition-transform min-[1200px]:block ${
                    openMenu === "account" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "account" ? (
                <div
                  id={accountMenuId}
                  role="menu"
                  aria-label={t("header.accountMenu")}
                  className="absolute right-0 top-[calc(100%+8px)] w-64 max-w-[calc(100vw-32px)] rounded-ds-8 border border-[var(--color-border-default)] bg-[var(--color-background-surface)] py-2 text-[var(--color-text-primary)] shadow-lg"
                >
                  <div className="px-3 py-2">
                    <p className={`${typographyClass(language, "bodySmall")} truncate`}>
                      {displayName}
                    </p>
                    <p
                      className={`mt-1 truncate text-[var(--color-text-secondary)] ${typographyClass(
                        language,
                        "caption"
                      )}`}
                    >
                      {roleLabel}
                    </p>
                  </div>

                  {isMobile ? (
                    <div className="mt-1 border-t border-[var(--color-border-default)] px-3 py-3">
                      <p
                        className={`mb-2 text-[var(--color-text-secondary)] ${typographyClass(
                          language,
                          "caption"
                        )}`}
                      >
                        {t("common.language")}
                      </p>
                      <LanguageSwitcher />
                    </div>
                  ) : null}

                  <div className="mt-1 border-t border-[var(--color-border-default)] p-1">
                    <Button
                      variant="tertiary"
                      size="sm"
                      fullWidth
                      leadingIcon={<LogOut size={16} />}
                      role="menuitem"
                      onClick={handleLogout}
                      className="!justify-start"
                    >
                      {t("sidebar.logout")}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
