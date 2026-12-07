import type { SiteSettings } from '../lib/api';
import { SectionHeading } from './SectionHeading';

interface AboutSectionProps {
  settings: SiteSettings;
}

export function AboutSection({ settings }: AboutSectionProps) {
  return (
    <section id="about" className="section" aria-label="About">
      <div className="container">
        <SectionHeading
          index="05"
          label="About"
          title="Practice, Experience &amp; Capabilities"
        />
        <div className="about-grid">
          <div className="about-grid__bio">
            {settings.profileImage && (
              <div style={{ marginBottom: '1.5rem', maxWidth: '280px' }}>
                <img
                  src={settings.profileImage}
                  alt={settings.name}
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 5',
                    objectFit: 'cover',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>
            )}
            {(settings.bio || []).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            <div style={{ marginTop: '2.5rem' }}>
              <span className="meta-label">Experience (Nearly 4 Years)</span>
              <ul className="info-list">
                {(settings.experience || []).map((exp) => (
                  <li
                    key={`${exp.company}-${exp.period}`}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.5rem 1rem',
                    }}
                  >
                    <span>
                      <strong>{exp.company}</strong> — {exp.role}
                      {exp.mode ? ` (${exp.mode})` : ''}
                    </span>
                    <span className="meta-label">{exp.period}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="about-grid__lists">
            <div>
              <span className="meta-label">Services &amp; Focus</span>
              <ul className="info-list">
                {(settings.services || []).map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="meta-label">Tools &amp; Craft</span>
              <ul className="info-list">
                {(settings.tools || []).map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
