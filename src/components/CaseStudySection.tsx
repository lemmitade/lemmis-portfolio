import type { ReactNode } from 'react';

interface CaseStudySectionProps {
  index: string;
  label: string;
  title: string;
  children: ReactNode;
}

export function CaseStudySection({
  index,
  label,
  title,
  children,
}: CaseStudySectionProps) {
  return (
    <section className="case-section">
      <div className="container">
        <div className="case-section__grid">
          <div className="case-section__aside">
            <span className="meta-label">
              {index} — {label}
            </span>
            <h2
              style={{
                margin: '0.5rem 0 0',
                fontSize: 'var(--text-h2)',
                fontWeight: 700,
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
              }}
            >
              {title}
            </h2>
          </div>
          <div className="case-section__body">{children}</div>
        </div>
      </div>
    </section>
  );
}
