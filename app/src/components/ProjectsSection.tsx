import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FEATURED_PROJECTS, OTHER_PROJECTS } from '@/constants/projects';
import { Showcase } from './Studio';

export default function ProjectsSection() {
  return (
    <div className="studio archive">
      <Showcase archive />
      <section className="frame archive-list">
        <h2>All projects</h2>
        {[...FEATURED_PROJECTS, ...OTHER_PROJECTS].map((project) => (
          <Link key={project.slug} href={'/projects/' + project.slug}>
            {project.title}
            <small>{project.badge}</small>
            <ArrowUpRight />
          </Link>
        ))}
      </section>
    </div>
  );
}
