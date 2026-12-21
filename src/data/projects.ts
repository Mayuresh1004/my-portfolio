export const categories = ["Full Stack", "Backend", "AI/ML", "DevOps", "Systems", "Open Source", "Experiments"] as const;
export type Category = (typeof categories)[number];

export interface Project {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  icon: "chart" | "search" | "code" | "globe" | "messages";
  categories: Category[];
  accentColor: string;
  terminalLabel: string;
  command: string;
  previewStyle?: "terminal" | "plain";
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
    liveUrl: "https://github-stats-tracker.vercel.app/",
    githubUrl: "https://github.com/Mayuresh1004/github-stats-tracker",
    title: "GitHub Stats Tracker",
    description: "A developer analytics dashboard for tracking GitHub activity, repository statistics and contribution trends.",
    technologies: ["nextdotjs", "typescript", "postgresql", "prisma", "redis", "graphql"],
    icon: "chart",
    screenshot: "/assets/projects/github-stats-tracker/cover.webp",
    screenshotAlt: "GitHub Stats Tracker application screenshot",
    featured: true,
    order: 3,
    categories: ["Full Stack", "Backend"],
    accentColor: "#34D399",
    terminalLabel: "github-stats.ts",
    command: "git shortlog -sn",
  },
  {
    slug: "truthspotter",
    liveUrl: "https://truth-spotter-phi.vercel.app/",
    githubUrl: "https://github.com/Mayuresh1004/TruthSpotter",
    title: "TruthSpotter",
    description: "An AI-powered fact-checking platform that investigates claims, retrieves supporting evidence and generates credibility assessments using a multi-agent pipeline.",
    technologies: ["nextdotjs", "typescript", "googlegemini", "qdrant"],
    icon: "search",
    screenshot: "/assets/projects/truthspotter/cover.webp",
    screenshotAlt: "TruthSpotter application screenshot",
    featured: true,
    order: 4,
    categories: ["Full Stack", "AI/ML"],
    accentColor: "#22D3EE",
    terminalLabel: "truthspotter.ts",
    command: "verify --claim",
  },
  {
    slug: "duel-code",
    liveUrl: "https://duel-code.vercel.app/",
    githubUrl: "https://github.com/Mayuresh1004/duel-code",
    title: "Duel Code",
    description: "A coding practice platform featuring an integrated code editor, automated test evaluation and code execution.",
    technologies: ["nextdotjs", "typescript", "postgresql", "prisma", "judge0", "docker"],
    icon: "code",
    screenshot: "/assets/projects/duel-code/cover.webp",
    screenshotAlt: "Duel Code application screenshot",
    featured: true,
    order: 1,
    categories: ["Full Stack", "Backend"],
    accentColor: "#A78BFA",
    terminalLabel: "duel-code.ts",
    command: "./run-tests",
  },
  {
    slug: "geospy",
    liveUrl: "https://geospy-neon.vercel.app/",
    githubUrl: "https://github.com/Mayuresh1004/geospy",
    title: "GeoSpy",
    description: "A Generative Engine Optimization platform for analysing brand visibility, competitor positioning and AI-generated search responses.",
    technologies: ["nextdotjs", "typescript", "supabase", "firecrawl", "googlegemini"],
    icon: "globe",
    screenshot: "/assets/projects/geospy/cover.webp",
    screenshotAlt: "GeoSpy application screenshot",
    featured: true,
    order: 2,
    categories: ["Full Stack", "AI/ML"],
    accentColor: "#FB923C",
    terminalLabel: "geospy.ts",
    command: "analyze --visibility",
  },
  {
    slug: "askbit",
    liveUrl: "https://ask-bit-9uml.vercel.app/",
    title: "AskBit",
    description: "A community-driven question-and-answer platform where users can share knowledge, vote on contributions and build their reputation.",
    technologies: ["nextdotjs", "typescript", "appwrite", "zustand", "tailwindcss"],
    icon: "messages",
    screenshot: "/assets/projects/askbit/cover.webp",
    screenshotAlt: "AskBit application screenshot",
    githubUrl: "https://github.com/Mayuresh1004/AskBit",
    featured: false,
    order: 5,
    categories: ["Full Stack"],
    accentColor: "#60A5FA",
    terminalLabel: "askbit.ts",
    command: "query --community",
  },
];

export const orderedProjects = [...projects].sort((a, b) => a.order - b.order);
