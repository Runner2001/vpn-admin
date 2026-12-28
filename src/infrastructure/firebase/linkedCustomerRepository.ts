// Adapter for linked VPN customer reads (existing customers/plans/
// subscriptions collections plus the admin customer list API).

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { LinkedCustomerRepository } from "../../application/messaging/ports";
import type { LinkedCustomerDetail } from "../../domain/messaging/entities";

function subscriptionStatusLabel(sub: Record<string, unknown> | null): string {
  if (!sub) return "No subscription";
  const raw = String(sub.status || "").toLowerCase();
  if (raw === "active") {
    const left = Date.parse(String(sub.expiryDate || "")) - Date.now();
    if (Number.isNaN(left) || left < 0) return "Expired";
    return left <= 7 * 24 * 60 * 60 * 1000 ? "Expiring Soon" : "Active";
  }
  if (raw === "canceled") return "Revoked";
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Unknown";
}

export const firestoreLinkedCustomerRepository: LinkedCustomerRepository = {
  async searchLinkableCustomers(searchText) {
    const { api } = await import("../../services/api");
    const rows = await api.getCustomers(searchText);
    return rows.map((row) => ({
      customer_id: row.customer_id,
      full_name: row.full_name,
      phone_number: row.phone_number,
      status: row.status,
      plan_name: row.plan_name ?? null,
      expires_at: row.expires_at ?? null,
    }));
  },

  async getLinkedCustomerDetail(customerId): Promise<LinkedCustomerDetail | null> {
    const numericId = Number(customerId);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const [customerSnap, subsSnap, plansSnap] = await Promise.all([
      getDoc(doc(db, "customers", String(numericId))),
      getDocs(query(collection(db, "subscriptions"), where("customerId", "==", numericId))),
      getDocs(collection(db, "plans")),
    ]);
    if (!customerSnap.exists()) return null;

    const customer = customerSnap.data() as Record<string, unknown>;
    const subs = subsSnap.docs
      .map((item) => ({
        id: Number(item.id),
        data: item.data() as Record<string, unknown>,
      }))
      .sort((a, b) => b.id - a.id);
    const latestSub = subs[0] || null;
    const latestSubData = latestSub ? latestSub.data : null;
    const plans = plansSnap.docs.map((item) => ({
      id: Number(item.id),
      data: item.data() as Record<string, unknown>,
    }));
    const plan =
      latestSubData != null
        ? plans.find((p) => p.id === Number(latestSubData.planId)) || null
        : null;

    return {
      customerId: numericId,
      fullName: String(customer.fullName || "Unknown Customer"),
      phoneNumber: String(customer.phoneNumber || "—"),
      customerStatus: String(customer.status || "Inactive"),
      subscriptionStatus: subscriptionStatusLabel(latestSubData),
      planName: plan ? String(plan.data.name) : null,
      expiryDate:
        latestSubData && latestSubData.expiryDate ? String(latestSubData.expiryDate) : null,
    };
  },
};
