export interface Project {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  icon: "chart" | "search" | "code" | "globe" | "messages";
  screenshot?: string;
  screenshotAlt?: string;
  previewVideo?: string;
  githubUrl?: string;
  liveUrl?: string;
  caseStudyUrl?: string;
  featured: boolean;
  order: number;
}

// Technology IDs refer to the shared stack or the project-only icons.
export const projects: Project[] = [
  {
    slug: "github-stats-tracker",
    title: "GitHub Stats Tracker",
    description: "A developer analytics dashboard for tracking GitHub activity, repository statistics and contribution trends.",
    technologies: ["nextdotjs", "typescript", "postgresql", "prisma", "redis", "graphql"],
    icon: "chart",
    screenshot: "/assets/projects/github-stats-tracker/cover.webp",
    screenshotAlt: "GitHub Stats Tracker application screenshot",
    featured: true,
    order: 1,
  },
  {
    slug: "truthspotter",
    title: "TruthSpotter",
    description: "An AI-powered fact-checking platform that investigates claims, retrieves supporting evidence and generates credibility assessments using a multi-agent pipeline.",
    technologies: ["nextdotjs", "typescript", "googlegemini", "qdrant"],
    icon: "search",
    screenshot: "/assets/projects/truthspotter/cover.webp",
    screenshotAlt: "TruthSpotter application screenshot",
    featured: true,
    order: 2,
  },
  {
    slug: "duel-code",
    title: "Duel Code",
    description: "A coding practice platform featuring an integrated code editor, automated test evaluation and code execution.",
    technologies: ["nextdotjs", "typescript", "postgresql", "prisma", "judge0", "docker"],
    icon: "code",
    screenshot: "/assets/projects/duel-code/cover.webp",
    screenshotAlt: "Duel Code application screenshot",
    featured: true,
    order: 3,
  },
  {
    slug: "geospy",
    title: "GeoSpy",
    description: "A Generative Engine Optimization platform for analysing brand visibility, competitor positioning and AI-generated search responses.",
    technologies: ["nextdotjs", "typescript", "supabase", "firecrawl", "googlegemini"],
    icon: "globe",
    screenshot: "/assets/projects/geospy/cover.webp",
    screenshotAlt: "GeoSpy application screenshot",
    featured: true,
    order: 4,
  },
  {
    slug: "askbit",
    title: "AskBit",
    description: "A community-driven question-and-answer platform where users can share knowledge, vote on contributions and build their reputation.",
    technologies: ["nextdotjs", "typescript", "appwrite", "zustand", "tailwindcss"],
    icon: "messages",
    screenshot: "/assets/projects/askbit/cover.webp",
    screenshotAlt: "AskBit application screenshot",
    githubUrl: "https://github.com/Mayuresh1004/AskBit",
    featured: false,
    order: 5,
  },
];
