import {
  ArrowsClockwise,
  Chat,
  CreditCard,
  Cube,
  Key,
  Pulse,
  SlidersHorizontal,
  SquaresFour,
  Users,
  type Icon,
} from "@phosphor-icons/react";
import type { StaffSession } from "../domain/staff/entities";
import type { TranslationKey } from "../i18n/translations";

export interface NavItem {
  path: string;
  nameKey: TranslationKey;
  icon: Icon;
}

export interface NavGroup {
  id: string;
  labelKey: TranslationKey;
  items: NavItem[];
}

/**
 * Primary navigation routes grouped for the sidebar.
 * Paths are relative to the router root (using HashRouter for GitHub Pages compatibility).
 * Labels resolve through the centralized translation dictionary.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    labelKey: "nav.group.overview",
    items: [
      { path: "/", nameKey: "nav.dashboard", icon: SquaresFour },
      { path: "/monitoring", nameKey: "nav.monitoring", icon: Pulse },
    ],
  },
  {
    id: "business",
    labelKey: "nav.group.business",
    items: [
      { path: "/customers", nameKey: "nav.customers", icon: Users },
      { path: "/subscriptions", nameKey: "nav.subscriptions", icon: ArrowsClockwise },
      { path: "/plans", nameKey: "nav.plans", icon: Cube },
      { path: "/payments", nameKey: "nav.payments", icon: CreditCard },
    ],
  },
  {
    id: "service",
    labelKey: "nav.group.service",
    items: [
      { path: "/access-keys", nameKey: "nav.accessKeys", icon: Key },
      { path: "/messages", nameKey: "nav.messages", icon: Chat },
    ],
  },
];

export const SETTINGS_NAV_ITEM: NavItem = {
  path: "/settings",
  nameKey: "nav.settings",
  icon: SlidersHorizontal,
};

export const NAVIGATION: NavItem[] = [
  ...NAV_GROUPS.flatMap((group) => group.items),
  SETTINGS_NAV_ITEM,
];

/** Routes whose pages consume the header search query. */
export const SEARCH_ROUTE_PATHS = new Set([
  "/customers",
  "/subscriptions",
  "/plans",
  "/payments",
  "/access-keys",
  "/monitoring",
  "/messages",
]);

export function routeUsesSearch(pathname: string): boolean {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return SEARCH_ROUTE_PATHS.has(normalized);
}

export function getPageTitleKey(pathname: string): TranslationKey {
  const match = NAVIGATION.find((item) => item.path === pathname);
  return match?.nameKey ?? "nav.dashboard";
}

/** Staff see the same navigation components with account-scoped routes. */
export function staffCanVisit(path: string, session: StaffSession): boolean {
  if (session.role === "owner") return true;
  const has = (p: StaffSession["permissions"][number]) => session.permissions.includes(p);
  switch (path) {
    case "/": return true;
    case "/customers":
    case "/subscriptions": return has("viewOwnCustomers");
    case "/payments": return has("viewOwnSales") || has("collectPayments");
    case "/access-keys": return has("viewOwnCustomers") && has("issueKeys");
    default: return false;
  }
}
