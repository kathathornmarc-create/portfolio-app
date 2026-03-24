import { useState } from 'react';
import { isKnownTicker, KNOWN_TICKERS, isThaiTicker } from '../../data/mockStocks';

export default function AddPositionForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [ticker, setTicker] = useState('');
  const [shares, setShares] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const t = ticker.trim().toUpperCase();
    const s = parseFloat(shares);
    const p = parseFloat(purchasePrice);

    if (!isKnownTicker(t)) {
      const usTickers = KNOWN_TICKERS.filter(k => !k.includes('.')).join(', ');
      setError(`ไม่พบชื่อย่อหุ้น "${t}" — หุ้นไทยใส่ suffix .BK เช่น PTT.BK · หุ้นสหรัฐ: ${usTickers}`);
      return;
    }
    if (!s || s <= 0) { setError('จำนวนหุ้นต้องมากกว่า 0'); return; }
    if (!p || p <= 0) { setError('ราคาซื้อต้องมากกว่า 0'); return; }
    if (purchaseDate > new Date().toISOString().split('T')[0]) {
      setError('วันที่ซื้อไม่สามารถเป็นอนาคตได้'); return;
    }

    onAdd({ ticker: t, shares: s, purchasePrice: p, purchaseDate });
    setTicker(''); setShares(''); setPurchasePrice('');
    setPurchaseDate(new Date().toISOString().split('T')[0]);
    setError('');
    setOpen(false);
  }

  const inputClass = "border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]";

  return (
    <div className="px-6 pb-2">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + เพิ่มหุ้น
        </button>
      ) : (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
          <h2 className="text-sm font-semibold text-[var(--text)] mb-3">เพิ่มหุ้นใหม่</h2>
          <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">ชื่อย่อหุ้น</label>
              <input
                value={ticker}
                onChange={e => setTicker(e.target.value.toUpperCase())}
                placeholder="เช่น AAPL, PTT.BK"
                className={`${inputClass} w-36 uppercase`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">จำนวนหุ้น</label>
              <input
                type="number" min="0.0001" step="any"
                value={shares} onChange={e => setShares(e.target.value)}
                placeholder="10"
                className={`${inputClass} w-28`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">
                ราคาซื้อ ({isThaiTicker(ticker) ? '฿' : '$'})
              </label>
              <input
                type="number" min="0.01" step="any"
                value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)}
                placeholder="150.00"
                className={`${inputClass} w-36`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">วันที่ซื้อ</label>
              <input
                type="date"
                value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                เพิ่ม
              </button>
              <button type="button" onClick={() => { setOpen(false); setError(''); }} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-strong)] px-3 py-2 rounded-lg">
                ยกเลิก
              </button>
            </div>
          </form>
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </div>
      )}
    </div>
  );
}
