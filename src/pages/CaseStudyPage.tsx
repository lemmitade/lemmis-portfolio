import type { CSSProperties } from 'react';
import type { ProjectCaseStudy } from '../data/portfolio';
import { CaseStudyHeader } from '../components/CaseStudyHeader';
import { CaseStudySection } from '../components/CaseStudySection';
import { ImageGallery } from '../components/ImageGallery';
import { MediaFrame } from '../components/MediaFrame';
import { ProjectNavigation } from '../components/ProjectNavigation';

interface CaseStudyPageProps {
  project: ProjectCaseStudy;
  prevProject?: ProjectCaseStudy;
  nextProject?: ProjectCaseStudy;
  onBack: () => void;
  onSelectProject: (slug: string) => void;
}

export function CaseStudyPage({
  project,
  prevProject,
  nextProject,
  onBack,
  onSelectProject,
}: CaseStudyPageProps) {
  const accentStyle = {
    '--accent': project.accentColor,
  } as CSSProperties;

  return (
    <article style={accentStyle}>
      <CaseStudyHeader project={project} onBack={onBack} />

      {project.background && (
        <CaseStudySection index="A" label="Brand Background" title="Context &amp; Identity">
          <p className="case-section__text">{project.background}</p>
        </CaseStudySection>
      )}

      <CaseStudySection index="B" label="The Challenge" title="Challenge &amp; Objectives">
        <p className="case-section__text">{project.challenge}</p>
      </CaseStudySection>

      {project.strategy && (
        <CaseStudySection index="C" label="Creative Strategy" title="Strategic Approach">
          <p className="case-section__text">{project.strategy}</p>
        </CaseStudySection>
      )}

      <CaseStudySection index="D" label="The Concept" title="Concept &amp; Visual Direction">
        <p className="case-section__text">{project.concept}</p>
      </CaseStudySection>

      <CaseStudySection
        index="E"
        label="Identity System"
        title="Marks, Palette &amp; Typography"
      >
        <div className="identity-grid">
          <MediaFrame media={project.identitySystem.primaryLogo} />
          <MediaFrame media={project.identitySystem.secondaryLogo} />
        </div>

        <p className="case-section__text" style={{ fontSize: 'var(--text-small)' }}>
          <strong>Clear-space &amp; usage rules:</strong>{' '}
          {project.identitySystem.clearSpaceNote}
        </p>

        <div style={{ marginBottom: '2.5rem' }}>
          <span className="meta-label">Color Palette</span>
          <div className="swatch-row">
            {project.identitySystem.colors.map((swatch) => (
              <div key={swatch.name} className="swatch-card">
                <div
                  className="swatch-card__color"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="swatch-card__info">
                  <span className="swatch-card__name">{swatch.name}</span>
                  <span className="swatch-card__hex">{swatch.hex}</span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      color: 'var(--ink-secondary)',
                      marginTop: '0.2rem',
                    }}
                  >
                    {swatch.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '2.5rem' }}>
          <span className="meta-label">Typography System</span>
          <ul className="info-list">
            {project.identitySystem.typography.map((type) => (
              <li
                key={type.role}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '0.5rem 1.5rem',
                }}
              >
                <span>
                  <strong>{type.role}:</strong> {type.family}
                </span>
                <span style={{ color: 'var(--ink-secondary)' }}>{type.notes}</span>
              </li>
            ))}
          </ul>
        </div>

        <MediaFrame media={project.identitySystem.graphicElements} />
      </CaseStudySection>

      <CaseStudySection
        index="E"
        label="Applications"
        title="Brand Touchpoints &amp; Mockups"
      >
        <p className="case-section__text" style={{ fontSize: 'var(--text-small)' }}>
          Presentation mockups are labeled separately from actual client deliverables so
          work remains transparent and accurate.
        </p>
        <ImageGallery items={project.applications} />
      </CaseStudySection>

      <CaseStudySection
        index="F"
        label="Closing Gallery"
        title="Final Visuals &amp; Asset Checklist"
      >
        <ImageGallery items={project.closingGallery} fullFirst />

        {project.missingAssets.length > 0 && (
          <div
            style={{
              marginTop: '2.5rem',
              padding: '1.5rem',
              border: '1px solid var(--border-hairline)',
              background: 'var(--bg-elevated)',
            }}
          >
            <span className="meta-label">Missing Assets / Pending Owner Input</span>
            <ul className="info-list">
              {project.missingAssets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </CaseStudySection>

      <ProjectNavigation
        prevProject={prevProject}
        nextProject={nextProject}
        onSelect={onSelectProject}
      />
    </article>
  );
}
