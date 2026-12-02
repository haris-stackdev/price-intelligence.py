import { useState, useEffect } from 'react';
import { getProducts } from '../services/api';
import { Package, ChevronRight, Loader2 } from 'lucide-react';

interface ProductsPageProps {
  onSelectProduct: (id: number) => void;
}

export default function ProductsPage({ onSelectProduct }: ProductsPageProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading products…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Tracked Products</h1>
        <p className="text-sm text-slate-500 mt-1">{products.length} products tracked across all stores</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <p className="text-slate-400 font-medium">No products tracked yet</p>
          <p className="text-sm text-slate-600 mt-1">Search for a product to start tracking prices</p>
        </div>
      ) : (
        <div className="space-y-2">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelectProduct(p.id)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex items-center gap-4 hover:border-slate-700 hover:bg-slate-800/40 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.title} className="w-8 h-8 object-cover rounded" />
                ) : (
                  <Package className="w-4 h-4 text-slate-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-200 truncate group-hover:text-slate-100">{p.title}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  {p.brand && <span className="text-xs text-slate-500">{p.brand}</span>}
                  <span className="text-xs text-slate-600">{p.offers_count} offer{p.offers_count !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right">
                  <p className="text-xs text-slate-500">Lowest</p>
                  <p className="text-sm font-bold text-emerald-400">${p.lowest_landed_price?.toFixed(2) ?? '—'}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
