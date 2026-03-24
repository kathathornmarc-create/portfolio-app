import PositionRow from './PositionRow';

export default function PositionTable({ positions, priceMap, onRemove, onViewChart }) {
  if (positions.length === 0) {
    return (
      <div className="px-6 py-10 text-center text-[var(--text-muted)] text-sm">
        ยังไม่มีหุ้น กรุณาเพิ่มหุ้นแรกของคุณด้านบน
      </div>
    );
  }

  return (
    <div className="px-6 pb-4 overflow-x-auto">
      <table className="w-full min-w-max bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl overflow-hidden text-sm transition-colors">
        <thead className="bg-[var(--table-head-bg)] text-xs text-[var(--text-muted)] uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">ชื่อย่อ</th>
            <th className="px-4 py-3 text-left">จำนวนหุ้น</th>
            <th className="px-4 py-3 text-left">ราคาซื้อ</th>
            <th className="px-4 py-3 text-left">วันที่ซื้อ</th>
            <th className="px-4 py-3 text-left">ราคาปัจจุบัน</th>
            <th className="px-4 py-3 text-left">มูลค่า</th>
            <th className="px-4 py-3 text-left">กำไร / ขาดทุน</th>
            <th className="px-4 py-3 text-left">%</th>
            <th className="px-4 py-3 text-left">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {positions.map(p => (
            <PositionRow
              key={p.id}
              position={p}
              currentPrice={priceMap[p.ticker]}
              onRemove={onRemove}
              onViewChart={onViewChart}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
