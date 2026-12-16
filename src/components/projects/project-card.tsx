import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  type LucideIcon, ArrowUpRight, ChartNoAxesCombined, CodeXml, ExternalLink,
  Flame, Github, Globe, Layers, MessagesSquare, ScanSearch, SquareTerminal,
} from "lucide-react";
import type { Project } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { Tooltip } from "../tooltip";
import { ProjectTechStack } from "./project-tech-stack";

const previews = {
  chart: ChartNoAxesCombined, code: CodeXml, globe: Globe,
  messages: MessagesSquare, search: ScanSearch,
};

function ProjectPreview({ project }: { project: Project }) {
  const { title, screenshot, screenshotAlt } = project;
  const Icon = previews[project.icon];
  const available = screenshot && existsSync(join(process.cwd(), "public", screenshot));
  return (
    <div className="project-frame">
      {project.previewStyle !== "plain" && (
        <div className="window-bar" aria-hidden="true">
          <i />{project.terminalLabel}<span>#{String(project.order).padStart(3,"0")}</span>
        </div>
      )}
      <div className="project-preview">
        {available ? (
          <Image src={screenshot} alt={screenshotAlt || title} fill loading="lazy"
            sizes="(min-width: 968px) 448px, (min-width: 728px) calc(50vw - 36px), 96vw" />
        ) : (
          <div className="project-placeholder" aria-hidden="true">
            <Icon size={44} strokeWidth={1.45} />
            <code><b>$</b> {project.command}</code>
          </div>
        )}
      </div>
    </div>
  );
}

const tools = new Map(technologies.map(tool => [tool.id, tool]));
const extras = new Map([
  ["graphql", { name:"GraphQL", brandColor:"#ed56b2" }],
  ["appwrite", { name:"Appwrite", brandColor:"#fd608f" }],
  ["judge0", { name:"Judge0", brandColor:"#bda1ff" }],
  ["firecrawl", { name:"Firecrawl", brandColor:"#ff843e" }],
  ["zustand", { name:"Zustand", brandColor:"#e1b893" }],
]);
const symbols: Partial<Record<string, LucideIcon>> = {
  judge0: SquareTerminal, firecrawl: Flame, zustand: Layers,
};

function TechnologyRow({ ids }: { ids: string[] }) {
  const items = ids.map(id => ({id, ...(tools.get(id) ?? extras.get(id) ?? {name:id, brandColor:"white"})}));
  const names = items.map(item => item.name);
  return (
    <ProjectTechStack names={names}>
      {items.map(({id,name,brandColor},i) => {
        const Icon = symbols[id];
        const sprite = extras.has(id) ? "project-tools" : "technologies";
        return (
          <span key={id} className="tech-orb" aria-hidden="true" data-label={name}
            style={{"--index":i, "--brand":brandColor} as CSSProperties}>
            {Icon ? <Icon /> : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <use href={`/assets/${sprite}.svg#${id}`} />
              </svg>
            )}
          </span>
        );
      })}
    </ProjectTechStack>
  );
}

function external(url?: string) {
  return url && /^https?:\/\//i.test(url) && URL.canParse(url) ? url : undefined;
}

export function ProjectCard({ project }: { project: Project }) {
  const source = external(project.githubUrl);
  const live = external(project.liveUrl);
  const study = project.caseStudyUrl;
  const internal = study && /^\/(?![\\/])/.test(study) ? study : undefined;
  const destination = external(study) ?? live ?? source;
  const title = <>{project.title}<ArrowUpRight size={17} aria-hidden="true" /></>;
  const actions = [
    { url: source, label:"View source code", tip:"Source code", Icon: Github },
    { url: live, label:"Visit live project", tip:"Live demo", Icon: ExternalLink },
  ];
  return (
    <article className="project-card" aria-labelledby={project.slug}
      style={{"--project-accent":project.accentColor} as CSSProperties}>
      <ProjectPreview project={project} />
      <div className="project-body">
        <h3 id={project.slug}>
          {internal ? <Link href={internal}>{title}</Link> : destination ?
            <a href={destination} target="_blank" rel="noopener noreferrer">{title}</a> : project.title}
        </h3>
        <p>{project.description}</p>
        <footer>
          <TechnologyRow ids={project.technologies} />
          {actions.map(({url,label,tip,Icon}) => url && (
            <Tooltip key={label} label={tip}>
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label + " for " + project.title}>
                <Icon size={18} aria-hidden="true" />
              </a>
            </Tooltip>
          ))}
        </footer>
      </div>
    </article>
  );
}
