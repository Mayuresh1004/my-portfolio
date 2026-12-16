export interface Experience {
  id: string;
  role: string;
  company: string;
  companyUrl?: string;
  location: string;
  startDate: string; // YYYY-MM
  endDate: string | null; // null for ongoing roles
  responsibilities: string[];
  technologies: string[]; // IDs in technologies.ts
}

export const experiences: Experience[] = [
  {
    id: "techasia-mechatronics",
    role: "Software Developer Intern",
    company: "TechAsia Mechatronics",
    location: "Mumbai, India",
    startDate: "2024-12",
    endDate: "2025-01",
    responsibilities: [
      "Developed a Flutter application for monitoring household electricity consumption through real-time analytics dashboards.",
      "Optimized Firebase queries and state management to improve real-time dashboard responsiveness.",
      "Collaborated with a four-member team on code reviews, testing and version control using Git.",
    ],
    technologies: ["flutter", "firebase", "git"],
  },
];
