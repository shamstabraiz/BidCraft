import type {
  HookStyle,
  JobType,
  LlmSettings,
  PortfolioProject,
  PromptConfig,
  ProposalLength,
  ProposalTone,
  UserProfile,
} from '../types';

export const DEFAULT_BANNED_PHRASES: string[] = [
  'I hope this message finds you well',
  'I hope this proposal finds you well',
  'Dear Hiring Manager',
  'I am thrilled to apply',
  'I am excited to apply',
  'I see you are looking for',
  'With over',
  'robust',
  'seamless',
  'seamlessly',
  'leverage',
  'synergy',
  'cutting-edge',
  'delve',
  'passionate',
  'testament',
  'dynamic',
  'unleash',
  'elevate',
  'do not hesitate to reach out',
];

export const HOOK_STYLE_META: Record<
  HookStyle,
  { label: string; shortDesc: string; promptDirective: string }
> = {
  observation: {
    label: 'Specific Observation',
    shortDesc: 'Reference a concrete detail or bottleneck from their post right away.',
    promptDirective:
      'Open immediately with a sharp, specific technical observation or pain point from their job post and connect it to how you solve it. Prove you actually read every word.',
  },
  outcome: {
    label: 'Outcome / Proof-First',
    shortDesc: 'Lead with a quantified result from a nearly identical project.',
    promptDirective:
      'Open with a single concrete metric or shipped result from the most relevant past project, then tie that exact approach to the client’s goal.',
  },
  plan: {
    label: 'Plan-First',
    shortDesc: 'Skip pleasantries and open with step 1 of how you would tackle this.',
    promptDirective:
      'Open with the smartest first technical step or milestone you would take on day one to de-risk their project and build momentum.',
  },
  risk: {
    label: 'Risk-Mitigation',
    shortDesc: 'Name the biggest hidden trap in their project and how you prevent it.',
    promptDirective:
      'Open by calling out the most common technical trap or risk in this type of project (e.g., regressions, SEO drop, data loss, slow queries) and how you prevent it upfront.',
  },
};

export const TONE_META: Record<
  ProposalTone,
  { label: string; promptDirective: string }
> = {
  peer: {
    label: 'Peer-to-Peer Direct',
    promptDirective:
      'Write like an experienced senior engineer talking to a founder or product lead: calm, direct, concise, zero sales fluff, zero subservience.',
  },
  casual: {
    label: 'Casual & Warm',
    promptDirective:
      'Write in a friendly, conversational, approachable tone with natural contractions. Keep it grounded and easy to read.',
  },
  formal: {
    label: 'Formal / Enterprise',
    promptDirective:
      'Write in a crisp, composed, executive-ready professional tone suitable for agency or enterprise stakeholders, while still avoiding corporate cliches and robotic filler.',
  },
};

export const JOB_TYPE_META: Record<
  JobType,
  { label: string; promptDirective: string }
> = {
  'full-build': {
    label: 'Full Build / Feature',
    promptDirective:
      'Emphasize clean architecture, milestone clarity, shipping working increments early, and a similar production build you delivered.',
  },
  'bugfix-audit': {
    label: 'Bug Fix / Speed Audit',
    promptDirective:
      'Emphasize fast root-cause diagnosis, safe reproduction, minimal-risk fixes, and verifiable before/after metrics.',
  },
  takeover: {
    label: 'Codebase Takeover / Refactor',
    promptDirective:
      'Emphasize auditing the existing repo without breaking live users, adding guardrails/tests first, and cleaning up tech debt pragmatically.',
  },
  consultation: {
    label: 'Architecture / Advisory',
    promptDirective:
      'Emphasize clarity, trade-off analysis, and helping them avoid expensive mistakes before writing code.',
  },
};

export const LENGTH_META: Record<
  ProposalLength,
  { label: string; wordRange: string; maxWords: number }
