/**
 * Shared TypeScript interfaces for the VPN Admin dashboard.
 * Kept aligned with the shapes returned by `src/services/api.ts`.
 */

export interface DashboardDateRange {
  startDate?: string; // YYYY-MM-DD (inclusive)
  endDate?: string;   // YYYY-MM-DD (inclusive)
}

export interface RevenueBreakdownItem {
  label: string;
  amount: number;
  count: number;
}

export interface RecentPaymentSummary {
  id: string | number;
  customer: string;
  plan: string;
  type: string;
  amount: number;
  method: string;
  date: string;
  status: string;
}

export interface ExpiringSubscriptionSummary {
  id: string | number;
  customer: string;
  plan: string;
  expiryDate: string;
  daysLeft: number;
  status: string;
}

export interface DashboardStats {
  totalCustomers: number;
  newCustomers: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  totalRevenue: number;
  confirmedPaymentsCount: number;
  pendingRevenue: number;
  pendingPaymentsCount: number;
  expiringSoon: number;
}

export interface RecentSubscription {
  id: string | number;
  customer: string;
  plan: string;
  startDate?: string;
  expiryDate: string;
  status: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentSubscriptions: RecentSubscription[];
  recentPayments: RecentPaymentSummary[];
  expiringSubscriptions: ExpiringSubscriptionSummary[];
  revenueByMethod: RevenueBreakdownItem[];
  revenueByPlan: RevenueBreakdownItem[];
}

export interface CustomerItem {
  customer_id: string | number;
  full_name: string;
  phone_number: string;
  status: string;
  plan_name?: string | null;
  expires_at?: string | null;
  used_gb?: number | null;
  limit_gb?: number | null;
  remaining_gb?: number | null;
  server_id?: number | null;
  server_name?: string | null;
}

export interface SubscriptionItem {
  id: string | number;
  customer: string;
  plan: string;
  planId?: number;
  startDate: string;
  expiryDate: string;
  status: string;
  rawStatus?: string;
}

export interface PlanItem {
  id: string | number;
  name: string;
  price: number;
  duration: number;
  dataLimit: number; // 0 means unlimited
}

export interface PaymentItem {
  id: string | number;
  customer: string;
  plan?: string | null;
  planId?: number | null;
  type?: string;
  amount: number;
  method: string;
  date: string;
  status: string;
  rawStatus?: string;
}

export interface AccessKeyItem {
  id: string | number;
  customer: string;
  keyName?: string | null;
  outlineKeyId: string;
  accessUrl?: string | null;
  publicToken?: string | null;
  serverId?: number;
  dataLimitGB?: number;
  usedGB?: number | null;
  remainingGB?: number | null;
  server?: string | null;
  startDate?: string | null;
  expiryDate?: string | null;
  status: string;
}

export interface OutlineKeyItem {
  serverId: number;
  server: string;
  outlineKeyId: string;
  name: string | null;
  customer: string | null;
  linked: boolean;
  plan: string | null;
  startDate: string | null;
  expiryDate: string | null;
  status: string;
  used_gb: number | null;
  limit_gb: number | null;
  remaining_gb: number | null;
  devices: number | null;
  devicesAt: string | null;
  lastSeen: string | null;
}

export interface ServerItem {
  id: number;
  name: string;
  host: string;
  simulated: boolean;
  active: boolean;
  purchasedGB: number | null;
  resetDay: number | null;
  activeKeys: number;
  status: string | null;
  /** Human-readable reason when status is "Unreachable" (certificate, timeout, port blocked...). */
  error?: string | null;
  /** Origin of the server (without the management secret) for the certificate helper. */
  trustUrl?: string | null;
  usedGB: number | null;
  remainingGB: number | null;
  createdAt?: string | null;
  version?: string | null;
  cycleStart?: string | null;
  nextReset?: string | null;
  daysToReset?: number | null;
}

export interface KeyDelivery {
  server?: string;
  customer?: string;
  type?: string;
  accessUrl: string | null;
  usageUrl?: string | null;
  expiresAt?: string;
  simulated?: boolean;
}

export interface PublicUsageResponse {
  status: "Active" | "Expired" | "Revoked";
  expiryDate: string | null;
  usedGB: number | null;
  limitGB: number | null;
  remainingGB: number | null;
  peakDevices: number | null;
  lastSeen: string | null;
}

export interface ServerMonitoringData {
  serversOnline?: string;
  activeKeys?: string;
  dataUsed?: string;
  dataRemaining?: string;
  vpnService?: string;
  lastChecked?: string;
  /** Active servers whose Outline management API could not be reached. */
  unreachableServers?: ServerItem[];
}

export interface SettingsData {
  outlineServer?: {
    configured?: boolean;
    apiUrl?: string;
  };
  adminAccount?: {
    email?: string;
  };
}
