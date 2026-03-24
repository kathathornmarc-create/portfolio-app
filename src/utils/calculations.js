import { generatePriceHistory } from '../data/mockStocks';

export function calcPositionValue(shares, currentPrice) {
  return shares * currentPrice;
}

export function calcPositionGain(shares, currentPrice, purchasePrice) {
  const absolute = shares * (currentPrice - purchasePrice);
  const percent = purchasePrice > 0 ? ((currentPrice - purchasePrice) / purchasePrice) * 100 : 0;
  return { absolute, percent };
}

export function calcTotalValue(positions, priceMap) {
  return positions.reduce((sum, p) => {
    const price = priceMap[p.ticker] ?? p.purchasePrice;
    return sum + p.shares * price;
  }, 0);
}

export function calcTotalGain(positions, priceMap) {
  const costBasis = positions.reduce((sum, p) => sum + p.shares * p.purchasePrice, 0);
  const currentValue = calcTotalValue(positions, priceMap);
  const absolute = currentValue - costBasis;
  const percent = costBasis > 0 ? (absolute / costBasis) * 100 : 0;
  return { absolute, percent };
}

export function calcAllocations(positions, priceMap) {
  const total = calcTotalValue(positions, priceMap);
  if (total === 0) return [];
  const map = {};
  for (const p of positions) {
    const price = priceMap[p.ticker] ?? p.purchasePrice;
    const value = p.shares * price;
    map[p.ticker] = (map[p.ticker] ?? 0) + value;
  }
  return Object.entries(map)
    .map(([ticker, value]) => ({ ticker, value, percent: (value / total) * 100 }))
    .sort((a, b) => b.value - a.value);
}

export function calcPortfolioHistory(positions, days = 365) {
  if (positions.length === 0) return [];

  const tickers = [...new Set(positions.map(p => p.ticker))];
  const historyMap = {};
  for (const ticker of tickers) {
    const h = generatePriceHistory(ticker, days);
    historyMap[ticker] = h;
  }

  const dateList = historyMap[tickers[0]].map(d => d.date);

  return dateList.map((date, i) => {
    let value = 0;
    for (const p of positions) {
      if (p.purchaseDate && date < p.purchaseDate) continue;
      const priceEntry = historyMap[p.ticker]?.[i];
      if (priceEntry) value += p.shares * priceEntry.price;
    }
    return { date, value };
  });
}
