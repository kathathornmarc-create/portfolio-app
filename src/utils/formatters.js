const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const thb = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' });

export function formatCurrency(n) {
  return usd.format(n);
}

export function formatPrice(n, ticker) {
  return ticker?.toUpperCase().endsWith('.BK') ? thb.format(n) : usd.format(n);
}

export function currencyLabel(ticker) {
  return ticker?.toUpperCase().endsWith('.BK') ? 'THB' : 'USD';
}

export function formatPercent(n) {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

export function formatShortDate(iso) {
  if (!iso) return '';
  const date = new Date(iso + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
