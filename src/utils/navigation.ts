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

export interface NavItem {
  path: string;
  name: string;
  icon: React.ComponentType<{ size?: number }>;
}

/**
 * Primary navigation routes for the sidebar and header breadcrumbs.
 * Paths are relative to the router root (using HashRouter for GitHub Pages compatibility).
 */
export const NAVIGATION: NavItem[] = [
  { path: "/", name: "Dashboard", icon: LayoutDashboard },
  { path: "/customers", name: "Customers", icon: Users },
  { path: "/subscriptions", name: "Subscriptions", icon: CreditCard },
  { path: "/plans", name: "Plans", icon: Package },
  { path: "/payments", name: "Payments", icon: CreditCard },
  { path: "/access-keys", name: "Access Keys", icon: KeyRound },
  { path: "/monitoring", name: "Server Monitoring", icon: Server },
  { path: "/messages", name: "Messages", icon: MessageSquare },
  { path: "/settings", name: "Settings", icon: Settings },
];

export function getPageTitle(pathname: string): string {
  const match = NAVIGATION.find((item) => item.path === pathname);
  return match?.name ?? "Dashboard";
}
