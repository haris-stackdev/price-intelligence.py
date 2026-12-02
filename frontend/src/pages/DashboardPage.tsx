import { useState, useEffect } from 'react';
import { getDashboardStats } from '../services/api';
import StatCard from '../components/StatCard';
import { Package, Bell, TrendingDown, Percent, Server, ArrowDownRight } from 'lucide-react';
import type { DashboardStats } from '../types';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Competitor price intelligence overview</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 animate-pulse">
              <div className="h-3 w-20 bg-slate-800 rounded mb-4" />
              <div className="h-8 w-16 bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-6 text-rose-400 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Competitor price intelligence overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tracked Products"
          value={stats?.tracked_products ?? 0}
          icon={<Package className="w-4 h-4" />}
          sub="Across all stores"
          accent="cyan"
        />
        <StatCard
          label="Active Alerts"
          value={stats?.active_alerts ?? 0}
          icon={<Bell className="w-4 h-4" />}
          sub="Price drop targets"
          accent="violet"
        />
        <StatCard
          label="Price Drops"
          value={stats?.price_drops_count ?? 0}
          icon={<TrendingDown className="w-4 h-4" />}
          sub="Total triggered"
          accent="emerald"
        />
        <StatCard
          label="Avg. Savings"
          value={`${stats?.average_savings_pct ?? 0}%`}
          icon={<Percent className="w-4 h-4" />}
          sub="Via landed price calc"
          accent="amber"
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Price Drops Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-200">Recent Price Drops</h2>
          </div>
          {stats?.recent_notifications.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">
              No price drops tracked yet. Start searching for products!
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/60">
              {stats?.recent_notifications.map((n) => (
                <li key={n.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-slate-800/30 transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{n.product_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.store_name} · <span className="text-emerald-400 font-semibold">${n.new_price.toFixed(2)}</span> <span className="text-slate-600">was ${n.old_price.toFixed(2)}</span></p>
                  </div>
                  <span className="ml-auto text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-full flex-shrink-0">
                    -{n.savings_percent.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Stores Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-200">Store Engines</h2>
            <span className="ml-auto text-xs text-slate-500">{stats?.enabled_stores_count} active</span>
          </div>
          <div className="px-5 py-4 space-y-3">
            {[
              { name: 'Electronics Hub', code: 'Mock', rate: 98.2, ms: 421 },
              { name: 'TechWarehouse', code: 'Mock', rate: 96.8, ms: 512 },
              { name: 'GlobalGadgets', code: 'Mock', rate: 91.4, ms: 731 },
              { name: 'Public API Store', code: 'Live API', rate: 99.8, ms: 287 },
            ].map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                <span className="text-sm text-slate-300 flex-1">{s.name}</span>
                <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded font-medium">{s.code}</span>
                <span className="text-xs text-emerald-400 font-mono w-10 text-right">{s.rate}%</span>
                <span className="text-xs text-slate-500 font-mono w-14 text-right">{s.ms}ms</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
