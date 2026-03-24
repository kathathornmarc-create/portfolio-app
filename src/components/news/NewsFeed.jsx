import { useState } from 'react';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ชั่วโมงที่แล้ว`;
  const days = Math.floor(hrs / 24);
  return `${days} วันที่แล้ว`;
}

function NewsItem({ article }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-lg hover:bg-[var(--hover-bg)] transition-colors group"
    >
      {article.image && (
        <img
          src={article.image}
          alt=""
          className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[var(--hover-bg)]"
          onError={e => { e.target.style.display = 'none'; }}
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-[var(--accent)] bg-opacity-20 text-[var(--accent)]">
            {article.ticker}
          </span>
          <span className="text-xs text-[var(--text-muted)]">{article.source}</span>
          <span className="text-xs text-[var(--text-muted)]">{timeAgo(article.datetime)}</span>
        </div>
        <p className="text-sm font-medium text-[var(--text-strong)] leading-snug line-clamp-2 group-hover:text-[var(--accent)] transition-colors">
          {article.headline}
        </p>
        {article.summary && (
          <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
            {article.summary}
          </p>
        )}
      </div>
    </a>
  );
}

export default function NewsFeed({ allNews, loading, onRefresh, tickers }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? allNews
    : allNews.filter(a => a.ticker === filter);

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-[var(--text)]">ข่าวหุ้น</h2>
        <button
          onClick={onRefresh}
          className="text-xs text-[var(--accent)] hover:opacity-80"
        >
          รีเฟรช
        </button>
      </div>

      {/* Ticker filter tabs */}
      {tickers.length > 1 && (
        <div className="flex gap-1 mb-3 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
              filter === 'all'
                ? 'bg-[var(--btn-primary)] text-white'
                : 'bg-[var(--hover-bg)] text-[var(--text-muted)] hover:bg-[var(--border)]'
            }`}
          >
            ทั้งหมด ({allNews.length})
          </button>
          {tickers.map(t => {
            const count = allNews.filter(a => a.ticker === t).length;
            return (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                  filter === t
                    ? 'bg-[var(--btn-primary)] text-white'
                    : 'bg-[var(--hover-bg)] text-[var(--text-muted)] hover:bg-[var(--border)]'
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* News list */}
      <div className="max-h-[480px] overflow-y-auto space-y-1 -mx-2 px-2">
        {loading ? (
          <div className="text-center py-8 text-[var(--text-muted)] text-sm">
            กำลังโหลดข่าว...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-muted)] text-sm">
            ไม่พบข่าวสำหรับ{filter === 'all' ? 'หุ้นในพอร์ต' : filter}
          </div>
        ) : (
          filtered.slice(0, 20).map(article => (
            <NewsItem key={article.id} article={article} />
          ))
        )}
      </div>
    </div>
  );
}
