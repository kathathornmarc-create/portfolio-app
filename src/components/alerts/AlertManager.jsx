import { useState } from 'react';
import { isThaiTicker } from '../../data/mockStocks';

export default function AlertManager({ alerts, priceMap, onAdd, onRemove, onRequestPermission }) {
  const [open, setOpen] = useState(false);
  const [ticker, setTicker] = useState('');
  const [condition, setCondition] = useState('above');
  const [targetPrice, setTargetPrice] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const t = ticker.trim().toUpperCase();
    const p = parseFloat(targetPrice);

    if (!t) { setError('กรุณาใส่ชื่อย่อหุ้น'); return; }
    if (!p || p <= 0) { setError('ราคาเป้าหมายต้องมากกว่า 0'); return; }

    onAdd({ ticker: t, condition, targetPrice: p });
    setTicker('');
    setTargetPrice('');
    setError('');
    setOpen(false);

    // Request notification permission on first alert
    onRequestPermission();
  }

  const activeAlerts = alerts.filter(a => !a.fired);
  const firedAlerts = alerts.filter(a => a.fired);
  const sym = (t) => isThaiTicker(t) ? '฿' : '$';

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[var(--text)]">แจ้งเตือนราคา</h2>
        {!open && (
          <button
            onClick={() => setOpen(true)}
            className="text-xs bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-medium px-3 py-1.5 rounded-lg transition-colors"
          >
            + เพิ่มแจ้งเตือน
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="mb-4 p-3 bg-[var(--hover-bg)] rounded-lg">
          <div className="flex flex-wrap gap-2 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">ชื่อย่อหุ้น</label>
              <input
                value={ticker}
                onChange={e => setTicker(e.target.value.toUpperCase())}
                placeholder="เช่น AAPL, PTT.BK"
                className="border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg px-3 py-2 text-sm w-36 uppercase focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">เงื่อนไข</label>
              <select
                value={condition}
                onChange={e => setCondition(e.target.value)}
                className="border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="above">ราคาขึ้นถึง ≥</option>
                <option value="below">ราคาลงถึง ≤</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--text-muted)]">ราคาเป้าหมาย</label>
              <input
                type="number"
                min="0.01"
                step="any"
                value={targetPrice}
                onChange={e => setTargetPrice(e.target.value)}
                placeholder="200.00"
                className="border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] rounded-lg px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                ตั้งค่า
              </button>
              <button type="button" onClick={() => { setOpen(false); setError(''); }} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-strong)] px-3 py-2 rounded-lg">
                ยกเลิก
              </button>
            </div>
          </div>
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </form>
      )}

      {/* Active alerts */}
      {activeAlerts.length > 0 ? (
        <div className="space-y-2">
          {activeAlerts.map(alert => {
            const currentPrice = priceMap[alert.ticker];
            const distance = currentPrice != null
              ? ((alert.targetPrice - currentPrice) / currentPrice * 100).toFixed(1)
              : null;
            return (
              <div
                key={alert.id}
                className="flex items-center justify-between p-3 bg-[var(--hover-bg)] rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{alert.condition === 'above' ? '📈' : '📉'}</span>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-strong)]">
                      {alert.ticker}{' '}
                      <span className="text-[var(--text-muted)] font-normal">
                        {alert.condition === 'above' ? '≥' : '≤'} {sym(alert.ticker)}{alert.targetPrice}
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {currentPrice != null ? (
                        <>
                          ราคาปัจจุบัน: {sym(alert.ticker)}{currentPrice.toFixed(2)}
                          {distance && (
                            <span className={parseFloat(distance) >= 0 ? 'text-green-500' : 'text-red-500'}>
                              {' '}({distance > 0 ? '+' : ''}{distance}%)
                            </span>
                          )}
                        </>
                      ) : (
                        'รอข้อมูลราคา...'
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(alert.id)}
                  className="text-xs text-red-500 hover:text-red-400 font-medium shrink-0"
                >
                  ลบ
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        !open && (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">
            ยังไม่มีการแจ้งเตือน — กดปุ่ม "+ เพิ่มแจ้งเตือน" เพื่อตั้งค่า
          </p>
        )
      )}

      {/* Fired alerts history */}
      {firedAlerts.length > 0 && (
        <div className="mt-4 pt-3 border-t border-[var(--border)]">
          <p className="text-xs text-[var(--text-muted)] mb-2 font-medium">ประวัติแจ้งเตือน</p>
          {firedAlerts.map(alert => (
            <div
              key={alert.id}
              className="flex items-center justify-between py-1.5 text-xs text-[var(--text-muted)]"
            >
              <span>
                {alert.condition === 'above' ? '📈' : '📉'}{' '}
                {alert.ticker} ถึง {sym(alert.ticker)}{alert.firedPrice?.toFixed(2)}{' '}
                (เป้า: {alert.condition === 'above' ? '≥' : '≤'} {sym(alert.ticker)}{alert.targetPrice})
              </span>
              <div className="flex items-center gap-2">
                <span>{new Date(alert.firedAt).toLocaleTimeString()}</span>
                <button onClick={() => onRemove(alert.id)} className="text-red-500 hover:text-red-400">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
