import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

// Sidebar ke SVG icons (rang text ke hisaab se apne aap badalta hai)
const ICONS = {
  dashboard: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  books: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
  members: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  issue: 'M17 2l4 4-4 4 M3 11v-1a4 4 0 0 1 4-4h14 M7 22l-4-4 4-4 M21 13v1a4 4 0 0 1-4 4H3',
  reservations: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  categories: 'M3 7V5a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  reports: 'M3 3v18h18 M8 17v-5 M13 17V7 M18 17v-8',
  settings: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6',
  ai: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z M19 16v4 M17 18h4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
};

const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
    <path d={ICONS[name]} />
  </svg>
);

const NAV = [
  ['/', 'dashboard', 'Dashboard'],
  ['/books', 'books', 'Books'],
  ['/members', 'members', 'Members'],
  ['/issue', 'issue', 'Issue / Return'],
  ['/reservations', 'reservations', 'Reservations'],
  ['/categories', 'categories', 'Categories'],
  ['/reports', 'reports', 'Reports'],
  ['/settings', 'settings', 'Settings'],
  ['/ai', 'ai', 'AI Assistant'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [notes, setNotes] = useState([]);
  const [bell, setBell] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');

  // page badalne par sidebar band + notifications refresh
  useEffect(() => {
    setOpen(false);
    setBell(false);
    api.get('/dashboard/notifications').then(setNotes).catch(() => {});
  }, [loc.pathname]);

  const toggleTheme = () => {
    const t = theme === 'light' ? 'dark' : 'light';
    setTheme(t);
    document.documentElement.dataset.theme = t;
    localStorage.setItem('lp_theme', t);
  };

  const search = (e) => {
    e.preventDefault();
    nav(`/books${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  const initials = (user?.name || 'A').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="app">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">📖</div>
          <h1>LibraryPro</h1>
          <p>Manage • Organize • Grow</p>
        </div>
        <nav>
          {NAV.map(([to, icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="ico"><Icon name={icon} /></span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="promo">
          <div style={{ fontSize: 30 }}>📚</div>
          <b>Knowledge</b>
          <span>Builds a Better Future</span>
        </div>
        <button className="nav-item plain" onClick={toggleTheme}>
          <span className="ico"><Icon name={theme === 'light' ? 'moon' : 'sun'} /></span>Toggle theme
        </button>
        <button className="nav-item plain" onClick={logout}>
          <span className="ico"><Icon name="logout" /></span>Logout
        </button>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setOpen(true)} aria-label="Menu">☰</button>
          <form className="search" onSubmit={search}>
            <span>🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search books, members..." />
          </form>
          <div className="top-right">
            <div className="bell-wrap">
              <button className="bell" onClick={() => setBell((b) => !b)} aria-label="Notifications">
                🔔{notes.length > 0 && <i>{notes.length}</i>}
              </button>
              {bell && (
                <div className="dropdown">
                  <h4>Notifications</h4>
                  {notes.length === 0 && <p className="muted pad">Sab theek hai, koi alert nahi 🎉</p>}
                  {notes.map((n, i) => (
                    <div key={i} className="note">
                      <b>{n.type === 'overdue' ? '⚠️' : n.type === 'reservation' ? '🎟️' : '⏰'} {n.text}</b>
                      <small>{n.sub}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="user">
              <div className="avatar">{initials}</div>
              <span>{user?.name}</span>
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
        {loc.pathname !== '/ai' && (
          <button className="fab" onClick={() => nav('/ai')}>✨ Ask AI</button>
        )}
      </div>
    </div>
  );
}
