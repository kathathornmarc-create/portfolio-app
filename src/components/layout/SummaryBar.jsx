import { formatCurrency, formatPercent } from '../../utils/formatters';

function StatCard({ label, value, sub, color }) {
  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 flex-1 min-w-0 transition-colors">
      <p className="text-xs text-[var(--text-muted)] uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color ?? 'text-[var(--text-strong)]'}`}>{value}</p>
      {sub && <p className={`text-sm mt-0.5 ${color ?? 'text-[var(--text-muted)]'}`}>{sub}</p>}
    </div>
  );
}

export default function SummaryBar({ totalValue, totalGain, totalGainPercent, positionCount }) {
  const gainColor = totalGain >= 0 ? 'text-green-500' : 'text-red-500';
  return (
    <div className="flex gap-3 px-6 py-4 flex-wrap">
      <StatCard label="มูลค่าพอร์ต" value={formatCurrency(totalValue)} />
      <StatCard
        label="กำไร / ขาดทุนรวม"
        value={formatCurrency(totalGain)}
        sub={formatPercent(totalGainPercent)}
        color={gainColor}
      />
      <StatCard label="จำนวนหุ้น" value={positionCount} />
    </div>
  );
}
