import { useCallback, useEffect, useState } from 'react';
import { PROJECTS, SITE_META, type ProjectCaseStudy } from './data/portfolio';
import {
  mapApiProjectToCaseStudy,
  type AdminProjectRecord,
  type LogoEntry,
  type SiteSettings,
} from './lib/api';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { AdminPage } from './pages/AdminPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { HomePage } from './pages/HomePage';

const DEFAULT_SETTINGS: SiteSettings = {
  brand: SITE_META.brand,
  name: SITE_META.name,
  role: SITE_META.role,
  location: SITE_META.location,
  availability: SITE_META.availability,
  heroHeadline: SITE_META.heroHeadline,
  positioning: SITE_META.positioning,
  ctaPrimaryText: 'Explore Selected Work',
  ctaSecondaryText: 'Let’s Work Together',
  philosophy: SITE_META.philosophy,
  introductionLead: SITE_META.introductionLead,
  pillars: SITE_META.pillars,
  bio: SITE_META.about.bio,
  profileImage: '',
  experience: SITE_META.about.experience,
  services: SITE_META.about.services,
  tools: SITE_META.about.tools,
  contactHeadline: SITE_META.contact.headline,
  email: SITE_META.contact.email,
  phone: SITE_META.contact.phone,
  socials: SITE_META.contact.socials,
  cvUrl: '/Lemmi-Brand-Portfolio.pdf',
  footerNote: '© 2026 Lemmi Tadesse — Brand Designer.',
  seoTitle: 'LEMMI. — Brand Designer & Creative Strategist',
  seoDescription: SITE_META.positioning,
};

function getRouteFromLocation(): {
  mode: 'home' | 'project' | 'admin' | 'admin-logofolio';
  slug: string | null;
} {
  const path = window.location.pathname;
  if (path === '/admin/logofolio') {
    return { mode: 'admin-logofolio', slug: null };
  }
  if (path === '/admin') {
    return { mode: 'admin', slug: null };
  }
  if (path.startsWith('/project/')) {
    return { mode: 'project', slug: path.replace('/project/', '').trim() || null };
  }
  const hash = window.location.hash;
  if (hash.startsWith('#project/')) {
    return { mode: 'project', slug: hash.replace('#project/', '').trim() || null };
  }
  return { mode: 'home', slug: null };
}

export function App() {
  const [route, setRoute] = useState(getRouteFromLocation);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [projects, setProjects] = useState<ProjectCaseStudy[]>(PROJECTS);
  const [logos, setLogos] = useState<LogoEntry[]>([]);

  const loadPublicPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/public/portfolio');
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings?: Partial<SiteSettings>;
        projects?: AdminProjectRecord[];
        logos?: LogoEntry[];
      };
      if (data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
        if (data.settings.seoTitle) {
          document.title = data.settings.seoTitle;
        }
      }
      if (Array.isArray(data.projects)) {
        setProjects(data.projects.map(mapApiProjectToCaseStudy));
      }
      if (Array.isArray(data.logos)) {
        setLogos(data.logos);
      }
    } catch {
      // Graceful fallback to static data if API is offline
    }
  }, []);

  useEffect(() => {
    loadPublicPortfolio();
  }, [loadPublicPortfolio]);

  useEffect(() => {
    const syncRoute = () => setRoute(getRouteFromLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateHome = () => {
    window.history.pushState({}, '', '/');
    setRoute({ mode: 'home', slug: null });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToProject = (slug: string) => {
    window.history.pushState({}, '', `/project/${slug}`);
    setRoute({ mode: 'project', slug });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route.mode === 'admin' || route.mode === 'admin-logofolio') {
    return (
      <AdminPage
        initialTab={route.mode === 'admin-logofolio' ? 'logofolio' : 'overview'}
        onNavigatePublic={navigateHome}
        onDataChanged={loadPublicPortfolio}
      />
    );
  }

  const activeIndex =
    route.mode === 'project' && route.slug
      ? projects.findIndex((p) => p.slug === route.slug)
      : -1;
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;
  const prevProject = activeIndex > 0 ? projects[activeIndex - 1] : undefined;
  const nextProject =
    activeIndex >= 0 && activeIndex < projects.length - 1
      ? projects[activeIndex + 1]
      : undefined;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader settings={settings} onNavigateHome={navigateHome} />
      <main id="main-content">
        {activeProject ? (
          <CaseStudyPage
            project={activeProject}
            prevProject={prevProject}
            nextProject={nextProject}
            onBack={navigateHome}
            onSelectProject={navigateToProject}
          />
        ) : (
          <HomePage
            settings={settings}
            projects={projects}
            logos={logos}
            onSelectProject={navigateToProject}
          />
        )}
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}

export default App;
