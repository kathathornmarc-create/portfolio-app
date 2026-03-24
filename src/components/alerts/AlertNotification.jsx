import { useEffect } from 'react';

export default function AlertNotification({ triggered, onDismiss, onDismissAll }) {
  if (triggered.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {triggered.map(alert => (
        <div
          key={alert.id}
          className="bg-[var(--card-bg)] border border-[var(--accent)] rounded-xl p-4 shadow-lg animate-slide-in"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[var(--text-strong)]">
                {alert.condition === 'above' ? '📈' : '📉'}{' '}
                {alert.ticker} ถึงเป้าหมาย!
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                ราคาปัจจุบัน: <span className="font-medium text-[var(--text-strong)]">{alert.firedPrice?.toFixed(2)}</span>
                {' · '}เป้า: {alert.condition === 'above' ? '≥' : '≤'} {alert.targetPrice}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {new Date(alert.firedAt).toLocaleTimeString()}
              </p>
            </div>
            <button
              onClick={() => onDismiss(alert.id)}
              className="text-[var(--text-muted)] hover:text-[var(--text-strong)] text-lg leading-none shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      {triggered.length > 1 && (
        <button
          onClick={onDismissAll}
          className="text-xs text-[var(--accent)] hover:opacity-80 text-center py-1"
        >
          ปิดทั้งหมด
        </button>
      )}
    </div>
  );
}
