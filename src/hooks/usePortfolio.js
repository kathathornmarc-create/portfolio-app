import { useState, useEffect } from 'react';

function loadPortfolio() {
  try {
    const raw = localStorage.getItem('portfolio');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function usePortfolio() {
  const [positions, setPositions] = useState(loadPortfolio);

  useEffect(() => {
    localStorage.setItem('portfolio', JSON.stringify(positions));
  }, [positions]);

  function addPosition({ ticker, shares, purchasePrice, purchaseDate }) {
    setPositions(prev => [
      ...prev,
      { id: crypto.randomUUID(), ticker, shares, purchasePrice, purchaseDate },
    ]);
  }

  function removePosition(id) {
    setPositions(prev => prev.filter(p => p.id !== id));
  }

  return { positions, addPosition, removePosition };
}
