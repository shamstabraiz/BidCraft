import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  HOOK_STYLE_META,
  JOB_TYPE_META,
  LENGTH_META,
  TONE_META,
} from '../data/presets';
import { generateBidWithLlm } from '../lib/llmClient';
import { countWords, estimateTokens } from '../lib/promptBuilder';
import { checkProposalForSlop } from '../lib/slopChecker';
import type {
  HookStyle,
  JobType,
  LlmSettings,
  ProjectMatchResult,
  PromptConfig,
  ProposalLength,
  ProposalTone,
  UserProfile,
} from '../types';

interface WorkbenchProps {
  profile: UserProfile;
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  config: PromptConfig;
  onConfigChange: (next: PromptConfig) => void;
  detectedSignals: string[];
  rankedProjects: ProjectMatchResult[];
  selectedProjectIds: string[];
  onToggleProject: (id: string) => void;
  onAutoSelectBest: () => void;
  masterPrompt: string;
  llmSettings: LlmSettings;
  onSaveHistory: (generatedBid?: string) => void;
  onOpenSettings: () => void;
  onCopySuccess: (message: string) => void;
}

const SAMPLE_JOB_SNIPPET = `We're a B2B SaaS startup looking for a senior full-stack developer to help stabilize our Next.js + TypeScript app and finish our Stripe usage-based billing portal.

Right now our PostgreSQL reporting queries are slow (3–4s on larger accounts) and our Stripe webhooks occasionally drop subscription updates. We also want to clean up our Prisma schema and add team RBAC before our Series A launch next month.

Must have strong production experience with Next.js App Router, PostgreSQL optimization, and Stripe billing. Please share a relevant project you've shipped and how you'd approach debugging the webhook reliability first.`;

