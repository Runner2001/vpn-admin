import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { Wifi } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { LanguageSwitcher } from "../../i18n/LanguageSwitcher";
import { useTranslation } from "../../i18n/useTranslation";
import { typographyClass } from "../../i18n/typography";
import { verifySetupCode, finishPasswordSetup, setupErrorKind } from "../../infrastructure/firebase/passwordSetup";

export default function StaffSetupPage() {
  const { search } = useLocation();
  const code = new URLSearchParams(search).get("oobCode") || "";
  return <SetupForm key={code} code={code} />;
}

function SetupForm({ code }: { code: string }) {
  const { t, language } = useTranslation();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid" | "network" | "other" | "done">(code ? "checking" : "invalid");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!code) return;
    let active = true;
    void verifySetupCode(code).then(value => {
      if (active) { setEmail(value); setStatus("ready"); }
    }).catch(err => {
      if (active) {
        const kind = setupErrorKind(err);
        setStatus(kind === "weak" ? "other" : kind);
      }
    });
    return () => { active = false; };
  }, [code, attempt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || status !== "ready") return;
    setError("");
    if (password !== confirmation) { setError(t("setup.mismatch")); return; }
    setBusy(true);
    try {
      await finishPasswordSetup(code, password);
      setPassword(""); setConfirmation(""); setStatus("done");
      // Remove the one-time code from the address bar and browser history entry.
      window.history.replaceState(null, "", window.location.pathname + window.location.search + "#/staff-setup");
    } catch (err) {
      const kind = setupErrorKind(err);
      if (kind === "invalid") setStatus("invalid");
      else setError(t(kind === "weak" ? "setup.weak" : kind === "network" ? "setup.network" : "setup.other"));
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-[var(--color-action-primary-default)] text-white p-2.5 rounded-xl"><Wifi size={22} aria-hidden="true" /></div>
          <h1 className={`${typographyClass(language, "headingSmall")} text-[var(--color-text-primary)]`}>{t("setup.title")}</h1>
        </div>
        <LanguageSwitcher />
      </div>
      {status === "checking" && <p role="status">{t("setup.checking")}</p>}
      {status === "ready" && <>
        <p>{email}</p>
        <form onSubmit={submit} className="space-y-4">
          <Input label={t("setup.password")} type="password" autoComplete="new-password" required minLength={6}
            value={password} onChange={e => setPassword(e.target.value)} />
          <Input label={t("setup.confirm")} type="password" autoComplete="new-password" required
            value={confirmation} onChange={e => setConfirmation(e.target.value)} />
          <AlertBanner type="error" message={error} />
          <Button type="submit" loading={busy} fullWidth>{t("setup.save")}</Button>
        </form>
      </>}
      {status === "invalid" && <p role="alert">{t("setup.invalid")}</p>}
      {(status === "network" || status === "other") && <>
        <p role="alert">{t(status === "network" ? "setup.network" : "setup.other")}</p>
        <Button onClick={() => { setStatus("checking"); setAttempt(n => n + 1); }}>{t("staff.retry")}</Button>
      </>}
      {status === "done" && <><p role="status">{t("setup.done")}</p><Link to="/">{t("auth.signIn")}</Link></>}
    </div>
  </main>;
}
