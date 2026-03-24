import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatShortDate } from '../../utils/formatters';

const RANGES = [
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
];

export default function PortfolioValueChart({ history }) {
  const [range, setRange] = useState(90);

  const filtered = history.slice(-range);

  if (!history || history.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--text-muted)] text-sm">
        ไม่มีข้อมูลที่จะแสดง
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-1 mb-3">
        {RANGES.map(r => (
          <button
            key={r.days}
            onClick={() => setRange(r.days)}
            className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
              range === r.days
                ? 'bg-[var(--btn-primary)] text-white'
                : 'bg-[var(--hover-bg)] text-[var(--text-muted)] hover:bg-[var(--border)]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={filtered} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            interval={Math.floor(filtered.length / 6)}
          />
          <YAxis
            tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            width={50}
          />
          <Tooltip
            formatter={v => [formatCurrency(v), 'มูลค่าพอร์ต']}
            labelFormatter={formatShortDate}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#portfolioGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
