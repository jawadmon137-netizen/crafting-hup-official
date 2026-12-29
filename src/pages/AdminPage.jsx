import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  LogOut,
  Upload,
  Trash2,
  BarChart3,
  Package,
  Image as ImageIcon,
  Settings,
  FileText,
  Mail
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';

export default function AdminPage() {
  const { lang, siteData, refreshSite } = useSite();
  const isAr = lang === 'ar';

  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    needsSetup: false,
    email: null,
    primaryEmail: 'jawadmon137@gmail.com'
  });

  const [loginForm, setLoginForm] = useState({ email: 'jawadmon137@gmail.com', password: '' });
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('analytics');
  const [notice, setNotice] = useState({ type: '', text: '' });

  // Analytics & Messages
  const [analytics, setAnalytics] = useState({
    totalVisits: 0,
    todayVisits: 0,
    totalDownloads: 0,
    todayDownloads: 0,
    recentEvents: [],
    messages: []
  });

  // Release Form
  const [releaseForm, setReleaseForm] = useState({
    version: '',
    apk_url: '',
    file_size: '',
    release_notes_en: '',
    release_notes_ar: '',
    is_latest: true
  });
  const [apkFile, setApkFile] = useState(null);

  // Screenshot Form
  const [shotForm, setShotForm] = useState({
    title_en: '',
    title_ar: '',
    caption_en: '',
    caption_ar: ''
  });
  const [shotFile, setShotFile] = useState(null);

  // Settings Form
  const [settingsForm, setSettingsForm] = useState({});
  const [logoFile, setLogoFile] = useState(null);

  // Pages Form
  const [selectedPageSlug, setSelectedPageSlug] = useState('about');
  const [pageForm, setPageForm] = useState({
    enabled: 1,
    title_en: '',
    title_ar: '',
    content_en: '',
    content_ar: ''
  });

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status', { credentials: 'include' });
      const data = await res.json();
      setAuthState({ loading: false, ...data });
    } catch {
      setAuthState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/analytics', { credentials: 'include' });
      if (res.ok) {
        setAnalytics(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authState.authenticated) {
      loadAnalytics();
    }
  }, [authState.authenticated, loadAnalytics]);

  useEffect(() => {
    if (siteData.settings) {
      setSettingsForm(siteData.settings);
    }
  }, [siteData.settings]);

  useEffect(() => {
    const p = siteData.pages?.find((item) => item.slug === selectedPageSlug);
    if (p) {
      setPageForm({
        enabled: p.enabled,
        title_en: p.title_en,
        title_ar: p.title_ar,
        content_en: p.content_en,
        content_ar: p.content_ar
      });
    }
  }, [selectedPageSlug, siteData.pages]);

  function flash(type, text) {
    setNotice({ type, text });
    setTimeout(() => setNotice({ type: '', text: '' }), 4500);
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    const endpoint = authState.needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      await checkAuth();
    } catch (err) {
      setAuthError(err.message);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
    setAuthState((prev) => ({ ...prev, authenticated: false, email: null }));
  }

  async function handleAddRelease(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('version', releaseForm.version);
      fd.append('apk_url', releaseForm.apk_url);
      fd.append('file_size', releaseForm.file_size);
      fd.append('release_notes_en', releaseForm.release_notes_en);
      fd.append('release_notes_ar', releaseForm.release_notes_ar);
      fd.append('is_latest', String(releaseForm.is_latest));
      if (apkFile) fd.append('apk', apkFile);

      const res = await fetch('/api/admin/releases', {
        method: 'POST',
        credentials: 'include',
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish release');

      setReleaseForm({
        version: '',
        apk_url: '',
        file_size: '',
        release_notes_en: '',
        release_notes_ar: '',
        is_latest: true
      });
      setApkFile(null);
      await refreshSite();
      flash('success', isAr ? 'تم نشر الإصدار بنجاح!' : 'Release published successfully!');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleDeleteRelease(id) {
    const res = await fetch(`/api/admin/releases/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    if (res.ok) {
      await refreshSite();
      flash('success', isAr ? 'تم حذف الإصدار' : 'Release deleted');
    }
  }

  async function handleAddScreenshot(e) {
    e.preventDefault();
    if (!shotFile) {
      flash('error', isAr ? 'يرجى اختيار صورة أولاً' : 'Please select an image file');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('image', shotFile);
      fd.append('title_en', shotForm.title_en);
      fd.append('title_ar', shotForm.title_ar);
      fd.append('caption_en', shotForm.caption_en);
      fd.append('caption_ar', shotForm.caption_ar);

      const res = await fetch('/api/admin/screenshots', {
        method: 'POST',
        credentials: 'include',
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setShotForm({ title_en: '', title_ar: '', caption_en: '', caption_ar: '' });
      setShotFile(null);
      await refreshSite();
      flash('success', isAr ? 'تم رفع الصورة بنجاح!' : 'Screenshot uploaded!');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleDeleteScreenshot(id) {
    const res = await fetch(`/api/admin/screenshots/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    if (res.ok) {
      await refreshSite();
      flash('success', isAr ? 'تم حذف الصورة' : 'Screenshot deleted');
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      if (logoFile) {
        const fd = new FormData();
        fd.append('logo', logoFile);
        const logoRes = await fetch('/api/admin/logo', {
          method: 'POST',
          credentials: 'include',
          body: fd
        });
        if (!logoRes.ok) throw new Error('Logo upload failed');
        setLogoFile(null);
      }

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(settingsForm)
      });
      if (!res.ok) throw new Error('Failed to save settings');
      await refreshSite();
      flash('success', isAr ? 'تم حفظ الإعدادات بنجاح!' : 'Settings saved!');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleSavePage(e) {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/pages/${selectedPageSlug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(pageForm)
      });
      if (!res.ok) throw new Error('Failed to update page');
      await refreshSite();
      flash('success', isAr ? 'تم تحديث الصفحة بنجاح!' : 'Page updated!');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleDeleteMessage(id) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    if (res.ok) {
      loadAnalytics();
    }
  }

  if (authState.loading) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
          Loading...
        </div>
      </section>
    );
  }

  if (!authState.authenticated) {
    return (
      <>
        <SeoHead title="Admin Login" description="Crafting Hup Protected Admin Panel" />
        <section className="section" style={{ padding: '4.5rem 0' }}>
          <div className="container" style={{ maxWidth: 460 }}>
            <div className="glass-card" style={{ padding: '2.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <ShieldCheck size={28} style={{ color: 'var(--orange-bright)' }} />
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                  {authState.needsSetup
                    ? isAr
                      ? 'تفعيل حساب المسؤول'
                      : 'Initialize Admin Account'
                    : isAr
                      ? 'تسجيل دخول المسؤول'
                      : 'Admin Login'}
                </h1>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                {authState.needsSetup
                  ? isAr
                    ? `قم بتعيين كلمة المرور للحساب الرئيسي (${authState.primaryEmail}) لحماية لوحة التحكم.`
                    : `Set a strong password for the primary admin (${authState.primaryEmail}) to lock the dashboard.`
                  : isAr
                    ? 'هذه اللوحة محمية ومخصصة للمسؤول الرئيسي فقط.'
                    : 'Protected area. Authorized administrator access only.'}
              </p>

              {authError && <div className="alert alert-error">{authError}</div>}

              <form onSubmit={handleAuthSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="admin-email">
                    {isAr ? 'البريد الإلكتروني' : 'Admin Email'}
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-control"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-password">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    className="form-control"
                    required
                    minLength={8}
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} id="admin-login-submit">
                  {authState.needsSetup
                    ? isAr
                      ? 'حفظ كلمة المرور والدخول'
                      : 'Set Password & Enter'
                    : isAr
                      ? 'دخول'
                      : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead title="Admin Dashboard" description="Crafting Hup Admin Control Panel" />
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1.75rem'
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.9rem', fontWeight: 900 }}>
                {isAr ? 'لوحة تحكم Crafting Hup' : 'Crafting Hup Admin Panel'}
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                {authState.email}
              </p>
            </div>
            <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
              <LogOut size={16} />
              <span>{isAr ? 'تسجيل الخروج' : 'Logout'}</span>
            </button>
          </div>

          {notice.text && (
            <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              {notice.text}
            </div>
          )}

          <div className="admin-tabs">
            {[
              { id: 'analytics', icon: BarChart3, label: isAr ? 'الإحصائيات والرسائل' : 'Analytics & Inbox' },
              { id: 'releases', icon: Package, label: isAr ? 'إصدارات APK' : 'APK & Releases' },
              { id: 'screenshots', icon: ImageIcon, label: isAr ? 'صور التطبيق' : 'Screenshots' },
              { id: 'settings', icon: Settings, label: isAr ? 'الإعدادات والشعار' : 'Settings & Logo' },
              { id: 'pages', icon: FileText, label: isAr ? 'إدارة الصفحات' : 'Pages' }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ANALYTICS & MESSAGES */}
          {activeTab === 'analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="grid-3">
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <span className="stat-chip-label">{isAr ? 'إجمالي الزيارات' : 'Total Site Visits'}</span>
                  <div className="stat-chip-val" style={{ fontSize: '2rem', marginTop: '0.35rem' }}>
                    {analytics.totalVisits}
                  </div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <span className="stat-chip-label">{isAr ? 'زيارات اليوم' : 'Visits Today'}</span>
                  <div className="stat-chip-val" style={{ fontSize: '2rem', marginTop: '0.35rem' }}>
                    {analytics.todayVisits}
                  </div>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <span className="stat-chip-label">{isAr ? 'إجمالي تحميلات APK' : 'Total APK Downloads'}</span>
                  <div className="stat-chip-val" style={{ fontSize: '2rem', marginTop: '0.35rem', color: 'var(--orange-bright)' }}>
                    {analytics.totalDownloads}
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={18} />
                  <span>{isAr ? 'رسائل الزوار' : 'Contact Messages'} ({analytics.messages.length})</span>
                </h3>
                {analytics.messages.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    {isAr ? 'لا توجد رسائل بعد.' : 'No messages yet.'}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {analytics.messages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: '1rem',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--border-glass)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          alignItems: 'flex-start'
                        }}
                      >
                        <div>
                          <strong>{m.name}</strong> ({m.email})
                          {m.subject && <div style={{ color: 'var(--orange-bright)', fontSize: '0.9rem' }}>{m.subject}</div>}
                          <p style={{ color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{m.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* APK & RELEASES */}
          {activeTab === 'releases' && (
            <div className="grid-2">
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
                  {isAr ? 'نشر إصدار APK جديد' : 'Publish New APK Release'}
                </h3>
                <form onSubmit={handleAddRelease}>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'رقم الإصدار (مثال 1.0.0)' : 'Version (e.g. 1.0.0)'}</label>
                    <input
                      className="form-control"
                      required
                      value={releaseForm.version}
                      onChange={(e) => setReleaseForm({ ...releaseForm, version: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'رفع ملف APK مباشر' : 'Upload APK File (.apk)'}</label>
                    <input
                      type="file"
                      accept=".apk,application/vnd.android.package-archive"
                      className="form-control"
                      onChange={(e) => setApkFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'أو رابط APK خارجي' : 'Or External APK URL'}</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      className="form-control"
                      value={releaseForm.apk_url}
                      onChange={(e) => setReleaseForm({ ...releaseForm, apk_url: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'حجم الملف (مثال 24 MB)' : 'File Size (optional if uploaded)'}</label>
                    <input
                      className="form-control"
                      value={releaseForm.file_size}
                      onChange={(e) => setReleaseForm({ ...releaseForm, file_size: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'وصف التحديث (EN)' : 'Release Notes (EN)'}</label>
                    <textarea
                      className="form-control"
                      value={releaseForm.release_notes_en}
                      onChange={(e) => setReleaseForm({ ...releaseForm, release_notes_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'وصف التحديث (AR)' : 'Release Notes (AR)'}</label>
                    <textarea
                      className="form-control"
                      value={releaseForm.release_notes_ar}
                      onChange={(e) => setReleaseForm({ ...releaseForm, release_notes_ar: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <Upload size={17} />
                    <span>{isAr ? 'نشر الإصدار' : 'Publish Release'}</span>
                  </button>
                </form>
              </div>

              <div className="glass-card" style={{ padding: '1.75rem', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
                  {isAr ? 'الإصدارات الحالية' : 'Existing Releases'}
                </h3>
                {siteData.releases.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    {isAr ? 'لم يتم نشر أي إصدار بعد.' : 'No releases published yet.'}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {siteData.releases.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          padding: '0.9rem 1rem',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--border-glass)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem'
                        }}
                      >
                        <div>
                          <strong>v{r.version}</strong> {r.is_latest === 1 && '• Latest'}
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {r.file_size || '—'} • {new Date(r.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRelease(r.id)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCREENSHOTS */}
          {activeTab === 'screenshots' && (
            <div className="grid-2">
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
                  {isAr ? 'رفع صورة من التطبيق' : 'Upload App Screenshot'}
                </h3>
                <form onSubmit={handleAddScreenshot}>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'ملف الصورة' : 'Image File'}</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      required
                      onChange={(e) => setShotFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'العنوان (EN)' : 'Title (EN)'}</label>
                    <input
                      className="form-control"
                      value={shotForm.title_en}
                      onChange={(e) => setShotForm({ ...shotForm, title_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'العنوان (AR)' : 'Title (AR)'}</label>
                    <input
                      className="form-control"
                      value={shotForm.title_ar}
                      onChange={(e) => setShotForm({ ...shotForm, title_ar: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'الوصف (EN)' : 'Caption (EN)'}</label>
                    <input
                      className="form-control"
                      value={shotForm.caption_en}
                      onChange={(e) => setShotForm({ ...shotForm, caption_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'الوصف (AR)' : 'Caption (AR)'}</label>
                    <input
                      className="form-control"
                      value={shotForm.caption_ar}
                      onChange={(e) => setShotForm({ ...shotForm, caption_ar: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <Upload size={17} />
                    <span>{isAr ? 'رفع الصورة' : 'Upload Screenshot'}</span>
                  </button>
                </form>
              </div>

              <div className="glass-card" style={{ padding: '1.75rem', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
                  {isAr ? 'الصور المرفوعة' : 'Uploaded Screenshots'}
                </h3>
                {siteData.screenshots.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    {isAr ? 'لا توجد صور مرفوعة بعد.' : 'No screenshots uploaded yet.'}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {siteData.screenshots.map((shot) => (
                      <div
                        key={shot.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          padding: '0.65rem',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--border-glass)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <img
                            src={shot.image_url}
                            alt=""
                            style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 8 }}
                          />
                          <span>{shot.title_ar || shot.title_en || 'Screenshot'}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteScreenshot(shot.id)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS & LOGO */}
          {activeTab === 'settings' && (
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem' }}>
                {isAr ? 'إعدادات الموقع والنصوص والشعار' : 'Site Settings, Texts & Logo'}
              </h3>
              <form onSubmit={handleSaveSettings}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'تغيير شعار الموقع' : 'Upload New Logo'}</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'اسم المطور' : 'Developer Name'}</label>
                    <input
                      className="form-control"
                      value={settingsForm.developer_name || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, developer_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'العنوان الرئيسي (EN)' : 'Hero Title (EN)'}</label>
                    <input
                      className="form-control"
                      value={settingsForm.hero_title_en || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_title_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'العنوان الرئيسي (AR)' : 'Hero Title (AR)'}</label>
                    <input
                      className="form-control"
                      value={settingsForm.hero_title_ar || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_title_ar: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'وصف التطبيق (EN)' : 'Hero Description (EN)'}</label>
                    <textarea
                      className="form-control"
                      value={settingsForm.hero_description_en || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_description_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'وصف التطبيق (AR)' : 'Hero Description (AR)'}</label>
                    <textarea
                      className="form-control"
                      value={settingsForm.hero_description_ar || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_description_ar: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{isAr ? 'بريد التواصل' : 'Contact Email'}</label>
                    <input
                      className="form-control"
                      value={settingsForm.contact_email || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Discord URL</label>
                    <input
                      className="form-control"
                      value={settingsForm.discord_url || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, discord_url: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Telegram URL</label>
                    <input
                      className="form-control"
                      value={settingsForm.telegram_url || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, telegram_url: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">YouTube URL</label>
                    <input
                      className="form-control"
                      value={settingsForm.youtube_url || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, youtube_url: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                  {isAr ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* PAGES MANAGER */}
          {activeTab === 'pages' && (
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                {isAr ? 'إدارة صفحات الموقع' : 'Manage Website Pages'}
              </h3>
              <div className="form-group" style={{ maxWidth: 320 }}>
                <label className="form-label">{isAr ? 'اختر الصفحة' : 'Select Page'}</label>
                <select
                  className="form-control"
                  value={selectedPageSlug}
                  onChange={(e) => setSelectedPageSlug(e.target.value)}
                >
                  {['about', 'features', 'faq', 'privacy', 'contact'].map((slug) => (
                    <option key={slug} value={slug}>
                      {slug.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
              <form onSubmit={handleSavePage}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Title (EN)</label>
                    <input
                      className="form-control"
                      value={pageForm.title_en}
                      onChange={(e) => setPageForm({ ...pageForm, title_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Title (AR)</label>
                    <input
                      className="form-control"
                      value={pageForm.title_ar}
                      onChange={(e) => setPageForm({ ...pageForm, title_ar: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Content (EN)</label>
                    <textarea
                      className="form-control"
                      value={pageForm.content_en}
                      onChange={(e) => setPageForm({ ...pageForm, content_en: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Content (AR)</label>
                    <textarea
                      className="form-control"
                      value={pageForm.content_ar}
                      onChange={(e) => setPageForm({ ...pageForm, content_ar: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  {isAr ? 'تحديث الصفحة' : 'Update Page'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
