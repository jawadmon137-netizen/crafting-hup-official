import React, { useState } from 'react';
import { Mail, Send, ExternalLink } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function ContactPage() {
  const { lang, t, siteData, getPage } = useSite();
  const page = getPage('contact');
  const s = siteData.settings || {};

  const title = (lang === 'ar' ? page?.title_ar : page?.title_en) || t.nav.contact;
  const subtitle = (lang === 'ar' ? page?.content_ar : page?.content_en) || '';

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const channels = [
    { label: 'Discord', url: s.discord_url },
    { label: 'Telegram', url: s.telegram_url },
    { label: 'YouTube', url: s.youtube_url },
    { label: 'TikTok', url: s.tiktok_url },
    { label: 'Instagram', url: s.instagram_url }
  ].filter((c) => c.url && c.url.trim().length > 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      setStatus({ type: 'success', text: t.contactPage.sentSuccess });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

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
        <div className="container grid-2">
          <div className="glass-card" style={{ padding: '2rem' }}>
            {status.text && (
              <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {status.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">{t.contactPage.name}</label>
                <input
                  id="contact-name"
                  className="form-control"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">{t.contactPage.email}</label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-control"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-subject">{t.contactPage.subject}</label>
                <input
                  id="contact-subject"
                  className="form-control"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-message">{t.contactPage.message}</label>
                <textarea
                  id="contact-message"
                  className="form-control"
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting} id="contact-submit-btn">
                <Send size={17} />
                <span>{submitting ? t.contactPage.sending : t.contactPage.send}</span>
              </button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              {t.contactPage.channels}
            </h3>

            {s.contact_email && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.9rem 1rem',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--border-glass)',
                  marginBottom: '1rem'
                }}
              >
                <Mail size={19} style={{ color: 'var(--orange-bright)' }} />
                <a href={`mailto:${s.contact_email}`} style={{ fontWeight: 600 }}>
                  {s.contact_email}
                </a>
              </div>
            )}

            {channels.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {channels.map((c) => (
                  <a
                    key={c.label}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span>{c.label}</span>
                    <ExternalLink size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
