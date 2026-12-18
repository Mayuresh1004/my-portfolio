import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilters } from "@/components/projects/project-filters";
import { categories, orderedProjects } from "@/data/projects";
import "@/components/projects/projects.css";

export const metadata = {
  title: "All Projects — MayuLabs",
  alternates: { canonical: "/projects" },
  openGraph: { title: "All Projects — MayuLabs", url: "/projects" },
};

export default function ProjectsPage() {
  return <>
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
