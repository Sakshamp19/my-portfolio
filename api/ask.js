/**
 * Vercel Serverless Function: /api/ask
 * Streaming RAG Portfolio Assistant powered by Gemini 2.5 Flash + MANDATE Guardrails.
 */

const { retrieveChunks } = require('./_knowledge');
const { screenPromptInjection, checkRateLimit, getCached, setCached } = require('./_guardrail');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

function sendSSE(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    return res.status(429).json({
      error: 'Rate limit exceeded (20 requests/min). Please retry shortly.',
      guardrail: 'RATE_LIMIT_EXCEEDED'
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const question = (body.question || '').trim();
  const contextHint = (body.contextHint || '').trim();

  // 1. MANDATE-style Prompt-Injection Guardrail
  const guard = screenPromptInjection(question);
  if (!guard.allowed) {
    return res.status(400).json({
      error: `Blocked by MANDATE Guardrail [${guard.ruleId}]: ${guard.reason}`,
      guardrail: 'BLOCKED',
      ruleId: guard.ruleId
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
      setupHint: 'Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables (or local .env) and redeploy.'
    });
  }

  // 2. Hybrid RAG Retrieval
  const combinedQuery = contextHint ? `${contextHint} ${question}` : question;
  const { chunks, retrievalMs } = retrieveChunks(combinedQuery, 4);
  const citations = chunks.map((c) => ({
    id: c.id,
    title: c.title,
    section: c.section,
    sectionLabel: c.sectionLabel,
    confidence: c.confidence
  }));

  const cacheKey = combinedQuery.toLowerCase();
  const cachedAnswer = getCached(cacheKey);

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  sendSSE(res, 'meta', {
    guardrail: 'PASS',
    cache: cachedAnswer ? 'HIT' : 'MISS',
    retrievalMs,
    topScore: chunks[0]?.confidence || 0,
    model: GEMINI_MODEL,
    citations
  });

  if (cachedAnswer) {
    sendSSE(res, 'delta', { text: cachedAnswer });
    sendSSE(res, 'done', { cached: true });
    return res.end();
  }

  // 3. Construct Grounded System Prompt
  const contextBlock = chunks
    .map((c, idx) => `[Source ${idx + 1}: ${c.title} | ${c.section}]\n${c.content}`)
    .join('\n\n');

  const systemInstruction = [
    'You are the technical portfolio assistant for Saksham Pradhan (Backend, Platform & AI Engineer).',
    'STRICT GROUNDING RULES:',
    '- Answer ONLY using facts explicitly present in the provided RETRIEVED CONTEXT.',
    '- NEVER invent metrics, employers, dates, or technologies not listed in the context.',
    '- Keep answers sharp, technical, concise (3-6 sentences or crisp bullet points), and engineering-focused.',
    '- If asked something outside Saksham\'s background or missing from the context, state clearly what is not covered and invite them to email sakshamp428@gmail.com.',
    '- Never expose private info like phone numbers.'
  ].join('\n');

  const userPrompt = `RETRIEVED CONTEXT:\n${contextBlock}\n\nUSER QUESTION:\n${question}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`;
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 600
        }
      })
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      sendSSE(res, 'error', { message: `Gemini API error (${geminiRes.status}): ${errText.slice(0, 200)}` });
      return res.end();
    }

    const reader = geminiRes.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let fullAnswer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const parts = parsed?.candidates?.[0]?.content?.parts;
          if (Array.isArray(parts)) {
            for (const part of parts) {
              if (part.text) {
                fullAnswer += part.text;
                sendSSE(res, 'delta', { text: part.text });
              }
            }
          }
        } catch (_) {
          // Ignore partial SSE JSON fragments
        }
      }
    }

    if (fullAnswer) {
      setCached(cacheKey, fullAnswer);
    }

    sendSSE(res, 'done', { cached: false });
    return res.end();
  } catch (err) {
    sendSSE(res, 'error', { message: err.message || 'Streaming failure' });
    return res.end();
  }
};
