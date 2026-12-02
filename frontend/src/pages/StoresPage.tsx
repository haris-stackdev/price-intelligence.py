import { useState, useEffect } from 'react';
import { getStores, toggleStore } from '../services/api';
import { Server, CheckCircle, XCircle, AlertCircle, Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import type { StoreHealth } from '../types';

export default function StoresPage() {
  const [stores, setStores] = useState<StoreHealth[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    getStores()
      .then(({ data }) => setStores(data))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleToggle = async (code: string, current: boolean) => {
    await toggleStore(code, !current).catch(() => {});
    load();
  };

  const statusIcon = (status: string, enabled: boolean) => {
    if (!enabled) return <XCircle className="w-4 h-4 text-slate-600" />;
    if (status === 'online') return <CheckCircle className="w-4 h-4 text-emerald-400" />;
    if (status === 'degraded') return <AlertCircle className="w-4 h-4 text-amber-400" />;
    return <XCircle className="w-4 h-4 text-rose-400" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Store Registry</h1>
        <p className="text-sm text-slate-500 mt-1">Manage scraper adapters and monitor store health</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading stores…
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-800">
            <div className="grid grid-cols-7 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <span className="col-span-2">Store</span>
              <span>Status</span>
              <span>Success Rate</span>
              <span>Avg Response</span>
              <span>Requests</span>
              <span className="text-right">Enabled</span>
            </div>
          </div>
          <div className="divide-y divide-slate-800/60">
            {stores.map((store) => (
              <div key={store.code} className="px-5 py-4 grid grid-cols-7 items-center gap-2 hover:bg-slate-800/30 transition-colors">
                {/* Store name */}
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-slate-200">{store.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{store.code}</p>
                </div>

                {/* Status */}
                <div className="flex items-center gap-1.5">
                  {statusIcon(store.status, store.is_enabled)}
                  <span className={`text-xs font-medium capitalize ${
                    !store.is_enabled ? 'text-slate-600' :
                    store.status === 'online' ? 'text-emerald-400' :
                    store.status === 'degraded' ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {store.is_enabled ? store.status : 'Disabled'}
                  </span>
                </div>

                {/* Success rate */}
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full max-w-[60px]">
                      <div
                        className={`h-1.5 rounded-full transition-all ${store.success_rate >= 95 ? 'bg-emerald-500' : store.success_rate >= 80 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${store.success_rate}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-slate-300">{store.success_rate.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Avg response */}
                <span className="text-xs font-mono text-slate-400">{store.avg_response_ms.toFixed(0)}ms</span>

                {/* Request count */}
                <span className="text-xs font-mono text-slate-500">{store.total_requests.toLocaleString()}</span>

                {/* Toggle */}
                <div className="flex justify-end">
                  <button
                    onClick={() => handleToggle(store.code, store.is_enabled)}
                    className="transition-colors text-slate-400 hover:text-slate-200"
                    title={store.is_enabled ? 'Disable store' : 'Enable store'}
                  >
                    {store.is_enabled
                      ? <ToggleRight className="w-6 h-6 text-cyan-400" />
                      : <ToggleLeft className="w-6 h-6 text-slate-600" />
                    }
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info box */}
      <div className="bg-cyan-500/5 border border-cyan-500/15 rounded-xl p-4 text-xs text-cyan-300/70">
        <p className="font-semibold text-cyan-300 mb-1">Adding a New Store</p>
        <p>Create a new file in <code className="bg-slate-800 px-1 py-0.5 rounded text-cyan-300 font-mono">backend/app/scrapers/stores/new_store.py</code>, implement the <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">BaseScraper</code> interface, then register it in <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">registry.py</code>. No other changes required.</p>
      </div>
    </div>
  );
}
