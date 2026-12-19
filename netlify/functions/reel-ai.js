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
  const allowOrigin =
    origin && (ALLOWED_ORIGINS.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin))
      ? origin
      : 'https://reelholding.com.ng';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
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
    const model = body.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const payload = {
      systemInstruction: body.systemInstruction,
      contents: body.contents,
      generationConfig: body.generationConfig || { maxOutputTokens: 700, temperature: 0.55 }
    };

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(payload)
      }
    );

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
