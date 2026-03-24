import { useState, useEffect, useCallback, useRef } from 'react';

function loadAlerts() {
  try {
    return JSON.parse(localStorage.getItem('priceAlerts') || '[]');
  } catch { return []; }
}

export function usePriceAlerts(priceMap) {
  const [alerts, setAlerts] = useState(loadAlerts);
  const [triggered, setTriggered] = useState([]);
  const prevPriceMap = useRef({});

  useEffect(() => {
    localStorage.setItem('priceAlerts', JSON.stringify(alerts));
  }, [alerts]);

  // Check alerts whenever priceMap updates
  useEffect(() => {
    if (Object.keys(priceMap).length === 0) return;
    // Only fire if priceMap actually changed (not initial empty→empty)
    if (JSON.stringify(prevPriceMap.current) === JSON.stringify(priceMap)) return;
    prevPriceMap.current = priceMap;

    const newTriggered = [];

    setAlerts(prev => prev.map(alert => {
      if (alert.fired) return alert;
      const currentPrice = priceMap[alert.ticker];
      if (currentPrice == null) return alert;

      const hit =
        (alert.condition === 'above' && currentPrice >= alert.targetPrice) ||
        (alert.condition === 'below' && currentPrice <= alert.targetPrice);

      if (hit) {
        const firedAlert = { ...alert, fired: true, firedAt: new Date().toISOString(), firedPrice: currentPrice };
        newTriggered.push(firedAlert);
        return firedAlert;
      }
      return alert;
    }));

    if (newTriggered.length > 0) {
      setTriggered(prev => [...prev, ...newTriggered]);

      // Browser notification
      for (const a of newTriggered) {
        if (Notification.permission === 'granted') {
          const dir = a.condition === 'above' ? '↑' : '↓';
          new Notification(`${a.ticker} ${dir} ถึงเป้า!`, {
            body: `ราคาปัจจุบัน: ${a.firedPrice.toFixed(2)} (เป้า: ${a.condition === 'above' ? '≥' : '≤'} ${a.targetPrice})`,
            icon: '/pwa-192.svg',
          });
        }
      }
    }
  }, [priceMap]);

  const addAlert = useCallback(({ ticker, condition, targetPrice }) => {
    setAlerts(prev => [...prev, {
      id: crypto.randomUUID(),
      ticker: ticker.toUpperCase(),
      condition,
      targetPrice,
      fired: false,
      createdAt: new Date().toISOString(),
    }]);
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const dismissTriggered = useCallback((id) => {
    setTriggered(prev => prev.filter(a => a.id !== id));
  }, []);

  const dismissAllTriggered = useCallback(() => {
    setTriggered([]);
  }, []);

  const requestPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  return { alerts, triggered, addAlert, removeAlert, dismissTriggered, dismissAllTriggered, requestPermission };
}
