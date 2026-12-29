import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Smartphone, Cpu, Layers, Globe, Download } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

const icons = [Zap, ShieldCheck, Smartphone, Cpu, Layers, Globe];

export default function FeaturesPage() {
  const { lang, t, getPage } = useSite();
  const page = getPage('features');
  const title = (lang === 'ar' ? page?.title_ar : page?.title_en) || t.sections.featuresTitle;
  const subtitle = (lang === 'ar' ? page?.content_ar : page?.content_en) || t.sections.featuresSubtitle;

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
        <div className="container">
          <div className="grid-3">
            {t.featuresList.map((feat, idx) => {
              const Icon = icons[idx % icons.length];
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

          <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            <Link to="/download" className="btn btn-primary">
              <Download size={18} />
              <span>{t.hero.downloadApk}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
