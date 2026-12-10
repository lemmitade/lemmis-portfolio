import type {
  DynamicProjectCaseStudy,
  WorkCategory,
  WorkPageSettings,
} from '../lib/api';
import { ProjectCard } from './ProjectCard';

interface ProjectGridProps {
  projects: DynamicProjectCaseStudy[];
  categories: WorkCategory[];
  activeCategorySlug: string;
  workPageSettings?: WorkPageSettings;
  onSelectCategory: (slug: string) => void;
  onSelectProject: (slug: string) => void;
}

export function ProjectGrid({
  projects,
  categories,
  activeCategorySlug,
  workPageSettings,
  onSelectCategory,
  onSelectProject,
}: ProjectGridProps) {
  const activeCat =
    categories.find((c) => c.slug === activeCategorySlug) ||
    categories.find((c) => c.isAllWork) ||
    categories[0];

  const filteredProjects =
    !activeCat || activeCat.isAllWork
      ? projects
      : projects.filter(
          (p) =>
            (p.categorySlugs && p.categorySlugs.includes(activeCat.slug)) ||
            (p.categoryIds && p.categoryIds.includes(activeCat.id))
        );

  const layout = workPageSettings?.gridLayout || 'editorial';
  const gridClass =
    layout === '3-col'
      ? 'project-grid project-grid--3col'
      : layout === '2-col'
      ? 'project-grid project-grid--2col'
      : 'project-grid';

  return (
    <div>
      {categories.length > 0 && (
        <div className="filter-bar" role="tablist" aria-label="Filter projects by work category">
          {categories.map((cat) => {
            const isSelected = activeCat?.slug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`filter-pill ${isSelected ? 'is-active' : ''}`}
                onClick={() => onSelectCategory(cat.slug)}
              >
                <span>{cat.name}</span>
                <span className="filter-pill__count">{cat.projectCount}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Independent Category Banner when a specific category is active */}
      {activeCat && !activeCat.isAllWork && (
        <div className="category-banner">
          <div className="category-banner__text">
            <span className="meta-label">
              Category · {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'Project' : 'Projects'}
            </span>
            <h3 className="category-banner__title">{activeCat.name}</h3>
            {activeCat.description && (
              <p className="category-banner__desc">{activeCat.description}</p>
            )}
          </div>
          {activeCat.coverImage && (
            <div className="category-banner__thumb">
              <img src={activeCat.coverImage} alt={activeCat.name} />
            </div>
          )}
        </div>
      )}

      {filteredProjects.length === 0 ? (
        <div className="work-empty-state">
          <p>
            {workPageSettings?.emptyStateMessage ||
              'No published projects in this category yet.'}
          </p>
          {activeCat && !activeCat.isAllWork && (
            <button
              type="button"
              className="hero__cta hero__cta--secondary"
              onClick={() => onSelectCategory('all-work')}
            >
              View All Work
            </button>
          )}
        </div>
      ) : (
        <div className={gridClass}>
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              onSelect={onSelectProject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
