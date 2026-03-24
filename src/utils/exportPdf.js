import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { isThaiTicker } from '../data/mockStocks';
import { calcPositionValue, calcPositionGain, calcTotalValue, calcTotalGain } from './calculations';

export function exportToPdf(positions, priceMap) {
  const doc = new jsPDF({ orientation: 'landscape' });

  // Title
  doc.setFontSize(18);
  doc.text('Portfolio Report', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);

  // Summary
  const totalVal = calcTotalValue(positions, priceMap);
  const { absolute: totalGain, percent: totalPct } = calcTotalGain(positions, priceMap);

  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.text(`Total Value: ${totalVal.toFixed(2)}  |  Gain/Loss: ${totalGain >= 0 ? '+' : ''}${totalGain.toFixed(2)} (${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%)  |  Positions: ${positions.length}`, 14, 33);

  // Table
  const head = [['Ticker', 'Currency', 'Shares', 'Buy Price', 'Buy Date', 'Current Price', 'Value', 'Gain/Loss', '%']];

  const body = positions.map(p => {
    const price = priceMap[p.ticker] ?? p.purchasePrice;
    const value = calcPositionValue(p.shares, price);
    const { absolute, percent } = calcPositionGain(p.shares, price, p.purchasePrice);
    const cur = isThaiTicker(p.ticker) ? 'THB' : 'USD';
    const sym = isThaiTicker(p.ticker) ? 'B' : '$';
    return [
      p.ticker,
      cur,
      p.shares.toLocaleString(),
      `${sym}${p.purchasePrice.toFixed(2)}`,
      p.purchaseDate,
      `${sym}${price.toFixed(2)}`,
      `${sym}${value.toFixed(2)}`,
      `${absolute >= 0 ? '+' : ''}${sym}${absolute.toFixed(2)}`,
      `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`,
    ];
  });

  autoTable(doc, {
    startY: 38,
    head,
    body,
    theme: 'grid',
    headStyles: { fillColor: [17, 24, 39], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
    },
    didParseCell: (data) => {
      // Color gain/loss cells
      if (data.section === 'body' && (data.column.index === 7 || data.column.index === 8)) {
        const val = parseFloat(data.cell.raw);
        if (val > 0) data.cell.styles.textColor = [22, 163, 74];
        if (val < 0) data.cell.styles.textColor = [220, 38, 38];
      }
    },
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Portfolio Tracker - Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 8,
      { align: 'center' }
    );
  }

  const date = new Date().toISOString().split('T')[0];
  doc.save(`portfolio_${date}.pdf`);
}
