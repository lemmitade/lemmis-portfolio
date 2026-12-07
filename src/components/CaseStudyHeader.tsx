import type { ProjectCaseStudy } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';

interface CaseStudyHeaderProps {
  project: ProjectCaseStudy;
  onBack: () => void;
}

export function CaseStudyHeader({ project, onBack }: CaseStudyHeaderProps) {
  return (
    <section className="case-hero" aria-label="Case study opener">
      <div className="container">
        <button type="button" className="case-hero__back" onClick={onBack}>
          <span aria-hidden="true">←</span>
          <span>Back to Selected Work</span>
        </button>

        <div className="case-hero__header">
          <div className="case-hero__title-wrap">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="meta-label">{project.category}</span>
              {project.isDraft && <span className="draft-tag">Draft Template</span>}
            </div>
            <h1 className="case-hero__title">{project.title}</h1>
            <p className="case-hero__descriptor">{project.shortDescriptor}</p>
          </div>

          <dl className="case-hero__specs" style={{ margin: 0 }}>
            <div>
              <dt className="meta-label spec-item__label">Client</dt>
              <dd className="spec-item__value" style={{ margin: 0 }}>
                {project.client}
              </dd>
            </div>
            <div>
              <dt className="meta-label spec-item__label">Role</dt>
              <dd className="spec-item__value" style={{ margin: 0 }}>
                {project.role || 'Brand Designer'}
              </dd>
            </div>
            <div>
              <dt className="meta-label spec-item__label">Scope</dt>
              <dd className="spec-item__value" style={{ margin: 0 }}>
                {project.scope || project.category}
              </dd>
            </div>
            <div>
              <dt className="meta-label spec-item__label">Year</dt>
              <dd className="spec-item__value" style={{ margin: 0 }}>
                {project.year || '2025'}
              </dd>
            </div>
          </dl>
        </div>

        <MediaFrame media={project.coverMedia} priority />
      </div>
    </section>
  );
}
