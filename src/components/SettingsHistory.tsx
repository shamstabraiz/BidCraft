import { useRef, useState } from 'react';
import {
  Copy,
  Download,
  KeyRound,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { createExportPayload, parseImportPayload } from '../lib/storage';
import type {
  HistoryItem,
  LlmProvider,
  LlmSettings,
  PortfolioProject,
  UserProfile,
} from '../types';

interface SettingsHistoryProps {
  llmSettings: LlmSettings;
  onSaveLlmSettings: (next: LlmSettings) => void;
  profile: UserProfile;
  projects: PortfolioProject[];
  history: HistoryItem[];
  onLoadHistoryItem: (item: HistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onImportAll: (
    profile: UserProfile,
    projects: PortfolioProject[],
    history: HistoryItem[]
  ) => void;
  onNotify: (msg: string) => void;
}

export function SettingsHistory({
  llmSettings,
  onSaveLlmSettings,
  profile,
  projects,
  history,
  onLoadHistoryItem,
  onDeleteHistoryItem,
  onImportAll,
  onNotify,
}: SettingsHistoryProps) {
  const [provider, setProvider] = useState<LlmProvider>(llmSettings.provider);
  const [apiKey, setApiKey] = useState(llmSettings.apiKey);
  const [baseUrl, setBaseUrl] = useState(llmSettings.baseUrl);
  const [model, setModel] = useState(llmSettings.model);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleProviderChange = (nextProvider: LlmProvider) => {
    setProvider(nextProvider);
    if (nextProvider === 'gemini' && (!model || model.startsWith('gpt'))) {
      setModel('gemini-2.5-flash');
    } else if (
      nextProvider === 'openai-compatible' &&
      (!model || model.startsWith('gemini'))
    ) {
      setModel('gpt-4o-mini');
    }
  };

  const handleSaveLlm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveLlmSettings({
      provider,
      apiKey: apiKey.trim(),
      baseUrl: baseUrl.trim() || 'https://api.openai.com/v1',
      model: model.trim(),
    });
    onNotify('LLM settings saved locally');
  };

  const handleExport = () => {
    const payload = createExportPayload(profile, projects, history);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bidcraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup exported as JSON');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportPayload(text);
      onImportAll(imported.profile, imported.projects, imported.history);
      onNotify('Backup imported successfully');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to import backup.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const copyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Prompt copied from history');
    } catch {
      onNotify('Copy failed');
    }
  };

  return (
    <div className="narrow-container stack-v">
      <div>
        <h1 className="panel-title" style={{ fontSize: 'var(--text-xl)' }}>
          History, backup &amp; optional LLM API
        </h1>
        <p className="field-hint" style={{ margin: '4px 0 0' }}>
          All data stays in your browser. Export a JSON backup anytime to move between machines.
        </p>
      </div>

      {/* Optional LLM API Settings */}
      <form className="panel" onSubmit={handleSaveLlm}>
        <div className="panel-header">
          <div className="row">
            <KeyRound size={16} />
            <h2 className="panel-title">Optional in-app LLM settings</h2>
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            <Save size={14} />
            Save API settings
          </button>
        </div>
        <div className="panel-body stack-v-sm">
          <p className="field-hint" style={{ margin: 0 }}>
            Leave blank if you only want to copy the Master Prompt into ChatGPT/Claude/Gemini manually. If configured, your key is saved only in local browser storage and sent directly to your chosen provider.
          </p>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="llm-provider" className="field-label">
                Provider
              </label>
              <select
                id="llm-provider"
                className="select"
                value={provider}
                onChange={(e) =>
                  handleProviderChange(e.target.value as LlmProvider)
                }
              >
                <option value="gemini">Google Gemini API</option>
                <option value="openai-compatible">
                  OpenAI-Compatible (OpenAI, OpenRouter, Groq, Ollama)
                </option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="llm-model" className="field-label">
                Model name
              </label>
              <input
                id="llm-model"
                className="input"
                placeholder={
                  provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'
                }
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="llm-key" className="field-label">
                API key
              </label>
              <input
                id="llm-key"
                type="password"
                className="input"
                placeholder="Paste your API key..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                autoComplete="off"
              />
            </div>

            {provider === 'openai-compatible' && (
              <div className="field">
                <label htmlFor="llm-base-url" className="field-label">
                  Base URL
                </label>
                <input
                  id="llm-base-url"
                  className="input"
                  placeholder="https://api.openai.com/v1"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      </form>

      {/* JSON Backup */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Backup &amp; restore</h2>
        </div>
        <div className="panel-body stack-v-sm">
          {importError && <div className="alert-error">{importError}</div>}
          <div className="row">
            <button type="button" className="btn" onClick={handleExport}>
              <Download size={14} />
              Export JSON backup
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              Import JSON backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>
          <span className="field-hint">
            Includes your profile, voice rules, portfolio projects, and saved history (API keys are never exported).
          </span>
        </div>
      </section>

      {/* Saved History */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Saved prompts ({history.length})</h2>
        </div>
        <div className="panel-body">
          {history.length === 0 ? (
            <div className="empty-state">
              <h3>No saved prompts yet</h3>
              <p>
                Click &quot;Save&quot; in the Workbench to keep a record of jobs you bid on and reuse their master prompts.
              </p>
            </div>
          ) : (
            <div className="stack-v-sm">
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="match-title">{item.jobTitleSnippet}</div>
                    <div className="match-meta">
                      {new Date(item.createdAt).toLocaleString()} ·{' '}
                      {item.matchedProjectIds.length} project(s) attached
                    </div>
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onLoadHistoryItem(item)}
                    >
                      <RotateCcw size={13} />
                      Load
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => copyPrompt(item.masterPrompt)}
                    >
                      <Copy size={13} />
                      Copy prompt
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      aria-label="Delete saved prompt"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

