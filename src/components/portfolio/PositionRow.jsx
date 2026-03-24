import { formatPrice, formatPercent, formatDate } from '../../utils/formatters';
import { calcPositionValue, calcPositionGain } from '../../utils/calculations';

export default function PositionRow({ position, currentPrice, onRemove, onViewChart }) {
  const { id, ticker, shares, purchasePrice, purchaseDate } = position;
  const price = currentPrice ?? purchasePrice;
  const value = calcPositionValue(shares, price);
  const { absolute, percent } = calcPositionGain(shares, price, purchasePrice);
  const gainColor = absolute >= 0 ? 'text-green-500' : 'text-red-500';

  return (
    <tr className="border-t border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
      <td className="px-4 py-3 font-semibold text-[var(--text-strong)]">{ticker}</td>
      <td className="px-4 py-3 text-[var(--text)]">{shares.toLocaleString()}</td>
      <td className="px-4 py-3 text-[var(--text)]">{formatPrice(purchasePrice, ticker)}</td>
      <td className="px-4 py-3 text-[var(--text-muted)] text-sm">{formatDate(purchaseDate)}</td>
      <td className="px-4 py-3 text-[var(--text)]">{formatPrice(price, ticker)}</td>
      <td className="px-4 py-3 font-medium text-[var(--text-strong)]">{formatPrice(value, ticker)}</td>
      <td className={`px-4 py-3 font-medium ${gainColor}`}>{formatPrice(absolute, ticker)}</td>
      <td className={`px-4 py-3 font-medium ${gainColor}`}>{formatPercent(percent)}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => onViewChart(ticker)}
            className="text-xs text-[var(--accent)] hover:opacity-80 font-medium"
          >
            กราฟ
          </button>
          <button
            onClick={() => onRemove(id)}
            className="text-xs text-red-500 hover:text-red-400 font-medium"
          >
            ลบ
          </button>
        </div>
      </td>
    </tr>
  );
}
