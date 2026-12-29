import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Shield, Layers, Sparkles } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function AboutPage() {
  const { lang, t, siteData, getPage } = useSite();
  const page = getPage('about');
  const s = siteData.settings || {};

  const title = (lang === 'ar' ? page?.title_ar : page?.title_en) || t.nav.about;
  const content = (lang === 'ar' ? page?.content_ar : page?.content_en) || '';

  return (
    <>
      <SeoHead title={title} description={content.slice(0, 155)} />
      <section className="page-hero">
        <div className="container">
          <h1>{title}</h1>
          <p>{t.tagline}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div className="glass-card" style={{ padding: '2.25rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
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
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{s.app_name || 'Crafting Hup'}</h2>
                <p style={{ color: 'var(--text-muted)' }}>
                  {t.footer.developer}: {s.developer_name || 'Jawad'}
                </p>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '1.06rem', whiteSpace: 'pre-line' }}>
              {content}
            </p>
          </div>

          <div className="grid-3">
            <div className="glass-card feature-card">
              <div className="feature-icon"><Layers size={22} /></div>
              <h3>{lang === 'ar' ? 'مخصص لـ Bedrock' : 'Built for Bedrock'}</h3>
              <p>
                {lang === 'ar'
                  ? 'كل الإضافات والخرائط مصممة خصيصاً لإصدار Minecraft Bedrock على أندرويد.'
                  : 'Every addon, shader, and map is tailored specifically for Minecraft Bedrock Edition on Android.'}
              </p>
            </div>
            <div className="glass-card feature-card">
              <div className="feature-icon"><Shield size={22} /></div>
              <h3>{lang === 'ar' ? 'أمان وموثوقية' : 'Safe & Verified'}</h3>
              <p>
                {lang === 'ar'
                  ? 'تحميل مباشر لملف APK الرسمي بدون روابط مختصرة مزعجة.'
                  : 'Direct official APK distribution with zero misleading redirects.'}
              </p>
            </div>
            <div className="glass-card feature-card">
              <div className="feature-icon"><Sparkles size={22} /></div>
              <h3>{lang === 'ar' ? 'تطوير مستمر' : 'Continuously Evolving'}</h3>
              <p>
                {lang === 'ar'
                  ? 'تحديثات منتظمة لإضافة مميزات جديدة وتحسين سرعة التطبيق.'
                  : 'Regular updates delivering new features, better performance, and fresh content.'}
              </p>
            </div>
          </div>

          <div style={{ marginTop: '2.25rem' }}>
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
