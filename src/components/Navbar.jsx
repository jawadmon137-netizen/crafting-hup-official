import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Globe, Menu, X, Download } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function Navbar() {
  const { lang, toggleLang, t, siteData } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  const logoUrl = siteData.settings?.logo_url || '/assets/logo.png';
  const appName = siteData.settings?.app_name || 'Crafting Hup';

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/features', label: t.nav.features },
    { to: '/screenshots', label: t.nav.screenshots },
    { to: '/download', label: t.nav.download },
    { to: '/updates', label: t.nav.updates },
    { to: '/faq', label: t.nav.faq },
    { to: '/contact', label: t.nav.contact }
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <img src={logoUrl} alt={appName} className="brand-logo" />
          <span className="brand-text">
            Crafting <span>Hup</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="lang-btn"
            onClick={toggleLang}
            aria-label="Switch Language"
            id="lang-toggle-btn"
          >
            <Globe size={16} />
            <span>{lang === 'ar' ? 'EN' : 'العربية'}</span>
          </button>

          <Link to="/download" className="btn btn-primary btn-sm" id="nav-download-btn">
            <Download size={16} />
            <span>{t.hero.downloadApk}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
