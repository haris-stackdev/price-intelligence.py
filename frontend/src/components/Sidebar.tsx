import { BarChart2, Bell, LayoutDashboard, Search, Server, ShoppingCart } from 'lucide-react';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'products', label: 'Products', icon: ShoppingCart },
  { id: 'history', label: 'Price History', icon: BarChart2 },
  { id: 'alerts', label: 'Price Alerts', icon: Bell },
  { id: 'stores', label: 'Stores', icon: Server },
];

export default function Sidebar({ activePage, setActivePage }: SidebarProps) {
  return (
    <aside className="fixed top-0 left-0 h-screen w-60 bg-slate-950 border-r border-slate-800 flex flex-col z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <BarChart2 className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-tight">PriceIntel</p>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Platform</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} strokeWidth={isActive ? 2.5 : 2} />
              {label}
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-800">
        <p className="text-[10px] text-slate-600 text-center">v1.0.0 · Mock Mode Active</p>
      </div>
    </aside>
  );
}
