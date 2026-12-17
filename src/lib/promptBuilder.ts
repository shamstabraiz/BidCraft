import {
  HOOK_STYLE_META,
  JOB_TYPE_META,
  LENGTH_META,
  TONE_META,
} from '../data/presets';
import type { PortfolioProject, PromptConfig, UserProfile } from '../types';

export interface BuildMasterPromptInput {
  profile: UserProfile;
  selectedProjects: PortfolioProject[];
  jobDescription: string;
  config: PromptConfig;
  detectedSignals: string[];
}

export function buildMasterPrompt({
  profile,
  selectedProjects,
  jobDescription,
  config,
  detectedSignals,
}: BuildMasterPromptInput): string {
  const hookMeta = HOOK_STYLE_META[config.hookStyle];
  const toneMeta = TONE_META[config.tone];
  const jobTypeMeta = JOB_TYPE_META[config.jobType];
  const lengthMeta = LENGTH_META[config.length];

  const bannedList =
    profile.bannedWords.length > 0
      ? profile.bannedWords.map((w) => `"${w}"`).join(', ')
      : '"I hope this finds you well", "Dear Hiring Manager", "robust", "seamless", "leverage", "delve"';

  const voiceRulesBlock =
    profile.voiceRules.length > 0
      ? profile.voiceRules.map((rule) => `- ${rule}`).join('\n')
      : '- Use contractions naturally and vary sentence length.';

  const projectsBlock =
    selectedProjects.length > 0
      ? selectedProjects
          .map((p, idx) => {
            const lines = [
              `### Project ${idx + 1}: ${p.title}${p.industry ? ` (${p.industry})` : ''}`,
              `- Tech Stack: ${p.techStack.join(', ') || 'Not specified'}`,
              `- Problem Solved: ${p.problem || 'Not specified'}`,
              `- Solution Built: ${p.solution || 'Not specified'}`,
              `- Quantified Outcome: ${p.outcomeMetric || 'Not specified'}`,
            ];
            if (p.url.trim()) {
              lines.push(`- Reference Link: ${p.url.trim()}`);
            }
            if (p.talkingPoints.trim()) {
              lines.push(`- Key Technical Angles: ${p.talkingPoints.trim()}`);
            }
            return lines.join('\n');
          })
          .join('\n\n')
      : 'No specific past projects selected. Draw briefly from my general full-stack experience above without inventing fake projects or metrics.';

  const questionInstruction = config.includeQuestions
    ? '3. **Mini-Plan or 1–2 Sharp Technical Questions**: Ask 1–2 concise, insightful questions about their architecture, edge cases, or constraints (or give a tight 3-bullet approach) to shift the dynamic into a peer-to-peer consultation.'
    : '3. **Brief Execution Plan (2–3 Bullets)**: Outline the concrete first 2–3 steps you would take to ship this cleanly and de-risk the work.';

  const auditOfferInstruction = config.offerAuditOrLoom
    ? '- Include a low-friction value offer (e.g., offering a 2-minute Loom walkthrough or a quick audit of their repo/URL before they commit).'
    : '';

  const clientGreetingNote = config.clientName.trim()
    ? `Client name: ${config.clientName.trim()} (put the greeting INLINE on line 1 right into the hook, e.g., "Hi ${config.clientName.trim()}, [hook...]", with NO line break after the name so you never waste line 1 of the preview).`
    : 'No client name provided: do NOT write "Dear Hiring Manager" or put a standalone "Hi," on its own line. Jump straight into the hook on line 1 (or use an inline "Hey, [hook...]").';

  const customAngleBlock = config.customAngle.trim()
    ? `\n### My Specific Observation / Angle to Emphasize\n${config.customAngle.trim()}\n`
    : '';

  const signalsLine =
    detectedSignals.length > 0
      ? `Detected key skills/topics in job post: ${detectedSignals.join(', ')}`
      : 'No explicit tech keywords auto-detected; read the full job post carefully for stack and domain cues.';

  const jdContent = jobDescription.trim()
    ? jobDescription.trim()
    : '[PASTE THE UPWORK JOB DESCRIPTION HERE]';

  return `# MASTER PROMPT: HIGH-CONVERTING UPWORK PROPOSAL

## 1. ROLE & OBJECTIVE
You are ghostwriting an Upwork proposal as **${profile.name || 'a senior full-stack software engineer'}**.
Your ONLY goal is to earn a reply or a quick 10-minute discovery call, NOT to recite a resume or close the entire contract in one message.

Write a proposal that sounds unmistakably like a sharp, busy human engineer who read the client's post carefully.

---

## 2. CRITICAL UPWORK & ANTI-AI RULES (NON-NEGOTIABLE)
- **The 2-Line Preview Rule (Keep Lines 1 and 2 Together)**: Upwork only shows the first 2 lines (~150 to 180 characters) in the client's applicant list before they click "View More". Keep lines 1 and 2 **together as ONE unbroken opening paragraph**. NEVER put a standalone greeting like "Hi [Name]," on its own line followed by a blank line, because that wastes half the preview. Make the entire first 2-line block a sharp, high-impact hook tied directly to THEIR problem.
- **NO Em Dashes**: NEVER use em dashes ("—") or en dashes ("–") anywhere in the proposal. They are an instant AI giveaway. Use commas, periods, colons, or parentheses instead.
- **Never start the first sentence with "I" or your bio** (e.g., never write "I am a full-stack developer with X years of experience").
- **Never echo the job description back** (e.g., never write "I see you are looking for a developer to build...").
- **Target Length**: Strictly **${lengthMeta.wordRange}**. Keep paragraphs 1 to 3 lines max so it skims cleanly on a phone.
- **Banned AI Clichés & Buzzwords**: NEVER use any of these words/phrases: ${bannedList}.
- **Truthfulness**: Only reference facts, tech skills, metrics, and links explicitly provided in MY PROFILE or RELEVANT PAST PROJECTS below. Never fabricate experience or numbers.
- **Upwork Link Compliance**: NEVER include personal portfolio website URLs, email addresses, or off-platform contact details (Upwork TOS violation). You may include my GitHub (${profile.githubUrl || 'if provided'}) or a live product URL from the matched projects when directly relevant.
- **Tone**: ${toneMeta.label}: ${toneMeta.promptDirective}
- **Job Type Focus (${jobTypeMeta.label})**: ${jobTypeMeta.promptDirective}

### Personal Voice Rules
${voiceRulesBlock}

---

## 3. REQUIRED PROPOSAL STRUCTURE
1. **The Hook (First 1 to 2 Lines, ${hookMeta.label})**: ${hookMeta.promptDirective} ${clientGreetingNote}
2. **One Piece of Relevant Proof (1 to 2 Sentences)**: Pull ONE concrete, relevant result or shipped project from the matched projects below (include its link naturally if provided). Do not dump a list of everything I've ever built.
${questionInstruction}
4. **Low-Friction Call to Action**: End with an easy-to-answer closing line inspired by: "${profile.preferredCta || 'Happy to jump on a quick 10-minute call to map this out.'}"${auditOfferInstruction ? `\n${auditOfferInstruction}` : ''}
5. **Sign-off**: Simple, human sign-off ("Best,\n${profile.name || '[Your Name]'}" or "Thanks,\n${profile.name || '[Your Name]'}").

---

## 4. MY PROFILE & EXPERIENCE
- **Name**: ${profile.name || '[Your Name]'}
- **Role / Positioning**: ${profile.roleTitle || 'Full-Stack Web Developer'}
- **Experience**: ${profile.yearsExperience || 'Not specified'}
- **GitHub (Upwork-safe)**: ${profile.githubUrl || 'Not specified'}
- **Default Rate**: ${profile.hourlyRate || 'Not specified'}
- **Certifications & Recognition**: ${profile.certifications || 'Not specified'}
- **Core Tech Stack**: ${profile.coreStack.join(', ') || 'Not specified'}
- **Summary**: ${profile.positioningSummary || 'Not specified'}
- **Availability / Timezone**: ${profile.timezoneAvailability || 'Not specified'}

---

## 5. RELEVANT PAST PROJECTS TO DRAW FROM
${projectsBlock}

---

## 6. TARGET UPWORK JOB DESCRIPTION
${signalsLine}
${customAngleBlock}
\`\`\`text
${jdContent}
\`\`\`

---

## 7. OUTPUT FORMAT
Output ONLY the ready-to-send Upwork proposal text (no preamble, no "Here is your proposal:", no markdown title headers).
After the proposal, add a \`---\` divider and a 1-line check showing the exact first 180 characters (the Upwork inbox preview) and word count so I can verify the hook before sending.`;
}

export function estimateTokens(text: string): number {
  if (!text.trim()) return 0;
  return Math.ceil(text.trim().length / 4);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

