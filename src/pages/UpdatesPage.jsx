import React from 'react';
import { Download } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function UpdatesPage() {
  const { lang, t, siteData } = useSite();
  const releases = siteData.releases || [];

  return (
    <>
      <SeoHead title={t.nav.updates} description={t.updatesPage.subtitle} />
      <section className="page-hero">
        <div className="container">
          <h1>{t.updatesPage.title}</h1>
          <p>{t.updatesPage.subtitle}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          {releases.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {releases.map((rel) => (
                <div key={rel.id} className="glass-card" style={{ padding: '1.75rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                      marginBottom: '0.85rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="version-pill" style={{ marginBottom: 0 }}>
                        v{rel.version}
                      </span>
                      {rel.is_latest === 1 && (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            padding: '0.25rem 0.65rem',
                            borderRadius: 999,
                            background: 'rgba(16, 185, 129, 0.16)',
                            color: '#6ee7b7',
                            border: '1px solid rgba(16, 185, 129, 0.35)'
                          }}
                        >
                          {t.updatesPage.latestBadge}
                        </span>
                      )}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {new Date(rel.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>

                    <a href={`/api/download/${rel.id}`} className="btn btn-secondary btn-sm">
                      <Download size={15} />
                      <span>{t.hero.downloadApk}</span>
                    </a>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                    {lang === 'ar'
                      ? rel.release_notes_ar || rel.release_notes_en || '—'
                      : rel.release_notes_en || rel.release_notes_ar || '—'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t.updatesPage.noUpdates}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