export function Workbench({
  profile,
  jobDescription,
  onJobDescriptionChange,
  config,
  onConfigChange,
  detectedSignals,
  rankedProjects,
  selectedProjectIds,
  onToggleProject,
  onAutoSelectBest,
  masterPrompt,
  llmSettings,
  onSaveHistory,
  onOpenSettings,
  onCopySuccess,
}: WorkbenchProps) {
  const [outputTab, setOutputTab] = useState<'prompt' | 'bid'>('prompt');
  const [copiedKey, setCopiedKey] = useState<'prompt' | 'bid' | null>(null);
  const [generatedBid, setGeneratedBid] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const promptWords = useMemo(() => countWords(masterPrompt), [masterPrompt]);
  const promptTokens = useMemo(() => estimateTokens(masterPrompt), [masterPrompt]);

  const slopResult = useMemo(() => {
    if (!generatedBid.trim()) return null;
    return checkProposalForSlop(
      generatedBid,
      profile.bannedWords,
      LENGTH_META[config.length].maxWords
    );
  }, [generatedBid, profile.bannedWords, config.length]);

  const handleCopy = async (text: string, kind: 'prompt' | 'bid') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      onCopySuccess(kind === 'prompt' ? 'Master prompt copied' : 'Proposal copied');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onCopySuccess('Copy failed — select the text manually');
    }
  };

  const handleGenerateBid = async () => {
    if (!jobDescription.trim()) {
      setGenError('Paste an Upwork job description on the left before generating a bid.');
      return;
    }
    setGenError(null);
    setIsGenerating(true);
    try {
      const result = await generateBidWithLlm(masterPrompt, llmSettings);
      setGeneratedBid(result);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Failed to generate proposal.');
    } finally {
      setIsGenerating(false);
    }
  };

  const hasApiKey = Boolean(llmSettings.apiKey.trim());

  return (
    <div className="workbench-grid">
      {/* LEFT PANE: Job Input, Signals, Style Controls, Matched Projects */}
      <div className="stack-v">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Upwork job description</h2>
            <div className="row">
              {!jobDescription.trim() && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onJobDescriptionChange(SAMPLE_JOB_SNIPPET)}
                >
                  Load sample job
                </button>
              )}
              {jobDescription.trim() && (
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => onJobDescriptionChange('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="panel-body stack-v-sm">
            <div className="field">
              <label htmlFor="job-desc-input" className="field-label">
                <span>Paste the full job post</span>
                <span className="field-hint">Projects auto-match as you paste</span>
              </label>
              <textarea
                id="job-desc-input"
                className="textarea"
                placeholder="Paste the client's Upwork job description here..."
                value={jobDescription}
                onChange={(e) => onJobDescriptionChange(e.target.value)}
              />
            </div>

            {detectedSignals.length > 0 && (
              <div className="field">
                <span className="field-label">Detected stack &amp; signals</span>
                <div className="row">
                  {detectedSignals.map((sig) => (
                    <span key={sig} className="chip chip-accent">
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="client-name" className="field-label">
                  <span>Client name</span>
                  <span className="field-hint">Optional</span>
                </label>
                <input
                  id="client-name"
                  type="text"
                  className="input"
                  placeholder="e.g. Sarah"
                  value={config.clientName}
                  onChange={(e) =>
                    onConfigChange({ ...config, clientName: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="custom-angle" className="field-label">
                  <span>Your specific observation</span>
                  <span className="field-hint">Optional</span>
                </label>
                <input
                  id="custom-angle"
                  type="text"
                  className="input"
                  placeholder="e.g. Checked their site — checkout lags on mobile"
                  value={config.customAngle}
                  onChange={(e) =>
                    onConfigChange({ ...config, customAngle: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Proposal strategy &amp; style</h2>
          </div>
          <div className="panel-body stack-v-sm">
            <div className="grid-2">
              <div className="field">
                <label htmlFor="hook-style" className="field-label">
                  2-line hook formula
                </label>
                <select
                  id="hook-style"
                  className="select"
                  value={config.hookStyle}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      hookStyle: e.target.value as HookStyle,
                    })
                  }
                >
                  {(Object.keys(HOOK_STYLE_META) as HookStyle[]).map((key) => (
                    <option key={key} value={key}>
                      {HOOK_STYLE_META[key].label}
                    </option>
                  ))}
                </select>
                <span className="field-hint">
                  {HOOK_STYLE_META[config.hookStyle].shortDesc}
                </span>
              </div>

              <div className="field">
                <label htmlFor="tone-select" className="field-label">
                  Tone
                </label>
                <select
                  id="tone-select"
                  className="select"
                  value={config.tone}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      tone: e.target.value as ProposalTone,
                    })
                  }
                >
                  {(Object.keys(TONE_META) as ProposalTone[]).map((key) => (
                    <option key={key} value={key}>
                      {TONE_META[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="job-type" className="field-label">
                  Engagement type
                </label>
                <select
                  id="job-type"
                  className="select"
                  value={config.jobType}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      jobType: e.target.value as JobType,
                    })
                  }
                >
                  {(Object.keys(JOB_TYPE_META) as JobType[]).map((key) => (
                    <option key={key} value={key}>
                      {JOB_TYPE_META[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="length-select" className="field-label">
                  Target length
                </label>
                <select
                  id="length-select"
                  className="select"
                  value={config.length}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      length: e.target.value as ProposalLength,
                    })
                  }
                >
                  {(Object.keys(LENGTH_META) as ProposalLength[]).map((key) => (
                    <option key={key} value={key}>
                      {LENGTH_META[key].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row" style={{ paddingTop: '4px' }}>
              <label className="check-option">
                <input
                  type="checkbox"
                  checked={config.includeQuestions}
                  onChange={(e) =>
                    onConfigChange({ ...config, includeQuestions: e.target.checked })
                  }
                />
                Include 1–2 sharp scoping questions
              </label>

              <label className="check-option">
                <input
                  type="checkbox"
                  checked={config.offerAuditOrLoom}
                  onChange={(e) =>
                    onConfigChange({ ...config, offerAuditOrLoom: e.target.checked })
                  }
                />
                Offer quick Loom / mini-audit
              </label>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              Matched projects ({selectedProjectIds.length} selected)
            </h2>
            {rankedProjects.length > 0 && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={onAutoSelectBest}
              >
                <Wand2 size={14} />
                Auto-pick top 2
              </button>
            )}
          </div>
          <div className="panel-body">
            {rankedProjects.length === 0 ? (
              <p className="field-hint" style={{ margin: 0 }}>
                No portfolio projects yet. Add projects in the Projects tab so the prompt includes real proof points.
              </p>
            ) : (
              <div className="match-list">
                {rankedProjects.map(({ project, score, matchedKeywords }) => {
                  const isSelected = selectedProjectIds.includes(project.id);
                  return (
                    <label
                      key={project.id}
                      className={`match-item ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleProject(project.id)}
                      />
                      <div className="match-content">
                        <div className="row-between">
                          <span className="match-title">{project.title}</span>
                          {score > 0 && (
                            <span className="chip chip-accent">
                              Match {score}
                            </span>
                          )}
                        </div>
                        <div className="match-meta">
                          {project.outcomeMetric || project.industry}
                        </div>
                        {matchedKeywords.length > 0 && (
                          <div className="match-tags">
                            {matchedKeywords.map((kw) => (
                              <span key={kw} className="chip">
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* RIGHT PANE: Compiled Master Prompt & Optional In-App Bid Generator */}
      <section className="panel output-panel">
        <div className="panel-header">
          <div className="output-tabs" role="tablist" aria-label="Output mode">
            <button
              type="button"
              role="tab"
              aria-selected={outputTab === 'prompt'}
              className={`output-tab ${outputTab === 'prompt' ? 'active' : ''}`}
              onClick={() => setOutputTab('prompt')}
            >
              <FileText size={15} />
              Master prompt
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={outputTab === 'bid'}
              className={`output-tab ${outputTab === 'bid' ? 'active' : ''}`}
              onClick={() => setOutputTab('bid')}
            >
              <Sparkles size={15} />
              Generate bid
            </button>
          </div>

          <div className="row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onSaveHistory(generatedBid || undefined)}
              disabled={!jobDescription.trim()}
              title="Save this job and prompt to local history"
            >
              <BookmarkPlus size={14} />
              Save
            </button>
            {outputTab === 'prompt' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => handleCopy(masterPrompt, 'prompt')}
              >
                {copiedKey === 'prompt' ? <Check size={14} /> : <Copy size={14} />}
                {copiedKey === 'prompt' ? 'Copied' : 'Copy master prompt'}
              </button>
            )}
          </div>
        </div>

        {outputTab === 'prompt' ? (
          <>
            <div className="metrics-bar">
              <span>
                {promptWords} words / ~{promptTokens} tokens
              </span>
              <span>Shortcut: Ctrl+Shift+C</span>
            </div>
            <pre className="prompt-pre" aria-label="Compiled master prompt">
              {masterPrompt}
            </pre>
          </>
        ) : (
          <div className="panel-body stack-v-sm">
            {!hasApiKey ? (
              <div className="preview-card row-between">
                <div>
                  <div className="match-title">No API key configured (optional)</div>
                  <div className="match-meta">
                    Paste any proposal draft below to test the Upwork 2-line preview &amp; AI-Slop Scanner, or add a Gemini / OpenAI key to generate directly here.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={onOpenSettings}
                >
                  Add API key
                </button>
              </div>
            ) : (
              <div className="row-between">
                <span className="field-hint">
                  Provider: <strong>{llmSettings.provider}</strong> ({llmSettings.model})
                </span>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleGenerateBid}
                    disabled={isGenerating || !jobDescription.trim()}
                  >
                    {isGenerating ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    {isGenerating ? 'Writing bid...' : 'Generate bid'}
                  </button>
                  {generatedBid && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopy(generatedBid, 'bid')}
                    >
                      {copiedKey === 'bid' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedKey === 'bid' ? 'Copied' : 'Copy bid'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {genError && <div className="alert-error">{genError}</div>}

            <div className="field">
              <label htmlFor="bid-draft-area" className="field-label">
                <span>Draft proposal &amp; live QA check</span>
                <span className="field-hint">
                  {hasApiKey
                    ? 'Generate above or paste a draft to inspect'
                    : 'Paste your LLM output here to check for AI clichés'}
                </span>
              </label>
              <textarea
                id="bid-draft-area"
                className="bid-textarea"
                placeholder="Paste a proposal draft from ChatGPT/Claude/Gemini (or generate one with your API key) to preview the exact Upwork 2-line cutoff and run the AI-Slop Scanner..."
                value={generatedBid}
                onChange={(e) => setGeneratedBid(e.target.value)}
              />
            </div>

            {slopResult && (
              <>
                <div className="preview-card">
                  <div className="preview-card-label">
                    <span>Upwork client inbox preview (first ~180 chars)</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      {slopResult.wordCount} words
                    </span>
                  </div>
                  <div className="preview-card-text">{slopResult.previewText}</div>
                </div>

                <div
                  className={`slop-box ${
                    slopResult.scoreLabel === 'Human'
                      ? 'good'
                      : slopResult.scoreLabel === 'Needs Polish'
                      ? 'warn'
                      : 'bad'
                  }`}
                >
                  <div className="row">
                    {slopResult.scoreLabel === 'Human' ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertTriangle size={16} />
                    )}
                    <strong>AI-Slop Scanner: {slopResult.scoreLabel}</strong>
                  </div>
                  {slopResult.warnings.length === 0 ? (
                    <div style={{ fontSize: 'var(--t-label)', marginTop: 4 }}>
                      No robotic openers, buzzwords, or &quot;I&quot;-first hooks detected. Ready to send.
                    </div>
                  ) : (
                    <ul className="slop-list">
                      {slopResult.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
