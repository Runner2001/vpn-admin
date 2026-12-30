import { Bell, Menu, Search } from "lucide-react";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { LanguageSwitcher } from "../../i18n/LanguageSwitcher";
import { useTranslation } from "../../i18n/useTranslation";

interface HeaderProps {
  title: string;
  search: string;
  setSearch: (value: string) => void;
  setOpen: (open: boolean) => void;
}

/**
 * Top bar with mobile drawer toggle, current page title, and global search input.
 */
export function Header({ title, search, setSearch, setOpen }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header className="bg-white border-b border-gray-200 min-h-20 px-5 lg:px-8 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-4 min-w-0">
        <IconButton
          variant="tertiary"
          className="lg:hidden shrink-0"
          icon={<Menu />}
          aria-label={t("header.openMenu")}
          onClick={() => setOpen(true)}
        />

        <div className="min-w-0">
          <h2 className="font-bold text-xl text-slate-800 truncate">{title}</h2>
          <p className="text-xs text-gray-500 truncate">{t("app.breadcrumb", { title })}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center bg-gray-100 px-3 py-2 rounded-lg">
          <Search size={17} className="text-gray-400" />
          <Input
            aria-label={t("header.search")}
            type="text"
            placeholder={t("common.searchEllipsis")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="ml-2 w-44"
          />
        </div>

        <LanguageSwitcher />

        <IconButton
          variant="tertiary"
          className="relative"
          aria-label={t("header.notifications")}
          icon={
            <span className="relative inline-flex">
              <Bell size={16} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </span>
          }
        />
      </div>
    </header>
  );
}
