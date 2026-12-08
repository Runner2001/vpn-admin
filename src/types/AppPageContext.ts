import type { Dispatch, FormEvent, SetStateAction } from "react";
import type { AuthUser } from "../services/api";
import type {
  AccessKeyItem, CustomerItem, DashboardResponse, KeyDelivery, OutlineKeyItem,
  PaymentItem, PlanItem, ServerItem, ServerMonitoringData, SettingsData, SubscriptionItem,
} from "./index";

type ModalMode = "new" | "renew";
type ServerModal = null | { mode: "add" | "edit"; id?: number };
type CustomerForm = {
  full_name: string; phone_number: string; plan_id: string; amount: string; method: string; server_id: string;
};
type ServerForm = { name: string; apiUrl: string; purchasedGB: string; resetDay: string };
type PlanForm = { name: string; price: string; duration: string; dataLimit: string };

/**
 * Shared controller-to-view contract. Pages receive domain data and callbacks; they
 * do not import Firestore or the Outline Management API directly.
 */
export interface AppPageContext {
  user: AuthUser | null;
  dashboardData: DashboardResponse;
  monitoring: ServerMonitoringData | null;
  customers: CustomerItem[];
  subscriptions: SubscriptionItem[];
  plans: PlanItem[];
  payments: PaymentItem[];
  accessKeys: AccessKeyItem[];
  servers: ServerItem[];
  outlineKeys: OutlineKeyItem[];
  settingsInfo: SettingsData | null;
  filterBySearch: <T extends Record<string, unknown>>(list: T[]) => T[];
  openModal: (mode: ModalMode, customer?: CustomerItem) => Promise<void>;
  setShowPlanModal: Dispatch<SetStateAction<boolean>>;
  handleConfirmPayment: (paymentId: string | number) => Promise<void>;
  handleRevokeKey: (keyId: string | number) => Promise<void>;
  copied: string;
  copyText: (text: string, id: string) => Promise<void>;
  formatDate: (value?: string | null) => string;
  timeAgo: (value?: string | null) => string;
  showModal: boolean;
  modalMode: ModalMode;
  renewTarget: CustomerItem | null;
  closeModal: () => void;
  handleSubmitCustomer: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  form: CustomerForm;
  setForm: Dispatch<SetStateAction<CustomerForm>>;
  modalServers: ServerItem[];
  modalPlans: PlanItem[];
  handlePlanChange: (planId: string) => void;
  submitting: boolean;
  serverModal: ServerModal;
  setServerModal: Dispatch<SetStateAction<ServerModal>>;
  serverForm: ServerForm;
  setServerForm: Dispatch<SetStateAction<ServerForm>>;
  handleSubmitServer: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  serverSubmitting: boolean;
  planForm: PlanForm;
  setPlanForm: Dispatch<SetStateAction<PlanForm>>;
  showPlanModal: boolean;
  planSubmitting: boolean;
  handleCreatePlan: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  keyDelivery: KeyDelivery | null;
  setKeyDelivery: Dispatch<SetStateAction<KeyDelivery | null>>;
  openAddServer: () => void;
  openEditServer: (server: ServerItem) => void;
  handleToggleServer: (server: ServerItem) => Promise<void>;
}