> = {
  punchy: {
    label: 'Punchy (100–130w)',
    wordRange: '100 to 130 words',
    maxWords: 145,
  },
  standard: {
    label: 'Standard (130–170w)',
    wordRange: '130 to 170 words',
    maxWords: 185,
  },
  detailed: {
    label: 'Technical (170–220w)',
    wordRange: '170 to 220 words',
    maxWords: 235,
  },
};

export const DEFAULT_PROMPT_CONFIG: PromptConfig = {
  hookStyle: 'observation',
  tone: 'peer',
  jobType: 'full-build',
  length: 'standard',
  includeQuestions: true,
  offerAuditOrLoom: false,
  clientName: '',
  customAngle: '',
};

export const DEFAULT_LLM_SETTINGS: LlmSettings = {
  provider: 'gemini',
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gemini-2.5-flash',
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Shams Tabraiz',
  roleTitle: 'Full-Stack Software Engineer (React, Next.js, TypeScript, Node.js, PostgreSQL & API Integrations)',
  yearsExperience: '5+ years of professional full-stack engineering experience',
  githubUrl: 'https://github.com/shamstabraiz',
  hourlyRate: '$35/hr default (flexible depending on scope)',
  certifications:
    'Upwork Skill Certification: API Full Stack Development (May 2024); 1st Prize Enterprise Challenge Pakistan (SellHunza); Trained 500+ students at TechScape',
  coreStack: [
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'NestJS',
    'Express',
    'PostgreSQL',
    'Prisma',
    'Drizzle ORM',
    'Neon',
    'Redis',
    'Go',
    'PHP',
    'Laravel',
    'Python',
    'Tailwind CSS',
    'shadcn/ui',
    'Zustand',
    'TanStack Query',
    'Stripe',
    'PayPal',
    'Medusa.js v2',
    'Shopify',
    'WooCommerce',
    'AWS',
    'Docker',
    'Nginx',
    'Coolify',
  ],
  positioningSummary:
    'Full-Stack TypeScript Engineer with 5+ years of experience building and maintaining production web applications, SaaS platforms, APIs, e-commerce systems, and AI-enabled products, with hands-on breadth across Go, PHP/Laravel, Python, headless commerce (Medusa.js v2), and deployment infrastructure.',
  timezoneAvailability:
    'Comfortable working across client time zones (schedule agreed upfront); open to full-time remote hours',
  preferredCta:
    'Happy to jump on a quick 10-minute call to walk through scope, or reply here with a few details on your setup.',
  voiceRules: [
    'Use natural contractions (I’ve, we’ll, don’t, it’s).',
    'Never use em dashes or en dashes; use commas, periods, or parentheses instead.',
    'Mix short punchy sentences (6 to 10 words) with medium explanatory ones.',
    'Never repeat the job description back to the client.',
    'Only cite 1 to 2 directly relevant projects; never dump a full resume.',
    'Keep paragraphs to 1 to 3 lines so it skims cleanly on mobile.',
    'Never include personal portfolio website URLs or off-platform contact details (Upwork policy). GitHub (https://github.com/shamstabraiz) or live product URLs are allowed when relevant.',
    'Stay strictly factual: distinguish shipped production features from planned integrations.',
  ],
  bannedWords: [...DEFAULT_BANNED_PHRASES],
  isSampleData: false,
};

// Alias kept for compatibility with reset/restore actions
export const SAMPLE_PROFILE: UserProfile = DEFAULT_PROFILE;

