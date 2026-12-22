/**
 * Netlify Serverless Proxy for REEL AI
 * Keeps GEMINI_API_KEY out of client-side JavaScript.
 * Set GEMINI_API_KEY (and optional GEMINI_MODEL) in Netlify Site Environment Variables.
 */

const ALLOWED_ORIGINS = [
  'https://reelholding.com.ng',
  'https://www.reelholding.com.ng',
  'https://reeltech.reelholding.com.ng',
  'https://reelauto.reelholding.com.ng',
  'https://reelproperties.reelholding.com.ng',
  'https://reelglobal.reelholding.com.ng'
];

function buildCorsHeaders(origin) {
  const isAllowed =
    origin &&
    (ALLOWED_ORIGINS.includes(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(origin));
  const allowOrigin = isAllowed ? origin : 'https://reelholding.com.ng';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
}

async function runFreeWebSearchFallback(query) {
  const q = String(query || '').trim();
  const sources = [];
  const snippets = [];

  try {
    const ddgRes = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`
    );
    if (ddgRes.ok) {
      const ddg = await ddgRes.json();
      if (ddg.AbstractText) {
        snippets.push(ddg.AbstractText);
        if (ddg.AbstractURL) sources.push({ title: ddg.Heading || 'Reference', url: ddg.AbstractURL });
      }
      if (Array.isArray(ddg.RelatedTopics)) {
        ddg.RelatedTopics.slice(0, 3).forEach((t) => {
          if (t && t.Text) snippets.push(t.Text);
          if (t && t.FirstURL) sources.push({ title: (t.Text || '').slice(0, 60), url: t.FirstURL });
        });
      }
    }
  } catch (_) {}

  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=3&utf8=1&format=json`,
      { headers: { 'User-Agent': 'REEL-AI-Assistant/1.0 (https://reelholding.com.ng)' } }
    );
    if (wikiRes.ok) {
      const wiki = await wikiRes.json();
      const hits = wiki?.query?.search || [];
      hits.forEach((h) => {
        const clean = String(h.snippet || '').replace(/<[^>]+>/g, '').trim();
        if (clean) snippets.push(`${h.title}: ${clean}`);
        sources.push({
          title: h.title,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(h.title || '').replace(/\s+/g, '_'))}`
        });
      });
    }
  } catch (_) {}

  return {
    answer: snippets.length ? snippets.slice(0, 4).join('\n') : 'No live web snippets found for this query.',
    sources: sources.slice(0, 4)
  };
}

exports.handler = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const headers = buildCorsHeaders(origin);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({ error: 'GEMINI_API_KEY is not configured in Netlify environment variables.' })
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const primaryModel = body.model || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const fallbacks = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-3.5-flash'];
    const modelOrder = [primaryModel, ...fallbacks.filter((m) => m !== primaryModel)];
    const reqGen = body.generationConfig || {};
    const maxTokens = Math.min(Math.max(Number(reqGen.maxOutputTokens) || 1500, 200), 4096);
    const temperature = reqGen.temperature !== undefined
      ? Math.min(Math.max(Number(reqGen.temperature), 0), 1.5)
      : 0.5;
    const payload = {
      systemInstruction: body.systemInstruction,
      contents: body.contents,
      generationConfig: {
        ...reqGen,
        maxOutputTokens: maxTokens,
        temperature: temperature
      }
    };
    if (body.useGoogleSearch) {
      payload.tools = [{ google_search: {} }];
    } else if (Array.isArray(body.tools) && body.tools.length) {
      payload.tools = body.tools;
    }
    if (body.toolConfig) {
      payload.toolConfig = body.toolConfig;
    }

    const callUpstream = (m) =>
      fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(payload)
        }
      );

    let res = null;
    for (const m of modelOrder) {
      res = await callUpstream(m);
      if (res.ok) break;
      if (![404, 429, 503].includes(res.status)) break;
    }

    if (!res.ok && body.useGoogleSearch && body.webSearchQuery) {
      const fallbackSearch = await runFreeWebSearchFallback(body.webSearchQuery);
      return { statusCode: 200, headers, body: JSON.stringify({ fallbackSearch }) };
    }

    const text = await res.text();
    return { statusCode: res.status, headers, body: text };
  } catch (err) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: err?.message || 'Upstream Gemini request failed' })
    };
  }
};
