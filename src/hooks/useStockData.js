import { useState, useEffect, useCallback, useRef } from 'react';
import { getCurrentPrice, isThaiTicker } from '../data/mockStocks';
import { yahooUrl } from '../utils/yahooProxy';

const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
const REFRESH_INTERVAL_MS = 30_000; // 30 seconds

async function fetchFinnhubPrice(ticker) {
  const res = await fetch(
    `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${FINNHUB_KEY}`
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data.c || data.c === 0) throw new Error('No price data');
  return data.c;
}

// Uses Yahoo Finance v8 chart endpoint — v7 is blocked (Unauthorized)
async function fetchYahooPrice(ticker) {
  const res = await fetch(
    yahooUrl(`v8/finance/chart/${ticker}?interval=1d&range=1d`)
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;
  if (!price) throw new Error('No price data');
  return price;
}

export function useStockData(positions) {
  const [priceMap, setPriceMap] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [errors, setErrors] = useState({});
  const intervalRef = useRef(null);

  const refresh = useCallback(async () => {
    const tickers = [...new Set(positions.map(p => p.ticker))];
    if (tickers.length === 0) return;

    const results = await Promise.allSettled(
      tickers.map(ticker =>
        isThaiTicker(ticker) ? fetchYahooPrice(ticker) : fetchFinnhubPrice(ticker)
      )
    );

    const map = {};
    const errs = {};
    results.forEach((result, i) => {
      const ticker = tickers[i];
      if (result.status === 'fulfilled') {
        map[ticker] = result.value;
      } else {
        map[ticker] = getCurrentPrice(ticker);
        errs[ticker] = result.reason?.message ?? 'Failed';
      }
    });

    setPriceMap(map);
    setErrors(errs);
    setLastUpdated(new Date());
  }, [positions]);

  // Initial fetch + auto-refresh every 30s
  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, REFRESH_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [refresh]);

  return { priceMap, lastUpdated, refresh, errors };
}
