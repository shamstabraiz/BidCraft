import {
  DEFAULT_LLM_SETTINGS,
  DEFAULT_PROMPT_CONFIG,
  SAMPLE_PROFILE,
  SAMPLE_PROJECTS,
} from '../data/presets';
import type {
  AppDataExport,
  HistoryItem,
  LlmSettings,
  PortfolioProject,
  PromptConfig,
  UserProfile,
} from '../types';

const KEYS = {
  profile: 'bidcraft_profile_v2',
  projects: 'bidcraft_projects_v2',
  config: 'bidcraft_config_v2',
  llm: 'bidcraft_llm_v1',
  history: 'bidcraft_history_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/private-mode errors gracefully
  }
}

export function loadProfile(): UserProfile {
  return safeRead<UserProfile>(KEYS.profile, SAMPLE_PROFILE);
}
export function saveProfile(profile: UserProfile): void {
  safeWrite(KEYS.profile, profile);
}

export function loadProjects(): PortfolioProject[] {
  return safeRead<PortfolioProject[]>(KEYS.projects, SAMPLE_PROJECTS);
}
export function saveProjects(projects: PortfolioProject[]): void {
  safeWrite(KEYS.projects, projects);
}

export function loadPromptConfig(): PromptConfig {
  return {
    ...DEFAULT_PROMPT_CONFIG,
    ...safeRead<Partial<PromptConfig>>(KEYS.config, {}),
  };
}
export function savePromptConfig(config: PromptConfig): void {
  safeWrite(KEYS.config, config);
}

export function loadLlmSettings(): LlmSettings {
  return {
    ...DEFAULT_LLM_SETTINGS,
    ...safeRead<Partial<LlmSettings>>(KEYS.llm, {}),
  };
}
export function saveLlmSettings(settings: LlmSettings): void {
  safeWrite(KEYS.llm, settings);
}

export function loadHistory(): HistoryItem[] {
  return safeRead<HistoryItem[]>(KEYS.history, []);
}
export function saveHistory(history: HistoryItem[]): void {
  safeWrite(KEYS.history, history.slice(0, 40));
}

export function createExportPayload(
  profile: UserProfile,
  projects: PortfolioProject[],
  history: HistoryItem[]
): AppDataExport {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    projects,
    history,
  };
}

export function parseImportPayload(jsonText: string): AppDataExport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON file. Choose a BidCraft backup JSON file.');
  }

  const obj = parsed as Partial<AppDataExport>;
  if (!obj || typeof obj !== 'object' || !obj.profile || !Array.isArray(obj.projects)) {
    throw new Error('Backup file is missing required profile or projects data.');
  }

  return {
    version: obj.version ?? 1,
    exportedAt: obj.exportedAt ?? new Date().toISOString(),
    profile: obj.profile,
    projects: obj.projects,
    history: Array.isArray(obj.history) ? obj.history : [],
  };
}

