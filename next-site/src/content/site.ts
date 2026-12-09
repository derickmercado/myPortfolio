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
    moreHref: "#highlights",
  },

  marquee: ["PLAN", "BUILD", "SHIP"],

  stats: {
    heading: "Small team, real systems.",
    items: [
      { value: 6, suffix: "", label: "Client & capstone systems shipped" },
      { value: 121, suffix: "", label: "Commits as main contributor on KPI Owner Billing" },
      { value: 110, suffix: "", label: "Users rated UC Nexus “Highly Usable”" },
    ],
    stack: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Supabase", "Laravel", "MySQL", "PHP"],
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
    heading: "Let's work together",
    button: "Let's talk",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/derick-mercado-458603350" },
      { label: "GitHub", href: "https://github.com/derickmercado" },
    ],
  },
} as const;

export type Site = typeof site;
