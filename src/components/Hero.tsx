import { useState } from 'react';
import type { ProjectCaseStudy } from '../data/portfolio';
import type { SiteSettings } from '../lib/api';

interface HeroProps {
  settings: SiteSettings;
  projects: ProjectCaseStudy[];
  onExploreWork: () => void;
  onSelectProject?: (slug: string) => void;
}

export function Hero({ settings, projects, onExploreWork, onSelectProject }: HeroProps) {
  const showcaseProjects = (projects.filter((p) => p.featured).length > 0
    ? projects.filter((p) => p.featured)
    : projects
  ).slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProject = showcaseProjects[activeIndex] || projects[0];

  const handleContactScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.querySelector('#contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="hero" aria-label="Cover">
      <div className="container">
        <div className="hero__canvas">
          <div className="hero__topbar">
            <span className="meta-label">{settings.name} — Portfolio</span>
            <span className="meta-label">{settings.location}</span>
            <span className="meta-label">Nearly 4 Years Experience</span>
          </div>

          <div className="hero__editorial">
            <div className="hero__headline-col">
              <h1 className="hero__headline">{settings.heroHeadline}</h1>
            </div>

            <div className="hero__aside-col">
              <p className="hero__statement">{settings.positioning}</p>
              <div className="hero__cta-group">
                <a
                  href="#work"
                  className="hero__cta"
                  onClick={(e) => {
                    e.preventDefault();
                    onExploreWork();
                  }}
                >
                  <span>{settings.ctaPrimaryText || 'Explore Selected Work'}</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href="#contact"
                  className="hero__cta hero__cta--secondary"
                  onClick={handleContactScroll}
                >
                  <span>{settings.ctaSecondaryText || 'Let’s Work Together'}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          {activeProject && (
            <div className="hero-showcase">
              <div className="hero-showcase__tabs" role="tablist" aria-label="Featured work preview">
                {showcaseProjects.map((proj, idx) => (
                  <button
                    key={proj.slug}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    className={`hero-tab ${idx === activeIndex ? 'is-active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className="hero-tab__num">0{idx + 1}</span>
                    <span className="hero-tab__title">{proj.title}</span>
                    <span className="hero-tab__cat">{proj.category}</span>
                  </button>
                ))}
              </div>

              <div className="hero-showcase__frame">
                <a
                  href={`/project/${activeProject.slug}`}
                  className="hero-showcase__link"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onSelectProject) {
                      onSelectProject(activeProject.slug);
                    } else {
                      onExploreWork();
                    }
                  }}
                  aria-label={`View ${activeProject.title} case study`}
                >
                  <div className="frame-16x9">
                    {activeProject.coverMedia.src && (
                      <img
                        src={activeProject.coverMedia.src}
                        alt={activeProject.coverMedia.alt}
                        className="frame-media"
                      />
                    )}
                    <span className="hero-showcase__badge">View Case Study ↗</span>
                  </div>
                </a>
              </div>
            </div>
          )}

          <div className="hero__philosophy">
            <span className="meta-label">Core Philosophy</span>
            <blockquote className="hero__quote">“{settings.philosophy}”</blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
