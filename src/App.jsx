import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import ScreenshotsPage from './pages/ScreenshotsPage';
import DownloadPage from './pages/DownloadPage';
import UpdatesPage from './pages/UpdatesPage';
import FaqPage from './pages/FaqPage';
import ContactPage from './pages/ContactPage';
import PrivacyPage from './pages/PrivacyPage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

function VisitTracker() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: location.pathname })
    }).catch(() => {});
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <VisitTracker />
        <Navbar />
        <main style={{ minHeight: '70vh' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/screenshots" element={<ScreenshotsPage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/updates" element={<UpdatesPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </SiteProvider>
  );
}
