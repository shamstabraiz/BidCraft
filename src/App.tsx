import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  History,
  Terminal,
  UserCheck,
} from 'lucide-react';
import { ProfileEditor } from './components/ProfileEditor';
import { ProjectsManager } from './components/ProjectsManager';
import { SettingsHistory } from './components/SettingsHistory';
import { Workbench } from './components/Workbench';
import {
  extractJobSignals,
  getAutoSelectedProjectIds,
  rankProjectsForJob,
} from './lib/matcher';
import { buildMasterPrompt } from './lib/promptBuilder';
import {
  loadHistory,
  loadLlmSettings,
  loadProfile,
  loadProjects,
  loadPromptConfig,
  saveHistory,
  saveLlmSettings,
  saveProfile,
  saveProjects,
  savePromptConfig,
} from './lib/storage';
import type {
  HistoryItem,
  LlmSettings,
  PortfolioProject,
  PromptConfig,
  UserProfile,
} from './types';

type NavTab = 'workbench' | 'projects' | 'profile' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('workbench');
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [projects, setProjects] = useState<PortfolioProject[]>(() =>
    loadProjects()
  );
  const [config, setConfig] = useState<PromptConfig>(() => loadPromptConfig());
  const [llmSettings, setLlmSettings] = useState<LlmSettings>(() =>
    loadLlmSettings()
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

  const [jobDescription, setJobDescription] = useState('');
  const [manualProjectOverride, setManualProjectOverride] = useState(false);
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(() =>
    projects.slice(0, 2).map((p) => p.id)
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

  const detectedSignals = useMemo(
    () => extractJobSignals(jobDescription),
    [jobDescription]
  );

  const rankedProjects = useMemo(
    () => rankProjectsForJob(jobDescription, projects),
    [jobDescription, projects]
  );

  // Auto-select top 2 matching projects whenever the job description changes (unless user toggled manually for this job)
  useEffect(() => {
    if (!manualProjectOverride) {
      setSelectedProjectIds(getAutoSelectedProjectIds(rankedProjects, 2));
    }
  }, [rankedProjects, manualProjectOverride]);

  const handleJobDescriptionChange = (val: string) => {
    setJobDescription(val);
    setManualProjectOverride(false);
  };

  const handleToggleProject = (id: string) => {
    setManualProjectOverride(true);
    setSelectedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAutoSelectBest = () => {
    setManualProjectOverride(false);
    setSelectedProjectIds(getAutoSelectedProjectIds(rankedProjects, 2));
    showToast('Selected top matching projects');
  };

  const selectedProjects = useMemo(
    () =>
      rankedProjects
        .map((r) => r.project)
        .filter((p) => selectedProjectIds.includes(p.id)),
    [rankedProjects, selectedProjectIds]
  );

  const masterPrompt = useMemo(
    () =>
      buildMasterPrompt({
        profile,
        selectedProjects,
        jobDescription,
        config,
        detectedSignals,
      }),
    [profile, selectedProjects, jobDescription, config, detectedSignals]
  );

  // Keyboard shortcut: Ctrl/Cmd + Shift + C copies master prompt from anywhere in Workbench
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        activeTab === 'workbench' &&
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'c'
      ) {
        e.preventDefault();
        navigator.clipboard
          .writeText(masterPrompt)
          .then(() => showToast('Master prompt copied'))
          .catch(() => showToast('Copy failed'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, masterPrompt, showToast]);

  const handleSaveProfile = (next: UserProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const handleSaveProjects = (next: PortfolioProject[]) => {
    setProjects(next);
    saveProjects(next);
    setSelectedProjectIds((prev) =>
      prev.filter((id) => next.some((p) => p.id === id))
    );
  };

  const handleConfigChange = (next: PromptConfig) => {
    setConfig(next);
    savePromptConfig(next);
  };

  const handleSaveLlmSettings = (next: LlmSettings) => {
    setLlmSettings(next);
    saveLlmSettings(next);
  };

  const handleSaveHistory = (generatedBid?: string) => {
    const firstLine =
      jobDescription
        .trim()
        .split('\n')
        .find((l) => l.trim().length > 0) ?? 'Untitled Upwork job';
    const snippet =
      firstLine.length > 88 ? `${firstLine.slice(0, 85).trimEnd()}...` : firstLine;

    const item: HistoryItem = {
      id: `hist-${Date.now()}`,
      createdAt: new Date().toISOString(),
      jobTitleSnippet: snippet,
      jobDescription,
      matchedProjectIds: selectedProjectIds,
      masterPrompt,
      generatedBid,
    };

    const next = [item, ...history].slice(0, 40);
    setHistory(next);
    saveHistory(next);
    showToast('Saved to history');
  };

  const handleLoadHistoryItem = (item: HistoryItem) => {
    setJobDescription(item.jobDescription);
    setSelectedProjectIds(item.matchedProjectIds);
    setManualProjectOverride(true);
    setActiveTab('workbench');
    showToast('Loaded job from history');
  };

  const handleDeleteHistoryItem = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
    showToast('Removed from history');
  };

  const handleImportAll = (
    nextProfile: UserProfile,
    nextProjects: PortfolioProject[],
    nextHistory: HistoryItem[]
  ) => {
    handleSaveProfile(nextProfile);
    handleSaveProjects(nextProjects);
    setHistory(nextHistory);
    saveHistory(nextHistory);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              BC
            </span>
            <div>
              <div className="brand-title">BidCraft</div>
              <div className="brand-sub">Upwork master prompt workbench</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Primary navigation">
            <button
              type="button"
              aria-current={activeTab === 'workbench' ? 'page' : undefined}
              className={`nav-tab ${activeTab === 'workbench' ? 'active' : ''}`}
              onClick={() => setActiveTab('workbench')}
            >
              <Terminal size={15} />
              Workbench
            </button>
            <button
              type="button"
              aria-current={activeTab === 'projects' ? 'page' : undefined}
              className={`nav-tab ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              <Briefcase size={15} />
              Projects
              <span className="nav-badge">{projects.length}</span>
            </button>
            <button
              type="button"
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <UserCheck size={15} />
              Profile
            </button>
            <button
              type="button"
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <History size={15} />
              History &amp; API
              {history.length > 0 && (
                <span className="nav-badge">{history.length}</span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="main-container">
        {activeTab === 'workbench' && (
          <div className="page-intro">
            <h1 className="page-h1">
              Upwork master prompts.{' '}
              <span className="muted">Matched to your shipped work.</span>
            </h1>
            <div className="page-intro-meta">
              {profile.name || 'Engineer'} · {projects.length} projects indexed
            </div>
          </div>
        )}
        {profile.isSampleData && activeTab === 'workbench' && (
          <div className="sample-banner" role="status">
            <span>
              Loaded with sample Full-Stack Developer profile &amp; projects so you can test matching right away. Replace them with your real info when ready.
            </span>
            <div className="sample-banner-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setActiveTab('profile')}
              >
                Edit my profile
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setActiveTab('projects')}
              >
                Edit my projects
              </button>
            </div>
          </div>
        )}

        {activeTab === 'workbench' && (
          <Workbench
            profile={profile}
            jobDescription={jobDescription}
            onJobDescriptionChange={handleJobDescriptionChange}
            config={config}
            onConfigChange={handleConfigChange}
            detectedSignals={detectedSignals}
            rankedProjects={rankedProjects}
            selectedProjectIds={selectedProjectIds}
            onToggleProject={handleToggleProject}
            onAutoSelectBest={handleAutoSelectBest}
            masterPrompt={masterPrompt}
            llmSettings={llmSettings}
            onSaveHistory={handleSaveHistory}
            onOpenSettings={() => setActiveTab('settings')}
            onCopySuccess={showToast}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsManager
            projects={projects}
            onSaveProjects={handleSaveProjects}
            onNotify={showToast}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileEditor
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onNotify={showToast}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsHistory
            llmSettings={llmSettings}
            onSaveLlmSettings={handleSaveLlmSettings}
            profile={profile}
            projects={projects}
            history={history}
            onLoadHistoryItem={handleLoadHistoryItem}
            onDeleteHistoryItem={handleDeleteHistoryItem}
            onImportAll={handleImportAll}
            onNotify={showToast}
          />
        )}
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}

