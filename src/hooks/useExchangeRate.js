import { useState, useEffect, useCallback } from 'react';
import { yahooUrl } from '../utils/yahooProxy';

// All rates are fetched as XXXUSD=X (how much 1 XXX = in USD)
// For USD itself the rate is 1.
const CURRENCIES = {
  USD: { symbol: '$', name: 'ดอลลาร์สหรัฐ', flag: '🇺🇸', pair: null },
  THB: { symbol: '฿', name: 'บาทไทย', flag: '🇹🇭', pair: 'THBUSD=X' },
  EUR: { symbol: '€', name: 'ยูโร', flag: '🇪🇺', pair: 'EURUSD=X' },
  GBP: { symbol: '£', name: 'ปอนด์อังกฤษ', flag: '🇬🇧', pair: 'GBPUSD=X' },
  JPY: { symbol: '¥', name: 'เยนญี่ปุ่น', flag: '🇯🇵', pair: 'JPYUSD=X' },
  CNY: { symbol: '¥', name: 'หยวนจีน', flag: '🇨🇳', pair: 'CNYUSD=X' },
  CHF: { symbol: 'Fr', name: 'ฟรังก์สวิส', flag: '🇨🇭', pair: 'CHFUSD=X' },
};

// Fallback rates (1 XXX = ? USD)
const FALLBACK_RATES = {
  USD: 1,
  THB: 0.029,
  EUR: 1.08,
  GBP: 1.27,
  JPY: 0.0067,
  CNY: 0.138,
  CHF: 1.12,
};

async function fetchYahooRate(pair) {
  const res = await fetch(yahooUrl(`v8/finance/chart/${pair}?interval=1d&range=1d`));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;
  if (!price) throw new Error('No rate');
  return price;
}

export { CURRENCIES };

export function useExchangeRate() {
  // rates: { USD: 1, THB: 0.029, EUR: 1.08, ... } — each value = how much 1 unit of that currency is in USD
  const [rates, setRates] = useState(FALLBACK_RATES);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async () => {
    const pairs = Object.entries(CURRENCIES).filter(([, v]) => v.pair);
    const results = await Promise.allSettled(
      pairs.map(([, v]) => fetchYahooRate(v.pair))
    );

    const newRates = { USD: 1 };
    pairs.forEach(([code], i) => {
      newRates[code] = results[i].status === 'fulfilled'
        ? results[i].value
        : FALLBACK_RATES[code];
    });

    setRates(newRates);
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Convert amount from one currency to another
  function convert(amount, from, to) {
    if (!rates[from] || !rates[to]) return 0;
    const usdAmount = amount * rates[from]; // convert to USD first
    return usdAmount / rates[to]; // then convert to target
  }

  // For backwards compatibility
  const thbPerUsd = rates.THB ? 1 / rates.THB : 34.5;

  return { rates, convert, loading, lastUpdated, thbPerUsd, refresh: fetchAll };
}
