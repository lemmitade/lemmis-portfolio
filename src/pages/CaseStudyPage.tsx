import type { CSSProperties } from 'react';
import type { ContentBlock, DynamicProjectCaseStudy } from '../lib/api';
import { CaseStudyHeader } from '../components/CaseStudyHeader';
import { CaseStudySection } from '../components/CaseStudySection';
import { ImageGallery } from '../components/ImageGallery';
import { MediaFrame } from '../components/MediaFrame';
import { ProjectNavigation } from '../components/ProjectNavigation';

interface CaseStudyPageProps {
  project: DynamicProjectCaseStudy;
  prevProject?: DynamicProjectCaseStudy;
  nextProject?: DynamicProjectCaseStudy;
  onBack: () => void;
  onSelectProject: (slug: string) => void;
}

const BLOCK_LABELS: Record<string, string> = {
  'hero-media': 'Hero Presentation',
  'project-introduction': 'Project Introduction',
  challenge: 'The Challenge',
  'creative-strategy': 'Creative Strategy',
  'concept-development': 'Concept Development',
  'logo-presentation': 'Logo Presentation',
  typography: 'Typography System',
  'color-palette': 'Color Palette',
  'brand-applications': 'Brand Applications',
  'packaging-mockups': 'Packaging Mockups',
  'campaign-visuals': 'Campaign Visuals',
  'editorial-layouts': 'Editorial Layouts',
  'image-gallery': 'Gallery',
  'video-embed': 'Motion & Video',
  'text-image': 'Narrative & Visual',
  'full-width-visual': 'Full Presentation',
  'results-outcomes': 'Outcomes & Impact',
};

function renderDynamicBlock(block: ContentBlock, idx: number) {
  const indexLabel = String(idx + 1).padStart(2, '0');
  const kicker = block.subtitle || BLOCK_LABELS[block.type] || 'Section';

  if (block.type === 'color-palette' && Array.isArray(block.meta)) {
    const swatches = block.meta as Array<{ name: string; hex: string; role: string }>;
    return (
      <CaseStudySection key={block.id} index={indexLabel} label={kicker} title={block.title}>
        {block.body && <p className="case-section__text">{block.body}</p>}
        <div className="swatch-row">
          {swatches.map((swatch) => (
            <div key={swatch.name} className="swatch-card">
              <div className="swatch-card__color" style={{ backgroundColor: swatch.hex }} />
              <div className="swatch-card__info">
                <span className="swatch-card__name">{swatch.name}</span>
                <span className="swatch-card__hex">{swatch.hex}</span>
                <span className="swatch-card__role">{swatch.role}</span>
              </div>
            </div>
          ))}
        </div>
      </CaseStudySection>
    );
  }

  if (block.type === 'typography' && Array.isArray(block.meta)) {
    const specs = block.meta as Array<{ role: string; family: string; notes: string }>;
    return (
      <CaseStudySection key={block.id} index={indexLabel} label={kicker} title={block.title}>
        {block.body && <p className="case-section__text">{block.body}</p>}
        <ul className="info-list">
          {specs.map((type) => (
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
      </CaseStudySection>
    );
  }

  if (block.type === 'video-embed' || (block.mediaType === 'video' && block.mediaUrl)) {
    return (
      <CaseStudySection key={block.id} index={indexLabel} label={kicker} title={block.title}>
        {block.body && <p className="case-section__text">{block.body}</p>}
        {block.mediaUrl && (
          <div className="frame-16x9">
            <video
              src={block.mediaUrl}
              controls
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        )}
      </CaseStudySection>
    );
  }

  if (Array.isArray(block.gallery) && block.gallery.length > 0) {
    const slots = block.gallery.map((g, gi) => ({
      src: g.url,
      alt: g.alt || block.title,
      slotTitle: g.slotTitle || g.caption || `Item ${gi + 1}`,
      slotHint: '',
      intakeFolder: '',
      aspect: g.aspect || ('4x3' as const),
      isMockup: g.isMockup ?? true,
    }));
    return (
      <CaseStudySection key={block.id} index={indexLabel} label={kicker} title={block.title}>
        {block.body && <p className="case-section__text">{block.body}</p>}
        <ImageGallery items={slots} />
      </CaseStudySection>
    );
  }

  return (
    <CaseStudySection key={block.id} index={indexLabel} label={kicker} title={block.title}>
      {block.body && <p className="case-section__text">{block.body}</p>}
      {block.mediaUrl && (
        <div className="frame-16x9" style={{ marginTop: block.body ? '1.5rem' : 0 }}>
          <img src={block.mediaUrl} alt={block.title} className="frame-media" />
        </div>
      )}
    </CaseStudySection>
  );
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

  const hasBlocks = Array.isArray(project.contentBlocks) && project.contentBlocks.length > 0;

  return (
    <article style={accentStyle}>
      <CaseStudyHeader project={project} onBack={onBack} />

      {project.videoPreview && (
        <CaseStudySection index="00" label="Motion Preview" title="Project Reel">
          <div className="frame-16x9">
            <video
              src={project.videoPreview}
              controls
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </CaseStudySection>
      )}

      {(project.credits || (project.servicesList && project.servicesList.length > 0)) && (
        <CaseStudySection index="00" label="Credits &amp; Deliverables" title="Services &amp; Credits">
          <div style={{ display: 'grid', gap: '1rem' }}>
            {project.credits && (
              <p className="case-section__text" style={{ margin: 0 }}>
                <strong>Credits:</strong> {project.credits}
              </p>
            )}
            {project.servicesList && project.servicesList.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {project.servicesList.map((s) => (
                  <span key={s} className="draft-tag">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </CaseStudySection>
      )}

      {hasBlocks ? (
        project.contentBlocks!.map((blk, i) => renderDynamicBlock(blk, i))
      ) : (
        <>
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

            {project.identitySystem.colors.length > 0 && (
              <div style={{ marginBlock: '2rem' }}>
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
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <MediaFrame media={project.identitySystem.graphicElements} />
          </CaseStudySection>

          {project.applications.length > 0 && (
            <CaseStudySection
              index="F"
              label="Applications"
              title="Brand Touchpoints &amp; Mockups"
            >
              <ImageGallery items={project.applications} />
            </CaseStudySection>
          )}
        </>
      )}

      <ProjectNavigation
        prevProject={prevProject}
        nextProject={nextProject}
        onSelect={onSelectProject}
      />
    </article>
  );
}
