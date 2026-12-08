import { LogOut, Wifi, X } from "lucide-react";
import type { AuthUser } from "../../services/api";
import { navigation } from "./navigation";

export function Sidebar({
  page,
  setPage,
  open,
  setOpen,
  user,
  onLogout,
}: {
  page: string;
  setPage: (page: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  user: AuthUser;
  onLogout: () => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64
        bg-slate-950 text-white flex flex-col
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wifi size={22} />
            </div>
            <div>
              <h1 className="font-bold text-lg">VPN Admin</h1>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          <button onClick={() => setOpen(false)} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <p className="text-xs text-slate-500 uppercase px-3 mb-3">Main Menu</p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = page === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setPage(item.name);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3
                rounded-lg text-sm transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="font-bold">{(user?.name || "A")[0]}</span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {user?.role || "Super Admin"}
              </p>
            </div>

            <button
              onClick={onLogout}
              title="Log out"
              className="text-slate-400 hover:text-white"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
