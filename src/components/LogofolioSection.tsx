import { useRef, useState } from 'react';
import type { LogoEntry } from '../lib/api';

interface LogofolioSectionProps {
  logos: LogoEntry[];
  onSelectProject: (slug: string) => void;
}

const ALL_CATEGORIES = [
  'Wordmarks',
  'Symbol marks',
  'Monograms',
  'Emblems',
  'Combination marks',
] as const;

export function LogofolioSection({ logos, onSelectProject }: LogofolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedLogo, setSelectedLogo] = useState<LogoEntry | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (!logos || logos.length === 0) return null;

  const availableCategories = ALL_CATEGORIES.filter((cat) =>
    logos.some((l) => l.category === cat)
  );

  const filteredLogos =
    activeCategory === 'All'
      ? logos
      : logos.filter((l) => l.category === activeCategory);

  // Duplicate items for seamless marquee loop when >= 3 items
  const marqueeItems =
    filteredLogos.length >= 3 ? [...filteredLogos, ...filteredLogos] : filteredLogos;

  const scrollManual = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section id="logofolio" className="section logofolio-section" aria-label="Logofolio">
      <div className="container">
        <div className="logofolio-header">
          <div>
            <span className="meta-label">03 / Logofolio</span>
            <h2 className="logofolio-title">LOGOFOLIO</h2>
            <p className="logofolio-subtitle">
              Selected marks, identities &amp; symbols designed by Lemmi.
            </p>
          </div>

          <div className="logofolio-controls">
            <button
              type="button"
              className="logofolio-nav-btn"
              onClick={() => scrollManual(-1)}
              aria-label="Scroll logos left"
            >
              ←
            </button>
            <button
              type="button"
              className="logofolio-nav-btn"
              onClick={() => scrollManual(1)}
              aria-label="Scroll logos right"
            >
              →
            </button>
          </div>
        </div>

        {/* Dynamic Category Filters */}
        <div className="filter-bar" role="tablist" aria-label="Filter logos by category">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'All'}
            className={`filter-pill ${activeCategory === 'All' ? 'is-active' : ''}`}
            onClick={() => setActiveCategory('All')}
          >
            <span>All logos</span>
            <span className="filter-pill__count">{logos.length}</span>
          </button>
          {availableCategories.map((cat) => {
            const count = logos.filter((l) => l.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`filter-pill ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                <span>{cat}</span>
                <span className="filter-pill__count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Continuous Horizontal Logo Slideshow */}
      <div
        className="logofolio-marquee-wrap"
        ref={trackRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={`logofolio-marquee-track ${isPaused ? 'is-paused' : ''} ${
            filteredLogos.length < 3 ? 'is-static' : ''
          }`}
        >
          {marqueeItems.map((logo, idx) => (
            <button
              key={`${logo.slug}-${idx}`}
              type="button"
              className={`logo-exhibit-card logo-exhibit-card--${logo.backgroundPref}`}
              onClick={() => setSelectedLogo(logo)}
              aria-label={`Inspect ${logo.brandName} logo`}
            >
              <div className="logo-exhibit-card__top">
                <span className="logo-exhibit-card__cat">{logo.category}</span>
                {logo.year && <span className="logo-exhibit-card__year">{logo.year}</span>}
              </div>
              <div className="logo-exhibit-card__stage">
                <img
                  src={logo.imageUrl}
                  alt={logo.brandName}
                  loading="lazy"
                  className="logo-exhibit-card__img"
                />
              </div>
              <div className="logo-exhibit-card__bottom">
                <span className="logo-exhibit-card__name">{logo.brandName}</span>
                {logo.industry && (
                  <span className="logo-exhibit-card__ind">{logo.industry}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Individual Logo Detail Modal */}
      {selectedLogo && (
        <div
          className="logo-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedLogo.brandName} logo details`}
          onClick={() => setSelectedLogo(null)}
        >
          <div className="logo-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="logo-modal__close"
              onClick={() => setSelectedLogo(null)}
              aria-label="Close logo detail"
            >
              ✕
            </button>

            <div className={`logo-modal__stage logo-exhibit-card--${selectedLogo.backgroundPref}`}>
              <img
                src={selectedLogo.imageUrl}
                alt={selectedLogo.brandName}
                className="logo-modal__img"
              />
            </div>

            <div className="logo-modal__info">
              <span className="meta-label">
                {selectedLogo.category}
                {selectedLogo.year ? ` · ${selectedLogo.year}` : ''}
              </span>
              <h3 className="logo-modal__title">{selectedLogo.brandName}</h3>
              {selectedLogo.industry && (
                <p className="logo-modal__industry">Industry: {selectedLogo.industry}</p>
              )}
              {selectedLogo.description && (
                <p className="logo-modal__desc">{selectedLogo.description}</p>
              )}

              {selectedLogo.relatedProjectSlug && (
                <button
                  type="button"
                  className="hero__cta"
                  onClick={() => {
                    const slug = selectedLogo.relatedProjectSlug;
                    setSelectedLogo(null);
                    onSelectProject(slug);
                  }}
                >
                  <span>View Brand Identity Case Study</span>
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
