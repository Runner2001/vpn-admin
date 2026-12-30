import type React from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Package,
  KeyRound,
  Server,
  Settings,
  MessageSquare,
} from "lucide-react";
import type { TranslationKey } from "../i18n/translations";

export interface NavItem {
  path: string;
  nameKey: TranslationKey;
  icon: React.ComponentType<{ size?: number }>;
}

/**
 * Primary navigation routes for the sidebar and header breadcrumbs.
 * Paths are relative to the router root (using HashRouter for GitHub Pages compatibility).
 * Labels resolve through the centralized translation dictionary.
 */
export const NAVIGATION: NavItem[] = [
  { path: "/", nameKey: "nav.dashboard", icon: LayoutDashboard },
  { path: "/customers", nameKey: "nav.customers", icon: Users },
  { path: "/subscriptions", nameKey: "nav.subscriptions", icon: CreditCard },
  { path: "/plans", nameKey: "nav.plans", icon: Package },
  { path: "/payments", nameKey: "nav.payments", icon: CreditCard },
  { path: "/access-keys", nameKey: "nav.accessKeys", icon: KeyRound },
  { path: "/monitoring", nameKey: "nav.monitoring", icon: Server },
  { path: "/messages", nameKey: "nav.messages", icon: MessageSquare },
  { path: "/settings", nameKey: "nav.settings", icon: Settings },
];

export function getPageTitleKey(pathname: string): TranslationKey {
  const match = NAVIGATION.find((item) => item.path === pathname);
  return match?.nameKey ?? "nav.dashboard";
}
