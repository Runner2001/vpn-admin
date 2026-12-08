/** Shared domain models used by dashboard pages and modals. */

export interface DashboardStats {
  totalCustomers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  expiringSoon: number;
}

export interface RecentSubscription {
  id: string | number;
  customer: string;
  plan: string;
  expiryDate: string;
  status: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentSubscriptions: RecentSubscription[];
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
  server_name?: string | null;
}

export interface SubscriptionItem {
  id: string | number;
  customer: string;
  plan: string;
  startDate: string;
  expiryDate: string;
  status: string;
}

export interface PlanItem {
  id: string | number;
  name: string;
  price: number;
  duration: number;
  dataLimit: number;
}

export interface PaymentItem {
  id: string | number;
  customer: string;
  plan?: string;
  type?: string;
  amount: number;
  method: string;
  date: string;
  status: string;
}

export interface AccessKeyItem {
  id: string | number;
  customer: string;
  outlineKeyId: string;
  accessUrl?: string | null;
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
  expiresAt?: string;
  simulated?: boolean;
}

export interface ServerMonitoringData {
  serversOnline?: string;
  activeKeys?: string;
  dataUsed?: string;
  dataRemaining?: string;
  vpnService?: string;
  lastChecked?: string;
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
