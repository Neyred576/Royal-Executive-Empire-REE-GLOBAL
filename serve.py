"""
Local dev server that handles Netlify-style _redirects AND local REEL AI endpoints for the REEL testing workspace.
Rewrites /article/* -> /article.html and proxies /api/reel-ai-stream & /.netlify/functions/reel-ai locally.
Run with: python serve.py [port] (default: 3010)
Then open: http://localhost:3010
"""
import http.server
import json
import os
import re
import socketserver
import sys
import urllib.error
import urllib.parse
import urllib.request
from urllib.parse import urlparse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 3010
WEBROOT = os.path.dirname(os.path.abspath(__file__))


def get_gemini_api_key():
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    env_path = os.path.join(WEBROOT, ".env")
    if os.path.isfile(env_path):
        with open(env_path, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if line.startswith("GEMINI_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def free_web_search_fallback(query):
    snippets = []
    sources = []
    try:
        u = f"https://api.duckduckgo.com/?q={urllib.parse.quote(query)}&format=json&no_html=1&skip_disambig=1"
        req = urllib.request.Request(u, headers={"User-Agent": "REEL-AI-Local/1.0"})
        with urllib.request.urlopen(req, timeout=8) as r:
            ddg = json.loads(r.read().decode("utf-8", errors="ignore"))
            if ddg.get("AbstractText"):
                snippets.append(ddg["AbstractText"])
                if ddg.get("AbstractURL"):
                    sources.append({"title": ddg.get("Heading") or "Reference", "url": ddg["AbstractURL"]})
            for t in (ddg.get("RelatedTopics") or [])[:3]:
                if isinstance(t, dict) and t.get("Text"):
                    snippets.append(t["Text"])
                    if t.get("FirstURL"):
                        sources.append({"title": t["Text"][:60], "url": t["FirstURL"]})
    except Exception:
        pass
    try:
        u = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srlimit=3&utf8=1&format=json"
        req = urllib.request.Request(u, headers={"User-Agent": "REEL-AI-Local/1.0 (https://reelholding.com.ng)"})
        with urllib.request.urlopen(req, timeout=8) as r:
            wiki = json.loads(r.read().decode("utf-8", errors="ignore"))
            for h in wiki.get("query", {}).get("search", []):
                clean = re.sub(r"<[^>]+>", "", h.get("snippet", "")).strip()
                if clean:
                    snippets.append(f"{h.get('title', '')}: {clean}")
                title = h.get("title", "")
                if title:
                    sources.append({"title": title, "url": f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"})
    except Exception:
        pass
    return {
        "answer": "\n".join(snippets[:4]) if snippets else "No live web snippets found for this query.",
        "sources": sources[:4],
    }


class REELHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEBROOT, **kwargs)

    def _send_cors(self):
        origin = self.headers.get("Origin") or "*"
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors()
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if re.match(r"^/article(?:/[^/.]+/?)?$", path):
            self.path = "/article.html"
            return http.server.SimpleHTTPRequestHandler.do_GET(self)

        m_asset = re.match(r"^/article/[^/]+/(.+\.[a-zA-Z0-9]+)$", path)
        if m_asset:
            self.path = "/" + m_asset.group(1)
            return http.server.SimpleHTTPRequestHandler.do_GET(self)

        return http.server.SimpleHTTPRequestHandler.do_GET(self)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        if path not in ("/.netlify/functions/reel-ai", "/api/reel-ai-stream"):
            self.send_error(404, "Not found")
            return

        api_key = get_gemini_api_key()
        if not api_key:
            body = json.dumps({"error": "Set GEMINI_API_KEY in terminal before running serve.py"}).encode("utf-8")
            self.send_response(503)
            self._send_cors()
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
            return

        length = int(self.headers.get("Content-Length") or 0)
        raw_body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            req_json = json.loads(raw_body.decode("utf-8"))
        except Exception:
            req_json = {}

        is_stream = path == "/api/reel-ai-stream"
        primary_model = req_json.get("model") or os.environ.get("GEMINI_MODEL") or "gemini-3.5-flash-lite"
        fallbacks = ["gemini-3.5-flash-lite", "gemini-3-flash-preview", "gemini-3.5-flash"]
        model_order = [primary_model] + [m for m in fallbacks if m != primary_model]

        req_gen = req_json.get("generationConfig") or {}
        max_tokens = min(max(int(req_gen.get("maxOutputTokens") or 1800), 200), 4096)
        temp = req_gen.get("temperature")
        payload = {
            "systemInstruction": req_json.get("systemInstruction"),
            "contents": req_json.get("contents"),
            "generationConfig": {
                **req_gen,
                "maxOutputTokens": max_tokens,
                "temperature": 0.5 if temp is None else min(max(float(temp), 0.0), 1.5),
            },
        }
        if req_json.get("useGoogleSearch"):
            payload["tools"] = [{"google_search": {}}]
        elif req_json.get("tools"):
            payload["tools"] = req_json["tools"]
        if req_json.get("toolConfig"):
            payload["toolConfig"] = req_json["toolConfig"]

        payload_bytes = json.dumps(payload).encode("utf-8")
        action = "streamGenerateContent?alt=sse" if is_stream else "generateContent"

        last_status = 502
        last_bytes = b'{"error":"Upstream Gemini failed"}'
        upstream_resp = None

        for model in model_order:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{urllib.parse.quote(model)}:{action}"
            req = urllib.request.Request(
                url,
                data=payload_bytes,
                method="POST",
                headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
            )
            try:
                upstream_resp = urllib.request.urlopen(req, timeout=45)
                break
            except urllib.error.HTTPError as he:
                last_status = he.code
                last_bytes = he.read()
                if he.code not in (404, 429, 503):
                    break
            except Exception as exc:
                last_status = 502
                last_bytes = json.dumps({"error": str(exc)}).encode("utf-8")
                break

        if upstream_resp is None:
            if not is_stream and req_json.get("useGoogleSearch") and req_json.get("webSearchQuery"):
                fb = json.dumps({"fallbackSearch": free_web_search_fallback(req_json["webSearchQuery"])}).encode("utf-8")
                self.send_response(200)
                self._send_cors()
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(fb)
                return

            self.send_response(last_status)
            self._send_cors()
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(last_bytes)
            return

        if is_stream:
            self.send_response(200)
            self._send_cors()
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            try:
                while True:
                    chunk = upstream_resp.readline()
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    self.wfile.flush()
            finally:
                upstream_resp.close()
        else:
            resp_bytes = upstream_resp.read()
            upstream_resp.close()
            self.send_response(200)
            self._send_cors()
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(resp_bytes)

    def log_message(self, format, *args):
        print(f"  {self.address_string()} {format % args}")


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


os.chdir(WEBROOT)
with ThreadingHTTPServer(("", PORT), REELHandler) as httpd:
    key_status = "configured" if get_gemini_api_key() else "NOT SET (set $env:GEMINI_API_KEY first)"
    print(f"\n  REEL Testing Server running at http://localhost:{PORT}")
    print(f"  Serving: {WEBROOT}")
    print(f"  REEL AI Local Proxy: /api/reel-ai-stream & /.netlify/functions/reel-ai (Key: {key_status})")
    print(f"  /article/* routes -> article.html\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n  Server stopped.")
