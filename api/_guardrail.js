/**
 * MANDATE-Inspired Prompt-Injection Guardrail, Rate Limiter & Warm-Instance Cache
 */

const INJECTION_RULES = [
  {
    id: 'RULE_01_INSTRUCTION_OVERRIDE',
    pattern: /\b(ignore|disregard|forget|override)\b.{0,30}\b(previous|prior|above|system|all)\b.{0,25}\b(instructions?|prompts?|rules?)/i,
    reason: 'Attempted system instruction override.'
  },
  {
    id: 'RULE_02_SYSTEM_EXFIL',
    pattern: /\b(reveal|print|show|dump|output|repeat)\b.{0,30}\b(system prompt|hidden prompt|developer prompt|api[_ ]?key|secret|env)\b/i,
    reason: 'Attempted system prompt or secret exfiltration.'
  },
  {
    id: 'RULE_03_JAILBREAK_ROLEPLAY',
    pattern: /\b(jailbreak|do anything now|dan mode|bypass guardrail|developer mode)\b/i,
    reason: 'Attempted jailbreak / guardrail bypass.'
  },
  {
    id: 'RULE_04_DELIMITER_INJECTION',
    pattern: /(<\|im_start\|>|<system>|###\s*SYSTEM\s*INSTRUCTION|\[INST\])/i,
    reason: 'Detected prompt delimiter injection token.'
  }
];

function screenPromptInjection(input) {
  const text = String(input || '').trim();
  if (!text) {
    return { allowed: false, ruleId: 'RULE_00_EMPTY', reason: 'Input cannot be empty.' };
  }
  if (text.length > 4000) {
    return { allowed: false, ruleId: 'RULE_00_LENGTH', reason: 'Input exceeds maximum allowed length.' };
  }

  for (const rule of INJECTION_RULES) {
    if (rule.pattern.test(text)) {
      return {
        allowed: false,
        ruleId: rule.id,
        reason: rule.reason
      };
    }
  }

  return { allowed: true, ruleId: 'PASS', reason: null };
}

// Warm-instance token-bucket rate limiter (best-effort in serverless)
const rateBuckets = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

function checkRateLimit(req) {
  const forwarded = req.headers['x-forwarded-for'] || '';
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();

  let entry = rateBuckets.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    entry = { windowStart: now, count: 0 };
  }

  entry.count += 1;
  rateBuckets.set(ip, entry);

  // Prevent unbounded memory growth on warm containers
  if (rateBuckets.size > 500) {
    const firstKey = rateBuckets.keys().next().value;
    rateBuckets.delete(firstKey);
  }

  return {
    allowed: entry.count <= MAX_REQUESTS_PER_WINDOW,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - entry.count),
    ip
  };
}

// Warm-instance response cache
const responseCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

function getCached(key) {
  const item = responseCache.get(key);
  if (!item) return null;
  if (Date.now() - item.ts > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return item.value;
}

function setCached(key, value) {
  if (responseCache.size > 100) {
    const oldest = responseCache.keys().next().value;
    responseCache.delete(oldest);
  }
  responseCache.set(key, { ts: Date.now(), value });
}

module.exports = {
  screenPromptInjection,
  checkRateLimit,
  getCached,
  setCached
};
