import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, PRIMARY_ADMIN_EMAIL } from './db.js';
import {
  COOKIE_NAME,
  comparePassword,
  getAdminFromRequest,
  hashPassword,
  requireAdmin,
  signAdminToken
} from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const apkDir = path.join(rootDir, 'uploads', 'apk');
const imagesDir = path.join(rootDir, 'uploads', 'images');
const distDir = path.join(rootDir, 'dist');

fs.mkdirSync(apkDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(compression());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));

// Static uploaded assets & public assets
app.use('/uploads', express.static(path.join(rootDir, 'uploads'), { maxAge: '7d' }));
app.use('/assets', express.static(path.join(rootDir, 'public', 'assets'), { maxAge: '7d' }));

// Multer storage configs
const apkStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, apkDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const uploadApk = multer({
  storage: apkStorage,
  limits: { fileSize: 250 * 1024 * 1024 }, // 250 MB
  fileFilter: (_req, file, cb) => {
    if (
      file.originalname.toLowerCase().endsWith('.apk') ||
      file.mimetype === 'application/vnd.android.package-archive' ||
      file.mimetype === 'application/octet-stream'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only .apk files are allowed'));
    }
  }
});

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

// ---------------- PUBLIC API ----------------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'crafting-hup', timestamp: new Date().toISOString() });
});

app.get('/api/site', (_req, res) => {
  const settings = getSettingsMap();
  const pages = db.prepare('SELECT * FROM pages').all();
  const releases = db
    .prepare('SELECT * FROM releases ORDER BY is_latest DESC, id DESC')
    .all();
  const latestRelease = releases.find((r) => r.is_latest === 1) || releases[0] || null;
  const screenshots = db
    .prepare('SELECT * FROM screenshots ORDER BY sort_order ASC, id DESC')
    .all();
  const downloadCountRow = db
    .prepare("SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'apk_download'")
    .get();

  res.json({
    settings,
    pages,
    latestRelease,
    releases,
    screenshots,
    totalDownloads: downloadCountRow?.count || 0
  });
});

app.post('/api/analytics/visit', (req, res) => {
  const pagePath = typeof req.body?.path === 'string' ? req.body.path.slice(0, 200) : '/';
  const ua = (req.headers['user-agent'] || '').slice(0, 300);
  db.prepare(
    "INSERT INTO analytics_events (event_type, path, user_agent, created_at) VALUES ('visit', ?, ?, ?)"
  ).run(pagePath, ua, new Date().toISOString());
  res.json({ ok: true });
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }
  db.prepare(
    'INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(
    name.trim().slice(0, 120),
    email.trim().slice(0, 160),
    (subject || '').trim().slice(0, 200),
    message.trim().slice(0, 3000),
    new Date().toISOString()
  );
  res.status(201).json({ ok: true });
});

function handleApkDownload(release, req, res) {
  if (!release || !release.apk_url) {
    return res.status(404).json({ error: 'No APK release available yet' });
  }

  const ua = (req.headers['user-agent'] || '').slice(0, 300);
  db.prepare(
    "INSERT INTO analytics_events (event_type, path, release_id, user_agent, created_at) VALUES ('apk_download', ?, ?, ?, ?)"
  ).run('/api/download', release.id, ua, new Date().toISOString());

  if (release.is_local_file === 1) {
    const filePath = path.join(rootDir, release.apk_url.replace(/^\/+/, ''));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'APK file not found on server' });
    }
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    return res.download(filePath, release.file_name || `CraftingHup-v${release.version}.apk`);
  }

  return res.redirect(302, release.apk_url);
}

app.get('/api/download/latest', (req, res) => {
  const release = db
    .prepare('SELECT * FROM releases ORDER BY is_latest DESC, id DESC LIMIT 1')
    .get();
  return handleApkDownload(release, req, res);
});

app.get('/api/download/:id', (req, res) => {
  const release = db.prepare('SELECT * FROM releases WHERE id = ?').get(Number(req.params.id));
  return handleApkDownload(release, req, res);
});

// ---------------- ADMIN AUTH ----------------

app.get('/api/admin/auth/status', (req, res) => {
  const primary = db
    .prepare('SELECT id, email, password_hash, role FROM admins WHERE LOWER(email) = LOWER(?)')
    .get(PRIMARY_ADMIN_EMAIL);

  const needsSetup = !primary || !primary.password_hash;
  const admin = getAdminFromRequest(req);
  res.json({
    authenticated: Boolean(admin),
    email: admin?.email || null,
    needsSetup,
    primaryEmail: PRIMARY_ADMIN_EMAIL
  });
});

