import { useState, useEffect } from 'react';
import { getProductHistory, getProductById } from '../services/api';
import PriceHistoryChart from '../components/PriceHistoryChart';
import type { PriceHistoryPoint } from '../types';
import { BarChart2, RefreshCw, ArrowLeft, Loader2, Package } from 'lucide-react';

interface ProductDetailPageProps {
  productId: number;
  onBack: () => void;
}

export default function ProductDetailPage({ productId, onBack }: ProductDetailPageProps) {
  const [product, setProduct] = useState<any>(null);
  const [history, setHistory] = useState<PriceHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [{ data: prod }, { data: hist }] = await Promise.all([
          getProductById(productId),
          getProductHistory(productId),
        ]);
        setProduct(prod);
        setHistory(hist);
      } catch {
        // Handle gracefully
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading product…
      </div>
    );
  }

  if (!product) {
    return <div className="text-rose-400 text-sm">Product not found.</div>;
  }

  const sortedOffers = [...(product.offers ?? [])].sort((a: any, b: any) => a.landed_price - b.landed_price);
  const lowest = sortedOffers[0];
  const highest = sortedOffers[sortedOffers.length - 1];
  const avg = sortedOffers.length > 0 ? sortedOffers.reduce((s: number, o: any) => s + o.landed_price, 0) / sortedOffers.length : 0;

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-100">{product.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{product.brand} · {product.model}</p>
        </div>
      </div>

      {/* Price Summary Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Lowest Landed', value: `$${lowest?.landed_price.toFixed(2) ?? '—'}`, accent: 'text-emerald-400' },
          { label: 'Average Landed', value: `$${avg.toFixed(2)}`, accent: 'text-cyan-400' },
          { label: 'Highest Landed', value: `$${highest?.landed_price.toFixed(2) ?? '—'}`, accent: 'text-rose-400' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${accent} tabular-nums`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Price History Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <BarChart2 className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-200">Price History (Landed Cost)</h2>
          <span className="text-xs text-slate-500 ml-1">{history.length} observations</span>
        </div>
        <PriceHistoryChart history={history} />
      </div>

      {/* Store Offers Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
          <Package className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-slate-200">Store Offers</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {['Store', 'Price', 'Shipping', 'Landed', 'Stock', 'Rating', 'Confidence'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sortedOffers.map((offer: any, i: number) => (
                <tr key={i} className={`${i === 0 ? 'bg-emerald-500/5' : 'hover:bg-slate-800/30'} transition-colors`}>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${i === 0 ? 'text-emerald-300' : 'text-slate-200'}`}>{offer.store_name}</span>
                    {i === 0 && <span className="ml-2 text-[10px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">BEST</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-200">${offer.current_price.toFixed(2)}</td>
                  <td className="px-4 py-3 font-mono text-slate-400">{offer.shipping_cost === 0 ? <span className="text-emerald-400">Free</span> : `+$${offer.shipping_cost.toFixed(2)}`}</td>
                  <td className={`px-4 py-3 font-mono font-bold ${i === 0 ? 'text-emerald-300' : 'text-slate-100'}`}>${offer.landed_price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className={offer.stock_status === 'in_stock' ? 'text-emerald-400' : 'text-rose-400'}>
                      {offer.stock_status === 'in_stock' ? '● In Stock' : '● Out of Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-amber-400">{offer.rating ? `★ ${offer.rating.toFixed(1)}` : '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{Math.round(offer.match_confidence * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
