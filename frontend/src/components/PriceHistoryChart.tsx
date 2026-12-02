import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { PriceHistoryPoint } from '../types';

interface PriceHistoryChartProps {
  history: PriceHistoryPoint[];
}

const STORE_COLORS: Record<string, string> = {
  electronics_hub: '#22d3ee',
  tech_warehouse: '#a78bfa',
  global_gadgets: '#f59e0b',
  public_api_store: '#34d399',
};

const DEFAULT_COLORS = ['#22d3ee', '#a78bfa', '#f59e0b', '#34d399', '#f87171'];

const FILTER_OPTIONS = ['7d', '30d', '90d', '1y', 'All'];

function filterByDays(points: PriceHistoryPoint[], days: number): PriceHistoryPoint[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return points.filter((p) => new Date(p.recorded_at) >= cutoff);
}

// Custom tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-2 font-medium">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color }} className="font-semibold">
          {entry.name}: ${Number(entry.value).toFixed(2)}
        </p>
      ))}
    </div>
  );
};

export default function PriceHistoryChart({ history }: PriceHistoryChartProps) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeStore, setActiveStore] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let pts = history;
    if (activeFilter === '7d') pts = filterByDays(pts, 7);
    else if (activeFilter === '30d') pts = filterByDays(pts, 30);
    else if (activeFilter === '90d') pts = filterByDays(pts, 90);
    else if (activeFilter === '1y') pts = filterByDays(pts, 365);
    if (activeStore) pts = pts.filter((p) => p.store_code === activeStore);
    return pts;
  }, [history, activeFilter, activeStore]);

  // Unique stores
  const stores = useMemo(() => [...new Set(history.map((p) => p.store_code))], [history]);

  // Pivot data for Recharts: one object per date with store values as keys
  const chartData = useMemo(() => {
    const map: Record<string, any> = {};
    for (const p of filtered) {
      if (!map[p.date]) map[p.date] = { date: p.date };
      map[p.date][p.store_code] = p.landed_price;
    }
    return Object.values(map);
  }, [filtered]);

  if (history.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
        No price history yet. Search for this product to start tracking.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex gap-1">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeFilter === f
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-500 hover:text-slate-300 bg-slate-800/50 border border-transparent'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setActiveStore(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              !activeStore ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            All Stores
          </button>
          {stores.map((code, i) => {
            const color = STORE_COLORS[code] ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
            const name = history.find((p) => p.store_code === code)?.store_name ?? code;
            return (
              <button
                key={code}
                onClick={() => setActiveStore(activeStore === code ? null : code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  activeStore === code ? 'border-opacity-60 bg-opacity-10' : 'border-transparent bg-transparent'
                }`}
                style={{
                  color,
                  borderColor: activeStore === code ? color : 'transparent',
                  backgroundColor: activeStore === code ? `${color}15` : undefined,
                }}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: '#1e293b' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: '#1e293b' }}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#64748b', paddingTop: '12px' }}
            formatter={(value) => history.find((p) => p.store_code === value)?.store_name ?? value}
          />
          {stores.map((code, i) => {
            const color = STORE_COLORS[code] ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
            return (
              <Line
                key={code}
                type="monotone"
                dataKey={code}
                stroke={color}
                strokeWidth={2}
                dot={{ r: 3, fill: color }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
