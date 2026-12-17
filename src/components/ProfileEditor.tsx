import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { BLANK_PROFILE, SAMPLE_PROFILE } from '../data/presets';
import type { UserProfile } from '../types';

interface ProfileEditorProps {
  profile: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
  onNotify: (msg: string) => void;
}

export function ProfileEditor({
  profile,
  onSaveProfile,
  onNotify,
}: ProfileEditorProps) {
  const [name, setName] = useState(profile.name);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience);
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl ?? '');
  const [hourlyRate, setHourlyRate] = useState(profile.hourlyRate ?? '');
  const [certifications, setCertifications] = useState(profile.certifications ?? '');
  const [coreStackText, setCoreStackText] = useState(profile.coreStack.join(', '));
  const [positioningSummary, setPositioningSummary] = useState(
    profile.positioningSummary
  );
  const [timezoneAvailability, setTimezoneAvailability] = useState(
    profile.timezoneAvailability
  );
  const [preferredCta, setPreferredCta] = useState(profile.preferredCta);
  const [voiceRulesText, setVoiceRulesText] = useState(
    profile.voiceRules.join('\n')
  );
  const [bannedWordsText, setBannedWordsText] = useState(
    profile.bannedWords.join(', ')
  );

  const syncFromProfile = (p: UserProfile) => {
    setName(p.name);
    setRoleTitle(p.roleTitle);
    setYearsExperience(p.yearsExperience);
    setGithubUrl(p.githubUrl ?? '');
    setHourlyRate(p.hourlyRate ?? '');
    setCertifications(p.certifications ?? '');
    setCoreStackText(p.coreStack.join(', '));
    setPositioningSummary(p.positioningSummary);
    setTimezoneAvailability(p.timezoneAvailability);
    setPreferredCta(p.preferredCta);
    setVoiceRulesText(p.voiceRules.join('\n'));
    setBannedWordsText(p.bannedWords.join(', '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: UserProfile = {
      name: name.trim(),
      roleTitle: roleTitle.trim(),
      yearsExperience: yearsExperience.trim(),
      githubUrl: githubUrl.trim(),
      hourlyRate: hourlyRate.trim(),
      certifications: certifications.trim(),
      coreStack: coreStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      positioningSummary: positioningSummary.trim(),
      timezoneAvailability: timezoneAvailability.trim(),
      preferredCta: preferredCta.trim(),
      voiceRules: voiceRulesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      bannedWords: bannedWordsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isSampleData: false,
    };
    onSaveProfile(next);
    onNotify('Profile & voice rules saved');
  };

  const handleClearToBlank = () => {
    syncFromProfile(BLANK_PROFILE);
    onSaveProfile(BLANK_PROFILE);
    onNotify('Cleared sample profile');
  };

  const handleLoadSample = () => {
    syncFromProfile(SAMPLE_PROFILE);
    onSaveProfile(SAMPLE_PROFILE);
    onNotify('Sample profile restored');
  };

  return (
    <form className="narrow-container stack-v" onSubmit={handleSubmit}>
      <div className="row-between">
        <div>
          <h1 className="panel-title" style={{ fontSize: 'var(--text-xl)' }}>
            Profile &amp; voice rules
          </h1>
          <p className="field-hint" style={{ margin: '4px 0 0' }}>
            Everything here is injected into every Master Prompt so the LLM writes in your real voice with your actual experience.
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleClearToBlank}
          >
            Reset to blank
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={handleLoadSample}
          >
            <RotateCcw size={14} />
            Restore default profile
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={15} />
            Save profile
          </button>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Identity &amp; positioning</h2>
        </div>
        <div className="panel-body stack-v-sm">
          <div className="grid-2">
            <div className="field">
              <label htmlFor="prof-name" className="field-label">
                Your name
              </label>
              <input
                id="prof-name"
                className="input"
                placeholder="e.g. Shams"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="prof-exp" className="field-label">
                Experience headline
              </label>
              <input
                id="prof-exp"
                className="input"
                placeholder="e.g. 5+ years building full-stack SaaS & web apps"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="prof-role" className="field-label">
              Role / specialization
            </label>
            <input
              id="prof-role"
              className="input"
              placeholder="e.g. Full-Stack Engineer (React, Next.js, Node.js, PostgreSQL)"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="prof-github" className="field-label">
                <span>GitHub URL</span>
                <span className="field-hint">Upwork-safe (avoid personal portfolio links)</span>
              </label>
              <input
                id="prof-github"
                type="url"
                className="input"
                placeholder="https://github.com/username"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="prof-rate" className="field-label">
                <span>Default hourly rate</span>
                <span className="field-hint">Optional context</span>
              </label>
              <input
                id="prof-rate"
                className="input"
                placeholder="e.g. $35/hr default"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="prof-certs" className="field-label">
              <span>Certifications &amp; recognition</span>
              <span className="field-hint">Optional credibility signals</span>
            </label>
            <input
              id="prof-certs"
              className="input"
              placeholder="e.g. Upwork Skill Certification — API Full Stack Development"
              value={certifications}
              onChange={(e) => setCertifications(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="prof-stack" className="field-label">
              Core tech stack (comma-separated)
            </label>
            <input
              id="prof-stack"
              className="input"
              placeholder="TypeScript, React, Next.js, Node.js, PostgreSQL, AWS"
              value={coreStackText}
              onChange={(e) => setCoreStackText(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="prof-summary" className="field-label">
              Positioning summary (1–2 sentences)
            </label>
            <textarea
              id="prof-summary"
              className="textarea textarea-sm"
              placeholder="Who you help and the concrete problems you solve best..."
              value={positioningSummary}
              onChange={(e) => setPositioningSummary(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="prof-tz" className="field-label">
                Availability &amp; timezone overlap
              </label>
              <input
                id="prof-tz"
                className="input"
                placeholder="e.g. 30 hrs/week, overlaps US Eastern mornings"
                value={timezoneAvailability}
                onChange={(e) => setTimezoneAvailability(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="prof-cta" className="field-label">
                Preferred low-friction CTA
              </label>
              <input
                id="prof-cta"
                className="input"
                placeholder="e.g. Open to a quick 10-minute call this week to map this out."
                value={preferredCta}
                onChange={(e) => setPreferredCta(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Writing voice &amp; anti-AI guardrails</h2>
        </div>
        <div className="panel-body stack-v-sm">
          <div className="field">
            <label htmlFor="prof-voice" className="field-label">
              <span>Personal voice rules (one per line)</span>
              <span className="field-hint">Injected directly into the Master Prompt</span>
            </label>
            <textarea
              id="prof-voice"
              className="textarea"
              value={voiceRulesText}
              onChange={(e) => setVoiceRulesText(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="prof-banned" className="field-label">
              <span>Banned AI clichés &amp; buzzwords (comma-separated)</span>
              <span className="field-hint">Also used by the AI-Slop Scanner</span>
            </label>
            <textarea
              id="prof-banned"
              className="textarea textarea-sm"
              value={bannedWordsText}
              onChange={(e) => setBannedWordsText(e.target.value)}
            />
          </div>
        </div>
      </section>
    </form>
  );
}

