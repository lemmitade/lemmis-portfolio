import { useState } from 'react';
import type { DisciplineFilter, ProjectCaseStudy } from '../data/portfolio';
import { ProjectCard } from './ProjectCard';

interface ProjectGridProps {
  projects: ProjectCaseStudy[];
  onSelectProject: (slug: string) => void;
}

const FILTERS: DisciplineFilter[] = [
  'All',
  'Brand Identity',
  'Packaging',
  'Art Direction',
  'Campaign Design',
  'Visual Communication',
];

export function ProjectGrid({ projects, onSelectProject }: ProjectGridProps) {
  const [activeFilter, setActiveFilter] = useState<DisciplineFilter>('All');

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((p) => p.disciplineTags.includes(activeFilter));

  return (
    <div>
      <div className="filter-bar" role="tablist" aria-label="Filter projects by discipline">
        {FILTERS.map((filter) => {
          const count =
            filter === 'All'
              ? projects.length
              : projects.filter((p) => p.disciplineTags.includes(filter)).length;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              className={`filter-pill ${activeFilter === filter ? 'is-active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              <span>{filter}</span>
              <span className="filter-pill__count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="project-grid">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            onSelect={onSelectProject}
          />
        ))}
      </div>
    </div>
  );
}
