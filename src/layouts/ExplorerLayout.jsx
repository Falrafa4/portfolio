import { useState, Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import TitleBar from '../components/layout/TitleBar';
import Toolbar from '../components/layout/Toolbar';
import Sidebar from '../components/layout/Sidebar';
import StatusBar from '../components/layout/StatusBar';
import MobileDrawer from '../components/navigation/MobileDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import BottomNavbar from '../components/navigation/BottomNavbar';
import { AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { useLanguage } from '../hooks/useLanguage';
import projectsData from '../data/projects.json';
import { localizeProject } from '../data/localizedContent';

const ROUTE_TITLE_KEYS = {
  '/projects': 'nav.projects',
  '/certificates': 'nav.certificates',
  '/achievements': 'nav.achievements',
  '/contact': 'nav.contact',
};

function getDocumentTitle(pathname, language, t) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const siteSuffix = language === 'id' ? 'Portofolio Naufal Rafa' : "Naufal Rafa's Portfolio";

  if (normalizedPath === '/') {
    return language === 'id'
      ? "Muhammad Naufal Rafa Al As'ad | Portofolio Fullstack Web Developer"
      : "Muhammad Naufal Rafa Al As'ad | Fullstack Web Developer Portfolio";
  }

  const routeKey = ROUTE_TITLE_KEYS[normalizedPath];
  if (routeKey) {
    return `${t(routeKey)} | ${siteSuffix}`;
  }

  if (normalizedPath.startsWith('/projects/')) {
    const rawSlug = normalizedPath.slice('/projects/'.length);
    let slug = rawSlug;
    try {
      slug = decodeURIComponent(rawSlug);
    } catch {
      slug = rawSlug;
    }
    const project = projectsData.find((item) => item.slug === slug);
    const pageTitle = project ? localizeProject(project, language).title : t('project.notFound');
    return `${pageTitle} | ${siteSuffix}`;
  }

  return siteSuffix;
}

export default function ExplorerLayout() {
  const location = useLocation();
  const { language, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return localStorage.getItem('sidebar_open') === 'true';
  });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = getDocumentTitle(location.pathname, language, t);
  }, [language, location.pathname, t]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleToggleSidebar = () => {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar_open', String(next));
      return next;
    });
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden">
      {/* Background Wallpaper for Mica Effect Simulation */}
      <div 
        className="absolute inset-0 -z-20 overflow-hidden pointer-events-none select-none bg-[#f1f5f9] dark:bg-[#090d16]"
        aria-hidden="true"
      >
        {/* Ambient mesh gradient simulating Windows 11 wallpaper bloom (monochromatic navy/soft blue) */}
        <div className="absolute inset-0 bg-linear-to-tr from-[#e2e8f0] via-[#e2e8f0]/40 to-[#dbeafe] dark:from-[#0b1329] dark:via-[#0f172a] dark:to-[#1e293b] transition-colors duration-500" />
        <div className="bento-drift absolute left-[-10%] top-[-10%] h-[50%] w-[50%] rounded-full bg-[#3b82f6]/10 blur-[120px] dark:bg-[#1d4ed8]/15" />
        <div className="bento-drift absolute bottom-[-10%] right-[-10%] h-[60%] w-[60%] rounded-full bg-[#1d4ed8]/8 blur-[150px] dark:bg-[#3b82f6]/10" />
      </div>

      {/* Subtle Noise Texture Overlay */}
      <div 
        className="absolute inset-0 -z-10 pointer-events-none opacity-[0.012] dark:opacity-[0.018]" 
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
        aria-hidden="true"
      />

      {/* Explorer Window container with Mica translucent backdrop-blur */}
      <div className="flex flex-col h-full bg-background/85 dark:bg-background/90 backdrop-blur-xl text-text-main font-sans selection:bg-primary/20">
        <TitleBar onMenuClick={() => {
          setIsMobileMenuOpen(true);
          handleToggleSidebar();
        }} />
        <Toolbar isSidebarOpen={isSidebarOpen} onToggleSidebar={handleToggleSidebar} />
        
        <div className="flex flex-1 overflow-hidden relative">
          <Sidebar className={clsx("hidden", isSidebarOpen ? "md:flex" : "md:hidden")} />
          <MobileDrawer 
            isOpen={isMobileMenuOpen} 
            onClose={() => setIsMobileMenuOpen(false)} 
          />
          
          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto bg-surface/60 dark:bg-surface/40" id="main-content">
            <div className="mx-auto min-h-full max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-10 sm:pb-10">
              <Suspense fallback={<LoadingSkeleton />}>
                <Outlet />
              </Suspense>
            </div>
          </main>
        </div>
        
        <StatusBar itemCount={5} />
      </div>

      {/* Floating Bottom Taskbar Navigation (Always visible on mobile, togglable on desktop, hidden when mobile menu is open) */}
      <AnimatePresence>
        {(!isSidebarOpen || isMobile) && !isMobileMenuOpen && (
          <BottomNavbar isSidebarOpen={isSidebarOpen} />
        )}
      </AnimatePresence>
    </div>
  );
}
