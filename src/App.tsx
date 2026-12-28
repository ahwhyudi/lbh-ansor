import { useEffect, useState } from 'react';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { CmsProvider } from './context/CmsContext';
import { InteractionProvider } from './context/InteractionContext';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { SitemapPage } from './pages/SitemapPage';
import { TeamDetailPage } from './pages/TeamDetailPage';
import { TeamPage } from './pages/TeamPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';

function AppShell() {
  const [locationUrl, setLocationUrl] = useState<string>(
    () => `${window.location.pathname}${window.location.search}`
  );
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setLocationUrl(`${window.location.pathname}${window.location.search}`);
    };
    const handleQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const navigate = (path: string) => {
    if (path === locationUrl) return;
    window.history.pushState({}, '', path);
    setLocationUrl(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [pathname, searchString = ''] = locationUrl.split('?');
  const searchParams = new URLSearchParams(searchString);
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/');

  const renderPage = () => {
    if (cleanPath === '/') {
      return <HomePage onNavigate={navigate} />;
    }
    if (cleanPath === '/profil') {
      return <ProfilePage onNavigate={navigate} />;
    }
    if (cleanPath === '/layanan') {
      return <ServicesPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/layanan/')) {
      const slug = cleanPath.replace('/layanan/', '');
      return <ServiceDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (cleanPath === '/tim') {
      return <TeamPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/tim/')) {
      const slug = cleanPath.replace('/tim/', '');
      return <TeamDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (cleanPath === '/kegiatan') {
      return <ActivitiesPage onNavigate={navigate} />;
    }
    if (cleanPath === '/artikel') {
      return <ArticlesPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/artikel/')) {
      const slug = cleanPath.replace('/artikel/', '');
      return <ArticleDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (cleanPath === '/kontak') {
      return (
        <ContactPage
          onNavigate={navigate}
          quotaExceeded={quotaExceeded}
          preselectedCategory={searchParams.get('kategori') || undefined}
        />
      );
    }
    if (cleanPath === '/sitemap') {
      return <SitemapPage onNavigate={navigate} />;
    }
    if (isAdminRoute) {
      return <AdminDashboard onNavigate={navigate} />;
    }
    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#292929]">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {isAdminRoute ? (
        renderPage()
      ) : (
        <>
          <Navbar currentPath={cleanPath} onNavigate={navigate} />
          <main className="flex-1">{renderPage()}</main>
          <Footer onNavigate={navigate} />
          <FloatingWhatsApp />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <InteractionProvider>
        <AppShell />
      </InteractionProvider>
    </CmsProvider>
  );
}
