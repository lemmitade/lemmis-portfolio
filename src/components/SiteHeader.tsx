import type { SiteSettings } from '../lib/api';

interface SiteHeaderProps {
  settings: SiteSettings;
  onNavigateHome: () => void;
}

export function SiteHeader({ settings, onNavigateHome }: SiteHeaderProps) {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    onNavigateHome();
    requestAnimationFrame(() => {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a
          href="#top"
          className="site-wordmark"
          onClick={(e) => handleAnchor(e, '#top')}
          aria-label={`${settings.brand} — Brand Designer`}
        >
          <span>{settings.brand}</span>
          <span className="site-wordmark__sub">/ Brand Designer</span>
        </a>

        <nav className="site-nav" aria-label="Primary navigation">
          <a href="#work" className="site-nav__link" onClick={(e) => handleAnchor(e, '#work')}>
            Work
          </a>
          <a
            href="#logofolio"
            className="site-nav__link"
            onClick={(e) => handleAnchor(e, '#logofolio')}
          >
            Logofolio
          </a>
          <a href="#services" className="site-nav__link" onClick={(e) => handleAnchor(e, '#services')}>
            Services
          </a>
          <a href="#about" className="site-nav__link" onClick={(e) => handleAnchor(e, '#about')}>
            About
          </a>
          <a href="#contact" className="site-nav__link" onClick={(e) => handleAnchor(e, '#contact')}>
            Contact
          </a>
        </nav>

        <div className="site-header__actions">
          <span className="availability-pill" title="Availability status">
            <span className="availability-dot" aria-hidden="true" />
            <span>{settings.availability}</span>
          </span>
          <a href="#contact" className="header-cta" onClick={(e) => handleAnchor(e, '#contact')}>
            Let’s Talk
          </a>
        </div>
      </div>
    </header>
  );
}
