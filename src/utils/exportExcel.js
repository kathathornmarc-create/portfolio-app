import * as XLSX from 'xlsx';
import { isThaiTicker } from '../data/mockStocks';
import { calcPositionValue, calcPositionGain, calcTotalValue, calcTotalGain } from './calculations';

export function exportToExcel(positions, priceMap) {
  const rows = positions.map(p => {
    const price = priceMap[p.ticker] ?? p.purchasePrice;
    const value = calcPositionValue(p.shares, price);
    const { absolute, percent } = calcPositionGain(p.shares, price, p.purchasePrice);
    const cur = isThaiTicker(p.ticker) ? 'THB' : 'USD';
    return {
      'ชื่อย่อ': p.ticker,
      'สกุลเงิน': cur,
      'จำนวนหุ้น': p.shares,
      'ราคาซื้อ': p.purchasePrice,
      'วันที่ซื้อ': p.purchaseDate,
      'ราคาปัจจุบัน': price,
      'มูลค่า': +value.toFixed(2),
      'กำไร/ขาดทุน': +absolute.toFixed(2),
      'กำไร/ขาดทุน (%)': +percent.toFixed(2),
    };
  });

  const totalVal = calcTotalValue(positions, priceMap);
  const { absolute: totalGain, percent: totalPct } = calcTotalGain(positions, priceMap);

  rows.push({});
  rows.push({
    'ชื่อย่อ': 'รวมทั้งหมด',
    'มูลค่า': +totalVal.toFixed(2),
    'กำไร/ขาดทุน': +totalGain.toFixed(2),
    'กำไร/ขาดทุน (%)': +totalPct.toFixed(2),
  });

  const ws = XLSX.utils.json_to_sheet(rows);

  // Column widths
  ws['!cols'] = [
    { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 12 },
    { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'พอร์ตการลงทุน');

  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `portfolio_${date}.xlsx`);
}