export const BLANK_PROFILE: UserProfile = {
  name: '',
  roleTitle: '',
  yearsExperience: '',
  githubUrl: '',
  hourlyRate: '',
  certifications: '',
  coreStack: [],
  positioningSummary: '',
  timezoneAvailability: '',
  preferredCta:
    'Happy to jump on a quick 10-minute call to map this out, or reply here with a few details.',
  voiceRules: [
    'Use natural contractions (I’ve, we’ll, don’t).',
    'Mix short punchy sentences with medium ones for human cadence.',
    'Keep paragraphs to 1–3 lines for mobile readability.',
    'Never include personal portfolio website URLs or off-platform contact details (Upwork policy).',
  ],
  bannedWords: [...DEFAULT_BANNED_PHRASES],
  isSampleData: false,
};

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-balkanza',
    title: 'Balkanza — Production Online Dating Platform',
    industry: 'Consumer SaaS / Social Marketplace',
    techStack: ['Next.js', 'React', 'TypeScript', 'Node.js', 'REST API'],
    problem:
      'Building, scaling, and maintaining a live consumer-facing dating platform and its internal operational tools for a growing user base.',
    solution:
      'Developed and maintained full-stack features across the Next.js/React frontend, Node.js backend services, and internal operations tooling for profile creation, match discovery, and messaging.',
    outcomeMetric: 'Live production platform serving 35,000+ users.',
    url: 'https://balkanza.com/',
    talkingPoints:
      'Real production scale (35k+ users), end-to-end frontend/backend ownership, and internal admin tooling.',
  },
  {
    id: 'proj-tetka-ai',
    title: 'Tetka — AI Match & Messaging Assistant (Balkanza)',
    industry: 'AI-Enabled Consumer Product',
    techStack: [
      'React',
      'TypeScript',
      'TanStack Query',
      'Drizzle ORM',
      'Neon',
      'PostgreSQL',
      'pg-boss',
      'i18next',
      'PayPal',
      'AI',
    ],
    problem:
      'Adding an AI-powered assistant to help users discover matches and send messages, backed by reliable async processing, localization, and subscription billing.',
    solution:
      'Built AI-assisted product workflows with React, TypeScript, TanStack Query, Drizzle ORM on Neon PostgreSQL, pg-boss background jobs, i18next localization, PayPal/subscription flows, and analytics integrations (Mixpanel, GTM, Meta).',
    outcomeMetric:
      'Production-oriented AI feature architecture with async background job processing and multi-language support.',
    url: 'https://balkanza.com/',
    talkingPoints:
      'AI product features, Drizzle + Neon PostgreSQL, pg-boss async queues, i18next, PayPal billing. Keep shipped work distinct from planned mobile/Apple IAP/RevenueCat integrations.',
  },
  {
    id: 'proj-promowaves',
    title: 'PromoWaves — E-Commerce & Promotions Platform',
    industry: 'E-Commerce / Retail Tech',
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Prisma',
      'NextAuth',
      'shadcn/ui',
      'Zod',
      'Stripe',
      'Amazon API',
      'E-Commerce',
    ],
    problem:
      'Delivering a modern e-commerce and promotions platform integrating external product feeds, user authentication, and online checkout.',
    solution:
      'Architected and built the full-stack Next.js App Router application with TypeScript, Prisma, NextAuth authentication, Zod validation, shadcn/ui components, Stripe payments, and Amazon API product integration.',
    outcomeMetric:
      'End-to-end full-stack commerce build combining Stripe payments and live Amazon API integration.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Next.js App Router, Prisma + NextAuth + Zod, Stripe checkout, and third-party Amazon API integration.',
  },
  {
    id: 'proj-gb-parks-ticketing',
    title: 'Gilgit-Baltistan National Parks Offline-First Ticketing System',
    industry: 'Government / Public Sector Operations',
    techStack: [
      'Go',
      'React',
      'Next.js',
      'Tailwind CSS',
      'Zustand',
      'Axios',
      'Dexie.js',
      'IndexedDB',
      'Offline-First',
      'Auth',
    ],
    problem:
      'Seven national parks needed park-specific ticketing with terminal and park user roles, dual USD/PKR fee structures, and reliable operation in low-connectivity mountain areas.',
    solution:
      'Designed an offline-first ticketing architecture using Go backend services and a React/Next.js frontend with Zustand, Axios, and Dexie.js/IndexedDB local persistence with online/offline sync and park-ID scoped access control.',
    outcomeMetric:
      'Supports 7 distinct national parks with multi-currency (USD/PKR) workflows and seamless offline-to-online sync.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Go + React/Next.js, offline-first IndexedDB/Dexie sync, multi-currency fee structures, and strict role/park-level separation.',
  },
  {
    id: 'proj-medusa-commerce',
    title: 'Medusa.js v2 Headless Commerce Development',
    industry: 'Headless E-Commerce / Custom Retail',
    techStack: [
      'Medusa.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'REST API',
      'E-Commerce',
      'Stripe',
    ],
    problem:
      'Building extensible, API-driven headless commerce backends beyond the constraints of monolithic store templates.',
    solution:
      'Production development with Medusa.js v2 for modular commerce workflows, custom backend APIs, and third-party storefront/payment integrations.',
    outcomeMetric:
      'Production Medusa.js v2 experience across API-driven commerce backends.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Headless commerce architecture, Medusa.js v2 modules, and API-first e-commerce integrations.',
  },
  {
    id: 'proj-adtech',
    title: 'Digital Advertising Technology Integrations',
    industry: 'AdTech / Digital Media',
    techStack: ['JavaScript', 'TypeScript', 'AdTech', 'VAST', 'REST API'],
    problem:
      'Integrating and working with programmatic digital advertising standards and vendor platforms.',
    solution:
      'Hands-on engineering work involving Improve Digital, VAST video ad standards, Vistar, and Azerion within the digital advertising ecosystem.',
    outcomeMetric:
      'Practical production familiarity with programmatic AdTech vendors and VAST workflows.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Improve Digital, VAST, Vistar, Azerion — mention concrete integration familiarity without overstating undocumented scope.',
  },
  {
    id: 'proj-akrsp-gbc',
    title: 'AKRSP Website & Gilgit-Baltistan Job Portal',
    industry: 'Public Interest / Regional Digital Services',
    techStack: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'REST API'],
    problem:
      'Delivering accessible public-interest web portals for regional community services and employment discovery.',
    solution:
      'Full-stack web and portal engineering supporting the AKRSP website and Gilgit-Baltistan job portal using modern React and web technologies.',
    outcomeMetric:
      'Delivered regional public-interest web and job portal services.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Public-sector/NGO web portals and modern frontend/backend web development.',
  },
  {
    id: 'proj-edtech-moodle',
    title: 'EdTech Training (TechScape) & Moodle LMS Work',
    industry: 'Education Technology / Training',
    techStack: ['Moodle', 'PHP', 'WordPress', 'JavaScript', 'React'],
    problem:
      'Helping learners build practical web development skills and customizing LMS platforms for education workflows.',
    solution:
      'Served as EdTech trainer at TechScape and worked with Moodle LMS platforms alongside web development training.',
    outcomeMetric:
      'Trained 500+ students in practical web development and technology.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Strong technical communication, mentoring, Moodle LMS familiarity, and explaining complex architecture clearly to non-technical stakeholders.',
  },
  {
    id: 'proj-ods-windows',
    title: 'Windows Desktop Ticketing Application',
    industry: 'Operations / Desktop Ticketing',
    techStack: ['Windows', 'TypeScript', 'JavaScript', 'REST API'],
    problem:
      'Providing a dedicated Windows desktop workflow for on-site ticketing operations.',
    solution:
      'Made a Windows app for a ticketing project tailored to operational ticketing requirements.',
    outcomeMetric: 'Delivered a functional Windows desktop ticketing application.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Always describe this as "made a Windows app for a ticketing project" rather than just "worked on ODS".',
  },
  {
    id: 'proj-sellhunza',
    title: 'SellHunza — Community Artisans Marketplace',
    industry: 'Community E-Commerce / Social Impact',
    techStack: ['E-Commerce', 'React', 'Next.js', 'Node.js'],
    problem:
      'Underserved local artisans and women working from home lacked a digital channel to reach wider markets.',
    solution:
      'Designed a community marketplace connecting local handicraft vendors directly with online buyers.',
    outcomeMetric: 'Won 1st Prize in the Enterprise Challenge Pakistan.',
    url: 'https://github.com/shamstabraiz',
    talkingPoints:
      'Product thinking, marketplace UX, and award-winning community-focused entrepreneurship.',
  },
];

// Alias kept for compatibility
export const SAMPLE_PROJECTS: PortfolioProject[] = DEFAULT_PROJECTS;
