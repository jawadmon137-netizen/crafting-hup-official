import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations } from '../i18n/translations';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('ch_lang') || 'ar');
  const [siteData, setSiteData] = useState({
    settings: {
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
      contact_email: 'jawadmon137@gmail.com'
    },
    pages: [],
    latestRelease: null,
    releases: [],
    screenshots: [],
    totalDownloads: 0
  });
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const res = await fetch('/api/site');
      if (res.ok) {
        const data = await res.json();
        setSiteData(data);
      }
    } catch (err) {
      console.error('Failed to load site data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  useEffect(() => {
    localStorage.setItem('ch_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  const getPage = (slug) => siteData.pages.find((p) => p.slug === slug);

  const t = translations[lang];

  return (
    <SiteContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        siteData,
        loading,
        refreshSite,
        getPage
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
