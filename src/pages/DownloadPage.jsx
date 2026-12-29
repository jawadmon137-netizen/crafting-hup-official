import React from 'react';
import { Download, AlertCircle, CheckCircle2, Smartphone, Calendar, HardDrive, Package } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function DownloadPage() {
  const { lang, t, siteData } = useSite();
  const s = siteData.settings || {};
  const latest = siteData.latestRelease;
  const releases = siteData.releases || [];

  return (
    <>
      <SeoHead title={t.nav.download} description={t.downloadPage.subtitle} />
      <section className="page-hero">
        <div className="container">
          <h1>{t.downloadPage.title}</h1>
          <p>{t.downloadPage.subtitle}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          {latest ? (
            <div className="glass-card" style={{ padding: '2.25rem', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                  marginBottom: '2rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
                  <img
                    src={s.logo_url || '/assets/logo.png'}
                    alt={s.app_name || 'Crafting Hup'}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 18,
                      border: '1px solid var(--border-orange)'
                    }}
                  />
                  <div>
                    <span className="version-pill" style={{ marginBottom: '0.35rem' }}>
                      v{latest.version}
                    </span>
                    <h2 style={{ fontSize: '1.55rem', fontWeight: 800 }}>
                      {s.app_name || 'Crafting Hup'}
                    </h2>
                  </div>
                </div>

                <a
                  href={`/api/download/${latest.id}`}
                  className="btn btn-primary"
                  id="direct-apk-download-btn"
                >
                  <Download size={20} />
                  <span>{t.downloadPage.directDownload}</span>
                </a>
              </div>

              <div className="grid-3" style={{ gap: '1rem' }}>
                <div className="stat-chip">
                  <span className="stat-chip-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Package size={14} /> {t.downloadPage.appName}
                  </span>
                  <span className="stat-chip-val">{s.app_name || 'Crafting Hup'}</span>
                </div>
                <div className="stat-chip">
                  <span className="stat-chip-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Smartphone size={14} /> {t.downloadPage.version}
                  </span>
                  <span className="stat-chip-val">v{latest.version}</span>
                </div>
                <div className="stat-chip">
                  <span className="stat-chip-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <HardDrive size={14} /> {t.downloadPage.fileSize}
                  </span>
                  <span className="stat-chip-val">{latest.file_size || '—'}</span>
                </div>
                <div className="stat-chip">
                  <span className="stat-chip-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} /> {t.downloadPage.lastUpdated}
                  </span>
                  <span className="stat-chip-val">
                    {new Date(latest.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                  </span>
                </div>
                <div className="stat-chip">
                  <span className="stat-chip-label">{t.downloadPage.downloadsCount}</span>
                  <span className="stat-chip-val">{siteData.totalDownloads ?? 0}</span>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="glass-card"
              style={{
                padding: '2.5rem',
                textAlign: 'center',
                marginBottom: '2rem',
                borderColor: 'var(--border-orange)'
              }}
            >
              <AlertCircle size={42} style={{ color: 'var(--orange-bright)', margin: '0 auto 1rem' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                {t.downloadPage.noReleaseTitle}
              </h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto' }}>
                {t.downloadPage.noReleaseDesc}
              </p>
            </div>
          )}

          {/* Install Guide */}
          <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              {t.downloadPage.installGuideTitle}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {t.downloadPage.installSteps.map((step, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--orange-bright)', flexShrink: 0, marginTop: 4 }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Release History */}
          {releases.length > 1 && (
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                {t.downloadPage.previousReleases}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {releases.map((rel) => (
                  <div
                    key={rel.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                      padding: '0.9rem 1.1rem',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-glass)'
                    }}
                  >
                    <div>
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>v{rel.version}</strong>
                      {rel.file_size && (
                        <span style={{ color: 'var(--text-muted)', marginInlineStart: '0.75rem', fontSize: '0.88rem' }}>
                          {rel.file_size}
                        </span>
                      )}
                      <span style={{ color: 'var(--text-muted)', marginInlineStart: '0.75rem', fontSize: '0.88rem' }}>
                        {new Date(rel.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                      </span>
                    </div>
                    <a href={`/api/download/${rel.id}`} className="btn btn-secondary btn-sm">
                      <Download size={15} />
                      <span>APK</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
