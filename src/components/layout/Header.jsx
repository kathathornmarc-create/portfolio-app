import ThemeSwitcher from './ThemeSwitcher';
import ExportButtons from '../ExportButtons';

export default function Header({ onRefresh, lastUpdated, errors, hasThaiStocks, theme, setTheme, positions, priceMap }) {
  const errorTickers = Object.keys(errors ?? {});
  return (
    <header className="bg-[var(--header-bg)] text-[var(--header-text)] px-6 py-4 flex items-center justify-between transition-colors">
      <div>
        <h1 className="text-xl font-bold tracking-tight">ติดตามพอร์ตการลงทุน</h1>
        {lastUpdated && (
          <p className="text-xs text-[var(--header-sub)] mt-0.5 flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            ราคาเรียลไทม์ · อัปเดต {lastUpdated.toLocaleTimeString()} · รีเฟรชทุก 30 วินาที
            {errorTickers.length > 0 && (
              <span className="text-yellow-400">
                (ใช้ข้อมูลจำลอง: {errorTickers.join(', ')})
              </span>
            )}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <ExportButtons positions={positions} priceMap={priceMap} />
        <button
          onClick={onRefresh}
          className="text-sm px-4 py-2 rounded-lg transition-colors bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)]"
        >
          อัปเดตราคา
        </button>
        <ThemeSwitcher theme={theme} setTheme={setTheme} />
      </div>
    </header>
  );
}
