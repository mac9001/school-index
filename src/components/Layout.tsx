import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0a0f1a" stroke="#d4a84f" strokeWidth="1.5" />
              <path
                d="M7 6H29V18.2C29 25.6 24 29.8 18 31.8C12 29.8 7 25.6 7 18.2V6Z"
                fill="#111827"
                stroke="#d4a84f"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M18 10L26.5 14.2L18 18.4L9.5 14.2L18 10Z"
                fill="#3b82f6"
                stroke="#60a5fa"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 16.5V21.5C12.5 23.2 15 24.5 18 24.5C21 24.5 23.5 23.2 23.5 21.5V16.5L18 19.2L12.5 16.5Z"
                fill="#f1f5f9"
              />
              <path d="M26.5 14.2V20" stroke="#d4a84f" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="26.5" cy="21" r="1.2" fill="#d4a84f" />
            </svg>
            <span>School Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/universities/">Universities</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Global Universities Index &middot; Open-data higher education atlas &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/universities/">Universities</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
