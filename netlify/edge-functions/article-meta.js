const FIRESTORE_BLOGS =
  "https://firestore.googleapis.com/v1/projects/royal-executive-empire-ree/databases/(default)/documents/blogs?pageSize=100";

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripTags(html) {
  return String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function parseField(val) {
  if (!val) return "";
  if (val.stringValue !== undefined) return val.stringValue;
  if (val.booleanValue !== undefined) return val.booleanValue;
  return "";
}

export default async (request, context) => {
  const url = new URL(request.url);
  const pathParts = url.pathname.replace(/^\/article\/?/, "").replace(/\/+$/, "");
  if (!pathParts || pathParts === "index.html") {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  try {
    const res = await fetch(FIRESTORE_BLOGS);
    if (!res.ok) return response;
    const data = await res.json();
    const docs = data.documents || [];

    const blogs = docs.map((d) => {
      const f = d.fields || {};
      return {
        id: d.name.split("/").pop(),
        title: parseField(f.title),
        content: parseField(f.content),
        image: parseField(f.image),
        seoTitle: parseField(f.seoTitle),
        seoDesc: parseField(f.seoDesc),
      };
    });

    const match = blogs.find(
      (b) => slugify(b.title) === pathParts || b.id === pathParts
    );
    if (!match || !match.title) return response;

    const cleanSlug = slugify(match.title);
    const canonical = `https://reelholding.com.ng/article/${cleanSlug}/`;
    const title = escapeHtml(match.seoTitle || `${match.title} | REEL`);
    const desc = escapeHtml(
      match.seoDesc ||
        stripTags(match.content).slice(0, 155) ||
        `Read "${match.title}" from Royalty Executive Empire Limited (REEL).`
    );
    const image =
      match.image && match.image.startsWith("http")
        ? escapeHtml(match.image)
        : "https://reelholding.com.ng/Images/BG/reel_logo.png";

    let html = await response.text();
    html = html.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);
    html = html.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${desc}" />`
    );
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${title}" />`
    );
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${desc}" />`
    );
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${image}" />`
    );
    html = html.replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<link rel="canonical" id="canonical-link" href="${canonical}" />`
    );

    const headers = new Headers(response.headers);
    return new Response(html, { status: response.status, headers });
  } catch {
    return response;
  }
};
