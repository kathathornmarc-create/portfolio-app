import { PieChart, Pie, Tooltip, Legend, Cell, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899','#84cc16','#6366f1'];

export default function AllocationPieChart({ allocations }) {
  if (!allocations || allocations.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--text-muted)] text-sm">
        ไม่มีข้อมูลที่จะแสดง
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={allocations}
          dataKey="value"
          nameKey="ticker"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label={({ ticker, percent }) => `${ticker} ${percent.toFixed(1)}%`}
          labelLine={false}
        >
          {allocations.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v) => formatCurrency(v)} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
