import { useState, useEffect, useCallback } from 'react';
import { isThaiTicker } from '../data/mockStocks';
import { yahooUrl } from '../utils/yahooProxy';

const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_API_KEY;

function dateStr(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

async function fetchFinnhubNews(ticker) {
  const from = dateStr(7);
  const to = dateStr(0);
  const res = await fetch(
    `https://finnhub.io/api/v1/company-news?symbol=${ticker}&from=${from}&to=${to}&token=${FINNHUB_KEY}`
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.slice(0, 10).map(item => ({
    id: item.id || `${item.datetime}-${item.headline?.slice(0, 20)}`,
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    url: item.url,
    image: item.image,
    datetime: new Date(item.datetime * 1000).toISOString(),
    sentiment: item.sentiment,
  }));
}

async function fetchYahooNews(ticker) {
  // Use Yahoo Finance v8 chart endpoint with news
  const res = await fetch(yahooUrl(`v8/finance/chart/${ticker}?interval=1d&range=5d&includeNews=true`));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // Yahoo sometimes nests news differently
  const news = data?.chart?.result?.[0]?.news;
  if (!Array.isArray(news)) return [];
  return news.slice(0, 10).map(item => ({
    id: item.uuid || item.link,
    headline: item.title,
    summary: item.description || '',
    source: item.publisher || 'Yahoo Finance',
    url: item.link,
    image: item.thumbnail?.resolutions?.[0]?.url || '',
    datetime: item.providerPublishTime
      ? new Date(item.providerPublishTime * 1000).toISOString()
      : new Date().toISOString(),
  }));
}

export function useStockNews(tickers) {
  const [newsMap, setNewsMap] = useState({}); // { AAPL: [...], PTT.BK: [...] }
  const [loading, setLoading] = useState(false);

  const fetchNews = useCallback(async () => {
    if (!tickers || tickers.length === 0) return;
    setLoading(true);

    const unique = [...new Set(tickers)];
    const results = await Promise.allSettled(
      unique.map(t =>
        isThaiTicker(t) ? fetchYahooNews(t) : fetchFinnhubNews(t)
      )
    );

    const map = {};
    unique.forEach((ticker, i) => {
      map[ticker] = results[i].status === 'fulfilled' ? results[i].value : [];
    });

    setNewsMap(map);
    setLoading(false);
  }, [tickers.join(',')]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Aggregate all news sorted by date
  const allNews = Object.entries(newsMap)
    .flatMap(([ticker, articles]) => articles.map(a => ({ ...a, ticker })))
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime));

  return { newsMap, allNews, loading, refresh: fetchNews };
}
