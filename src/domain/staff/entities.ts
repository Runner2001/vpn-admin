export const STAFF_PERMISSIONS = [
  "createCustomers", "viewOwnCustomers", "renewOwnCustomers",
  "collectPayments", "issueKeys", "viewOwnSales", "viewOwnSettlements",
] as const;
export type StaffPermission = typeof STAFF_PERMISSIONS[number];
export interface StaffSession {
  uid: string;
  role: "owner" | "staff";
  permissions: StaffPermission[];
}
export interface StaffUser {
  uid: string;
  name: string;
  email: string;
  enabled: boolean;
  deleted?: boolean;
  deletionPending?: boolean;
  permissions: StaffPermission[];
  collected: number;
  settled: number;
}
export interface StaffWorkspace {
  customers: { id: number; name: string; phone: string; status: string; expiresAt: string | null; locked: boolean; lastSaleId: string | null }[];
  plans: { id: number; name: string; price: number; duration: number; dataLimit: number }[];
  sales: { id: string; customerId: number; planName: string; amount: number; status: string; at: string; reference: string }[];
  settlements: { id: string; amount: number; reference: string; at: string }[];
  balance: { collected: number; settled: number };
}
