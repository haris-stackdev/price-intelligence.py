import { ExternalLink, Star, Truck, CheckCircle, XCircle, Clock, Tag } from 'lucide-react';
import type { SearchOffer } from '../types';

interface ComparisonTableProps {
  offers: SearchOffer[];
}

export default function ComparisonTable({ offers }: ComparisonTableProps) {
  const sorted = [...offers].sort((a, b) => a.landed_price - b.landed_price);

  const getConfidenceBadge = (conf: number, type: string) => {
    if (type === 'EXACT_IDENTIFIER') {
      return (
        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
          Exact ID
        </span>
      );
    }
    const pct = Math.round(conf * 100);
    if (pct >= 90) {
      return (
        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
          {pct}% Match
        </span>
      );
    }
    if (pct >= 80) {
      return (
        <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
          ~{pct}% Match
        </span>
      );
    }
    return (
      <span className="text-[10px] font-semibold text-slate-500 bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded">
        {pct}%
      </span>
    );
  };

  const formatTimestamp = (ts?: string) => {
    if (!ts) return null;
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return null;
    }
  };

  const lowestPrice = sorted[0]?.landed_price ?? 0;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/50">
            {['Store / Seller', 'Real Price', 'Original / Discount', 'Shipping', 'Total Landed', 'Stock Status', 'Rating', 'Match', 'Price Diff', 'Verified Link'].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {sorted.map((offer, i) => {
            const diff = offer.landed_price - lowestPrice;
            const isBest = i === 0;
            const timeStr = formatTimestamp(offer.retrieved_at);

            return (
              <tr
                key={`${offer.store_code}-${offer.product_url}-${i}`}
                className={`transition-colors group ${isBest ? 'bg-emerald-500/5' : 'hover:bg-slate-800/40'}`}
              >
                {/* Store / Seller */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${offer.stock_status === 'in_stock' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      <span className={`font-semibold ${isBest ? 'text-emerald-300' : 'text-slate-200'}`}>
                        {offer.store_name}
                      </span>
                      {isBest && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded ml-1">
                          LOWEST PRICE
                        </span>
                      )}
                    </div>
                    {offer.seller_name && offer.seller_name !== offer.store_name && (
                      <span className="text-[11px] text-slate-500 ml-4">Seller: {offer.seller_name}</span>
                    )}
                    {timeStr && (
                      <span className="text-[10px] text-slate-500 ml-4 flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" /> {timeStr}
                      </span>
                    )}
                  </div>
                </td>

                {/* Item price */}
                <td className="px-4 py-3.5 whitespace-nowrap font-mono font-semibold text-slate-100">
                  ${offer.price.toFixed(2)}
                </td>

                {/* Original / Discount */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {offer.original_price && offer.original_price > offer.price ? (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 line-through text-xs font-mono">
                        ${offer.original_price.toFixed(2)}
                      </span>
                      {offer.discount_percent && offer.discount_percent > 0 && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Tag className="w-2.5 h-2.5" /> -{offer.discount_percent}%
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-600 text-xs">—</span>
                  )}
                </td>

                {/* Shipping */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {offer.shipping_cost === 0 ? (
                    <span className="text-emerald-400 font-medium text-xs flex items-center gap-1">
                      <Truck className="w-3 h-3" /> Free
                    </span>
                  ) : (
                    <span className="text-slate-400 font-mono text-xs">+${offer.shipping_cost.toFixed(2)}</span>
                  )}
                </td>

                {/* Total landed */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className={`font-bold font-mono text-base ${isBest ? 'text-emerald-300 font-extrabold' : 'text-slate-100'}`}>
                    ${offer.landed_price.toFixed(2)}
                  </span>
                </td>

                {/* Availability */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {offer.stock_status === 'in_stock' ? (
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> In Stock
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400 text-xs font-medium">
                      <XCircle className="w-3.5 h-3.5" /> Out of Stock
                    </span>
                  )}
                </td>

                {/* Rating */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {offer.rating ? (
                    <span className="flex items-center gap-1 text-amber-400 text-xs">
                      <Star className="w-3 h-3 fill-amber-400" /> {offer.rating.toFixed(1)}
                      {offer.review_count && <span className="text-slate-500">({offer.review_count})</span>}
                    </span>
                  ) : (
                    <span className="text-slate-600 text-xs">—</span>
                  )}
                </td>

                {/* Match confidence */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {getConfidenceBadge(offer.match_confidence, offer.match_type)}
                </td>

                {/* Diff */}
                <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs">
                  {isBest ? (
                    <span className="text-emerald-400 font-bold">— Best Deal</span>
                  ) : (
                    <span className="text-rose-400">+${diff.toFixed(2)}</span>
                  )}
                </td>

                {/* Action / Exact URL */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {offer.product_url ? (
                    <a
                      href={offer.product_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 text-xs font-medium transition-colors border border-cyan-500/20"
                    >
                      Verify Link <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-600 text-xs">No link</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
