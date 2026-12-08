import type { ComponentType } from "react";
import {
  LayoutDashboard, Users, CreditCard, Package, KeyRound, Server, Settings,
} from "lucide-react";

export interface NavItem {
  name: string;
  icon: ComponentType<{ size?: number }>;
}

export const navigation: NavItem[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Subscriptions", icon: CreditCard },
  { name: "Plans", icon: Package },
  { name: "Payments", icon: CreditCard },
  { name: "Access Keys", icon: KeyRound },
  { name: "Server Monitoring", icon: Server },
  { name: "Settings", icon: Settings },
];
