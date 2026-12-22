const ALLOWED_ORIGINS = [
  "https://reelholding.com.ng",
  "https://www.reelholding.com.ng",
  "https://reeltech.reelholding.com.ng",
  "https://reelauto.reelholding.com.ng",
  "https://reelproperties.reelholding.com.ng",
  "https://reelglobal.reelholding.com.ng",
];

function buildCorsHeaders(origin, extra = {}) {
  const isAllowed =
    origin &&
    (ALLOWED_ORIGINS.includes(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(origin));
  const allowOrigin = isAllowed ? origin : "https://reelholding.com.ng";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    ...extra,
  };
}

export default async (request) => {
  const origin = request.headers.get("origin") || "";

  if (request.method === "OPTIONS") {
    return new Response("", { status: 204, headers: buildCorsHeaders(origin) });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: buildCorsHeaders(origin, { "Content-Type": "application/json" }),
    });
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY is not configured in Netlify environment variables." }),
      { status: 503, headers: buildCorsHeaders(origin, { "Content-Type": "application/json" }) }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const primaryModel = body.model || Netlify.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
    const fallbacks = ["gemini-3.5-flash-lite", "gemini-3-flash-preview", "gemini-3.5-flash"];
    const modelOrder = [primaryModel, ...fallbacks.filter((m) => m !== primaryModel)];
    const reqGen = body.generationConfig || {};
    const maxTokens = Math.min(Math.max(Number(reqGen.maxOutputTokens) || 1800, 200), 4096);
    const temperature =
      reqGen.temperature !== undefined
        ? Math.min(Math.max(Number(reqGen.temperature), 0), 1.5)
        : 0.5;

    const payload = {
      systemInstruction: body.systemInstruction,
      contents: body.contents,
      generationConfig: {
        ...reqGen,
        maxOutputTokens: maxTokens,
        temperature,
      },
    };

    if (body.useGoogleSearch) {
      payload.tools = [{ google_search: {} }];
    } else if (Array.isArray(body.tools) && body.tools.length) {
      payload.tools = body.tools;
    }
    if (body.toolConfig) {
      payload.toolConfig = body.toolConfig;
    }

    const callStream = (m) =>
      fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(payload),
        }
      );

    let res = null;
    for (const m of modelOrder) {
      res = await callStream(m);
      if (res.ok && res.body) break;
      if (![404, 429, 503].includes(res.status)) break;
    }

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => "Upstream Gemini stream error");
      return new Response(errText, {
        status: res.status || 502,
        headers: buildCorsHeaders(origin, { "Content-Type": "application/json" }),
      });
    }

    return new Response(res.body, {
      status: 200,
      headers: buildCorsHeaders(origin, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      }),
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || "Edge stream request failed" }), {
      status: 502,
      headers: buildCorsHeaders(origin, { "Content-Type": "application/json" }),
    });
  }
};
