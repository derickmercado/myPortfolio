/* ═══════════════════════════════════════════════════════════
   Project cards: edit this file to add, remove or reorder projects.
   script.js turns each entry into a card in the Projects section.

   Fields (all optional except title):
     title       card heading
     subtitle    one line under the heading
     client      the pill: client / org · date
     bullets     list items. HTML is allowed (use <b> for bold).
                 Use { html: '…', flag: true } for a highlighted bullet.
     extra       raw HTML placed after the bullets (e.g. a small figure)
     stack       tech tags
     image       { src: 'assets/projects/name.png', alt: 'What the screenshot shows',
                   position: '50% 0%' }   (position is optional: which part shows
                   when the image is cropped to the card; default top centre)
                 A screenshot or GIF. Put the file in assets/projects/.
                 Wide images work best (about 1600×1000, ~16:10). Leave it
                 null and the card simply has no image.
     live        URL of the live site ('' = no link)
     github      URL of the public repo ('' = no link)
     privateRepo true → shows "Private client repo — demo on request"
                 when there's no public GitHub link
   ═══════════════════════════════════════════════════════════ */
window.PROJECTS = [
  {
    title: 'Disenyo Digitals',
    subtitle: 'Company website with an AI inquiry assistant',
    client: 'Disenyo Digitals Collective · Jun – Nov 2026',
    bullets: [
      '<b>AI inquiry chat</b> that answers service questions and captures leads.',
      'Lead alerts by email and Telegram, saved to Supabase.'
    ],
    stack: ['TypeScript', 'OpenAI API', 'Supabase', 'Vercel'],
    image: { src: 'assets/projects/disenyo-digitals.webp', alt: 'Disenyo Digitals Collective home page: a photo collage of the collective\'s work beside its two arms, Disenyo Digitals and Destine Events', position: '0% 0%' },
    live: 'https://disenyodigitals.com/',
    github: '',
    privateRepo: true
  },
  {
    title: 'AYA Events Hub',
    subtitle: 'Event ticketing platform',
    client: 'As You Are Baguio · Jun 2026',
    bullets: [
      '<b>Ticket tiers, promo codes</b> and an admin dashboard.',
      '<b>QR tickets and check-in</b>, plus a community CRM.'
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase'],
    image: { src: 'assets/projects/aya-events-hub.webp', alt: 'As You Are Baguio home page with Join the Community and Explore Creators buttons and live community counts' },
    live: 'https://asyouarebaguio.com/',
    github: '',
    privateRepo: true
  },
  {
    title: 'KPI Owner Billing',
    subtitle: 'Billing & performance platform for property owners',
    client: 'Kay Properties International · Oct 2026',
    bullets: [
      '<b>Main contributor</b> (121 of 223 commits) to owner billing and reports.',
      'REST API on PostgreSQL with row-level security.'
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    image: { src: 'assets/projects/kpi-owner-billing.webp', alt: 'KPI Owner Performance and Billing quick guide: shortcuts to units, tenants, bookings, transactions and owner reports, with a daily routine checklist', position: '0% 0%' },
    live: '',
    github: '',
    privateRepo: true
  },
  {
    title: 'KusinaIQ',
    subtitle: 'Restaurant management system',
    client: 'Chimichanga by Jaime\'s, Baguio City',
    bullets: [
      '<b>Yield discrepancy tracking</b> with manager approval.',
      'Corrected the <b>Profit &amp; Loss dashboard</b> calculations.'
    ],
    stack: ['Inventory', 'Costing', 'Approvals'],
    image: { src: 'assets/projects/kusinaiq.webp', alt: 'KusinaIQ dashboard: food cost, waste, a kitchen health score and a list of low-stock items to sort before service', position: '0% 0%' },
    live: '',
    github: '',
    privateRepo: true
  },
  {
    title: 'UC Nexus',
    subtitle: 'AI-assisted class scheduling · Capstone',
    client: 'University of the Cordilleras · May 2026',
    bullets: [
      '<b>Web admin and mobile app</b> with AI-assisted scheduling.',
      'Rated <b>“Highly Usable”</b> (4.265 / 5) by 110 users.'
    ],
    stack: ['PHP', 'MySQL', 'React Native', 'Gemini API'],
    image: null,   // e.g. { src: 'assets/projects/uc-nexus.png', alt: 'Weekly class schedule grid in the admin system' }
    live: '',
    github: '',
    privateRepo: false   // capstone: add the repo URL above if it's public
  },
  {
    title: 'Ongkoleyt',
    subtitle: 'Multi-branch HR & payroll management system',
    client: 'Client with branches across the Baguio City area',
    bullets: [
      '<b>13th Month Pay</b>, attendance and payroll ledger modules.',
      '<b>Found and flagged a security issue</b> in branch passwords.'
    ],
    stack: ['React', 'Laravel', 'MySQL'],
    image: null,   // e.g. { src: 'assets/projects/ongkoleyt.png', alt: '13th month pay summary for one branch' }
    live: '',
    github: '',
    privateRepo: true
  }
];
