import { staffRequest } from "./staffClient";
import type { CustomerItem, PaymentItem, AccessKeyItem, SubscriptionItem, DashboardResponse, DashboardDateRange } from "../../types";
import type { StaffWorkspace } from "../../domain/staff/entities";

export type StaffCustomer = CustomerItem & { locked: boolean; lastSaleId: string | null; created_at: string };
export type StaffPayment = PaymentItem & { saleId: string; reference: string };
export interface StaffView {
  customers: StaffCustomer[];
  payments: StaffPayment[];
  keys: AccessKeyItem[];
  subscriptions: SubscriptionItem[];
}

export function getStaffView(includeUsage = false) { return staffRequest<StaffView>("staffView", { includeUsage }); }
export function updateStaffCustomer(id: string | number, data: { full_name: string; phone_number: string }) {
  return staffRequest<{ full_name: string }>("updateStaffCustomer", { id, name: data.full_name, phone: data.phone_number });
}
export function updateStaffPayment(saleId: string, method: string, reference: string) {
  return staffRequest("updateStaffPayment", { saleId, method, reference });
}
export function updateStaffKey(id: string | number, data: { keyName: string; dataLimitGB: number }) {
  return staffRequest("updateStaffKey", { id, ...data });
}
export function getStaffPlans() {
  return staffRequest<StaffWorkspace>("workspace").then(data => data.plans);
}

export function staffDashboard(view: StaffView, range: DashboardDateRange): DashboardResponse {
  const within = (d: string) => (!range.startDate || d >= range.startDate) && (!range.endDate || d <= range.endDate);
  const payments = view.payments.filter(p => within(p.date));
  const subscriptions = view.subscriptions.filter(s => within(s.startDate));
  const today = new Date().toISOString().slice(0, 10);
  const active = view.subscriptions.filter(s => s.status === "Active" && s.expiryDate >= today);
  const expiring = active.filter(s => Date.parse(s.expiryDate) - Date.parse(today) <= 7 * 86400000);
  const breakdown = (label: (p: StaffPayment) => string) => {
    const groups = new Map<string, { label: string; amount: number; count: number }>();
    for (const p of payments) {
      const name = label(p), item = groups.get(name) || { label: name, amount: 0, count: 0 };
      item.amount += p.amount; item.count++; groups.set(name, item);
    }
    return [...groups.values()];
  };
  return {
    stats: { totalCustomers: view.customers.length, newCustomers: view.customers.filter(c => {
      // Customer creation date is supplied by the staff projection when available.
      return within(c.created_at || "");
    }).length, activeSubscriptions: active.length, expiredSubscriptions: view.subscriptions.filter(s => s.expiryDate < today).length,
      totalRevenue: payments.reduce((n,p) => n + p.amount, 0), confirmedPaymentsCount: payments.length,
      pendingRevenue: 0, pendingPaymentsCount: 0, expiringSoon: expiring.length },
    recentPayments: payments.slice(0, 10).map(p => ({ id: p.id, customer: p.customer, plan: p.plan || "", type: p.type || "", amount: p.amount, method: p.method, date: p.date, status: p.status })),
    recentSubscriptions: subscriptions.slice(0, 10),
    expiringSubscriptions: expiring.map(s => ({ id: s.id, customer: s.customer, plan: s.plan, expiryDate: s.expiryDate,
      daysLeft: Math.max(0, Math.ceil((Date.parse(s.expiryDate) - Date.parse(today)) / 86400000)), status: s.status })),
    revenueByMethod: breakdown(p => p.method), revenueByPlan: breakdown(p => p.plan || ""),
  };
}
