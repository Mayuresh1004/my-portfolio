export const categories = ["All", "Languages", "Development", "DevOps", "Databases", "AI/ML", "Tools"] as const;
export type Filter = (typeof categories)[number];

type Technology = {
  id: string; // Also the symbol ID in technologies.svg
  name: string;
  categories: Exclude<Filter, "All">[];
  brandColor: string;
  projectIds?: string[];
};

export const technologies: Technology[] = [
  { id: "cplusplus", name: "C++", categories: ["Languages"], brandColor: "#559AFF" },
  { id: "javascript", name: "JavaScript", categories: ["Languages"], brandColor: "#F7DF1E" },
  { id: "typescript", name: "TypeScript", categories: ["Languages"], brandColor: "#479AFF" },
  { id: "python", name: "Python", categories: ["Languages"], brandColor: "#589BDD" },
  { id: "go", name: "Go", categories: ["Languages"], brandColor: "#00C7EA" },
  { id: "react", name: "React", categories: ["Development"], brandColor: "#61DAFB" },
  { id: "nextdotjs", name: "Next.js", categories: ["Development"], brandColor: "#FFFFFF" },
  { id: "nodedotjs", name: "Node.js", categories: ["Development"], brandColor: "#78C85A" },
  { id: "express", name: "Express.js", categories: ["Development"], brandColor: "#FFFFFF" },
  { id: "tailwindcss", name: "Tailwind CSS", categories: ["Development"], brandColor: "#38BDF8" },
  { id: "framermotion", name: "Framer Motion", categories: ["Development"], brandColor: "#FFCC00" },
  { id: "flutter", name: "Flutter", categories: ["Development"], brandColor: "#54C5F8" },
  { id: "prisma", name: "Prisma", categories: ["Development"], brandColor: "#B2CDF3" },
  { id: "rest", name: "REST APIs", categories: ["Development"], brandColor: "#55CDFC" },
  { id: "websocket", name: "WebSockets", categories: ["Development"], brandColor: "#FAFAFA" },
  { id: "linux", name: "Linux", categories: ["DevOps"], brandColor: "#FCC624" },
  { id: "docker", name: "Docker", categories: ["DevOps"], brandColor: "#2496ED" },
  { id: "kubernetes", name: "Kubernetes", categories: ["DevOps"], brandColor: "#528BFF" },
  { id: "amazonaws", name: "AWS", categories: ["DevOps"], brandColor: "#FF9900" },
  { id: "nginx", name: "Nginx", categories: ["DevOps"], brandColor: "#12BB60" },
  { id: "githubactions", name: "GitHub Actions", categories: ["DevOps"], brandColor: "#458FFF" },
  { id: "cicd", name: "CI/CD", categories: ["DevOps"], brandColor: "#77D9AB" },
  { id: "cloudflare", name: "Cloudflare", categories: ["DevOps"], brandColor: "#F38020" },
  { id: "postgresql", name: "PostgreSQL", categories: ["Databases"], brandColor: "#609FD1" },
  { id: "mongodb", name: "MongoDB", categories: ["Databases"], brandColor: "#4DB33D" },
  { id: "supabase", name: "Supabase", categories: ["Databases"], brandColor: "#3ECF8E" },
  { id: "firebase", name: "Firebase", categories: ["Databases"], brandColor: "#FFCA28" },
  { id: "neo4j", name: "Neo4j", categories: ["Databases"], brandColor: "#51A9FC" },
  { id: "redis", name: "Redis", categories: ["Databases"], brandColor: "#FF4438" },
  { id: "qdrant", name: "Qdrant", categories: ["Databases", "AI/ML"], brandColor: "#F04A70" },
  { id: "langchain", name: "LangChain", categories: ["AI/ML"], brandColor: "#68B7A8" },
  { id: "rag", name: "RAG Pipelines", categories: ["AI/ML"], brandColor: "#8FD6BF" },
  { id: "googlegemini", name: "Gemini API", categories: ["AI/ML"], brandColor: "#8AB4FF" },
  { id: "openai", name: "OpenAI SDK", categories: ["AI/ML"], brandColor: "#54C8A9" },
  { id: "vectors", name: "Vector Databases", categories: ["AI/ML"], brandColor: "#B69BFF" },
  { id: "nvidia", name: "CUDA", categories: ["AI/ML"], brandColor: "#76B900" },
  { id: "git", name: "Git", categories: ["Tools"], brandColor: "#F05032" },
  { id: "github", name: "GitHub", categories: ["Tools"], brandColor: "#FFFFFF" },
  { id: "postman", name: "Postman", categories: ["Tools"], brandColor: "#FF6C37" },
  { id: "visualstudiocode", name: "VS Code", categories: ["Tools"], brandColor: "#35A5F6" },
];