app.post('/api/admin/auth/setup', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || email.trim().toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return res.status(403).json({ error: 'Only the primary admin account can initialize setup' });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const admin = db
    .prepare('SELECT * FROM admins WHERE LOWER(email) = LOWER(?)')
    .get(PRIMARY_ADMIN_EMAIL);

  if (admin?.password_hash) {
    return res.status(409).json({ error: 'Admin password is already configured' });
  }

  const hash = await hashPassword(password);
  if (admin) {
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hash, admin.id);
  } else {
    db.prepare(
      "INSERT INTO admins (email, password_hash, role, created_at) VALUES (?, ?, 'owner', ?)"
    ).run(PRIMARY_ADMIN_EMAIL, hash, new Date().toISOString());
  }

  const updated = db
    .prepare('SELECT id, email, role FROM admins WHERE LOWER(email) = LOWER(?)')
    .get(PRIMARY_ADMIN_EMAIL);

  const token = signAdminToken(updated);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({ ok: true, admin: updated, token });
});

app.post('/api/admin/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const admin = db
    .prepare('SELECT * FROM admins WHERE LOWER(email) = LOWER(?)')
    .get(email.trim());

  if (
    !admin ||
    admin.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase() ||
    !admin.password_hash
  ) {
    return res.status(401).json({ error: 'Invalid credentials or unauthorized account' });
  }

  const valid = await comparePassword(password, admin.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signAdminToken(admin);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({
    ok: true,
    admin: { id: admin.id, email: admin.email, role: admin.role },
    token
  });
});

app.post('/api/admin/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

// ---------------- PROTECTED ADMIN API ----------------

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const updates = req.body || {};
  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  for (const [k, v] of Object.entries(updates)) {
    if (typeof k === 'string' && typeof v === 'string') {
      upsert.run(k.slice(0, 100), v.slice(0, 5000));
    }
  }
  res.json({ ok: true, settings: getSettingsMap() });
});

app.post('/api/admin/logo', requireAdmin, uploadImage.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Logo image file is required' });
  }
  const logoUrl = `/uploads/images/${req.file.filename}`;
  db.prepare(`
    INSERT INTO site_settings (key, value) VALUES ('logo_url', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(logoUrl);

  res.json({ ok: true, logo_url: logoUrl });
});

app.put('/api/admin/pages/:slug', requireAdmin, (req, res) => {
  const { slug } = req.params;
  const { enabled, title_en, title_ar, content_en, content_ar } = req.body || {};
  const existing = db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug);
  if (!existing) {
    return res.status(404).json({ error: 'Page not found' });
  }

  db.prepare(`
    UPDATE pages
    SET enabled = ?, title_en = ?, title_ar = ?, content_en = ?, content_ar = ?, updated_at = ?
    WHERE slug = ?
  `).run(
    enabled === undefined ? existing.enabled : enabled ? 1 : 0,
    title_en ?? existing.title_en,
    title_ar ?? existing.title_ar,
    content_en ?? existing.content_en,
    content_ar ?? existing.content_ar,
    new Date().toISOString(),
    slug
  );

  res.json({ ok: true, page: db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug) });
});

app.post('/api/admin/releases', requireAdmin, uploadApk.single('apk'), (req, res) => {
  const { version, apk_url, file_size, release_notes_en, release_notes_ar, is_latest } =
    req.body || {};

  if (!version?.trim()) {
    return res.status(400).json({ error: 'Version number is required' });
  }

  let finalUrl = apk_url?.trim() || '';
  let isLocal = 0;
  let fileName = null;
  let finalSize = file_size?.trim() || '';

  if (req.file) {
    finalUrl = `/uploads/apk/${req.file.filename}`;
    isLocal = 1;
    fileName = req.file.originalname;
    if (!finalSize) finalSize = formatBytes(req.file.size);
  }

  if (!finalUrl) {
    return res.status(400).json({ error: 'Provide either an APK file upload or a valid APK URL' });
  }

  const markLatest = is_latest === false || is_latest === 'false' || is_latest === '0' ? 0 : 1;
  if (markLatest === 1) {
    db.prepare('UPDATE releases SET is_latest = 0').run();
  }

  const result = db
    .prepare(`
      INSERT INTO releases (version, apk_url, is_local_file, file_name, file_size, release_notes_en, release_notes_ar, is_latest, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      version.trim(),
      finalUrl,
      isLocal,
      fileName,
      finalSize,
      (release_notes_en || '').trim(),
      (release_notes_ar || '').trim(),
      markLatest,
      new Date().toISOString()
    );

  const created = db.prepare('SELECT * FROM releases WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ ok: true, release: created });
});

