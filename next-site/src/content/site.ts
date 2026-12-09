/* ═══════════════════════════════════════════════════════════
   All site copy lives here. Edit text and projects without
   touching components.
   ═══════════════════════════════════════════════════════════ */

export const site = {
  name: "Derick Myles M. Mercado",
  logo: "DM",
  email: "derick.mercado2124@gmail.com",
  location: "Baguio City, Philippines",

  hero: {
    // two lines, revealed letter by letter
    tagline: ["Systems that", "run the business."],
    holdHint: "Hold to blast",
    card: {
      label: "EST. 2022",
      stat: "6 systems shipped",
      text: "Full-stack business systems for real clients: payroll, billing, ticketing, kitchens.",
    },
  },

  about: {
    statement:
      "I'm a TESDA NC III-certified web developer in Baguio City. I turn the way a business actually counts, bills and pays into software it can trust, from the database up to the screen people use every day.",
    side: [
      { label: "Now", text: "Junior Developer at Disenyo Digitals Collective" },
      { label: "Focus", text: "Payroll, billing, ticketing and inventory systems" },
    ],
    moreLabel: "More about me",
    moreHref: "#services",
  },

  marquee: ["PLAN", "BUILD", "SHIP"],

  // Split-screen "What I build": the left panel shows each service's project.
  services: [
    {
      title: "Business systems",
      text: "Payroll, HR and attendance built around the rules a business already follows, across every branch it runs.",
      deliver: ["13th month pay (PD 851 / DOLE)", "Attendance & timesheets", "Payroll ledger with adjustments", "User & manager handover guides"],
      project: "Ongkoleyt",
      image: "",
    },
    {
      title: "Billing & operations",
      text: "Owner billing, statements and reports on a REST API over PostgreSQL, with row-level security and real test coverage.",
      deliver: ["Billing & owner statements", "Reports & unit operations", "REST API on PostgreSQL", "139 test files behind the screens"],
      project: "KPI Owner Billing",
      image: "/projects/kpi-owner-billing.webp",
    },
    {
      title: "Ticketing & community",
      text: "Event pages, ticket tiers and promo codes, QR check-in at the door and a CRM for the people who keep coming back.",
      deliver: ["Ticket tiers & promo codes", "QR tickets & check-in", "Community CRM with CSV export", "Abandoned-cart email reminders"],
      project: "AYA Events Hub",
      image: "/projects/aya-events-hub.webp",
    },
    {
      title: "AI features",
      text: "AI that answers from a company's own knowledge and passes real leads to real people, without keeping the chats.",
      deliver: ["AI inquiry chat on OpenAI", "Lead alerts by email & Telegram", "Leads saved to Supabase", "AI-assisted class scheduling"],
      project: "Disenyo Digitals",
      image: "/projects/disenyo-digitals.webp",
    },
    {
      title: "Inventory & costing",
      text: "Kitchen numbers that add up: yield tracking with an approval step, and a Profit & Loss dashboard you can trust.",
      deliver: ["Yield discrepancy tracking", "Manager / owner approvals", "Corrected P&L dashboard", "Kitchen notes turned into specs"],
      project: "KusinaIQ",
      image: "/projects/kusinaiq.webp",
    },
  ],

  capabilities: [
    { title: "Front end", text: "Responsive, accessible screens people use every day.", tools: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "React Native", "Tailwind CSS"] },
    { title: "Back end", text: "APIs and business rules that hold up under real data.", tools: ["Node.js (Fastify)", "PHP", "Laravel", "REST APIs"] },
    { title: "Databases", text: "Schemas, row-level security and reports that reconcile.", tools: ["PostgreSQL", "MySQL", "Supabase"] },
    { title: "Testing & deploy", text: "Every change tested, every release repeatable.", tools: ["Vitest", "Testing Library", "Git", "Vercel", "Railway"] },
    { title: "AI tools", text: "Assistants for routine work; I plan, review and test what ships.", tools: ["Claude", "Claude Code", "OpenAI API", "Gemini API"] },
    { title: "Working style", text: "Led the intern team before being promoted to Junior Developer.", tools: ["Team leadership", "Communication", "Teamwork", "Steady under pressure"] },
  ],

  process: {
    heading: "How I work",
    sub: "Three steps, the same on every system.",
    steps: [
      { title: "Understand", text: "I start with how the business really counts, bills and pays, and the rules it has to follow." },
      { title: "Build", text: "I plan the approach, write and review the code, and test every change on the real system." },
      { title: "Hand over & refine", text: "Clear guides for users and managers, then fixes and improvements as people use it." },
    ],
  },

  projects: [
    {
      title: "Disenyo Digitals",
      line: "Company website with an AI inquiry assistant",
      image: "/projects/disenyo-digitals.webp",
      href: "https://disenyodigitals.com/",
    },
    {
      title: "AYA Events Hub",
      line: "Event ticketing with QR check-in and a community CRM",
      image: "/projects/aya-events-hub.webp",
      href: "https://asyouarebaguio.com/",
    },
    {
      title: "KPI Owner Billing",
      line: "Billing & performance platform for property owners",
      image: "/projects/kpi-owner-billing.webp",
      href: "",
    },
    {
      title: "KusinaIQ",
      line: "Restaurant management with yield tracking",
      image: "/projects/kusinaiq.webp",
      href: "",
    },
    {
      title: "UC Nexus",
      line: "AI-assisted class scheduling · Capstone",
      image: "",
      href: "",
    },
    {
      title: "Ongkoleyt",
      line: "Multi-branch HR & payroll system",
      image: "",
      href: "",
    },
  ],

  // Real recommendations only. Leave empty and the section is skipped.
  testimonials: [] as { name: string; role: string; quote: string }[],

  contact: {
    kicker: "Got a system that needs building?",
    heading: "Let's build something that adds up.",
    wordmark: "DERICK",
    button: "Let's talk",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/derick-mercado-458603350" },
      { label: "GitHub", href: "https://github.com/derickmercado" },
    ],
  },
} as const;

export type Site = typeof site;
