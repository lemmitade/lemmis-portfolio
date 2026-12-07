import type { ProjectCaseStudy } from '../data/portfolio';

interface ProjectNavigationProps {
  prevProject?: ProjectCaseStudy;
  nextProject?: ProjectCaseStudy;
  onSelect: (slug: string) => void;
}

export function ProjectNavigation({
  prevProject,
  nextProject,
  onSelect,
}: ProjectNavigationProps) {
  if (!prevProject && !nextProject) {
    return null;
  }

  return (
    <nav className="project-nav" aria-label="Case study navigation">
      {prevProject ? (
        <a
          href={`#project/${prevProject.slug}`}
          className="project-nav__item"
          onClick={(e) => {
            e.preventDefault();
            onSelect(prevProject.slug);
          }}
        >
          <span className="meta-label">← Previous Project</span>
          <span className="project-nav__title">{prevProject.title}</span>
        </a>
      ) : (
        <div className="project-nav__item" aria-hidden="true" />
      )}

      {nextProject ? (
        <a
          href={`#project/${nextProject.slug}`}
          className="project-nav__item project-nav__item--next"
          onClick={(e) => {
            e.preventDefault();
            onSelect(nextProject.slug);
          }}
        >
          <span className="meta-label">Next Project →</span>
          <span className="project-nav__title">{nextProject.title}</span>
        </a>
      ) : (
        <div className="project-nav__item project-nav__item--next" aria-hidden="true" />
      )}
    </nav>
  );
}
