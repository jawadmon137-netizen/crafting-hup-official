import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function ScreenshotsPage() {
  const { lang, t, siteData } = useSite();
  const screenshots = siteData.screenshots || [];
  const [selected, setSelected] = useState(null);

  return (
    <>
      <SeoHead title={t.nav.screenshots} description={t.sections.appScreenshots} />
      <section className="page-hero">
        <div className="container">
          <h1>{t.sections.appScreenshots}</h1>
          <p>{t.tagline}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          {screenshots.length > 0 ? (
            <div className="grid-3">
              {screenshots.map((shot) => {
                const title = lang === 'ar' ? shot.title_ar || shot.title_en : shot.title_en || shot.title_ar;
                const caption = lang === 'ar' ? shot.caption_ar || shot.caption_en : shot.caption_en || shot.caption_ar;
                return (
                  <div
                    key={shot.id}
                    className="glass-card screenshot-card"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelected(shot)}
                  >
                    <div className="screenshot-img-wrap">
                      <img src={shot.image_url} alt={title || 'Crafting Hup'} loading="lazy" />
                    </div>
                    {(title || caption) && (
                      <div className="screenshot-body">
                        {title && <h4>{title}</h4>}
                        {caption && <p>{caption}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t.sections.noScreenshotsYet}
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 5, 12, 0.9)',
            backdropFilter: 'blur(10px)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ position: 'relative', maxWidth: 960, width: '100%' }}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn btn-secondary btn-sm"
              style={{ position: 'absolute', top: '-46px', insetInlineEnd: 0 }}
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <img
              src={selected.image_url}
              alt="Full Screenshot"
              style={{
                width: '100%',
                maxHeight: '82vh',
                objectFit: 'contain',
                borderRadius: 16,
                border: '1px solid var(--border-glass)'
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
