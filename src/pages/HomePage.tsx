import { DISCIPLINE_ARCHIVES, type ProjectCaseStudy } from '../data/portfolio';
import type { LogoEntry, SiteSettings } from '../lib/api';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import { Hero } from '../components/Hero';
import { LogofolioSection } from '../components/LogofolioSection';
import { ProjectGrid } from '../components/ProjectGrid';
import { SectionHeading } from '../components/SectionHeading';

interface HomePageProps {
  settings: SiteSettings;
  projects: ProjectCaseStudy[];
  logos: LogoEntry[];
  onSelectProject: (slug: string) => void;
}

const SERVICES_LIST = [
  {
    num: '01',
    title: 'Brand Identity & Visual Systems',
    desc: 'Logo design, monograms, color architecture, typography systems, and comprehensive brand guidelines built for consistency.',
  },
  {
    num: '02',
    title: 'Art Direction & Visual Storytelling',
    desc: 'Studio product & lifestyle photography direction, visual narratives, and editorial layouts that communicate with clarity.',
  },
  {
    num: '03',
    title: 'Campaign Design & Digital Content',
    desc: 'Social media systems, product launches, seasonal campaigns, and bilingual (Amharic & English) marketing collateral.',
  },
  {
    num: '04',
    title: 'Packaging, Editorial & Event Branding',
    desc: 'Retail packaging dielines, company profiles, corporate magazines, notebooks, and large-format spatial/event signage.',
  },
];

export function HomePage({ settings, projects, logos, onSelectProject }: HomePageProps) {
  const scrollToWork = () => {
    const el = document.querySelector('#work');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <Hero
        settings={settings}
        projects={projects}
        onExploreWork={scrollToWork}
        onSelectProject={onSelectProject}
      />

      <section className="section" aria-label="Introduction">
        <div className="container">
          <SectionHeading
            index="01"
            label="Introduction"
            title="Strategic Brand Thinking, Built Visually"
          />
          <div className="intro-grid">
            <p className="intro-grid__lead">{settings.introductionLead}</p>
            <div className="intro-grid__details">
              {(settings.pillars || []).map((pillar) => (
                <div key={pillar.title}>
                  <h3 className="intro-pillar__title">{pillar.title}</h3>
                  <p className="intro-pillar__desc">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="section" aria-label="Selected Work">
        <div className="container">
          <SectionHeading
            index="02"
            label="Selected Work"
            title="Brand Identity &amp; Campaign Case Studies"
            subtitle="Verified projects across brand identity, packaging, editorial print, event branding, and social campaigns—filter by discipline or open any case study."
          />
          <ProjectGrid projects={projects} onSelectProject={onSelectProject} />
        </div>
      </section>

      <LogofolioSection logos={logos} onSelectProject={onSelectProject} />

      <section id="services" className="section" aria-label="Services">
        <div className="container">
          <SectionHeading
            index="04"
            label="Services"
            title="Capabilities &amp; Creative Execution"
            subtitle="Nearly four years of experience across brand identity design, visual systems, art direction, marketing campaigns, digital content, and creative strategy."
          />
          <div className="services-grid">
            {SERVICES_LIST.map((srv) => (
              <article key={srv.num} className="service-card">
                <span className="meta-label">{srv.num}</span>
                <h3 className="service-card__title">{srv.title}</h3>
                <p className="service-card__desc">{srv.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-label="Additional Design Work">
        <div className="container">
          <SectionHeading
            index="04B"
            label="Archive &amp; Disciplines"
            title="Portfolio Archive by Discipline"
            subtitle="Organized across all 7 workspace folders: branding, logo folio, packaging, editorial, social media, event branding, and photography."
          />
          <div className="discipline-grid">
            {DISCIPLINE_ARCHIVES.map((item) => (
              <article key={item.id} className="discipline-card">
                <div>
                  <span className="meta-label">Folder: {item.folder}</span>
                  <h3 className="discipline-card__title">{item.title}</h3>
                  <p className="discipline-card__desc">{item.description}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {item.items.map((tag) => (
                    <span key={tag} className="draft-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AboutSection settings={settings} />
      <ContactSection settings={settings} />
    </>
  );
}
