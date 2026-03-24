export const BASELINES = {
  AAPL: 182, MSFT: 415, GOOGL: 175, AMZN: 185, NVDA: 495,
  META: 505, TSLA: 175, BRK: 398, JPM: 200, V: 275,
  UNH: 520, JNJ: 152, WMT: 68, PG: 162, MA: 465,
  HD: 345, DIS: 92, NFLX: 625, PYPL: 62, INTC: 30,
  AMD: 155, CRM: 280, ORCL: 125, ADBE: 480, COIN: 205,
  // Thai stocks (THB)
  'PTT.BK': 35, 'KBANK.BK': 142, 'AOT.BK': 68, 'SCB.BK': 108,
  'CPALL.BK': 58, 'SCC.BK': 185, 'ADVANC.BK': 220, 'BBL.BK': 138,
  'TRUE.BK': 8, 'MINT.BK': 28, 'BDMS.BK': 28, 'GULF.BK': 45,
  'IVL.BK': 28, 'KTB.BK': 22, 'TOP.BK': 55,
};

export const KNOWN_TICKERS = Object.keys(BASELINES);

function tickerSeed(ticker) {
  return ticker.split('').reduce((acc, c, i) => acc + c.charCodeAt(0) * (i + 1), 42);
}

function mulberry32(seed) {
  let s = seed;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generatePriceHistory(ticker, days = 365) {
  const rand = mulberry32(tickerSeed(ticker));
  const baseline = BASELINES[ticker] ?? 100;
  const prices = [baseline];
  for (let i = 1; i < days; i++) {
    const change = 1 + 0.0004 + 0.018 * (rand() - 0.5) * 2;
    prices.push(Math.max(1, +(prices[i - 1] * change).toFixed(2)));
  }
  const today = new Date();
  return prices.map((price, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1 - i));
    return { date: d.toISOString().split('T')[0], price };
  });
}

export function getCurrentPrice(ticker) {
  const history = generatePriceHistory(ticker, 365);
  return history[history.length - 1].price;
}

export function isThaiTicker(ticker) {
  return ticker.toUpperCase().endsWith('.BK');
}

export function isKnownTicker(ticker) {
  const upper = ticker.toUpperCase();
  if (upper.endsWith('.BK')) return true;
  return KNOWN_TICKERS.includes(upper);
}
