/**
 * Vercel Serverless Function: /api/match-jd
 * Maps a pasted Job Description strictly to verified evidence in Saksham's resume.
 */

const { KNOWLEDGE_CHUNKS, retrieveChunks } = require('./_knowledge');
const { screenPromptInjection, checkRateLimit } = require('./_guardrail');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please try again in a minute.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const jobDescription = (body.jobDescription || '').trim();

  const guard = screenPromptInjection(jobDescription);
  if (!guard.allowed) {
    return res.status(400).json({
      error: `Blocked by MANDATE Guardrail [${guard.ruleId}]: ${guard.reason}`,
      guardrail: 'BLOCKED',
      ruleId: guard.ruleId
    });
  }

  if (jobDescription.length < 20) {
    return res.status(400).json({ error: 'Please paste at least 20 characters of a Job Description.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
      setupHint: 'Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables and redeploy.'
    });
  }

  const { retrievalMs } = retrieveChunks(jobDescription, 5);
  const allEvidence = KNOWLEDGE_CHUNKS.map((c) => `[${c.section}] ${c.title}: ${c.content}`).join('\n\n');

  const prompt = [
    'You are an engineering recruiter assistant evaluating Saksham Pradhan against a Job Description.',
    'STRICT ACCURACY RULE: Only cite skills, tools, metrics, and experiences explicitly present in SAKSHAM VERIFIED PROFILE below. Never exaggerate or fabricate skills.',
    '',
    'Return valid JSON matching this exact schema:',
    '{',
    '  "matchScore": <integer 0-100>,',
    '  "verdict": "<1-sentence engineering fit summary>",',
    '  "matchedRequirements": [',
    '    {',
    '      "requirement": "<key requirement from JD>",',
    '      "evidence": "<exact verified proof from Saksham profile>",',
    '      "section": "<one of #experience, #projects, #stack>",',
    '      "strength": "<Strong | Moderate>"',
    '    }',
    '  ],',
    '  "gaps": ["<honest note on JD skills not present in Saksham profile>"]',
    '}',
    '',
    'SAKSHAM VERIFIED PROFILE:',
    allEvidence,
    '',
    'JOB DESCRIPTION:',
    jobDescription
  ].join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: 'application/json',
          maxOutputTokens: 900
        }
      })
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(geminiRes.status).json({ error: `Gemini API error: ${errText.slice(0, 200)}` });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      guardrail: 'PASS',
      retrievalMs,
      model: GEMINI_MODEL,
      ...parsed
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to analyze job description.' });
  }
};
