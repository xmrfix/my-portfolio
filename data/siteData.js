export const siteData = {
  brand: {
    name: 'Djamel Eddine',
    wordmark: 'DJAMEL',
    tagline: 'Full-Stack Developer',
    location: 'Algeria · Working Worldwide',
    title: 'Djamel Eddine — Full-Stack Developer | More Than a Website',
    description:
      'Djamel Eddine is an independent full-stack developer building fast, scalable web applications, business websites, redesigns, landing pages, and portfolio sites.',
  },

  contact: {
    email: 'djamel.dev@outlook.com',
    whatsappDisplay: '+213 542 92 84 82',
    whatsappHref: 'https://wa.me/213542928482',
    instagramDisplay: '@dj4mel.dev',
    instagramHref: 'https://instagram.com/dj4mel.dev',
    icons: {
      whatsapp: '/assets/icons-3d/contact-whatsapp.png',
      email: '/assets/icons-3d/contact-email.png',
    },
  },

  navigation: [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Projects', href: '#projects' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    eyebrow: 'Full-Stack Developer · Available for New Projects',
    headlineSelected: 'MORE',
    headlineRest: 'THAN A WEBSITE',
    subtitle:
      'End-to-end full-stack engineering combining clean UI architecture, scalable backend logic, and fast production performance for businesses ready to grow with clarity online.',
    primaryCta: { label: 'Start a Project', href: '#contact' },
    secondaryCta: { label: 'View Services', href: '#services' },
    laptopImage: '/assets/hero-laptop.png',
    laptopAlt:
      'MacBook Pro displaying Djamel Eddine modern blue and white full-stack web interface on a textured royal blue surface',
  },

  about: {
    eyebrow: '01 — Introduction',
    heading: 'Built with full-stack discipline and business clarity.',
    lead: 'Your website or web application is often the first conversation a potential client has with your business. It should feel clear, structured, fast, and dependable.',
    paragraphs: [
      'Djamel Eddine is an independent full-stack developer building purposeful web applications, business websites, and storefronts for founders, brands, and professionals. Every project balances frontend polish and backend reliability—bridging crisp interfaces with clean APIs, databases, and server-side architecture.',
      'Working directly with a dedicated full-stack engineer means clear communication, transparent timelines, maintainable code, and zero unnecessary layers between your business goals and production software.',
    ],
    principles: [
      {
        label: 'Focus',
        value: 'Full-stack web engineering',
        icon3d: '/assets/icons-3d/why-hierarchy.png',
      },
      {
        label: 'Collaboration',
        value: 'Direct, 1-to-1 communication',
        icon3d: '/assets/icons-3d/why-communication.png',
      },
      {
        label: 'Standard',
        value: 'Fast, scalable, maintainable code',
        icon3d: '/assets/icons-3d/why-code.png',
      },
    ],
  },

  services: [
    {
      id: 'full-stack-development',
      number: '01',
      title: 'Full-Stack Development',
      description:
        'Custom web applications, APIs, databases, and business websites engineered end-to-end for speed, scalability, mobile responsiveness, and clean SEO structure.',
      icon: 'code',
      icon3d: '/assets/icons-3d/service-development.png',
    },
    {
      id: 'website-redesign',
      number: '02',
      title: 'Website Redesign',
      description:
        'Transforming outdated or cluttered websites into modern, structured digital experiences backed by clean frontend and backend architecture.',
      icon: 'refresh',
      icon3d: '/assets/icons-3d/service-redesign.png',
    },
    {
      id: 'landing-pages',
      number: '03',
      title: 'Landing Pages',
      description:
        'Focused, high-clarity pages built around a single offer, product launch, or campaign to guide visitors smoothly toward action.',
      icon: 'layout',
      icon3d: '/assets/icons-3d/service-landing.png',
    },
    {
      id: 'portfolio-websites',
      number: '04',
      title: 'Portfolio Websites',
      description:
        'Tailored personal and studio portfolios designed to showcase work cleanly, establish credibility, and make inquiries effortless.',
      icon: 'briefcase',
      icon3d: '/assets/icons-3d/service-portfolio.png',
    },
  ],

  /**
   * Projects Data — Selected real client websites, storefronts, and full-stack web apps.
   */
  projects: [
    {
      id: 'editor-portfolio',
      isPlaceholder: false,
      image: '/assets/projects/editor-portfolio.jpg',
      domainPreview: 'iyadrebhi.com',
      name: 'Editor Portfolio',
      industry: 'Video Editing & Motion Design',
      category: 'Portfolio Websites',
      description:
        'Custom portfolio for creative video editor and motion designer Iyad Rebhi, built with curated reel sections, light/dark theme controls, and direct booking links.',
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI', 'Lucide Icons'],
      liveUrl: 'https://iyadrebhi.com/',
    },
    {
      id: 'mazentih-theme',
      isPlaceholder: false,
      image: '/assets/projects/mazentih-shop.jpg',
      domainPreview: 'mazentih.shop',
      name: 'MAZENTIH Theme',
      industry: 'Apparel & E-Commerce',
      category: 'Full-Stack Development',
      description:
        'Custom Shopify brand storefront theme for alternative gymwear and streetwear label MAZENTIH, featuring drop highlights, announcement bars, and multi-currency browsing.',
      technologies: ['Shopify', 'Liquid', 'CSS3', 'JavaScript', 'Responsive UI'],
      liveUrl: 'https://mazentih.shop/',
    },
    {
      id: 'mazentih-new',
      isPlaceholder: false,
      image: '/assets/projects/mazentih-shop-new.jpg',
      domainPreview: 'mazentih.shop',
      name: 'MAZENTIH New',
      industry: 'Streetwear & E-Commerce',
      category: 'Website Redesign',
      description:
        'Dark-editorial Shopify storefront redesign for MAZENTIH, elevating brand presence with high-contrast drop storytelling, custom typography, and streamlined collection navigation.',
      technologies: ['Shopify', 'Liquid', 'CSS3', 'JavaScript', 'Storefront UX'],
      liveUrl: 'https://mazentih.shop/',
    },
    {
      id: 'stock-management',
      isPlaceholder: false,
      image: '/assets/projects/stock-management.png',
      domainPreview: 'Private Web Application',
      name: 'Stock Management',
      industry: 'Inventory & Operations',
      category: 'Full-Stack Development',
      description:
        'Arabic RTL internal inventory management dashboard built for gym operations, covering products, stock tracking, debts, reports, activity logs, and role-based user permissions.',
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'RTL Dashboard UI'],
      liveUrl: '',
      accessLabel: 'Private / Internal Web App',
    },
    {
      id: 'f1-moving-company',
      isPlaceholder: false,
      image: '/assets/projects/f1-moving.jpg',
      domainPreview: 'f1-moving.com',
      name: 'F1 Moving Company',
      industry: 'Moving & Logistics · Dallas–Fort Worth',
      category: 'Landing Pages',
      description:
        'Conversion-focused service website for Dallas–Fort Worth moving company F1 Moving, pairing clear residential and commercial offerings with an immediate quote request form.',
      technologies: ['Framer', 'Responsive UI', 'Lead Capture UX', 'Local SEO'],
      liveUrl: 'https://f1-moving.com/',
    },
  ],

  whyDjamel: [
    {
      number: '01',
      title: 'Direct Full-Stack Communication',
      description:
        'You speak directly with Djamel—the developer architecting your UI, server logic, and integrations—with no account managers and faster decisions.',
      icon3d: '/assets/icons-3d/why-communication.png',
    },
    {
      number: '02',
      title: 'Clean, Scalable Full-Stack Code',
      description:
        'Structured frontend interfaces, modular server routes, and clean database logic built without bloated page builders or brittle dependencies.',
      icon3d: '/assets/icons-3d/why-code.png',
    },
    {
      number: '03',
      title: 'Speed & Technical SEO First',
      description:
        'Semantic markup, optimized server responses, lean assets, and fast page loads engineered for both visitors and search engines.',
      icon3d: '/assets/icons-3d/why-speed.png',
    },
    {
      number: '04',
      title: 'Purposeful Visual Hierarchy',
      description:
        'Every screen, workflow, headline, and call-to-action is arranged to make complex products clear and effortless to use.',
      icon3d: '/assets/icons-3d/why-hierarchy.png',
    },
  ],

  process: [
    {
      step: '01',
      title: 'Discovery & Technical Scope',
      description:
        'We clarify your business goals, user flows, data requirements, and timeline so the project starts with a concrete full-stack plan.',
      icon3d: '/assets/icons-3d/process-discovery.png',
    },
    {
      step: '02',
      title: 'Architecture & Visual Direction',
      description:
        'Before writing production code, we map out interface hierarchy, responsive layouts, backend endpoints, and clean data structures.',
      icon3d: '/assets/icons-3d/process-design.png',
    },
    {
      step: '03',
      title: 'Full-Stack Build & Optimization',
      description:
        'Your frontend and backend are built with clean, modular code, tested across devices, and tuned for speed, security, and accessibility.',
      icon3d: '/assets/icons-3d/process-build.png',
    },
    {
      step: '04',
      title: 'Review, Launch & Handover',
      description:
        'After final QA and cross-browser checks, we deploy smoothly and ensure you have everything needed to run and grow your platform.',
      icon3d: '/assets/icons-3d/process-launch.png',
    },
  ],

  technologies: [
    {
      name: 'HTML5',
      role: 'Semantic & accessible UI structure',
      icon3d: '/assets/icons-3d/tech-html5.png',
    },
    {
      name: 'CSS3',
      role: 'Modern layouts & responsive precision',
      icon3d: '/assets/icons-3d/tech-css3.png',
    },
    {
      name: 'JavaScript',
      role: 'Frontend interactivity & full-stack logic',
      icon3d: '/assets/icons-3d/tech-javascript.png',
    },
    {
      name: 'Node.js',
      role: 'Scalable server-side runtime & APIs',
      icon3d: '/assets/icons-3d/tech-nodejs.png',
    },
    {
      name: 'Express.js',
      role: 'REST APIs, routing & backend architecture',
      icon3d: '/assets/icons-3d/tech-express.png',
    },
    {
      name: 'EJS',
      role: 'Server-rendered modular templates',
      icon3d: '/assets/icons-3d/tech-ejs.png',
    },
    {
      name: 'Tailwind CSS',
      role: 'Consistent design-system styling',
      icon3d: '/assets/icons-3d/tech-tailwind.png',
    },
    {
      name: 'SEO & Performance',
      role: 'Fast loads, clean APIs & search readiness',
      icon3d: '/assets/icons-3d/tech-seo.png',
    },
  ],

  faq: [
    {
      question: 'What types of projects does Djamel build?',
      answer:
        'Djamel Eddine focuses on four core areas: custom Full-Stack Development (web applications, dashboards, APIs, and business websites), Website Redesigns, focused Landing Pages, and Portfolio Websites for businesses and professionals.',
    },
    {
      question: 'How do we start a project together?',
      answer:
        'Send a short message via the contact form, email, or WhatsApp outlining what you need. Djamel will review your goals, clarify technical scope and timeline, and agree on the next steps before any work begins.',
    },
    {
      question: 'Will my website or web app work properly on mobile phones and tablets?',
      answer:
        'Yes. Every website and web application is built with dedicated mobile and tablet responsiveness—not just a scaled-down desktop screen—so navigation, forms, and workflows feel natural everywhere.',
    },
    {
      question: 'Can you redesign or modernize an existing website or web application?',
      answer:
        'Yes. A redesign starts with auditing both your interface and underlying architecture, organizing content cleanly, and rebuilding for modern speed, maintainability, and business credibility.',
    },
    {
      question: 'What do I need to prepare before starting?',
      answer:
        'A brief overview of your business, the features or pages you need, any existing brand assets (like your logo), and examples of what you want to achieve. If you are still shaping the technical scope, we can plan it together.',
    },
  ],
}
