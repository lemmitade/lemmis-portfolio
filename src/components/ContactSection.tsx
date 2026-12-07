import type { SiteSettings } from '../lib/api';
import { SectionHeading } from './SectionHeading';

interface ContactSectionProps {
  settings: SiteSettings;
}

export function ContactSection({ settings }: ContactSectionProps) {
  return (
    <section id="contact" className="section" aria-label="Contact">
      <div className="container">
        <SectionHeading index="06" label="Contact" title="Inquiries &amp; Collaborations" />
        <div className="contact-grid">
          <div className="contact-grid__cta">
            <h3 className="contact-grid__headline">{settings.contactHeadline}</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              Based in {settings.location}. Reach out directly by email or phone for brand
              identity, print, and creative direction inquiries.
            </p>
            {settings.cvUrl && (
              <div style={{ marginTop: '1.25rem' }}>
                <a
                  href={settings.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hero__cta hero__cta--secondary"
                >
                  <span>Download Portfolio / CV PDF</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </div>

          <div className="contact-grid__details">
            <div>
              <span className="meta-label" style={{ display: 'block', marginBottom: '0.25rem' }}>
                Direct Email
              </span>
              <a
                href={`mailto:${settings.email}`}
                style={{ fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
              >
                {settings.email}
              </a>
            </div>

            <div>
              <span className="meta-label" style={{ display: 'block', marginBottom: '0.25rem' }}>
                Phone
              </span>
              <a href={`tel:${settings.phone}`} style={{ fontWeight: 600 }}>
                {settings.phone}
              </a>
            </div>

            <div>
              <span className="meta-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
                Social &amp; Portfolio Links
              </span>
              <ul className="info-list" style={{ marginTop: 0 }}>
                {(settings.socials || []).map((item) => (
                  <li
                    key={item.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <span>{item.label}</span>
                    {item.value.startsWith('http') || item.value.startsWith('/') ? (
                      <a
                        href={item.value}
                        target="_blank"
                        rel="noreferrer"
                        style={{ textDecoration: 'underline' }}
                      >
                        Open ↗
                      </a>
                    ) : (
                      <span style={{ color: 'var(--ink-muted)' }}>{item.value}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
