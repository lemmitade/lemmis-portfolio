import type { ProjectCaseStudy } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';

interface ProjectCardProps {
  project: ProjectCaseStudy;
  onSelect: (slug: string) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const cardClass = project.featured
    ? 'project-card project-card--featured'
    : 'project-card';

  return (
    <article className={cardClass}>
      <a
        href={`#project/${project.slug}`}
        className="project-card__link"
        onClick={(e) => {
          e.preventDefault();
          onSelect(project.slug);
        }}
      >
        <div className="project-card__media">
          <MediaFrame media={project.coverMedia} priority={Boolean(project.featured)} />
          <span className="project-card__action" aria-hidden="true">
            View Project ↗
          </span>
        </div>

        <div className="project-card__info">
          <div className="project-card__head">
            <h3 className="project-card__title">{project.title}</h3>
            {project.year && <span className="project-card__year">{project.year}</span>}
          </div>
          <div className="project-card__meta">
            <span>{project.client}</span>
            <span>•</span>
            <span>{project.category}</span>
          </div>
        </div>

        <p className="project-card__desc">{project.shortDescriptor}</p>
      </a>
    </article>
  );
}
