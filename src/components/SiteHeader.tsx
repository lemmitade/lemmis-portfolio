import type { SiteSettings } from '../lib/api';

interface SiteHeaderProps {
  settings: SiteSettings;
  onNavigateHome: () => void;
}

const DEFAULT_NAV = [
  { label: 'Work', target: '#work' },
  { label: 'Logofolio', target: '#logofolio' },
  { label: 'Services', target: '#services' },
  { label: 'About', target: '#about' },
  { label: 'Contact', target: '#contact' },
];

export function SiteHeader({ settings, onNavigateHome }: SiteHeaderProps) {
  const navItems =
    settings.navigationItems && settings.navigationItems.length > 0
      ? settings.navigationItems
      : DEFAULT_NAV;

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (target.startsWith('#')) {
      e.preventDefault();
      onNavigateHome();
      requestAnimationFrame(() => {
        const el = document.querySelector(target);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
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
          {navItems.map((item) => (
            <a
              key={`${item.label}-${item.target}`}
              href={item.target}
              className="site-nav__link"
              onClick={(e) => handleAnchor(e, item.target)}
            >
              {item.label}
            </a>
          ))}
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
