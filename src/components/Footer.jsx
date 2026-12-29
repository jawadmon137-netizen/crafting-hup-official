import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function Footer() {
  const { lang, t, siteData } = useSite();
  const s = siteData.settings || {};
  const logoUrl = s.logo_url || '/assets/logo.png';
  const copyright =
    lang === 'ar'
      ? s.copyright_ar || `© 2026 ${t.brand}. ${t.footer.allRights}`
      : s.copyright_en || `© 2026 ${t.brand}. ${t.footer.allRights}`;

  const socialLinks = [
    { label: 'Discord', url: s.discord_url },
    { label: 'Telegram', url: s.telegram_url },
    { label: 'YouTube', url: s.youtube_url },
    { label: 'TikTok', url: s.tiktok_url },
    { label: 'Instagram', url: s.instagram_url }
  ].filter((item) => item.url && item.url.trim().length > 0);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-link" style={{ marginBottom: '0.85rem' }}>
              <img src={logoUrl} alt={s.app_name || 'Crafting Hup'} className="brand-logo" />
              <span className="brand-text">
                Crafting <span>Hup</span>
              </span>
            </Link>
            <p style={{ color: 'var(--text-muted)', maxWidth: 380, fontSize: '0.94rem' }}>
              {lang === 'ar' ? s.hero_description_ar : s.hero_description_en}
            </p>
            <p style={{ marginTop: '0.9rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <strong>{t.footer.developer}:</strong> {s.developer_name || 'Jawad'}
            </p>
            {s.contact_email && (
              <p
                style={{
                  marginTop: '0.35rem',
                  fontSize: '0.88rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                <Mail size={14} />
                <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
              </p>
            )}
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{t.footer.quickLinks}</h4>
            <div className="footer-links">
              <Link to="/">{t.nav.home}</Link>
              <Link to="/about">{t.nav.about}</Link>
              <Link to="/features">{t.nav.features}</Link>
              <Link to="/screenshots">{t.nav.screenshots}</Link>
              <Link to="/download">{t.nav.download}</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{t.footer.legal}</h4>
            <div className="footer-links">
              <Link to="/updates">{t.nav.updates}</Link>
              <Link to="/faq">{t.nav.faq}</Link>
              <Link to="/contact">{t.nav.contact}</Link>
              <Link to="/privacy">{t.nav.privacy}</Link>
              <Link to="/admin" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={14} />
                <span>{t.nav.admin}</span>
              </Link>
            </div>
            {socialLinks.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                {socialLinks.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>{copyright}</span>
          <span>Minecraft Bedrock Mods &amp; Addons Marketplace</span>
        </div>
      </div>
    </footer>
  );
}
