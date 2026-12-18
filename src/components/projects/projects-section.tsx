import { SectionSprite } from "../section-sprite";
import { ListLink } from "../list-link";
import { ArrowUpRight } from "lucide-react";
import { orderedProjects } from "@/data/projects";
import { ProjectCard } from "./project-card";
import "./projects.css";

export function ProjectsSection() {
  const featured = orderedProjects.filter(project => project.featured).slice(0, 4);
  return (
    <section className="project-section" aria-labelledby="projects">
      <h2 id="projects" tabIndex={-1}>
        <span className="command" aria-hidden="true"><b>$</b> ls ./projects</span>
        Selected Projects<SectionSprite placement="projects" />
      </h2>
      <div className="project-grid">
        {featured.map(project => <ProjectCard key={project.slug} project={project} />)}
      </div>
      <ListLink className="all-projects" href="/projects">
        View all projects <ArrowUpRight aria-hidden="true" size={16} />
      </ListLink>
    </section>
  );
}
