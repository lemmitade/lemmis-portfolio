import { useCallback, useEffect, useState } from 'react';
import { PROJECTS, SITE_META } from './data/portfolio';
import {
  mapApiProjectToCaseStudy,
  type AdminProjectRecord,
  type DynamicProjectCaseStudy,
  type LogoEntry,
  type SiteSettings,
  type WorkCategory,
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
  mode: 'home' | 'category' | 'project' | 'admin' | 'admin-logofolio';
  slug: string | null;
} {
  const path = window.location.pathname;
  if (path === '/admin/logofolio') {
    return { mode: 'admin-logofolio', slug: null };
  }
  if (path.startsWith('/admin')) {
    return { mode: 'admin', slug: null };
  }
  if (path.startsWith('/work/')) {
    return { mode: 'category', slug: path.replace('/work/', '').trim() || 'all-work' };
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
  const [categories, setCategories] = useState<WorkCategory[]>([]);
  const [projects, setProjects] = useState<DynamicProjectCaseStudy[]>(PROJECTS);
  const [logos, setLogos] = useState<LogoEntry[]>([]);

  const loadPublicPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/public/portfolio');
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings?: Partial<SiteSettings>;
        categories?: WorkCategory[];
        projects?: AdminProjectRecord[];
        logos?: LogoEntry[];
      };
      if (data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.projects)) {
        setProjects(data.projects.map(mapApiProjectToCaseStudy));
      }
      if (Array.isArray(data.logos)) {
        setLogos(data.logos);
      }
    } catch {
      // Graceful fallback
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

  // Scroll to #work if landing directly on /work/:slug
  useEffect(() => {
    if (route.mode === 'category') {
      requestAnimationFrame(() => {
        document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }, [route.mode, route.slug]);

  // Dynamic SEO title & description
  useEffect(() => {
    if (route.mode === 'category' && route.slug) {
      const cat = categories.find((c) => c.slug === route.slug);
      if (cat?.seoTitle) {
        document.title = cat.seoTitle;
        return;
      }
    }
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
  }, [route.mode, route.slug, categories, settings.seoTitle]);

  const navigateHome = () => {
    window.history.pushState({}, '', '/');
    setRoute({ mode: 'home', slug: null });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToCategory = (slug: string) => {
    const targetUrl = slug === 'all-work' ? '/' : `/work/${slug}`;
    window.history.pushState({}, '', targetUrl);
    setRoute({ mode: 'category', slug });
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

  const activeCategorySlug =
    route.mode === 'category' && route.slug ? route.slug : 'all-work';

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
            categories={categories}
            activeCategorySlug={activeCategorySlug}
            projects={projects}
            logos={logos}
            onSelectCategory={navigateToCategory}
            onSelectProject={navigateToProject}
          />
        )}
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}

export default App;
