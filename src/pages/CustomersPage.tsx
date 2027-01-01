import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../infrastructure/http/staffDashboardClient";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";
import { StaffCustomerFlow } from "./staff/StaffCustomerFlow";
import { deleteCustomer, listCustomers } from "../services/api";
import type { CustomerItem } from "../types";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { CustomerModal } from "../components/modals/CustomerModal";
import { EditCustomerModal } from "../components/modals/EditCustomerModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";

interface CustomersPageProps {
  staff?: StaffSession;
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Customer directory with live Outline usage, Add Customer, Renew, Edit, and Delete actions.
 */
export default function CustomersPage({
  search,
  staff,
  onNotice,
  onError,
  onAuthError,
}: CustomersPageProps) {
  const { t } = useTranslation();
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [modal, setModal] = useState<null | { mode: "new" | "renew"; target: CustomerItem | null }>(
    null
  );
  const [issuedKey, setIssuedKey] = useState<{ url: string; name: string; renewal: boolean } | null>(null);
  const [staffFlow, setStaffFlow] = useState<null | "create" | { id: number; renewal: boolean }>(null);
  const [editTarget, setEditTarget] = useState<CustomerItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = staff ? (await getStaffView(true)).customers.filter(c => [c.full_name, c.phone_number, c.customer_id].some(v => String(v).toLowerCase().includes(search.trim().toLowerCase()))) : await listCustomers(search);
        if (!cancelled) setCustomers(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "customers.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search, refreshKey, onAuthError, onError, t, staff]);

  async function handleDelete(c: CustomerItem) {
    if (!window.confirm(t("customers.confirmDelete", { name: c.full_name }))) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(c.customer_id);
    try {
      await deleteCustomer(c.customer_id);
      onNotice(t("customers.deleted", { name: c.full_name }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "customers.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label={t("nav.customers")} />;

  return (
    <div className="space-y-5">
      <div className="flex justify-end items-center">
        {(!staff || staff.permissions.includes("createCustomers")) && <Button
          variant="primary"
          onClick={() => {
            onError("");
            if (staff) setStaffFlow("create");
            else setModal({ mode: "new", target: null });
          }}
          leadingIcon={<Plus size={16} />}
        >
          {t("customers.add")}
        </Button>}
      </div>

      <Table
        columns={[
          t("customers.col.id"),
          t("customers.col.name"),
          t("customers.col.phone"),
          t("customers.col.server"),
          t("customers.col.plan"),
          t("customers.col.expires"),
          t("customers.col.data"),
          t("customers.col.status"),
          t("customers.col.action"),
        ]}
        rows={customers.map((c) => [
          c.customer_id,
          c.full_name,
          c.phone_number,
          c.server_name || "—",
          c.plan_name || "—",
          c.expires_at || "—",
          <UsageCell
            key={`usage-${c.customer_id}`}
            used={c.used_gb}
            limit={c.limit_gb}
            remaining={c.remaining_gb}
          />,
          <StatusBadge key={c.customer_id} status={c.status} />,
          <div key={`act-${c.customer_id}`} className="flex items-center gap-3">
            {staff ? (staff.permissions.includes("issueKeys") && staff.permissions.includes("collectPayments") &&
              (c.status === "Active" ? staff.permissions.includes("renewOwnCustomers") : staff.permissions.includes("createCustomers")) &&
              <Button variant="tertiary" size="sm" disabled={Boolean((c as CustomerItem & { locked?: boolean }).locked)} onClick={() => setStaffFlow({ id: Number(c.customer_id), renewal: c.status === "Active" })}>
                {t(c.status === "Active" ? "customers.renew" : "staff.issue")}
              </Button>) : <Button
              variant="tertiary"
              size="sm"
              onClick={() => {
                onError("");
                setModal({ mode: "renew", target: c });
              }}
              className="text-[var(--color-text-link)]"
            >
              {t("customers.renew")}
            </Button>}
            {(!staff || staff.permissions.includes("createCustomers")) && <IconButton
              variant="tertiary"
              size="sm"
              icon={<Pencil />}
              onClick={() => {
                onError("");
                setEditTarget(c);
              }}
              title={t("customers.edit")}
              aria-label={t("customers.editNamed", { name: c.full_name })}
            />}
            {!staff && <IconButton
              variant="tertiary"
              size="sm"
              icon={<Trash2 />}
              onClick={() => handleDelete(c)}
              disabled={deletingId === c.customer_id}
              title={t("customers.delete")}
              aria-label={t("customers.deleteNamed", { name: c.full_name })}
            />}
          </div>,
        ])}
      />

      {staffFlow && staff && <StaffCustomerFlow uid={staff.uid} onIssued={url => {
        const flow = staffFlow;
        const customer = typeof flow === "object" ? customers.find(c => Number(c.customer_id) === flow.id) : null;
        setIssuedKey({ url, name: customer?.full_name || "", renewal: typeof flow === "object" && flow.renewal });
      }} sale={staffFlow === "create" ? null : staffFlow} onClose={() => setStaffFlow(null)}
        onSuccess={msg => { onNotice(msg); setStaffFlow(null); setRefreshKey(k => k + 1); }} />}
      {issuedKey && <KeyDeliveryModal delivery={{ accessUrl: issuedKey.url, customer: issuedKey.name, type: issuedKey.renewal ? "Renewal" : "New" }} onClose={() => setIssuedKey(null)} />}
      {modal && (
        <CustomerModal
          mode={modal.mode}
          renewTarget={modal.target}
          onClose={() => setModal(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setModal(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {editTarget && (
        <EditCustomerModal
          staff={Boolean(staff)}
          customer={editTarget}
          onClose={() => setEditTarget(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setEditTarget(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
