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
      '<b>“Inquire with AI” chat</b> on the OpenAI API: answers questions about the company\'s services from its own knowledge base and captures leads.',
      '<b>Lead alerts by email</b> (Resend) and Telegram; leads are saved to Supabase, and chats aren\'t stored by OpenAI.',
      'Built the <b>Partner With Us</b> page and the admin dashboard fixes.'
    ],
    stack: ['TypeScript', 'OpenAI API', 'Supabase', 'Vercel'],
    image: { src: 'assets/projects/disenyo-digitals.webp', alt: 'Disenyo Digitals Collective home page: a photo collage of the collective\'s work beside its two arms, Disenyo Digitals and Destine Events', position: '0% 0%' },
    live: 'https://disenyodigitals.com/',
    github: 'https://github.com/destinevents/Disenyo-digitals',
    privateRepo: false
  },
  {
    title: 'AYA Events Hub',
    subtitle: 'Event ticketing platform',
    client: 'As You Are Baguio · Jun 2026',
    bullets: [
      '<b>Event pages and ticket tiers</b>, registration with promo codes, and an admin dashboard with payment tracking.',
      '<b>QR tickets and check-in</b>, plus a community CRM with CSV export.',
      'Resend emails with <b>abandoned-cart reminders</b>.'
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
      '<b>Main contributor</b> (121 of 223 commits) to a full-stack app for owner billing, statements, reports and unit operations.',
      '<b>REST API on PostgreSQL</b> with row-level security.',
      'React screens backed by <b>139 test files</b>; deployed on Vercel + Railway.'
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
      '<b>Yield discrepancy tracking</b> — unit-count tracking with a manager/owner approval step.',
      'Corrected the calculations on the <b>Profit &amp; Loss dashboard</b>.',
      'Turned the kitchen\'s own notes — seasoning rates, gram conversions — into structured prompts the build could follow.'
    ],
    extra:
      '<figure class="variance">' +
        '<figcaption>What yield tracking catches</figcaption>' +
        '<div class="variance__row"><span class="variance__k">Expected portions</span><span class="variance__v">120</span></div>' +
        '<div class="variance__row"><span class="variance__k">Counted</span><span class="variance__v">113</span></div>' +
        '<div class="variance__row variance__row--sum"><span class="variance__k">Variance</span><span class="variance__v variance__v--debit">(7)</span></div>' +
        '<p class="variance__note">Flagged for approval before it reaches the P&amp;L.</p>' +
      '</figure>',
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
      '<b>Web admin system and mobile app</b> for class schedules and rooms.',
      'An <b>AI assistant</b> and conflict checking for schedules.',
      'Rated <b>“Highly Usable”</b> (USE score 4.265 / 5) by 110 students and administrators.'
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
      '<b>13th Month Pay module</b> — computations aligned to PD&nbsp;851 / DOLE rules.',
      '<b>Staff Attendance &amp; Timesheet</b> and the <b>Payroll Ledger with adjustments</b>.',
      'Combined the modules into the unified prototype used for client demos.',
      { html: '<b>Found a security issue</b> in how branch passwords were handled, and flagged it in the Manager\'s Guide.', flag: true },
      'Wrote the branded handover documentation — user and manager guides.'
    ],
    stack: ['React', 'Laravel', 'MySQL'],
    image: null,   // e.g. { src: 'assets/projects/ongkoleyt.png', alt: '13th month pay summary for one branch' }
    live: '',
    github: '',
    privateRepo: true
  }
];
