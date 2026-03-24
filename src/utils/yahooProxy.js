const isDev = import.meta.env.DEV;

// In dev: use Vite proxy at /api/yahoo/...
// In prod (GitHub Pages): use corsproxy.io to bypass CORS
export function yahooUrl(path) {
  if (isDev) {
    return `/api/yahoo/${path}`;
  }
  return `https://corsproxy.io/?url=${encodeURIComponent(`https://query2.finance.yahoo.com/${path}`)}`;
}
