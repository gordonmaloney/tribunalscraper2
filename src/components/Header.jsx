import { Link, useLocation } from 'react-router-dom';
import { Search, CircleHelp, ExternalLink, Moon, Sun, Bookmark, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useEffect, useRef, useState } from 'react';

const Header = ({ theme, onToggleTheme }) => {
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const mobileToggleRef = useRef(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onPointerDown = (event) => {
      const target = event.target;
      if (mobileMenuRef.current?.contains(target)) return;
      if (mobileToggleRef.current?.contains(target)) return;
      setMobileMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {showLogoutConfirm && (
        <div style={overlayStyles} role="dialog" aria-modal="true" aria-label="Confirm logout">
          <div className="card card-padding" style={modalCardStyles}>
            <h3 style={{ marginBottom: "0.5rem" }}>Log out?</h3>
            <p style={{ color: "var(--muted-text)", marginBottom: "1rem" }}>
              You’ll need to log back in to access bookmarks and private notes.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-text" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                }}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
      <header className="header">
        <div className="container header-content">
          <div className="brand-row">
            <Link to="/" style={{ textDecoration: 'none' }}>
              <span className="brand-lockup">
                <span className="brand">
                  <span className="brand-green">Tribunal</span>Scraper
                </span>
              </span>
            </Link>
            <span className="brand-divider">|</span>
            <span className="brand-subtitle">
              by{" "}
              <a
                href="https://tenantact.org"
                target="_blank"
                rel="noreferrer"
                style={{ color: "inherit", textDecoration: "none" }}
              >
                Tenant<span style={{ color: 'var(--ta-green)' }}>Act</span>
              </a>
            </span>
          </div>
          <button
            type="button"
            className="nav-link nav-mobile-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            ref={mobileToggleRef}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <nav className={`nav-links ${mobileMenuOpen ? 'open' : ''}`} ref={mobileMenuRef}>
            <Link
              to="/search"
              className={`nav-link ${location.pathname.startsWith('/search') || location.pathname.startsWith('/decision') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search size={14} />
              Search
            </Link>
            <Link
              to="/faq"
              className={`nav-link ${location.pathname.startsWith('/faq') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <CircleHelp size={14} />
              FAQ
            </Link>
            {isAuthenticated && (
              <Link
                to="/saved"
                className={`nav-link ${location.pathname.startsWith('/saved') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Bookmark size={14} />
                Bookmarks
              </Link>
            )}
            {isAuthenticated ? (
              <button type="button" className="nav-link" onClick={() => { setShowLogoutConfirm(true); setMobileMenuOpen(false); }}>
                <LogOut size={14} />
                Log out
              </button>
            ) : (
              <Link
                to="/auth"
                className={`nav-link ${location.pathname.startsWith('/auth') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LogIn size={14} />
                Log in
              </Link>
            )}
            <a
              href="https://www.livingrent.org"
              target="_blank"
              rel="noreferrer"
              className="nav-link nav-link-living-rent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <ExternalLink size={14} />
              <span>Living Rent</span>
            </a>
            <button
              type="button"
              className="nav-link theme-toggle"
              onClick={onToggleTheme}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              <span className="theme-toggle-label">
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </span>
            </button>
          </nav>
        </div>
      </header>
    </>
  );
};

const overlayStyles = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  display: "grid",
  placeItems: "center",
  zIndex: 200,
  padding: "1rem",
};

const modalCardStyles = {
  width: "min(420px, 100%)",
};

export default Header;
