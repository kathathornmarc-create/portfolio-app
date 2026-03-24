import { useState } from 'react';
import { CURRENCIES } from '../hooks/useExchangeRate';

const codes = Object.keys(CURRENCIES);

const fmt = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

function CurrencySelect({ value, onChange, label }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] min-w-[120px]"
    >
      {codes.map(code => (
        <option key={code} value={code}>
          {CURRENCIES[code].flag} {code} ({CURRENCIES[code].symbol})
        </option>
      ))}
    </select>
  );
}

export default function CurrencyConverter({ rates, convert, loading, lastUpdated }) {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('THB');
  const [amount, setAmount] = useState('');

  const numAmount = parseFloat(amount) || 0;
  const converted = convert(numAmount, from, to);
  const unitRate = convert(1, from, to);

  function handleSwap() {
    setFrom(to);
    setTo(from);
    if (converted > 0) setAmount(converted.toFixed(2));
  }

  const fromInfo = CURRENCIES[from];
  const toInfo = CURRENCIES[to];

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold text-[var(--text)]">แปลงสกุลเงิน</h2>
        {lastUpdated && (
          <p className="text-xs text-[var(--text-muted)]">
            อัปเดต {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>

      {/* Rate display */}
      {!loading && (
        <p className="text-xs text-[var(--accent)] mb-4">
          1 {from} = {fmt.format(unitRate)} {to}
        </p>
      )}

      <div className="flex flex-col gap-3">
        {/* From */}
        <div>
          <label className="text-xs text-[var(--text-muted)] block mb-1">จาก</label>
          <div className="flex gap-2">
            <CurrencySelect value={from} onChange={setFrom} />
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm font-medium">
                {fromInfo.symbol}
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
          </div>
        </div>

        {/* Swap */}
        <div className="flex justify-center">
          <button
            onClick={handleSwap}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[var(--hover-bg)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--border)] transition-colors text-base"
            title="สลับสกุลเงิน"
          >
            ↕
          </button>
        </div>

        {/* To */}
        <div>
          <label className="text-xs text-[var(--text-muted)] block mb-1">เป็น</label>
          <div className="flex gap-2">
            <CurrencySelect value={to} onChange={setTo} />
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm font-medium">
                {toInfo.symbol}
              </span>
              <div className="w-full border border-[var(--input-border)] bg-[var(--hover-bg)] text-[var(--text-strong)] rounded-lg pl-8 pr-3 py-2 text-sm font-medium">
                {numAmount > 0 ? fmt.format(converted) : '0.00'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick amounts */}
      <div className="flex gap-2 mt-3 flex-wrap">
        {[100, 1000, 5000, 10000].map(v => (
          <button
            key={v}
            onClick={() => setAmount(String(v))}
            className="text-xs px-3 py-1.5 rounded-lg bg-[var(--hover-bg)] text-[var(--text-muted)] hover:bg-[var(--border)] transition-colors"
          >
            {fromInfo.symbol}{v.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Cross rates table */}
      {!loading && (
        <div className="mt-4 pt-3 border-t border-[var(--border)]">
          <p className="text-xs text-[var(--text-muted)] mb-2 font-medium">อัตราแลกเปลี่ยน (ต่อ 1 {from})</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {codes.filter(c => c !== from).map(code => (
              <div key={code} className="flex justify-between text-xs py-1">
                <span className="text-[var(--text-muted)]">
                  {CURRENCIES[code].flag} {code}
                </span>
                <span className="text-[var(--text-strong)] font-medium">
                  {fmt.format(convert(1, from, code))}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
