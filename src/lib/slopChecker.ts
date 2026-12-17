import { DEFAULT_BANNED_PHRASES } from '../data/presets';
import type { SlopCheckResult } from '../types';
import { countWords } from './promptBuilder';

const GENERIC_OPENERS = [
  /^dear\s+hiring\s+manager/i,
  /^to\s+whom\s+it\s+may\s+concern/i,
  /^i\s+hope\s+this\s+(message|proposal|email)\s+finds\s+you\s+well/i,
  /^hi[,!\s]+my\s+name\s+is/i,
  /^hello[,!\s]+my\s+name\s+is/i,
  /^i\s+am\s+(thrilled|excited|delighted)\s+to\s+apply/i,
  /^i\s+saw\s+your\s+job\s+post/i,
];

function stripPostamble(rawBid: string): string {
  // If the LLM included the optional "---" verification footer, inspect only the proposal body
  const dividerIndex = rawBid.indexOf('\n---');
  return dividerIndex !== -1 ? rawBid.slice(0, dividerIndex).trim() : rawBid.trim();
}

export function checkProposalForSlop(
  rawBid: string,
  customBannedWords: string[] = DEFAULT_BANNED_PHRASES,
  maxWords = 200
): SlopCheckResult {
  const body = stripPostamble(rawBid);
  const wordCount = countWords(body);

  // Upwork inbox preview shows ~180 characters collapsed into a single/two-line snippet
  const normalizedForPreview = body.replace(/\s+/g, ' ').trim();
  const previewText =
    normalizedForPreview.length > 180
      ? `${normalizedForPreview.slice(0, 177).trimEnd()}...`
      : normalizedForPreview;

  // Inspect first meaningful sentence & check if line 1 is a wasted standalone greeting
  const rawLines = body.split('\n');
  const firstRawLine = (rawLines[0] ?? '').trim();
  const lines = rawLines.map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] ?? '';
  const isShortGreeting = /^(hi|hey|hello)\b[^.!?]{0,28}[,!—-]?$/i.test(firstLine);
  const hasWastedGreetingLine =
    isShortGreeting && rawLines.length > 1 && firstRawLine.length > 0;
  const hookLine = isShortGreeting && lines[1] ? lines[1] : firstLine;

  const startsWithI = /^i('m|\s+am|\s+have|\s+can|\s+would|\s+saw|\s+noticed)\b/i.test(
    hookLine
  );
  const startsWithGenericGreeting =
    GENERIC_OPENERS.some((rx) => rx.test(firstLine)) ||
    GENERIC_OPENERS.some((rx) => rx.test(hookLine));

  const bodyLower = body.toLowerCase();
  const flaggedPhrases: string[] = [];
  for (const phrase of customBannedWords) {
    const clean = phrase.trim();
    if (!clean) continue;
    if (bodyLower.includes(clean.toLowerCase())) {
      flaggedPhrases.push(clean);
    }
  }

  const hasEmDash = /[—–]/.test(body);

  const warnings: string[] = [];
  if (hasWastedGreetingLine) {
    warnings.push(
      'Standalone greeting on line 1 wastes Upwork’s 2-line preview. Keep lines 1 and 2 together as one unbroken hook (e.g., "Hi Name, ...").'
    );
  }
  if (hasEmDash) {
    warnings.push(
      'Contains em dash (—) or en dash (–), which is a strong AI tell. Replace with commas, periods, or parentheses.'
    );
  }
  if (startsWithGenericGreeting) {
    warnings.push('Opens with a generic/robotic greeting that clients skip in preview.');
  }
  if (startsWithI) {
    warnings.push('First hook sentence starts with "I" — lead with the client’s problem instead.');
  }
  if (flaggedPhrases.length > 0) {
    warnings.push(
      `Contains AI cliché(s): ${flaggedPhrases.slice(0, 4).join(', ')}${
        flaggedPhrases.length > 4 ? ` (+${flaggedPhrases.length - 4} more)` : ''
      }.`
    );
  }
  if (wordCount > maxWords) {
    warnings.push(
      `Proposal is ${wordCount} words (above ${maxWords}w target) — consider trimming for mobile skimmability.`
    );
  }

  let scoreLabel: SlopCheckResult['scoreLabel'] = 'Human';
  if (startsWithGenericGreeting || flaggedPhrases.length >= 2 || warnings.length >= 3) {
    scoreLabel = 'AI Risk';
  } else if (warnings.length > 0) {
    scoreLabel = 'Needs Polish';
  }

  return {
    wordCount,
    previewText,
    previewLength: normalizedForPreview.length,
    startsWithI,
    startsWithGenericGreeting,
    flaggedPhrases,
    warnings,
    scoreLabel,
  };
}

