import { Bell, Menu, Search } from "lucide-react";

export function AppHeader({
  page,
  search,
  setSearch,
  setOpen,
}: {
  page: string;
  search: string;
  setSearch: (value: string) => void;
  setOpen: (open: boolean) => void;
}) {
  return (
    <header className="bg-white border-b border-gray-200 h-20 px-5 lg:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button className="lg:hidden" onClick={() => setOpen(true)}>
          <Menu size={23} />
        </button>

        <div>
          <h2 className="font-bold text-xl text-slate-800">{page}</h2>
          <p className="text-xs text-gray-500">VPN Admin / {page}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-gray-100 px-3 py-2 rounded-lg">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none ml-2 text-sm w-44"
          />
        </div>

        <button className="relative text-gray-500">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>
      </div>
    </header>
  );
}
