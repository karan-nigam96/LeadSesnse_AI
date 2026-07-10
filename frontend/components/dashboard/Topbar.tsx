import { Search, Bell } from "lucide-react";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="flex items-center justify-between border-b border-ink-100 bg-white px-8 py-5">
      <div>
        <h1 className="font-display text-xl font-bold text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
          <input
            className="w-64 rounded-lg border border-ink-100 bg-canvas py-2 pl-9 pr-3 text-sm placeholder:text-ink-300 focus:border-primary focus:outline-none"
            placeholder="Search leads, sources..."
          />
        </div>
        <button className="relative rounded-lg p-2 text-ink-500 hover:bg-canvas">
          <Bell className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
