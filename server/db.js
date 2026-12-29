import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'crafting_hup.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pages (
    slug TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 1,
    title_en TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    content_en TEXT NOT NULL,
    content_ar TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS releases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version TEXT NOT NULL,
    apk_url TEXT NOT NULL,
    is_local_file INTEGER NOT NULL DEFAULT 0,
    file_name TEXT,
    file_size TEXT,
    release_notes_en TEXT,
    release_notes_ar TEXT,
    is_latest INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS screenshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_en TEXT,
    title_ar TEXT,
    caption_en TEXT,
    caption_ar TEXT,
    image_url TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'app',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    path TEXT,
    release_id INTEGER,
    user_agent TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

const defaultSettings = {
  app_name: 'Crafting Hup',
  logo_url: '/assets/logo.png',
  hero_title_en: 'Next-Level Minecraft Bedrock Mods & Addons',
  hero_title_ar: 'عالم متكامل من مودات وإضافات Minecraft Bedrock',
  hero_subtitle_en: 'Official Android Marketplace App',
  hero_subtitle_ar: 'التطبيق الرسمي لمتجر مودات ماين كرافت بيدروك',
  hero_description_en:
    'Discover, preview, and install verified Minecraft Bedrock mods, addons, shaders, maps, and texture packs in one fast, clean, and safe Android app.',
  hero_description_ar:
    'اكتشف واستعرض وثبّت أفضل مودات وإضافات ماين كرافت بيدروك والشادرز والخرائط وحزم الموارد من تطبيق أندرويد واحد سريع وآمن.',
  developer_name: 'Jawad',
  contact_email: 'jawadmon137@gmail.com',
  discord_url: '',
  telegram_url: '',
  youtube_url: '',
  tiktok_url: '',
  instagram_url: '',
  copyright_en: '© 2026 Crafting Hup. All rights reserved.',
  copyright_ar: '© 2026 Crafting Hup. جميع الحقوق محفوظة.'
};

const insertSetting = db.prepare(
  'INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)'
);
for (const [k, v] of Object.entries(defaultSettings)) {
  insertSetting.run(k, v);
}

const now = new Date().toISOString();
const defaultPages = [
  {
    slug: 'about',
    title_en: 'About Crafting Hup',
    title_ar: 'حول Crafting Hup',
    content_en:
      'Crafting Hup is a dedicated Minecraft Bedrock Edition marketplace built for Android players who want reliable, one-tap access to mods, behavior packs, resource packs, worlds, and shaders without broken links or clutter.',
    content_ar:
      'Crafting Hup هو متجر متخصص لإصدار Minecraft Bedrock على نظام أندرويد، صُمّم ليمنح اللاعبين وصولاً سهلاً وموثوقاً بضغطة زر إلى المودات والإضافات والعوالم والشادرز بدون روابط مزعجة أو تعقيد.'
  },
  {
    slug: 'features',
    title_en: 'App Features',
    title_ar: 'مميزات التطبيق',
    content_en:
      'Built for speed, compatibility, and safety across Minecraft Bedrock versions.',
    content_ar:
      'مصمم للسرعة والتوافق والأمان مع مختلف إصدارات Minecraft Bedrock.'
  },
  {
    slug: 'faq',
    title_en: 'Frequently Asked Questions',
    title_ar: 'الأسئلة الشائعة',
    content_en:
      'Find answers about installing Crafting Hup APK, importing addons into Minecraft Bedrock, and staying updated.',
    content_ar:
      'إجابات حول تثبيت ملف APK الخاص بـ Crafting Hup، واستيراد الإضافات داخل ماين كرافت بيدروك، ومتابعة التحديثات.'
  },
  {
    slug: 'privacy',
    title_en: 'Privacy Policy',
    title_ar: 'سياسة الخصوصية',
    content_en:
      'Crafting Hup respects your privacy. We only collect minimal anonymous visit and download counts to improve service stability. Contact messages submitted through the form are used solely to respond to your inquiries. We never sell or share user data with third parties.',
    content_ar:
      'يحترم تطبيق وموقع Crafting Hup خصوصيتك. نقوم فقط بتسجيل إحصائيات عامة غير شخصية للزيارات والتحميلات بهدف تحسين الخدمة. تُستخدم رسائل التواصل للرد على استفساراتكم فقط، ولا نقوم ببيع أو مشاركة أي بيانات مع أطراف ثالثة.'
  },
  {
    slug: 'contact',
    title_en: 'Contact & Support',
    title_ar: 'التواصل والدعم',
    content_en:
      'Have a question, bug report, or mod submission inquiry? Reach out directly to the Crafting Hup team.',
    content_ar:
      'هل لديك سؤال أو بلاغ عن مشكلة أو استفسار حول إضافة مود؟ تواصل معنا مباشرة.'
  }
];

const insertPage = db.prepare(`
  INSERT OR IGNORE INTO pages (slug, enabled, title_en, title_ar, content_en, content_ar, updated_at)
  VALUES (?, 1, ?, ?, ?, ?, ?)
`);
for (const p of defaultPages) {
  insertPage.run(p.slug, p.title_en, p.title_ar, p.content_en, p.content_ar, now);
}

// Seed primary admin
const insertAdmin = db.prepare(`
  INSERT OR IGNORE INTO admins (email, password_hash, role, created_at)
  VALUES (?, NULL, 'owner', ?)
`);
insertAdmin.run('jawadmon137@gmail.com', now);

export const PRIMARY_ADMIN_EMAIL = 'jawadmon137@gmail.com';
