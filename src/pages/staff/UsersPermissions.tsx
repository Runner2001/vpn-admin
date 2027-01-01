import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Table } from "../../components/ui/Table";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { STAFF_PERMISSIONS, type StaffPermission, type StaffUser } from "../../domain/staff/entities";
import { staffRequest } from "../../infrastructure/http/staffClient";
import { useTranslation } from "../../i18n/useTranslation";

type Activity = { id: string; customerId: number; planName: string; amount: number; reference: string; status: string; at: string };

export function UsersPermissions() {
  const { t } = useTranslation();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<StaffUser | "new" | null>(null);
  const [settling, setSettling] = useState<StaffUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [permissions, setPermissions] = useState<StaffPermission[]>([]);
  const [enabled, setEnabled] = useState(true);
  const [link, setLink] = useState("");
  const [activityUser, setActivityUser] = useState<StaffUser | null>(null);
  const [activityRows, setActivityRows] = useState<Activity[]>([]);
  const [deleting, setDeleting] = useState<StaffUser | null>(null);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");

  const refresh = useCallback(async () => {
    setUsers(await staffRequest<StaffUser[]>("users"));
  }, []);
  const load = useCallback(() => {
    void refresh().catch(e => setError(e instanceof Error ? e.message : t("staff.sessionError")));
  }, [refresh, t]);
  useEffect(load, [load]);

  function openUser(user: StaffUser | "new") {
    setError(""); setNotice(""); setEditing(user);
    setName(user === "new" ? "" : user.name);
    setEmail(user === "new" ? "" : user.email);
    setPermissions(user === "new" ? [...STAFF_PERMISSIONS] : [...user.permissions]);
    setEnabled(user === "new" || user.enabled);
  }
  async function saveUser(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (editing === "new") {
        const result = await staffRequest<{ setupLink: string }>("createUser", { name, email, permissions });
        setLink(result.setupLink);
      } else if (editing) {
        await staffRequest("updateUser", { uid: editing.uid, permissions, enabled });
        setNotice(t("staff.done"));
      }
      setEditing(null);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  async function saveSettlement(e: FormEvent) {
    e.preventDefault();
    if (!settling) return;
    setBusy(true); setError("");
    try {
      await staffRequest("settle", { uid: settling.uid, amount: Number(amount), reference });
      setSettling(null); setNotice(t("staff.done")); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  async function showActivity(user: StaffUser) {
    setBusy(true); setError("");
    try {
      setActivityRows(await staffRequest<Activity[]>("activity", { uid: user.uid }));
      setActivityUser(user);
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  async function showSetup(user: StaffUser) {
    setBusy(true); setError("");
    try {
      const result = await staffRequest<{ setupLink: string }>("setupLink", { uid: user.uid });
      setLink(result.setupLink);
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  async function deleteStaff(e: FormEvent) {
    e.preventDefault();
    if (!deleting) return;
    setBusy(true); setError("");
    try {
      await staffRequest("deleteUser", { uid: deleting.uid });
      setDeleting(null); setNotice(t("staff.done")); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : t("staff.sessionError")); }
    finally { setBusy(false); }
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(link); setNotice(t("staff.copied")); }
    catch { setError(t("staff.setupHelp")); }
  }
  return (
    <section className="bg-white rounded-xl border p-6 space-y-4">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div><h3 className="font-semibold text-lg">{t("staff.users")}</h3>
          <p className="text-sm text-gray-500">{t("staff.description")}</p></div>
        <Button variant="primary" onClick={() => openUser("new")}>{t("staff.create")}</Button>
      </div>
      <AlertBanner type="error" message={error} onDismiss={() => setError("")} />
      <AlertBanner type="success" message={notice} onDismiss={() => setNotice("")} />
      <Table columns={[t("staff.name"), t("staff.email"), t("staff.status"), t("staff.collected"), t("staff.settled"), t("staff.outstanding"), t("staff.edit")]}
        rows={users.map(u => [u.name, u.email, u.deleted ? t("staff.deleted") : u.deletionPending ? t("staff.deletionPending") : u.enabled ? t("staff.enabled") : t("staff.disabled"),
          u.collected.toLocaleString(), u.settled.toLocaleString(), (u.collected - u.settled).toLocaleString(),
          <div key={u.uid} className="flex gap-2">
            {!u.deleted && !u.deletionPending && <Button size="sm" onClick={() => openUser(u)}>{t("staff.edit")}</Button>}
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => void showActivity(u)}>{t("staff.activity")}</Button>
            {u.enabled && !u.deleted && <Button size="sm" variant="secondary" disabled={busy} onClick={() => void showSetup(u)}>{t("staff.reset")}</Button>}
            {!u.deleted && <Button size="sm" variant="danger" disabled={busy} onClick={() => {
              setDeleting(u); setError(""); setNotice("");
            }}>{t(u.deletionPending ? "staff.retryDelete" : "staff.delete")}</Button>}
            <Button size="sm" disabled={u.collected <= u.settled} onClick={() => {
              setSettling(u); setAmount(""); setReference(""); setError("");
            }}>{t("staff.settle")}</Button>
          </div>])} />
      <Modal open={Boolean(activityUser)} onClose={() => setActivityUser(null)} size="lg" title={t("staff.activity")}>
        <p className="mb-3">{activityUser?.name}</p>
        <Table columns={[t("staff.date"), t("staff.customers"), t("staff.plan"), t("staff.amount"), t("staff.reference"), t("staff.status")]}
          rows={activityRows.map(a => [new Date(a.at).toLocaleDateString(), a.customerId, a.planName, a.amount, a.reference, a.status])} />
      </Modal>
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} busy={busy} title={t("staff.delete")}>
        <form onSubmit={deleteStaff} className="space-y-3">
          <p>{deleting?.name}</p>
          <p>{t("staff.deleteHelp")}</p>
          <AlertBanner type="error" message={error} />
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>{t("common.cancel")}</Button>
            <Button type="submit" variant="danger" loading={busy}>{t("staff.delete")}</Button>
          </div>
        </form>
      </Modal>
      <Modal open={editing !== null} onClose={() => setEditing(null)} busy={busy}
        title={editing === "new" ? t("staff.create") : t("staff.edit")}>
        <form onSubmit={saveUser} className="space-y-4">
          <Input label={t("staff.name")} required value={name} readOnly={editing !== "new"} onChange={e => setName(e.target.value)} />
          <Input label={t("staff.email")} type="email" required value={email} readOnly={editing !== "new"} onChange={e => setEmail(e.target.value)} />
          <p className="text-sm text-gray-500">{t("staff.permissionHelp")}</p>
          <fieldset className="space-y-2"><legend className="font-medium">{t("staff.permissions")}</legend>
            {STAFF_PERMISSIONS.map(p => <label key={p} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={permissions.includes(p)} onChange={e => {
                setPermissions(old => e.target.checked ? [...old, p] : old.filter(x => x !== p));
              }} />{t(`staff.${p}`)}
            </label>)}
          </fieldset>
          {editing !== "new" && <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} />{t("staff.enabled")}
          </label>}
          <AlertBanner type="error" message={error} />
          <Button type="submit" variant="primary" loading={busy}>{t("staff.save")}</Button>
        </form>
      </Modal>
      <Modal open={Boolean(link)} onClose={() => { setLink(""); setNotice(""); }} title={t("staff.setupLink")}>
        <div className="space-y-3"><p>{t("staff.setupHelp")}</p>
          <Input label={t("staff.setupLink")} value={link} readOnly />
          <Button variant="primary" onClick={() => void copyLink()}>{t("staff.copy")}</Button>
        </div>
      </Modal>
      <Modal open={Boolean(settling)} onClose={() => setSettling(null)} busy={busy} title={t("staff.settle")}>
        <form onSubmit={saveSettlement} className="space-y-3">
          <p>{settling?.name}</p>
          <Input label={t("staff.amount")} type="number" min={1} max={(settling?.collected || 0) - (settling?.settled || 0)}
            required value={amount} onChange={e => setAmount(e.target.value)} />
          <Input label={t("staff.reference")} required value={reference} onChange={e => setReference(e.target.value)} />
          <AlertBanner type="error" message={error} />
          <Button variant="primary" type="submit" loading={busy}>{t("staff.settle")}</Button>
        </form>
      </Modal>
    </section>
  );
}
