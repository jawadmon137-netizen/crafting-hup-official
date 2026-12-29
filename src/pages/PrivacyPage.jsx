import React from 'react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function PrivacyPage() {
  const { lang, t, getPage } = useSite();
  const page = getPage('privacy');

  const title = (lang === 'ar' ? page?.title_ar : page?.title_en) || t.nav.privacy;
  const content = (lang === 'ar' ? page?.content_ar : page?.content_en) || '';

  return (
    <>
      <SeoHead title={title} description={content.slice(0, 155)} />
      <section className="page-hero">
        <div className="container">
          <h1>{title}</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          <div className="glass-card" style={{ padding: '2.25rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', whiteSpace: 'pre-line' }}>
              {content}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
