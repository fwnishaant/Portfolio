export type ChapterId =
  | "hero"
  | "services"
  | "antara"
  | "medflow"
  | "skills"
  | "proof"
  | "contact";

export type AntaraPhase =
  | "idle"
  | "discover"
  | "checkout"
  | "failed"
  | "recovering"
  | "recovered"
  | "analytics";

export interface Link {
  label: string;
  href: string;
}

export interface Agent {
  id: "intent" | "recommend" | "growth" | "recovery" | "analyst";
  name: string;
  short: string;
  purpose: string;
  tools: string[];
}

export interface Project {
  id: "antara" | "medflow";
  title: string;
  tagline: string;
  year: number;
  context: string | null;
  problem: string | null;
  solution: string | null;
  highlights: string[];
  agents: Agent[];
  stack: string[];
  repoUrl: string;
  liveUrl: string | null;
}

export interface SectionCopy {
  index: string;
  label: string;
  title: string;
  intro: string | null;
}

export interface SiteContent {
  person: {
    name: string;
    role: string;
    headline: string;
    summary: string;
    availability: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
    resumeUrl: string | null;
  };
  nav: { id: Exclude<ChapterId, "hero">; label: string }[];
  hireLabel: string;
  ui: {
    skip: string;
    menu: string;
    seeWork: string;
    viewCode: string;
    liveDemo: string;
    downloadResume: string;
    copyEmail: string;
    copied: string;
    builtWith: string;
    scroll: string;
    problem: string;
    solution: string;
    agentsHeading: string;
    highlights: string;
    stack: string;
    liveGraph: string;
    linkedin: string;
    github: string;
  };
  sections: Record<ChapterId, SectionCopy>;
  services: { title: string; body: string }[];
  projects: { antara: Project; medflow: Project };
  skills: { group: string; items: string[] }[];
  achievements: { title: string; body: string }[];
  certifications: { name: string; issuer: string }[];
  education: { school: string; detail: string; period: string | null; score: string }[];
  contact: { heading: string; body: string };
  antaraPhases: Record<AntaraPhase, string>;
  antaraNodes: { customer: string; razorpay: string; dashboard: string };
  medflowPanels: { title: string; kind: "stats" | "table" | "chart" | "flow" }[];
}
