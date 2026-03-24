import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { generatePriceHistory, isThaiTicker } from '../../data/mockStocks';
import { formatPrice, formatShortDate } from '../../utils/formatters';
import { yahooUrl } from '../../utils/yahooProxy';

async function fetchYahooHistory(ticker) {
  const res = await fetch(
    yahooUrl(`v8/finance/chart/${ticker}?interval=1d&range=1y`)
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error('No data');
  const timestamps = result.timestamps ?? result.timestamp;
  const closes = result.indicators.quote[0].close;
  return timestamps.map((ts, i) => ({
    date: new Date(ts * 1000).toISOString().split('T')[0],
    price: closes[i] ? +closes[i].toFixed(2) : null,
  })).filter(d => d.price !== null);
}

export default function StockHistoryChart({ ticker, purchasePrice, onClose }) {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isThaiTicker(ticker)) {
      fetchYahooHistory(ticker)
        .then(h => setHistory(h))
        .catch(() => setHistory(generatePriceHistory(ticker, 365)))
        .finally(() => setLoading(false));
    } else {
      setHistory(generatePriceHistory(ticker, 365));
      setLoading(false);
    }
  }, [ticker]);

  const currentPrice = history?.[history.length - 1]?.price ?? 0;
  const gain = currentPrice - purchasePrice;
  const gainColor = gain >= 0 ? 'text-green-600' : 'text-red-500';
  const fmt = v => formatPrice(v, ticker);
  const yPrefix = ticker?.toUpperCase().endsWith('.BK') ? '฿' : '$';

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--modal-bg)] rounded-2xl p-6 w-full max-w-2xl shadow-xl border border-[var(--card-border)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-strong)]">{ticker} — ประวัติราคา 1 ปี</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              ราคาปัจจุบัน: <span className="font-medium text-[var(--text-strong)]">{fmt(currentPrice)}</span>
              {purchasePrice && (
                <>
                  {' · '}ราคาซื้อ:{' '}
                  <span className="font-medium text-[var(--text-strong)]">{fmt(purchasePrice)}</span>
                  {' · '}
                  <span className={`font-medium ${gainColor}`}>
                    {gain >= 0 ? '+' : ''}{fmt(gain)}
                  </span>
                </>
              )}
            </p>
          </div>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-strong)] text-xl leading-none">✕</button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64 text-[var(--text-muted)] text-sm">กำลังโหลด...</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={history} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                interval={60}
              />
              <YAxis
                tickFormatter={v => `${yPrefix}${v}`}
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                width={65}
                domain={['auto', 'auto']}
              />
              <Tooltip
                formatter={v => [fmt(v), ticker]}
                labelFormatter={formatShortDate}
              />
              {purchasePrice && (
                <ReferenceLine
                  y={purchasePrice}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: 'ราคาซื้อ', position: 'insideTopRight', fontSize: 11, fill: '#f59e0b' }}
                />
              )}
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
