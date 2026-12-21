import { useEffect, useState } from 'react';
import type { PublicSiteData, RoutePath } from './types/site.ts';
import { createInitialSiteData } from './lib/defaults.ts';
import { api } from './lib/api.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { WhatsAppWidget } from './components/WhatsAppWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import {
  AboutPage,
  ClientsPage,
  DocumentsPage,
  EmployeesPage,
  ProprietorPage,
} from './pages/AboutPages.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/services',
  '/projects',
  '/companies',
  '/employees',
  '/proprietor',
  '/documents',
  '/contact',
  '/admin',
];

function parsePath(): { route: RoutePath; projectSlug: string | null } {
  const path = window.location.pathname;
  if (path.startsWith('/projects/')) {
    return { route: '/projects', projectSlug: decodeURIComponent(path.replace('/projects/', '')) };
  }
  const match = VALID_ROUTES.find((r) => r === path);
  return { route: match || '/', projectSlug: null };
}

export default function App() {
  const [site, setSite] = useState<PublicSiteData>(() => createInitialSiteData());
  const [navState, setNavState] = useState<{ route: RoutePath; projectSlug: string | null }>(() =>
    parsePath()
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    api
      .getPublicSite()
      .then((data) => setSite(data))
      .catch(() => {
        // Initial defaults remain visible if API is still warming up
      });
  }, []);

  useEffect(() => {
    const onPopState = () => setNavState(parsePath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Apply customizable theme colors & SEO metadata live
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-navy', site.company.theme.navy);
    root.style.setProperty('--brand-black', site.company.theme.black);
    root.style.setProperty('--brand-orange', site.company.theme.orange);
    root.style.setProperty('--brand-surface', site.company.theme.surface);
    document.title = site.company.seoTitle || site.company.name;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', site.company.seoDescription || site.company.tagline);
  }, [site.company]);

  const navigate = (route: RoutePath) => {
    window.history.pushState({}, '', route);
    setNavState({ route, projectSlug: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProject = (slug: string) => {
    window.history.pushState({}, '', `/projects/${encodeURIComponent(slug)}`);
    setNavState({ route: '/projects', projectSlug: slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--brand-surface)] text-slate-900">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar company={site.company} currentPath={navState.route} onNavigate={navigate} />

      <div className="flex-1">
        {navState.route === '/' && (
          <HomePage site={site} onNavigate={navigate} onOpenProject={openProject} />
        )}
        {navState.route === '/about' && <AboutPage site={site} onNavigate={navigate} />}
        {navState.route === '/services' && (
          <ServicesPage site={site} onNavigate={navigate} onOpenProject={openProject} />
        )}
        {navState.route === '/projects' && (
          <ProjectsPage
            site={site}
            selectedSlug={navState.projectSlug}
            onSelectProject={(slug) => (slug ? openProject(slug) : navigate('/projects'))}
            onNavigate={navigate}
          />
        )}
        {navState.route === '/companies' && (
          <ClientsPage site={site} onNavigate={navigate} onOpenProject={openProject} />
        )}
        {navState.route === '/employees' && <EmployeesPage site={site} onNavigate={navigate} />}
        {navState.route === '/proprietor' && <ProprietorPage site={site} onNavigate={navigate} />}
        {navState.route === '/documents' && <DocumentsPage site={site} onNavigate={navigate} />}
        {navState.route === '/contact' && <ContactPage site={site} />}
        {navState.route === '/admin' && <AdminPage onSiteUpdated={setSite} />}
      </div>

      {navState.route !== '/admin' && (
        <>
          <Footer company={site.company} onNavigate={navigate} />
          <WhatsAppWidget
            numbers={site.company.whatsappNumbers}
            companyName={site.company.name}
          />
        </>
      )}
    </div>
  );
}
