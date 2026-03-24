import { exportToExcel } from '../utils/exportExcel';
import { exportToPdf } from '../utils/exportPdf';

export default function ExportButtons({ positions, priceMap }) {
  if (positions.length === 0) return null;

  return (
    <div className="flex gap-2">
      <button
        onClick={() => exportToExcel(positions, priceMap)}
        className="text-sm px-4 py-2 rounded-lg transition-colors bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--header-text)] flex items-center gap-1.5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        Excel
      </button>
      <button
        onClick={() => exportToPdf(positions, priceMap)}
        className="text-sm px-4 py-2 rounded-lg transition-colors bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--header-text)] flex items-center gap-1.5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="18" x2="12" y2="12"/>
          <polyline points="9 15 12 18 15 15"/>
        </svg>
        PDF
      </button>
    </div>
  );
}
