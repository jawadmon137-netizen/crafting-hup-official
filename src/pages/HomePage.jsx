import React from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Sparkles,
  Zap,
  ShieldCheck,
  Layers,
  Cpu,
  Globe,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Smartphone
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

const featureIcons = [Zap, ShieldCheck, Smartphone, Cpu, Layers, Globe];

export default function HomePage() {
  const { lang, t, siteData } = useSite();
  const s = siteData.settings || {};
  const latest = siteData.latestRelease;
  const screenshots = (siteData.screenshots || []).slice(0, 6);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const heroTitle = lang === 'ar' ? s.hero_title_ar : s.hero_title_en;
  const heroSubtitle = lang === 'ar' ? s.hero_subtitle_ar : s.hero_subtitle_en;
  const heroDesc = lang === 'ar' ? s.hero_description_ar : s.hero_description_en;

  return (
    <>
      <SeoHead
        title={t.nav.home}
        description={heroDesc}
      />

      {/* HERO SECTION */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              <span>{heroSubtitle || t.hero.androidReady}</span>
            </div>

            <h1>{heroTitle}</h1>
            <p className="hero-desc">{heroDesc}</p>

            <div className="hero-cta">
              <Link to="/download" className="btn btn-primary" id="hero-download-btn">
                <Download size={19} />
                <span>{t.hero.downloadApk}</span>
              </Link>
              <Link to="/features" className="btn btn-secondary" id="hero-features-btn">
                <span>{t.hero.exploreFeatures}</span>
                <ArrowIcon size={18} />
              </Link>
            </div>

            <div className="hero-stats">
              <div className="stat-chip">
                <span className="stat-chip-label">{t.hero.latestVersion}</span>
                <span className="stat-chip-val">
                  {latest ? `v${latest.version}` : t.hero.noVersionYet}
                </span>
              </div>
              <div className="stat-chip">
                <span className="stat-chip-label">{t.hero.totalDownloads}</span>
                <span className="stat-chip-val">{siteData.totalDownloads ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="glass-card hero-card">
              <img
                src={s.logo_url || '/assets/logo.png'}
                alt={s.app_name || 'Crafting Hup'}
                className="hero-card-logo"
              />
              <span className="version-pill">
                {latest ? `v${latest.version}` : 'Android APK'}
              </span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                {s.app_name || 'Crafting Hup'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                {t.tagline}
              </p>
              {latest ? (
                <a
                  href="/api/download/latest"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  id="hero-card-direct-download"
                >
                  <Download size={18} />
                  <span>
                    {t.downloadPage.directDownload}
                    {latest.file_size ? ` (${latest.file_size})` : ''}
                  </span>
                </a>
              ) : (
                <Link to="/download" className="btn btn-secondary" style={{ width: '100%' }}>
                  {t.downloadPage.noReleaseTitle}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SCREENSHOTS PREVIEW */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.sections.appScreenshots}</h2>
            </div>
            <Link to="/screenshots" className="btn btn-secondary btn-sm">
              <span>{t.sections.viewAllScreenshots}</span>
              <ArrowIcon size={16} />
            </Link>
          </div>

          {screenshots.length > 0 ? (
            <div className="grid-3">
              {screenshots.map((shot) => (
                <div key={shot.id} className="glass-card screenshot-card">
                  <div className="screenshot-img-wrap">
                    <img
                      src={shot.image_url}
                      alt={(lang === 'ar' ? shot.title_ar : shot.title_en) || 'Crafting Hup Screenshot'}
                      loading="lazy"
                    />
                  </div>
                  {(shot.title_en || shot.title_ar) && (
                    <div className="screenshot-body">
                      <h4>{lang === 'ar' ? shot.title_ar || shot.title_en : shot.title_en || shot.title_ar}</h4>
                      {(shot.caption_en || shot.caption_ar) && (
                        <p>{lang === 'ar' ? shot.caption_ar || shot.caption_en : shot.caption_en || shot.caption_ar}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t.sections.noScreenshotsYet}
            </div>
          )}
        </div>
      </section>

      {/* LATEST UPDATE SECTION */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.sections.latestUpdate}</h2>
            <Link to="/updates" className="btn btn-secondary btn-sm">
              <span>{t.sections.viewAllUpdates}</span>
              <ArrowIcon size={16} />
            </Link>
          </div>

          <div className="glass-card" style={{ padding: '2rem' }}>
            {latest ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="version-pill" style={{ marginBottom: 0 }}>
                    v{latest.version}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {new Date(latest.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                  {latest.file_size && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
                      • {latest.file_size}
                    </span>
                  )}
                </div>
                <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                  {lang === 'ar'
                    ? latest.release_notes_ar || latest.release_notes_en || t.updatesPage.noUpdates
                    : latest.release_notes_en || latest.release_notes_ar || t.updatesPage.noUpdates}
                </p>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>{t.updatesPage.noUpdates}</p>
            )}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.sections.featuresTitle}</h2>
              <p className="section-subtitle">{t.sections.featuresSubtitle}</p>
            </div>
          </div>

          <div className="grid-3">
            {t.featuresList.map((feat, idx) => {
              const Icon = featureIcons[idx % featureIcons.length];
              return (
                <div key={idx} className="glass-card feature-card">
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE CRAFTING HUP */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.sections.whyTitle}</h2>
              <p className="section-subtitle">{t.sections.whySubtitle}</p>
            </div>
          </div>

          <div className="grid-3">
            {t.whyList.map((item, idx) => (
              <div key={idx} className="glass-card feature-card">
                <div className="feature-icon">
                  <CheckCircle2 size={24} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section">
        <div className="container">
          <div
            className="glass-card"
            style={{
              padding: '2.75rem 2rem',
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(16, 36, 80, 0.8), rgba(255, 107, 0, 0.12))'
            }}
          >
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
              {t.sections.readyTitle}
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 560, margin: '0 auto 1.75rem' }}>
              {t.sections.readyDesc}
            </p>
            <Link to="/download" className="btn btn-primary">
              <Download size={19} />
              <span>{t.hero.downloadApk}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