app.put('/api/admin/releases/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM releases WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Release not found' });
  }

  const { version, apk_url, file_size, release_notes_en, release_notes_ar, is_latest } =
    req.body || {};

  const markLatest =
    is_latest !== undefined ? (is_latest ? 1 : 0) : existing.is_latest;

  if (markLatest === 1) {
    db.prepare('UPDATE releases SET is_latest = 0').run();
  }

  db.prepare(`
    UPDATE releases
    SET version = ?, apk_url = ?, file_size = ?, release_notes_en = ?, release_notes_ar = ?, is_latest = ?
    WHERE id = ?
  `).run(
    version?.trim() || existing.version,
    apk_url?.trim() || existing.apk_url,
    file_size !== undefined ? file_size.trim() : existing.file_size,
    release_notes_en !== undefined ? release_notes_en : existing.release_notes_en,
    release_notes_ar !== undefined ? release_notes_ar : existing.release_notes_ar,
    markLatest,
    id
  );

  res.json({ ok: true, release: db.prepare('SELECT * FROM releases WHERE id = ?').get(id) });
});

app.delete('/api/admin/releases/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM releases WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Release not found' });
  }

  if (existing.is_local_file === 1 && existing.apk_url) {
    const filePath = path.join(rootDir, existing.apk_url.replace(/^\/+/, ''));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  db.prepare('DELETE FROM releases WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/admin/screenshots', requireAdmin, uploadImage.single('image'), (req, res) => {
  const { title_en, title_ar, caption_en, caption_ar, category, image_url } = req.body || {};
  const finalUrl = req.file ? `/uploads/images/${req.file.filename}` : image_url?.trim();
  if (!finalUrl) {
    return res.status(400).json({ error: 'Screenshot image is required' });
  }

  const result = db
    .prepare(`
      INSERT INTO screenshots (title_en, title_ar, caption_en, caption_ar, image_url, category, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      (title_en || '').trim(),
      (title_ar || '').trim(),
      (caption_en || '').trim(),
      (caption_ar || '').trim(),
      finalUrl,
      (category || 'app').trim(),
      new Date().toISOString()
    );

  const created = db.prepare('SELECT * FROM screenshots WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ ok: true, screenshot: created });
});

app.delete('/api/admin/screenshots/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM screenshots WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Screenshot not found' });
  }

  if (existing.image_url?.startsWith('/uploads/images/')) {
    const filePath = path.join(rootDir, existing.image_url.replace(/^\/+/, ''));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  db.prepare('DELETE FROM screenshots WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const totalVisits = db
    .prepare("SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'visit'")
    .get().count;
  const todayVisits = db
    .prepare(
      "SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'visit' AND created_at LIKE ?"
    )
    .get(`${todayPrefix}%`).count;
  const totalDownloads = db
    .prepare("SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'apk_download'")
    .get().count;
  const todayDownloads = db
    .prepare(
      "SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'apk_download' AND created_at LIKE ?"
    )
    .get(`${todayPrefix}%`).count;

  const recentEvents = db
    .prepare('SELECT * FROM analytics_events ORDER BY id DESC LIMIT 20')
    .all();
  const messages = db
    .prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 50')
    .all();

  res.json({
    totalVisits,
    todayVisits,
    totalDownloads,
    todayDownloads,
    recentEvents,
    messages
  });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- SEO ----------------

app.get('/robots.txt', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const routes = ['', '/about', '/features', '/screenshots', '/download', '/updates', '/faq', '/contact', '/privacy'];
  const urls = routes
    .map(
      (r) => `  <url>\n    <loc>${baseUrl}${r}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
    )
    .join('\n');
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});

// ---------------- SPA FALLBACK ----------------
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '7d' }));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(400).json({ error: err.message || 'Request failed' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Crafting Hup server running on http://localhost:${PORT}`);
});
