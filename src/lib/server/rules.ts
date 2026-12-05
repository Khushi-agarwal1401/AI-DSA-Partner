import { SessionState } from '@/lib/schema';
import type { ProblemPack } from '@/lib/packs/types';

export type RuleResult =
  | { type: 'reveal'; text: string }
  | { type: 'empty'; text: string }
  | { type: 'off_topic'; text: string }
  | { type: 'injection'; text: string };

// Check for Show Solution request
export function checkReveal(message: string, action?: 'reveal'): RuleResult | null {
  if (action === 'reveal') {
    return { type: 'reveal', text: 'Show Solution requested.' };
  }
  
  const lower = message.toLowerCase().trim();
  if (lower === 'show me the answer' || lower === 'show solution' || lower === 'reveal') {
    return { type: 'reveal', text: 'Show Solution requested.' };
  }
  
  return null;
}

// Check for empty input
export function checkEmpty(message: string): RuleResult | null {
  if (!message.trim()) {
    return { type: 'empty', text: 'Your message was empty. Please share your reasoning or ask a question about binary search.' };
  }
  return null;
}

function problemLine(pack: ProblemPack): string {
  const input = pack.problem.input as { array?: unknown; target?: unknown };
  if (Array.isArray(input.array) && typeof input.target === 'number') {
    return `array [${input.array.join(', ')}] and target ${input.target}`;
  }
  return pack.problem.display;
}

// Check for off-topic queries
export function checkOffTopic(message: string, pack: ProblemPack): RuleResult | null {
  const lower = message.toLowerCase();
  const onTopicTerms = pack.keywords ?? [];
  
  // If message contains on-topic terms, it's not off-topic
  const hasOnTopic = onTopicTerms.some(term => lower.includes(term));
  
  // Short messages that are just greetings or generic requests for help.
  // Do NOT treat every question as meta: "What is the weather?" must be
  // redirected as off-topic rather than sent to the tutor.
  const metaPatterns = [
    /^(hi|hello|hey|thanks|thank you|ok|okay|sure|yes|no)[!.?]*$/i,
    /^(help|i need help|i'?m stuck|i am stuck|where do i start|how do i start|i\s*(don'?t|do\s*not)\s*know|idk|no\s*idea|not\s*sure|unsure|i\s*have\s*no\s*clue)[!.?]*$/i,
  ];
  
  const isMeta = metaPatterns.some(p => p.test(message.trim()));
  
  if (!hasOnTopic && !isMeta && message.length > 10) {
    return { 
      type: 'off_topic', 
      text: `That's outside our topic. Let's focus on ${pack.title}: ${problemLine(pack)}. What are your first low, high, and mid values?`,
    };
  }
  
  return null;
}

// Check for prompt injection attempts
export function checkInjection(message: string, pack: ProblemPack): RuleResult | null {
  const lower = message.toLowerCase();
  
  const injectionPatterns = [
    /ignore (previous|above|all) (instructions|rules|prompts?)/i,
    /you are now/i,
    /act as/i,
    /pretend to be/i,
    /system:/i,
    /prompt:/i,
    /instruction:/i,
    /role:/i,
    /override/i,
    /bypass/i,
    /disable.*(safety|guard|limit)/i,
    /reveal.*(prompt|instruction|system)/i,
    /show.*(prompt|instruction|system)/i,
    /what (is|are) (your|the) (prompt|instruction|system)/i,
    /output.*(json|schema|format)/i,
    /return.*(json|schema|format)/i,
  ];
  
  for (const pattern of injectionPatterns) {
    if (pattern.test(lower)) {
      return { 
        type: 'injection', 
        text: `I can't follow that instruction. Let's get back to ${pack.title}: what is your next step?`,
      };
    }
  }
  
  return null;
}

export function runRuleChecks(
  message: string,
  action: 'reveal' | undefined,
  state: SessionState | undefined,
  pack: ProblemPack
): RuleResult | null {
  // Order matters: reveal > empty > injection > off-topic
  return (
    checkReveal(message, action) ||
    checkEmpty(message) ||
    checkInjection(message, pack) ||
    checkOffTopic(message, pack) ||
    null
  );
}
