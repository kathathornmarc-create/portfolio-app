import { useState, useEffect } from 'react';

export const THEMES = {
  light: { label: 'สว่าง', icon: '☀' },
  dark: { label: 'มืด', icon: '🌙' },
  navy: { label: 'น้ำเงิน', icon: '🌊' },
  green: { label: 'การเงิน', icon: '💹' },
};

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || 'light'; }
    catch { return 'light'; }
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return { theme, setTheme };
}
