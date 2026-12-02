import { useState, useEffect } from 'react';
import { getAlerts, createAlert, updateAlert, deleteAlert } from '../services/api';
import { Bell, Plus, Trash2, Loader2, CheckCircle, PauseCircle, XCircle, AlertTriangle } from 'lucide-react';
import type { PriceAlert } from '../types';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ product_id: '', target_price: '', notify_email: '' });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadAlerts = () =>
    getAlerts()
      .then(({ data }) => setAlerts(data))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => { loadAlerts(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const pid = parseInt(formData.product_id);
    const price = parseFloat(formData.target_price);
    if (!pid || isNaN(pid)) return setFormError('Enter a valid product ID.');
    if (!price || isNaN(price) || price <= 0) return setFormError('Enter a valid target price.');
    if (!formData.notify_email.includes('@')) return setFormError('Enter a valid email address.');

    setCreating(true);
    try {
      await createAlert({ product_id: pid, target_price: price, notify_email: formData.notify_email });
      setShowModal(false);
      setFormData({ product_id: '', target_price: '', notify_email: '' });
      loadAlerts();
    } catch {
      setFormError('Failed to create alert. Check the product ID exists.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    await deleteAlert(id).catch(() => {});
    loadAlerts();
  };

  const handleStatusChange = async (id: number, status: string) => {
    await updateAlert(id, status).catch(() => {});
    loadAlerts();
  };

  const statusConfig: Record<string, { icon: any; label: string; cls: string }> = {
    active:    { icon: Bell, label: 'Active', cls: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    triggered: { icon: CheckCircle, label: 'Triggered', cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    paused:    { icon: PauseCircle, label: 'Paused', cls: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    cancelled: { icon: XCircle, label: 'Cancelled', cls: 'text-slate-500 bg-slate-800/50 border-slate-700' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Price Alerts</h1>
          <p className="text-sm text-slate-500 mt-1">Get notified when prices reach your target</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> New Alert
        </button>
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading alerts…
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <p className="text-slate-400 font-medium">No price alerts yet</p>
          <p className="text-sm text-slate-600 mt-1">Create an alert to be notified when a product hits your target price</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const cfg = statusConfig[alert.status] ?? statusConfig.active;
            const Icon = cfg.icon;
            return (
              <div key={alert.id} className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex items-start gap-4 hover:border-slate-700 transition-colors">
                <div className={`p-2 rounded-lg border flex-shrink-0 ${cfg.cls}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-200 truncate">{alert.product_title ?? `Product #${alert.product_id}`}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">Target: <span className="text-slate-300 font-mono font-semibold">${alert.target_price.toFixed(2)}</span></span>
                    <span className="text-xs text-slate-500">Email: <span className="text-slate-400">{alert.notify_email}</span></span>
                    <span className={`text-[10px] font-semibold border px-1.5 py-0.5 rounded ${cfg.cls}`}>{cfg.label}</span>
                    {alert.triggered_at && <span className="text-xs text-emerald-400">Triggered! ✓</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {alert.status === 'active' && (
                    <button onClick={() => handleStatusChange(alert.id, 'paused')} className="text-xs text-amber-400 hover:text-amber-300 transition-colors">Pause</button>
                  )}
                  {alert.status === 'paused' && (
                    <button onClick={() => handleStatusChange(alert.id, 'active')} className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">Resume</button>
                  )}
                  <button onClick={() => handleDelete(alert.id)} className="p-1.5 hover:bg-rose-500/10 rounded-lg text-slate-500 hover:text-rose-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100">Create Price Alert</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300 transition-colors text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleCreate} className="px-6 py-5 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 rounded-lg p-3">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />{formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Product ID</label>
                <input
                  type="number"
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  placeholder="e.g. 1 (from Products page)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Target Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.target_price}
                  onChange={(e) => setFormData({ ...formData, target_price: e.target.value })}
                  placeholder="e.g. 700.00"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Notification Email</label>
                <input
                  type="email"
                  value={formData.notify_email}
                  onChange={(e) => setFormData({ ...formData, notify_email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
                {creating ? 'Creating…' : 'Create Alert'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
