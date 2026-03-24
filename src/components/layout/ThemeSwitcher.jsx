import { useState, useRef, useEffect } from 'react';
import { THEMES } from '../../hooks/useTheme';

export default function ThemeSwitcher({ theme, setTheme }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="text-sm px-3 py-2 rounded-lg transition-colors bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--header-text)]"
      >
        {THEMES[theme].icon} ธีม
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden z-50 min-w-[160px]">
          {Object.entries(THEMES).map(([key, { label, icon }]) => (
            <button
              key={key}
              onClick={() => { setTheme(key); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors hover:bg-[var(--hover-bg)] ${
                theme === key ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text)]'
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
              {theme === key && <span className="ml-auto text-xs text-[var(--accent)]">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
