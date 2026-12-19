import { Link, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../lib/auth';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-frame">
      <header className="top-nav">
        <div className="top-nav-inner">
          <Link to="/projects" className="brand-link">
            <img src="/autonomix.svg" alt="" width={32} height={32} />
            <span>Autonomix</span>
          </Link>
          <nav aria-label="Main navigation" className="nav-actions">
            <Link to="/projects" className="nav-link">
              Projects
            </Link>
            {user && (
              <>
                <span className="user-pill" title={user.email}>
                  {user.name || user.email}
                </span>
                <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                  Sign out
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="page-container">{children}</main>
    </div>
  );
}
