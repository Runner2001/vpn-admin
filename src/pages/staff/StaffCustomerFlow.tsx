import { useEffect, useRef, useState, type FormEvent } from "react";
import { Modal } from "../../components/ui/Modal";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { useTranslation } from "../../i18n/useTranslation";
import { staffRequest } from "../../infrastructure/http/staffClient";
import { getStaffPlans } from "../../infrastructure/http/staffDashboardClient";
import type { PlanItem } from "../../types";

export function StaffCustomerFlow({ sale, uid, onClose, onSuccess, onIssued }: {
  sale: { id: number; renewal: boolean } | null;
  uid: string;
  onIssued: (key: string) => void;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const { t } = useTranslation();
  const [name, setName] = useState(""), [phone, setPhone] = useState("");
  const [plans, setPlans] = useState<PlanItem[]>([]), [plan, setPlan] = useState("");
  const [method, setMethod] = useState("Cash"), [reference, setReference] = useState("");
  const [collected, setCollected] = useState(false), [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef("");
  useEffect(() => {
    if (sale) void getStaffPlans().then(setPlans).catch(e => setError(e.message));
  }, [sale]);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (!sale) {
        await staffRequest("createCustomer", { name, phone });
        onSuccess(t("customerModal.created", { name }));
      } else {
        const storageKey = `staff-sale:${uid}:${sale.id}:${sale.renewal}`;
        requestId.current ||= sessionStorage.getItem(storageKey) || crypto.randomUUID();
        sessionStorage.setItem(storageKey, requestId.current);
        const result = await staffRequest<{ accessUrl: string }>("issueSale", { customerId: sale.id, renewal: sale.renewal,
          planId: Number(plan), method, reference, collected, requestId: requestId.current });
        sessionStorage.removeItem(storageKey);
        onSuccess(t("staff.done"));
        if (result.accessUrl) onIssued(result.accessUrl);
      }
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  return <Modal open onClose={onClose} busy={busy} title={sale ? t(sale.renewal ? "staff.renew" : "staff.issue") : t("customers.add")}>
    <form onSubmit={submit} className="space-y-ds-4">
      {!sale ? <>
        <Input label={t("customerModal.fullName")} required value={name} onChange={e => setName(e.target.value)} />
        <Input label={t("customerModal.phoneNumber")} required value={phone} onChange={e => setPhone(e.target.value)} />
      </> : <>
        <Select label={t("customerModal.plan")} required value={plan} onChange={e => setPlan(e.target.value)}>
          <option value="">—</option>
          {plans.map(p => <option key={p.id} value={p.id}>{p.name} · {p.price.toLocaleString()} MMK</option>)}
        </Select>
        <Select label={t("customerModal.method")} value={method} onChange={e => setMethod(e.target.value)}>
          {["Cash", "Bank Transfer", "KBZPay", "WavePay"].map(m => <option key={m} value={m}>{m}</option>)}
        </Select>
        <Input label={t("staff.reference")} helpText={t("staff.referenceHelp")} required value={reference} onChange={e => setReference(e.target.value)} />
        <label className="flex items-center gap-ds-2"><input type="checkbox" required checked={collected} onChange={e => setCollected(e.target.checked)} />{t("staff.confirmCollected")}</label>
      </>}
      <AlertBanner type="error" message={error} />
      <Button type="submit" loading={busy}>{t(sale ? (sale.renewal ? "staff.renew" : "staff.issue") : "customers.add")}</Button>
    </form>
  </Modal>;
}
