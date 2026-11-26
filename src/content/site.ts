import type { SiteContent } from "./types";

/**
 * Single source of truth for every visible word on the site.
 * Facts come only from Nishant's resume and the ANTARA / MedFlow repositories.
 */
export const site: SiteContent = {
  person: {
    name: "Nishant Tubnani",
    role: "AI Developer · Full-Stack Development",
    headline: "AI Engineer — I build agents that act.",
    summary:
      "Computer Science Engineering student building LLM-powered products: multi-agent systems, tool-calling workflows and full-stack web apps.",
    availability: "Open to freelance projects & AI Engineer roles",
    location: "Vadodara, India",
    email: "nishanttubnani@gmail.com",
    github: "https://github.com/fwnishaant",
    linkedin: "https://www.linkedin.com/in/nishant310806",
    resumeUrl: "/Nishant-Tubnani-Resume.pdf",
  },

  nav: [
    { id: "services", label: "Services" },
    { id: "antara", label: "ANTARA" },
    { id: "medflow", label: "MedFlow" },
    { id: "skills", label: "Skills" },
    { id: "proof", label: "Proof" },
    { id: "contact", label: "Contact" },
  ],
  hireLabel: "Hire me",

  ui: {
    skip: "Skip to content",
    menu: "Menu",
    seeWork: "See my work",
    viewCode: "View code on GitHub",
    liveDemo: "Try the live demo",
    downloadResume: "Download resume",
    copyEmail: "Copy email",
    copied: "Copied",
    builtWith: "Built with Next.js & Three.js",
    scroll: "Scroll",
    problem: "Problem",
    solution: "Solution",
    agentsHeading: "The five agents",
    highlights: "Highlights",
    stack: "Stack",
    liveGraph: "Live agent graph",
    linkedin: "LinkedIn",
    github: "GitHub",
  },

  sections: {
    hero: { index: "00", label: "AI Engineer", title: "Nishant Tubnani", intro: null },
    services: {
      index: "01",
      label: "Services",
      title: "What I build for you",
      intro: "From a single AI feature to a full product — designed, built and shipped end to end.",
    },
    antara: {
      index: "02",
      label: "Featured project",
      title: "ANTARA",
      intro: null,
    },
    medflow: {
      index: "03",
      label: "Full-stack project",
      title: "MedFlow HMS",
      intro: null,
    },
    skills: {
      index: "04",
      label: "Skills",
      title: "The toolkit",
      intro: null,
    },
    proof: {
      index: "05",
      label: "Proof",
      title: "Education & achievements",
      intro: null,
    },
    contact: {
      index: "06",
      label: "Contact",
      title: "Let's build your agent.",
      intro: null,
    },
  },

  services: [
    {
      title: "AI agents & chatbots",
      body: "Tool-calling assistants and multi-agent workflows that take real actions inside your product — not just answer questions.",
    },
    {
      title: "LLM integrations",
      body: "Gemini or OpenAI added to your existing product: smart search, recommendations, summaries and automation.",
    },
    {
      title: "Full-stack web apps & dashboards",
      body: "Next.js, React and Node.js applications with clean, fast dashboards your team will actually use.",
    },
    {
      title: "Payments & automation",
      body: "Razorpay checkouts, signed webhooks and recovery flows wired into your backend.",
    },
  ],

  projects: {
    antara: {
      id: "antara",
      title: "ANTARA",
      tagline: "Autonomous AI Growth & Agentic Commerce Platform",
      year: 2026,
      context: "Built for the Razorpay AI Builder Internship 2026 — Track 1: AI Growth & Agentic Commerce.",
      problem:
        "Online stores rely on static recommendation widgets, generic discount popups and isolated chatbots. When a customer drops off at checkout or a payment fails, that revenue is usually lost for good.",
      solution:
        "Five specialised AI agents watch customer intent, call real tools — dynamic bundles, cross-sells, payment-recovery links — and attribute exactly how much revenue the AI recovered or created for the merchant.",
      highlights: [
        "Orchestrator routes 20 business-intent categories to the right agent, with confidence scores and reasoning",
        "Modular tool calling: product search, customer history, cart valuation, discounts, conversion estimation, revenue attribution",
        "Razorpay orders with HMAC-SHA256 signature and webhook verification",
        "Failed payments recovered automatically with instant Razorpay Payment Links",
        "Merchant dashboard with AI revenue attribution and an explainability drawer",
        "Guided demos: a 7-step growth journey and a 5-step failed-payment recovery",
        "Zero-config demo mode, plus optional live Gemini / OpenAI execution",
      ],
      agents: [
        {
          id: "intent",
          name: "Intent Intelligence Agent",
          short: "Intent",
          purpose:
            "Decodes search queries and browsing behaviour into structured intent: budget, preferences, urgency and confidence.",
          tools: ["searchProducts()", "getProductDetails()", "getCustomerHistory()"],
        },
        {
          id: "recommend",
          name: "Commerce Recommendation Agent",
          short: "Recommendation",
          purpose:
            "Selects the best products and complementary accessories, with a human-readable rationale for each pick.",
          tools: ["searchProducts()", "recommendBundle()"],
        },
        {
          id: "growth",
          name: "Revenue Growth Agent",
          short: "Growth",
          purpose:
            "Weighs purchase probability against upsell likelihood to offer timely bundles and personalised cross-sells.",
          tools: [
            "calculateCartValue()",
            "calculateDiscount()",
            "calculateConversionProbability()",
            "recommendBundle()",
          ],
        },
        {
          id: "recovery",
          name: "Revenue Recovery Agent",
          short: "Recovery",
          purpose:
            "Detects failed payments and abandoned carts, then sends an instant Razorpay Payment Link with a personalised perk.",
          tools: ["createPaymentLink()", "triggerRecoveryAction()", "logAgentAction()"],
        },
        {
          id: "analyst",
          name: "Autonomous Growth Analyst",
          short: "Analyst",
          purpose:
            "Audits conversion metrics, attributes incremental AI revenue and proposes growth campaigns.",
          tools: ["calculateExpectedRevenue()", "logAgentAction()"],
        },
      ],
      stack: [
        "Next.js",
        "React",
        "TypeScript",
        "Node.js",
        "Tailwind CSS",
        "Razorpay API",
        "Webhooks",
        "Gemini / OpenAI",
        "Docker",
        "GitHub Actions",
      ],
      repoUrl: "https://github.com/fwnishaant/Antara",
      liveUrl: null,
    },
    medflow: {
      id: "medflow",
      title: "MedFlow HMS",
      tagline: "Hospital Management System & Software Engineering Lab Portal",
      year: 2026,
      context: "Software Engineering Lab project, Parul University",
      problem: null,
      solution:
        "A centralised hospital dashboard paired with eleven interactive practicals that connect software-engineering theory to a working product.",
      highlights: [
        "8 hospital modules: dashboard, patients, doctors, appointments, medical records, billing, pharmacy, reports",
        "11 practicals: SRS, SDLC models, SPMP / PERT / CPM, UML, testing, security and quality",
        "Real-time COCOMO cost-estimation calculator",
        "Interactive data-flow diagrams built with React Flow",
        "Viva mode flashcards and global search across every module",
      ],
      agents: [],
      stack: ["Next.js 16", "TypeScript", "Tailwind CSS 4", "React Flow", "Recharts", "Vercel"],
      repoUrl: "https://github.com/fwnishaant/Medflow",
      liveUrl: null,
    },
  },

  skills: [
    { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++"] },
    { group: "AI & LLMs", items: ["Generative AI", "LLM Applications", "Gemini / OpenAI APIs", "Tool Calling", "Agentic Workflows", "Scikit-learn"] },
    { group: "Web", items: ["Next.js", "React", "Node.js", "Tailwind CSS", "HTML & CSS", "Django", "Flask", "REST APIs"] },
    { group: "Data", items: ["Pandas", "NumPy", "Plotly", "Streamlit", "MySQL"] },
    { group: "Tools", items: ["Git", "GitHub", "Docker", "Vercel", "VS Code"] },
    { group: "Foundations", items: ["Data Structures & Algorithms", "OOP", "DBMS", "Software Engineering"] },
  ],

  achievements: [
    {
      title: "200+ DSA problems solved",
      body: "Consistent practice in data structures and algorithms, sharpening algorithmic reasoning and problem-solving.",
    },
    {
      title: "Odoo Hackathon",
      body: "Built a solution with teammates under hackathon time pressure — rapid prototyping and iterative problem-solving.",
    },
  ],

  certifications: [
    { name: "Cloud Fundamentals", issuer: "AWS" },
    { name: "JavaScript Basics", issuer: "Certiport" },
    { name: "Python Fundamentals", issuer: "IBM" },
  ],

  education: [
    {
      school: "Parul University, Vadodara",
      detail: "B.Tech in Computer Science Engineering",
      period: "2024 – 2028",
      score: "CGPA 7.55 / 10",
    },
    { school: "Diamond Academy", detail: "Class XII", period: null, score: "80%" },
    { school: "Mahaveer Public School", detail: "Class X", period: null, score: "90%" },
  ],

  contact: {
    heading: "Let's build your agent.",
    body: "Have an AI feature, an agent or a web app in mind? Tell me what you're building and I'll get back to you.",
  },

  antaraPhases: {
    idle: "Waiting for a shopper",
    discover: "Intent → Recommendation → Growth",
    checkout: "Checkout · Razorpay order created",
    failed: "Payment failed",
    recovering: "Recovery agent · payment link sent",
    recovered: "Revenue recovered",
    analytics: "Analyst · attributing AI revenue",
  },

  antaraNodes: { customer: "Shopper", razorpay: "Razorpay", dashboard: "Dashboard" },

  medflowPanels: [
    { title: "Dashboard", kind: "stats" },
    { title: "Appointments", kind: "table" },
    { title: "Reports", kind: "chart" },
    { title: "Data-flow diagram", kind: "flow" },
  ],
};
