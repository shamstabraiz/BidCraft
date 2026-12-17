import type { PortfolioProject, ProjectMatchResult } from '../types';

const TECH_SYNONYMS: Record<string, string[]> = {
  'Next.js': ['next.js', 'nextjs', 'next js', 'app router'],
  React: ['react', 'reactjs', 'react.js', 'react 18', 'react 19'],
  TypeScript: ['typescript', 'ts', 'tsx'],
  JavaScript: ['javascript', 'js', 'es6', 'ecmascript'],
  'Node.js': ['node.js', 'nodejs', 'node js'],
  NestJS: ['nestjs', 'nest.js', 'nest js'],
  Express: ['express', 'expressjs', 'express.js'],
  Go: ['go', 'golang'],
  PHP: ['php'],
  Laravel: ['laravel'],
  PostgreSQL: ['postgresql', 'postgres', 'psql', 'pg'],
  Neon: ['neon', 'neon db', 'neondb'],
  MySQL: ['mysql', 'mariadb'],
  MongoDB: ['mongodb', 'mongo', 'mongoose'],
  Prisma: ['prisma', 'prisma orm'],
  Drizzle: ['drizzle', 'drizzle orm'],
  'Drizzle ORM': ['drizzle', 'drizzle orm'],
  Supabase: ['supabase'],
  Firebase: ['firebase', 'firestore'],
  Stripe: ['stripe', 'billing', 'subscriptions', 'checkout'],
  PayPal: ['paypal'],
  'Amazon API': ['amazon api', 'sp-api', 'pa-api', 'amazon product'],
  'Tailwind CSS': ['tailwind', 'tailwindcss', 'tailwind css'],
  'shadcn/ui': ['shadcn', 'shadcn/ui', 'radix'],
  Zustand: ['zustand'],
  'TanStack Query': ['tanstack', 'tanstack query', 'react query', 'react-query'],
  Zod: ['zod'],
  NextAuth: ['nextauth', 'next-auth', 'auth.js'],
  'pg-boss': ['pg-boss', 'pgboss', 'background jobs', 'job queue'],
  i18next: ['i18next', 'i18n', 'localization', 'multilingual', 'multi-language'],
  'Dexie.js': ['dexie', 'dexie.js', 'indexeddb'],
  IndexedDB: ['indexeddb', 'dexie', 'dexie.js'],
  'Offline-First': ['offline', 'offline-first', 'offline sync', 'pwa', 'indexeddb'],
  GraphQL: ['graphql', 'apollo', 'urql'],
  'REST API': ['rest api', 'restful', 'api integration', 'webhooks', 'webhook'],
  Python: ['python', 'fastapi', 'django', 'flask'],
  Django: ['django', 'drf'],
  FastAPI: ['fastapi'],
  Vue: ['vue', 'vuejs', 'vue.js', 'nuxt', 'nuxt.js'],
  Angular: ['angular', 'angularjs'],
  Svelte: ['svelte', 'sveltekit'],
  'Medusa.js': ['medusa', 'medusajs', 'medusa.js', 'medusa v2', 'headless commerce'],
  Shopify: ['shopify', 'liquid', 'storefront'],
  WordPress: ['wordpress', 'woocommerce', 'wp'],
  Moodle: ['moodle', 'lms', 'edtech'],
  AdTech: ['adtech', 'vast', 'improve digital', 'vistar', 'azerion', 'programmatic'],
  VAST: ['vast', 'video ad', 'adtech'],
  Windows: ['windows app', 'windows desktop', 'desktop app', 'electron'],
  Redis: ['redis', 'bullmq', 'queues', 'caching'],
  Docker: ['docker', 'container', 'kubernetes', 'k8s'],
  Coolify: ['coolify', 'nginx', 'vps'],
  AWS: ['aws', 'lambda', 's3', 'ec2', 'rds', 'cloudfront'],
  Vercel: ['vercel'],
  Auth: ['auth', 'oauth', 'jwt', 'clerk', 'nextauth', 'rbac', 'authentication'],
  Performance: [
    'performance',
    'core web vitals',
    'lcp',
    'lighthouse',
    'speed',
    'slow',
    'optimize',
    'optimization',
  ],
  SaaS: ['saas', 'multi-tenant', 'dashboard', 'portal', 'b2b'],
  'E-Commerce': ['ecommerce', 'e-commerce', 'checkout', 'cart', 'storefront', 'marketplace'],
  Migration: ['migration', 'migrate', 'legacy', 'refactor', 'takeover', 'upgrade'],
  AI: ['openai', 'gemini', 'claude', 'llm', 'ai', 'rag', 'langchain', 'chatbot', 'mcp', 'agent'],
};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'your',
  'have',
  'will',
  'are',
  'our',
  'you',
  'need',
  'looking',
  'build',
  'work',
  'project',
  'developer',
  'engineer',
  'experience',
  'using',
  'into',
  'about',
  'more',
  'their',
  'what',
  'when',
  'should',
  'must',
  'able',
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeTerm(textLower: string, term: string): boolean {
  const escaped = escapeRegex(term.toLowerCase());
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
  return pattern.test(textLower);
}

