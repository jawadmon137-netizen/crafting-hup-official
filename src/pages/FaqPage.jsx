import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function FaqPage() {
  const { lang, t, getPage } = useSite();
  const page = getPage('faq');
  const [openIdx, setOpenIdx] = useState(0);

  const title = (lang === 'ar' ? page?.title_ar : page?.title_en) || t.nav.faq;
  const subtitle = (lang === 'ar' ? page?.content_ar : page?.content_en) || '';

  return (
    <>
      <SeoHead title={title} description={subtitle} />
      <section className="page-hero">
        <div className="container">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container" style={{ maxWidth: 860 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {t.faqPage.items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={idx} className="glass-card" style={{ overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      padding: '1.25rem 1.5rem',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      cursor: 'pointer',
                      textAlign: 'start',
                      fontSize: '1.05rem',
                      fontWeight: 700
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={20}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s ease',
                        color: 'var(--orange-bright)'
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        padding: '0 1.5rem 1.35rem',
                        color: 'var(--text-secondary)',
                        fontSize: '0.96rem'
                      }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
