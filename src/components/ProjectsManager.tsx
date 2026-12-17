import { useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { PortfolioProject } from '../types';

interface ProjectsManagerProps {
  projects: PortfolioProject[];
  onSaveProjects: (next: PortfolioProject[]) => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  title: '',
  industry: '',
  techStackText: '',
  problem: '',
  solution: '',
  outcomeMetric: '',
  url: '',
  talkingPoints: '',
};

export function ProjectsManager({
  projects,
  onSaveProjects,
  onNotify,
}: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setIsCreating(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setIsCreating(false);
    setEditingId(p.id);
    setError(null);
    setForm({
      title: p.title,
      industry: p.industry,
      techStackText: p.techStack.join(', '),
      problem: p.problem,
      solution: p.solution,
      outcomeMetric: p.outcomeMetric,
      url: p.url,
      talkingPoints: p.talkingPoints,
    });
  };

  const closeForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Project title is required.');
      return;
    }

    const techStack = form.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const record: PortfolioProject = {
      id: editingId ?? `proj-${Date.now()}`,
      title: form.title.trim(),
      industry: form.industry.trim(),
      techStack,
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      outcomeMetric: form.outcomeMetric.trim(),
      url: form.url.trim(),
      talkingPoints: form.talkingPoints.trim(),
    };

    if (editingId) {
      onSaveProjects(projects.map((p) => (p.id === editingId ? record : p)));
      onNotify('Project updated');
    } else {
      onSaveProjects([record, ...projects]);
      onNotify('Project added');
    }
    closeForm();
  };

  const handleDelete = (id: string) => {
    onSaveProjects(projects.filter((p) => p.id !== id));
    if (editingId === id) closeForm();
    onNotify('Project deleted');
  };

  const showForm = isCreating || editingId !== null;

  return (
    <div className="narrow-container stack-v">
      <div className="row-between">
        <div>
          <h1 className="panel-title" style={{ fontSize: 'var(--text-xl)' }}>
            Portfolio projects
          </h1>
          <p className="field-hint" style={{ margin: '4px 0 0' }}>
            Tag each project with its tech stack and concrete metrics. BidCraft matches these automatically when you paste a job description.
          </p>
        </div>
        {!showForm && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={15} />
            Add project
          </button>
        )}
      </div>

      {showForm && (
        <form className="panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <h2 className="panel-title">
              {editingId ? 'Edit project' : 'New portfolio project'}
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={closeForm}
              aria-label="Close form"
            >
              <X size={15} />
            </button>
          </div>
          <div className="panel-body stack-v-sm">
            {error && <div className="alert-error">{error}</div>}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="proj-title" className="field-label">
                  Project title
                </label>
                <input
                  id="proj-title"
                  className="input"
                  placeholder="e.g. Multi-Tenant SaaS Billing Portal"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="proj-industry" className="field-label">
                  <span>Industry / client type</span>
                  <span className="field-hint">Optional</span>
                </label>
                <input
                  id="proj-industry"
                  className="input"
                  placeholder="e.g. B2B SaaS / Fintech"
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="proj-stack" className="field-label">
                <span>Tech stack &amp; keywords (comma-separated)</span>
                <span className="field-hint">Used for auto-matching jobs</span>
              </label>
              <input
                id="proj-stack"
                className="input"
                placeholder="Next.js, React, TypeScript, PostgreSQL, Stripe, Prisma"
                value={form.techStackText}
                onChange={(e) =>
                  setForm({ ...form, techStackText: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="proj-outcome" className="field-label">
                Quantified result / outcome
              </label>
              <input
                id="proj-outcome"
                className="input"
                placeholder="e.g. Cut mobile LCP from 4.6s to 1.4s and lifted checkout conversion by 19%"
                value={form.outcomeMetric}
                onChange={(e) =>
                  setForm({ ...form, outcomeMetric: e.target.value })
                }
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="proj-problem" className="field-label">
                  Client problem
                </label>
                <textarea
                  id="proj-problem"
                  className="textarea textarea-sm"
                  placeholder="What was broken or missing before you stepped in?"
                  value={form.problem}
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="proj-solution" className="field-label">
                  What you built
                </label>
                <textarea
                  id="proj-solution"
                  className="textarea textarea-sm"
                  placeholder="Architecture, key integrations, or technical fix you delivered."
                  value={form.solution}
                  onChange={(e) => setForm({ ...form, solution: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="proj-url" className="field-label">
                  <span>Live URL / GitHub / Case study</span>
                  <span className="field-hint">Optional</span>
                </label>
                <input
                  id="proj-url"
                  type="url"
                  className="input"
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="proj-talking" className="field-label">
                  <span>Key technical talking points</span>
                  <span className="field-hint">Optional</span>
                </label>
                <input
                  id="proj-talking"
                  className="input"
                  placeholder="e.g. Webhook idempotency, RBAC, zero-downtime migration"
                  value={form.talkingPoints}
                  onChange={(e) =>
                    setForm({ ...form, talkingPoints: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save changes' : 'Save project'}
              </button>
            </div>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects added yet</h3>
          <p>
            Add 2–5 past projects with concrete outcomes so BidCraft can automatically match proof points to every Upwork job.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={15} />
            Add your first project
          </button>
        </div>
      ) : (
        <div className="stack-v-sm">
          {projects.map((p) => (
            <article key={p.id} className="project-card">
              <div className="row-between">
                <div>
                  <h3 className="project-card-title">{p.title}</h3>
                  {p.industry && (
                    <span className="field-hint">{p.industry}</span>
                  )}
                </div>
                <div className="row">
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-ghost"
                    >
                      <ExternalLink size={14} />
                      Link
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => openEdit(p)}
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(p.id)}
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>

              {p.techStack.length > 0 && (
                <div className="row">
                  {p.techStack.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="project-detail-grid">
                <div>
                  <div className="project-detail-label">Outcome</div>
                  <div>{p.outcomeMetric || '—'}</div>
                </div>
                <div>
                  <div className="project-detail-label">Solution</div>
                  <div>{p.solution || '—'}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