/**
 * Extracts recognized tech stack & domain signals from a pasted Upwork job description.
 */
export function extractJobSignals(jobDescription: string): string[] {
  const textLower = jobDescription.toLowerCase();
  if (!textLower.trim()) return [];

  const found: string[] = [];
  for (const [canonical, aliases] of Object.entries(TECH_SYNONYMS)) {
    if (aliases.some((alias) => containsWholeTerm(textLower, alias))) {
      found.push(canonical);
    }
  }
  return found;
}

/**
 * Normalizes a tag or keyword to a canonical signal if recognized, else lowercase trimmed.
 */
function normalizeTag(tag: string): string {
  const lower = tag.trim().toLowerCase();
  for (const [canonical, aliases] of Object.entries(TECH_SYNONYMS)) {
    if (canonical.toLowerCase() === lower || aliases.includes(lower)) {
      return canonical;
    }
  }
  return lower;
}

function tokenizeWords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9.+#\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(words);
}

/**
 * Ranks portfolio projects by relevance to a pasted job description.
 */
export function rankProjectsForJob(
  jobDescription: string,
  projects: PortfolioProject[]
): ProjectMatchResult[] {
  if (!projects.length) return [];

  const trimmed = jobDescription.trim();
  if (!trimmed) {
    return projects.map((project) => ({
      project,
      score: 0,
      matchedKeywords: [],
    }));
  }

  const jobLower = trimmed.toLowerCase();
  const jobSignals = new Set(extractJobSignals(trimmed));
  const jobWords = tokenizeWords(trimmed);

  const results: ProjectMatchResult[] = projects.map((project) => {
    let score = 0;
    const matchedKeywords = new Set<string>();

    // 1. Direct & canonical tech stack tag matches (highest weight)
    for (const rawTag of project.techStack) {
      const canonical = normalizeTag(rawTag);
      if (jobSignals.has(canonical)) {
        score += 12;
        matchedKeywords.add(rawTag);
      } else if (containsWholeTerm(jobLower, rawTag)) {
        score += 10;
        matchedKeywords.add(rawTag);
      }
    }

    // 2. Industry & title signal overlap
    const projectContextSignals = extractJobSignals(
      `${project.title} ${project.industry} ${project.problem} ${project.solution}`
    );
    for (const signal of projectContextSignals) {
      if (jobSignals.has(signal)) {
        score += 5;
        matchedKeywords.add(signal);
      }
    }

    // 3. Domain keyword overlap from title, problem, and talking points
    const projectWords = tokenizeWords(
      `${project.title} ${project.industry} ${project.problem} ${project.talkingPoints}`
    );
    let lexicalHits = 0;
    for (const word of projectWords) {
      if (jobWords.has(word)) {
        lexicalHits += 1;
        if (lexicalHits <= 6) {
          score += 2;
        }
      }
    }

    return {
      project,
      score,
      matchedKeywords: Array.from(matchedKeywords).slice(0, 6),
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

/**
 * Picks up to `limit` best matching project IDs (only those with score > 0,
 * or falls back to the first project if none matched and projects exist).
 */
export function getAutoSelectedProjectIds(
  ranked: ProjectMatchResult[],
  limit = 2
): string[] {
  const positive = ranked.filter((item) => item.score > 0).slice(0, limit);
  if (positive.length > 0) {
    return positive.map((item) => item.project.id);
  }
  return ranked.length > 0 ? [ranked[0].project.id] : [];
}

