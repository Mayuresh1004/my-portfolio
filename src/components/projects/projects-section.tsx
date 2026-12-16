import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import {
  type LucideIcon, ChartNoAxesCombined, CodeXml, ExternalLink, Flame, Github, Globe,
  Layers, MessagesSquare, ScanSearch, SquareTerminal,
} from "lucide-react";
import { projects, type Project } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { Tooltip } from "../tooltip";
import { ExpandableProjects } from "./expandable-projects";
import "./projects.css";

const previews = {
  chart: ChartNoAxesCombined, code: CodeXml, globe: Globe,
  messages: MessagesSquare, search: ScanSearch,
};

function ProjectPreview({ project }: { project: Project }) {
  const { title, slug, screenshot, screenshotAlt } = project;
  const Icon = previews[project.icon];
  const available = screenshot && existsSync(join(process.cwd(), "public", screenshot));
  return (
    <div className="project-preview">
      {available ? (
        <Image src={screenshot} alt={screenshotAlt || title} fill loading="lazy"
          sizes="(min-width: 968px) 448px, (min-width: 728px) calc(50vw - 36px), 96vw" />
      ) : (
        <div className="project-placeholder" aria-hidden="true">
          <Icon size={32} strokeWidth={1.5} />
          <code><span>~/</span>projects/{slug}</code>
        </div>
      )}
    </div>
  );
}

const names = new Map(technologies.map(({id, name}) => [id, name]));
const extras = new Map([
  ["graphql", "GraphQL"], ["appwrite", "Appwrite"], ["judge0", "Judge0"],
  ["firecrawl", "Firecrawl"], ["zustand", "Zustand"],
]);
const symbols: Partial<Record<string, LucideIcon>> = { judge0: SquareTerminal, firecrawl: Flame, zustand: Layers };

function Badge({ id }: { id: string }) {
  const Icon = symbols[id];
  const sprite = extras.has(id) ? "project-tools" : "technologies";
  return (
    <li>
      {Icon ? <Icon aria-hidden="true" /> : (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <use href={`/assets/${sprite}.svg#${id}`} />
        </svg>
      )}
      {names.get(id) ?? extras.get(id) ?? id}
    </li>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const actions = [
    { url: project.githubUrl, label: "View source code", Icon: Github },
    { url: project.liveUrl, label: "Visit live project", Icon: ExternalLink },
  ];
  return (
    <article className="project-card" aria-labelledby={project.slug} tabIndex={-1}>
      <ProjectPreview project={project} />
      <div className="project-body">
        <div className="project-title">
          <h3 id={project.slug}>{project.title}</h3>
          {actions.map(({url, label, Icon}) => {
            if (!url || !URL.canParse(url) || !/^https?:\/\//i.test(url)) return null;
            return (
              <Tooltip key={label} label={label}>
                <a href={url} target="_blank" rel="noopener noreferrer"
                  aria-label={label + " for " + project.title + " (opens in new tab)"}>
                  <Icon size={18} aria-hidden="true" />
                </a>
              </Tooltip>
            );
          })}
        </div>
        <p>{project.description}</p>
        <ul aria-label="Technologies">
          {project.technologies.map(id => <Badge key={id} id={id} />)}
        </ul>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const ordered = [...projects].sort((a,b) =>
    Number(b.featured) - Number(a.featured) || a.order - b.order
  );
  return (
    <section className="project-section" aria-labelledby="projects">
      <h2 id="projects" tabIndex={-1}>
        <span className="command" aria-hidden="true"><b>$</b> ls ./projects</span>
        Selected Projects
      </h2>
      <ExpandableProjects>
        {ordered.map(project => <ProjectCard key={project.slug} project={project} />)}
      </ExpandableProjects>
    </section>
  );
}
