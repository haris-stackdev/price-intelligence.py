import { useState } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Info,
  ExternalLink,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { searchProducts } from '../services/api';
import ComparisonTable from '../components/ComparisonTable';
import type { SearchResponse, MatchedProductGroup } from '../types';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedProduct, setExpandedProduct] = useState<number | null>(null);

  const activeStores = [
    { name: 'PriceOye (Live Retail)', desc: 'Real-time consumer electronics & smartphones' },
    { name: 'Shophive (Live Retail)', desc: 'Live gadgets, Apple hardware & laptops' },
    { name: 'Global Web Search', desc: 'Real-time multi-retailer live web crawler' },
    { name: 'Google Shopping API', desc: 'Live multi-merchant search API' },
  ];

  const handleSearch = async (e?: React.FormEvent, forceQuery?: string) => {
    if (e) e.preventDefault();
    const searchQuery = forceQuery || query;
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setExpandedProduct(null);

    try {
      const { data } = await searchProducts(searchQuery.trim());
      setResults(data);
      if (data.products.length > 0) setExpandedProduct(0);
    } catch {
      setError('Search request failed. Please check that the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (results?.query) {
      handleSearch(undefined, results.query);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            Real-Time Competitor Price Intelligence
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Live Web Data Only
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Queries live online retailer websites and official APIs in real time. No static or mock data.
          </p>
        </div>

        {results && (
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            {loading ? 'Refreshing Live Prices...' : 'Refresh Prices'}
          </button>
        )}
      </div>

      {/* Search Form */}
      <form onSubmit={(e) => handleSearch(e)} className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any product on the web (e.g. iPhone 15 128GB, Samsung S24, AirPods Pro 2, RTX 4060)..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-36 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 transition-all text-sm shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2 shadow"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? 'Scraping Live...' : 'Search Live'}
          </button>
        </div>
      </form>

      {/* Quick Search Chips */}
      {!results && !loading && (
        <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
          <span className="text-slate-500 font-medium">Try searching:</span>
          {['iPhone 15 128GB', 'Samsung Galaxy S24', 'AirPods Pro', 'RTX 4060', 'Sony WH-1000XM5'].map((sample) => (
            <button
              key={sample}
              onClick={() => {
                setQuery(sample);
                handleSearch(undefined, sample);
              }}
              className="bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 px-3 py-1 rounded-lg transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-rose-400 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Loading store status */}
      {loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
              Scraping live competitor websites & APIs concurrently...
            </p>
            <span className="text-xs text-slate-500 font-mono">Fetching fresh online data</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeStores.map((s) => (
              <div key={s.name} className="flex items-center gap-3 bg-slate-800/40 p-3 rounded-lg border border-slate-800">
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-300">{s.name}</p>
                  <p className="text-[11px] text-slate-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Meta & Store Source Diagnostics */}
      {results && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-bold text-slate-200 text-sm">
                "{results.query}"
              </span>
              <span className="text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                {results.total_products_found} matched group{results.total_products_found !== 1 ? 's' : ''} found
              </span>
              <span className="text-slate-500 flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                {results.execution_time_ms.toFixed(0)}ms latency
              </span>
            </div>

            <div className="text-slate-400 flex items-center gap-1.5 text-xs">
              <span>Last updated:</span>
              <span className="font-semibold text-slate-300 font-mono">
                {new Date(results.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Store Diagnostics Badges */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-2">
            {results.store_stats.map((s) => {
              const isOk = s.success && s.offers_count > 0;
              return (
                <div
                  key={s.store_code}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                    isOk
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                      : s.offers_count === 0 && !s.error
                      ? 'bg-slate-800/80 border-slate-700 text-slate-400'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                  }`}
                >
                  {isOk ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  ) : s.offers_count === 0 && !s.error ? (
                    <Info className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>{s.store_name}:</span>
                  <span className="font-semibold">
                    {isOk
                      ? `${s.offers_count} offers (${s.latency_ms.toFixed(0)}ms)`
                      : s.status_message || (s.offers_count === 0 ? 'No listings found' : 'Data unavailable')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matched Product Groups */}
      {results?.products.map((product: MatchedProductGroup, idx) => (
        <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
          {/* Product Header */}
          <button
            className="w-full px-5 py-4 flex items-center gap-4 hover:bg-slate-800/40 transition-colors text-left"
            onClick={() => setExpandedProduct(expandedProduct === idx ? null : idx)}
          >
            {product.image_url && (
              <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex-shrink-0 overflow-hidden flex items-center justify-center p-1">
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-100 truncate">{product.title}</h3>
                {product.brand && (
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-medium border border-slate-700">
                    {product.brand}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                <span className="text-xs text-slate-400">
                  <span className="text-emerald-400 font-bold text-sm">${product.lowest_landed_price.toFixed(2)}</span>
                  {product.highest_landed_price > product.lowest_landed_price && (
                    <>
                      <span className="text-slate-600"> → </span>
                      <span className="text-rose-400">${product.highest_landed_price.toFixed(2)}</span>
                    </>
                  )}
                  <span className="text-slate-500"> landed</span>
                </span>

                <span className="text-xs text-slate-400">
                  Cheapest: <span className="text-cyan-400 font-semibold">{product.cheapest_store}</span>
                </span>

                {product.savings_percentage > 0 && (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> Save up to {product.savings_percentage.toFixed(1)}% (${product.price_difference.toFixed(2)})
                  </span>
                )}

                <span className="text-xs text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                  {product.offers_count} live offer{product.offers_count !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="flex-shrink-0">
              {expandedProduct === idx ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </div>
          </button>

          {/* Expanded Comparison Table */}
          {expandedProduct === idx && (
            <div className="border-t border-slate-800">
              <ComparisonTable offers={product.offers} />
            </div>
          )}
        </div>
      ))}

      {/* Honest Empty State */}
      {results && results.products.length === 0 && !loading && (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-3">
          <Search className="w-12 h-12 mx-auto text-slate-600" />
          <h3 className="text-base font-bold text-slate-200">No live product listings found for "{results.query}"</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            The searched competitor websites returned no direct match. You can try refining the keywords (e.g. "iPhone 15", "Galaxy S24", "MacBook Pro") or verifying that the stores have this item in stock.
          </p>
        </div>
      )}
    </div>
  );
}
