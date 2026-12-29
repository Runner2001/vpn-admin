import { Bell, Menu, Search } from "lucide-react";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";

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
  return (
    <header className="bg-white border-b border-gray-200 h-20 px-5 lg:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <IconButton
          variant="tertiary"
          className="lg:hidden"
          icon={<Menu />}
          aria-label="Open menu"
          onClick={() => setOpen(true)}
        />

        <div>
          <h2 className="font-bold text-xl text-slate-800">{title}</h2>
          <p className="text-xs text-gray-500">VPN Admin / {title}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-gray-100 px-3 py-2 rounded-lg">
          <Search size={17} className="text-gray-400" />
          <Input
            aria-label="Search"
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="ml-2 w-44"
          />
        </div>

        <IconButton
          variant="tertiary"
          className="relative"
          aria-label="Notifications"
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
