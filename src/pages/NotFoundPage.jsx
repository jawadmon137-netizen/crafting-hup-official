import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function NotFoundPage() {
  const { t } = useSite();

  return (
    <>
      <SeoHead title="404" description={t.notFound.desc} />
      <section className="section" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 560 }}>
          <div className="glass-card" style={{ padding: '3rem 2rem' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '4.5rem',
                fontWeight: 900,
                color: 'var(--orange-bright)',
                lineHeight: 1,
                marginBottom: '0.75rem'
              }}
            >
              404
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.65rem' }}>
              {t.notFound.title}
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem' }}>
              {t.notFound.desc}
            </p>
            <Link to="/" className="btn btn-primary">
              <Home size={18} />
              <span>{t.notFound.backHome}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
