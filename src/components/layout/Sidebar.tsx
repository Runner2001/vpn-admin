import { NavLink } from "react-router-dom";
import { LogOut, Wifi, X } from "lucide-react";
import type { AuthUser } from "../../services/api";
import { NAVIGATION } from "../../utils/navigation";
import { IconButton } from "../ui/IconButton";
import { useTranslation } from "../../i18n/useTranslation";

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  user: AuthUser;
  onLogout: () => void;
}

/**
 * Responsive navigation sidebar using react-router NavLink.
 * Collapses into a slide-over drawer below the `lg` breakpoint.
 */
export function Sidebar({ open, setOpen, user, onLogout }: SidebarProps) {
  const { t } = useTranslation();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40 w-64 h-screen shrink-0
        bg-slate-950 text-white flex flex-col
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-[var(--color-action-primary-default)] p-2 rounded-lg">
              <Wifi size={22} />
            </div>
            <div>
              <h1 className="font-bold text-lg">{t("app.title")}</h1>
              <p className="text-xs text-slate-400">{t("app.subtitle")}</p>
            </div>
          </div>

          <IconButton
            variant="tertiary"
            className="lg:hidden !text-white hover:!bg-slate-800"
            icon={<X />}
            aria-label={t("header.closeMenu")}
            onClick={() => setOpen(false)}
          />
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <p className="text-xs text-slate-500 uppercase px-3 mb-3">{t("nav.mainMenu")}</p>

          {NAVIGATION.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                    isActive
                      ? "bg-[var(--color-action-primary-default)] text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {t(item.nameKey)}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-[var(--color-action-primary-default)] rounded-full flex items-center justify-center shrink-0">
              <span className="font-bold">{(user?.name || "A")[0]}</span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name || t("sidebar.administrator")}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {user?.role || t("sidebar.superAdmin")}
              </p>
            </div>

            <IconButton
              variant="tertiary"
              size="sm"
              className="!text-slate-400 hover:!bg-transparent hover:!text-white"
              icon={<LogOut />}
              title={t("sidebar.logout")}
              aria-label={t("sidebar.logout")}
              onClick={onLogout}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
