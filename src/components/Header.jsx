import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Home, ExternalLink } from 'lucide-react';

const Header = () => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="container header-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <span className="brand">
              <span className="brand-green">Tribunal</span>Scraper
            </span>
          </Link>
          <span style={{ color: 'var(--divider)', fontSize: '22px', fontWeight: '300' }}>|</span>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--muted-strong)', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>
            by Tenant<span style={{ color: 'var(--ta-green)' }}>Act</span>
          </span>
        </div>
        <nav className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            <Home size={14} />
            Home
          </Link>
          <Link 
            to="/search" 
            className={`nav-link ${location.pathname.startsWith('/search') || location.pathname.startsWith('/decision') ? 'active' : ''}`}
          >
            <Search size={14} />
            Search
          </Link>
          <a
            href="https://www.livingrent.org"
            target="_blank"
            rel="noreferrer"
            className="nav-link"
          >
            Living Rent
            <ExternalLink size={14} />
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
