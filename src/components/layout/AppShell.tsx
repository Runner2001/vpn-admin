import { CheckCircle, ShieldAlert, X } from "lucide-react";
import type { AuthUser } from "../../services/api";
import type { AppPageContext } from "../../types/AppPageContext";
import { Sidebar } from "./Sidebar";
import { AppHeader } from "./AppHeader";
import { PageRenderer } from "../../app/PageRenderer";
import { AppModals } from "../../app/AppModals";

interface AppShellProps {
  page: string;
  setPage: (page: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  search: string;
  setSearch: (value: string) => void;
  user: AuthUser;
  onLogout: () => void;
  notice: string;
  onDismissNotice: () => void;
  error: string;
  loading: boolean;
  context: AppPageContext;
}

export function AppShell({
  page, setPage, open, setOpen, search, setSearch, user, onLogout,
  notice, onDismissNotice, error, loading, context,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar page={page} setPage={setPage} open={open} setOpen={setOpen} user={user} onLogout={onLogout} />
      <main className="flex-1 min-w-0">
        <AppHeader page={page} search={search} setSearch={setSearch} setOpen={setOpen} />
        <div className="p-5 lg:p-8 max-w-[1600px] mx-auto space-y-4">
          {notice && (
            <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center justify-between gap-2">
              <span className="flex items-center gap-2"><CheckCircle size={18} />{notice}</span>
              <button onClick={onDismissNotice} aria-label="Dismiss"><X size={16} /></button>
            </div>
          )}
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <ShieldAlert size={18} /><span>{error}</span>
            </div>
          )}
          <PageRenderer page={page} loading={loading} context={context} />
        </div>
      </main>
      <AppModals context={context} />
    </div>
  );
}
