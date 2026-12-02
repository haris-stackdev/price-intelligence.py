import { useState, useEffect } from 'react';
import { getProducts, getProductHistory } from '../services/api';
import PriceHistoryChart from '../components/PriceHistoryChart';
import type { PriceHistoryPoint } from '../types';
import { BarChart2, ChevronRight, Loader2, Package } from 'lucide-react';

export default function HistoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [history, setHistory] = useState<PriceHistoryPoint[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(data))
      .catch(() => {})
      .finally(() => setLoadingProducts(false));
  }, []);

  const selectProduct = async (p: any) => {
    setSelected(p);
    setLoadingHistory(true);
    getProductHistory(p.id)
      .then(({ data }) => setHistory(data))
      .catch(() => setHistory([]))
      .finally(() => setLoadingHistory(false));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Price History</h1>
        <p className="text-sm text-slate-500 mt-1">Historical landed price trends per store</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product list */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">Products</p>
          {loadingProducts ? (
            <div className="flex items-center text-slate-500 text-sm gap-2 py-4">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading…
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-8 text-slate-600 text-sm">No products tracked yet.</div>
          ) : (
            products.map((p) => (
              <button
                key={p.id}
                onClick={() => selectProduct(p)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all ${
                  selected?.id === p.id
                    ? 'bg-cyan-500/10 border border-cyan-500/25 text-cyan-300'
                    : 'bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <Package className="w-4 h-4 flex-shrink-0 text-slate-500" />
                <span className="text-sm font-medium truncate flex-1">{p.title}</span>
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-slate-600" />
              </button>
            ))
          )}
        </div>

        {/* Chart panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-600">
              <BarChart2 className="w-10 h-10 mb-3" />
              <p className="text-sm">Select a product to view its price history</p>
            </div>
          ) : loadingHistory ? (
            <div className="flex items-center justify-center h-64 text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading history…
            </div>
          ) : (
            <div>
              <div className="mb-5">
                <h2 className="text-sm font-bold text-slate-200">{selected.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{history.length} price observations</p>
              </div>
              <PriceHistoryChart history={history} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
