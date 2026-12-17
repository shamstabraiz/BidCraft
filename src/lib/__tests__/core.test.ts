import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_PROMPT_CONFIG,
} from '../../data/presets';
import {
  extractJobSignals,
  getAutoSelectedProjectIds,
  rankProjectsForJob,
} from '../matcher';
import { buildMasterPrompt, countWords, estimateTokens } from '../promptBuilder';
import { checkProposalForSlop } from '../slopChecker';

describe('matcher', () => {
  it('extracts canonical tech stack signals with alias normalization', () => {
    const jd =
      'Looking for a senior dev to build a multi-tenant SaaS dashboard using NextJS, TS, Postgres, Drizzle, and Stripe subscriptions.';
    const signals = extractJobSignals(jd);

    expect(signals).toContain('Next.js');
    expect(signals).toContain('TypeScript');
    expect(signals).toContain('PostgreSQL');
    expect(signals).toContain('Drizzle ORM');
    expect(signals).toContain('Stripe');
    expect(signals).toContain('SaaS');
  });

  it('ranks the most relevant preloaded Shams project first for Go + Offline-First jobs', () => {
    const jd =
      'Need a Go + React/Next.js engineer to build an offline-first ticketing web app using IndexedDB / Dexie and Zustand.';
    const ranked = rankProjectsForJob(jd, DEFAULT_PROJECTS);

    expect(ranked[0].project.id).toBe('proj-gb-parks-ticketing');
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
    expect(ranked[0].matchedKeywords.length).toBeGreaterThan(0);

    const autoIds = getAutoSelectedProjectIds(ranked, 2);
    expect(autoIds[0]).toBe('proj-gb-parks-ticketing');
    expect(autoIds.length).toBeLessThanOrEqual(2);
  });

  it('ranks PromoWaves or Medusa first for e-commerce + Stripe + Amazon API jobs', () => {
    const jd =
      'Looking for a Next.js App Router + Prisma + NextAuth + Stripe developer with Amazon API integration experience.';
    const ranked = rankProjectsForJob(jd, DEFAULT_PROJECTS);

    expect(ranked[0].project.id).toBe('proj-promowaves');
  });
});

describe('promptBuilder', () => {
  it('compiles Shams Tabraiz master prompt with GitHub URL and zero personal portfolio URL', () => {
    const jd =
      'Need a full-stack React + TypeScript + Drizzle + Neon PostgreSQL engineer to add an AI assistant with background jobs (pg-boss).';
    const signals = extractJobSignals(jd);
    const tetka = DEFAULT_PROJECTS.find((p) => p.id === 'proj-tetka-ai')!;
    const prompt = buildMasterPrompt({
      profile: DEFAULT_PROFILE,
      selectedProjects: [tetka],
      jobDescription: jd,
      config: {
        ...DEFAULT_PROMPT_CONFIG,
        hookStyle: 'observation',
        tone: 'peer',
        jobType: 'full-build',
        clientName: 'Marcus',
        customAngle: 'Mention pg-boss reliability for async AI calls.',
      },
      detectedSignals: signals,
    });

    expect(prompt).toContain('Shams Tabraiz');
    expect(prompt).toContain('https://github.com/shamstabraiz');
    expect(prompt).not.toContain('shamstabraiz.com');
    expect(prompt).toContain('NEVER include personal portfolio website URLs');
    expect(prompt).toContain('Keep lines 1 and 2 **together as ONE unbroken opening paragraph**');
    expect(prompt).toContain('NO Em Dashes');
    expect(prompt).toContain('Tetka — AI Match & Messaging Assistant');
    expect(prompt).toContain('Marcus');
    expect(prompt).toContain('Mention pg-boss reliability for async AI calls.');
    expect(countWords(prompt)).toBeGreaterThan(150);
    expect(estimateTokens(prompt)).toBeGreaterThan(200);
  });
});

describe('slopChecker', () => {
  it('flags robotic AI openers, buzzwords, and "I"-first openings', () => {
    const aiSlop =
      'Dear Hiring Manager, I hope this message finds you well. I am thrilled to apply for your project. With over 5 years of robust experience, I can seamlessly leverage cutting-edge tools to deliver a dynamic solution.';
    const result = checkProposalForSlop(aiSlop);

    expect(result.startsWithGenericGreeting).toBe(true);
    expect(result.flaggedPhrases).toContain('Dear Hiring Manager');
    expect(result.flaggedPhrases).toContain('robust');
    expect(result.flaggedPhrases).toContain('seamlessly');
    expect(result.scoreLabel).toBe('AI Risk');
  });

  it('passes a crisp, human, client-first proposal with an unbroken 2-line hook and no em dashes', () => {
    const humanBid = `Hi Sarah, keeping Stripe webhooks and PostgreSQL reporting fast under load starts with idempotent webhook handling and fixing the heaviest query indexes before adding new billing tiers.

On Balkanza (35,000+ users, https://balkanza.com/) and its AI assistant Tetka, I worked across Next.js, TypeScript, Drizzle/PostgreSQL, and async background jobs via pg-boss so heavy tasks never block user requests.

Two quick questions to scope this cleanly:
1. Are your webhook events currently processed synchronously in Next.js route handlers or queued?
2. Is there a staging DB snapshot we can benchmark queries against?

Happy to jump on a quick 10-minute call this week to map out the first sprint.

Best,
Shams`;

    const result = checkProposalForSlop(humanBid);
    expect(result.startsWithGenericGreeting).toBe(false);
    expect(result.startsWithI).toBe(false);
    expect(result.flaggedPhrases).toHaveLength(0);
    expect(result.warnings).toHaveLength(0);
    expect(result.scoreLabel).toBe('Human');
    expect(result.previewText.length).toBeLessThanOrEqual(180);
  });

  it('flags em dashes as an AI tell', () => {
    const emDashBid = `Hi Sarah, keeping Stripe webhooks fast — especially under peak load — starts with idempotent handlers.`;
    const result = checkProposalForSlop(emDashBid);
    expect(result.warnings.some((w) => w.includes('em dash'))).toBe(true);
  });

  it('warns when a standalone greeting line wastes the 2-line Upwork preview', () => {
    const wastedLineBid = `Hi Sarah,

Keeping Stripe webhooks fast starts with idempotent webhook handling.`;
    const result = checkProposalForSlop(wastedLineBid);
    expect(result.scoreLabel).toBe('Needs Polish');
    expect(result.warnings.some((w) => w.includes('wastes Upwork’s 2-line preview'))).toBe(true);
  });
});
