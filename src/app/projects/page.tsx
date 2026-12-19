import {JsonLd,pageMeta} from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilters } from "@/components/projects/project-filters";
import { categories, orderedProjects } from "@/data/projects";
import "@/components/projects/projects.css";

export const metadata = pageMeta("projects");

export default function ProjectsPage() {
  return <>
    <JsonLd value={{"@type":"ItemList",name:"Projects",itemListElement:orderedProjects.map((project,i)=>({
      "@type":"ListItem",position:i+1,item:{"@type":"SoftwareSourceCode",name:project.title,
        description:project.description,codeRepository:project.githubUrl,url:project.liveUrl || project.githubUrl}
    }))}}/>
    <Navbar />
    <main id="main-content" tabIndex={-1} className="project-index">
      <Link href="/" className="home-link"><ArrowLeft size={15} aria-hidden="true" />Back to home</Link>
      <h1><span className="command" aria-hidden="true"><b>$</b> ls -la ./projects</span>All Projects</h1>
      <ProjectFilters categories={categories} items={orderedProjects.map(project => ({
        slug: project.slug, categories: project.categories, card: <ProjectCard project={project} />,
      }))} />
    </main>
  </>;
}
