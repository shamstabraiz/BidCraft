export type HookStyle = 'observation' | 'outcome' | 'plan' | 'risk';

export type ProposalTone = 'peer' | 'casual' | 'formal';

export type JobType = 'full-build' | 'bugfix-audit' | 'takeover' | 'consultation';

export type ProposalLength = 'punchy' | 'standard' | 'detailed';

export interface UserProfile {
  name: string;
  roleTitle: string;
  yearsExperience: string;
  githubUrl: string;
  hourlyRate: string;
  certifications: string;
  coreStack: string[];
  positioningSummary: string;
  timezoneAvailability: string;
  preferredCta: string;
  voiceRules: string[];
  bannedWords: string[];
  isSampleData?: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  industry: string;
  techStack: string[];
  problem: string;
  solution: string;
  outcomeMetric: string;
  url: string;
  talkingPoints: string;
}

export interface PromptConfig {
  hookStyle: HookStyle;
  tone: ProposalTone;
  jobType: JobType;
  length: ProposalLength;
  includeQuestions: boolean;
  offerAuditOrLoom: boolean;
  clientName: string;
  customAngle: string;
}

export type LlmProvider = 'gemini' | 'openai-compatible';

export interface LlmSettings {
  provider: LlmProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  jobTitleSnippet: string;
  jobDescription: string;
  matchedProjectIds: string[];
  masterPrompt: string;
  generatedBid?: string;
}

export interface ProjectMatchResult {
  project: PortfolioProject;
  score: number;
  matchedKeywords: string[];
}

export interface SlopCheckResult {
  wordCount: number;
  previewText: string;
  previewLength: number;
  startsWithI: boolean;
  startsWithGenericGreeting: boolean;
  flaggedPhrases: string[];
  warnings: string[];
  scoreLabel: 'Human' | 'Needs Polish' | 'AI Risk';
}

export interface AppDataExport {
  version: number;
  exportedAt: string;
  profile: UserProfile;
  projects: PortfolioProject[];
  history: HistoryItem[];
}

