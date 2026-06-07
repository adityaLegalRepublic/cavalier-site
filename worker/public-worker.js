// Public site worker (Cloudflare Pages "advanced mode" — deployed as dist/_worker.js).
// Serves the static build by default, but adds live Cloudflare-native routes that
// read the SAME D1 + R2 the admin Worker writes to. No GitHub, no rebuild:
//   GET /api/current-affairs[?exam=nda|cds-ota]  -> live JSON list from D1
//   GET /files/<r2-key>                          -> streams the PDF from R2
// Everything else falls through to the static assets.

import { HEADER_HTML, FOOTER_HTML, CHROME_CSS, ORG_LD } from "./chrome.mjs";
import { POPUP_CSS, POPUP_LOADER, DEFAULT_POPUPS, LEAD_ENDPOINT } from "./popups.mjs";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=60"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/current-affairs") {
      return currentAffairsList(request, env, url);
    }
    if (url.pathname === "/api/ca-articles") {
      return caArticlesList(request, env, url);
    }
    if (url.pathname.startsWith("/files/")) {
      return serveFile(request, env, url);
    }

    // Admin-managed pages (course pages + custom pages) are served live from
    // D1 (metadata) + R2 (HTML). Only page-like GETs are checked, so assets and
    // data-driven routes fall straight through to the static build.
    let response = null;
    if (request.method === "GET") {
      response = (await managedArticle(env, url.pathname)) || (await managedPage(env, url.pathname)) || (await managedPost(env, url.pathname));
    }
    // Static build (HTML pages, CSS, images, _redirects, etc.)
    if (!response) response = await env.ASSETS.fetch(request);

    // Inject the single source-of-truth header/footer into every HTML page so
    // one edit (in the admin) updates the chrome everywhere. Never throws: any
    // problem returns the page exactly as it was.
    return injectChrome(response, env, request);
  }
};

// ---- Site chrome (header/footer) injection -------------------------------
let _chromeCache = null;
let _chromeAt = 0;

async function loadChrome(env) {
  const now = Date.now();
  if (_chromeCache && now - _chromeAt < 30000) return _chromeCache;
  let header = HEADER_HTML, footer = FOOTER_HTML, css = CHROME_CSS, popups = DEFAULT_POPUPS;
  try {
    if (env.DB) {
      const rows = await env.DB.prepare(
        "SELECT key, value FROM site_settings WHERE key IN ('header_html','footer_html','chrome_css','popups')"
      ).all();
      for (const r of rows.results || []) {
        if (r.key === "header_html" && r.value) header = r.value;
        else if (r.key === "footer_html" && r.value) footer = r.value;
        else if (r.key === "chrome_css" && r.value) css = r.value;
        else if (r.key === "popups" && r.value) { try { popups = JSON.parse(r.value); } catch { /* keep default */ } }
      }
    }
  } catch { /* table may not exist yet -> defaults */ }
  _chromeCache = { header, footer, css, popups };
  _chromeAt = now;
  return _chromeCache;
}

async function injectChrome(response, env, request) {
  try {
    // Inject chrome into normal pages (200) and the custom 404 page (404).
    if (request.method !== "GET" || !response || (response.status !== 200 && response.status !== 404)) return response;
    const ct = response.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return response;

    const chrome = await loadChrome(env);
    return new HTMLRewriter()
      .on(".utility-bar", { element(el) { el.remove(); } })
      // Strip any page-baked mobile chrome so the injected chrome.header/footer
      // (which carry their own drawer + bottom bar) never duplicates. Injected
      // HTML is not re-scanned, so the fresh copies survive.
      .on(".nav-scrim, .nav-drawer, .mnav", { element(el) { el.remove(); } })
      // Match BOTH the canonical header and the legacy `.site-header` so older
      // pages get the current chrome injected instead of keeping a stale header.
      .on("header.header, header.site-header", { element(el) { el.replace(chrome.header, { html: true }); } })
      .on("footer.footer", { element(el) { el.replace(chrome.footer, { html: true }); } })
      .on("head", { element(el) { el.append(`${ORG_LD}<style id="cav-chrome">${chrome.css}</style><style id="cav-pop">${POPUP_CSS}</style>`, { html: true }); } })
      .on("body", { element(el) {
        const cfg = JSON.stringify({ cfg: chrome.popups, endpoint: LEAD_ENDPOINT }).replace(/</g, "\\u003c");
        el.append(`<script>window.__CAVPOP__=${cfg}</script><script>${POPUP_LOADER}</script>`, { html: true });
      } })
      .transform(response);
  } catch {
    return response;
  }
}

async function managedPage(env, pathname) {
  if (!env.DB || !env.R2) return null;
  if (pathname.startsWith("/assets/") || pathname.startsWith("/api/") || pathname.startsWith("/files/")) return null;
  const norm = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const last = norm.split("/").pop() || "";
  if (last.includes(".")) return null; // has a file extension -> static asset

  const row = await env.DB.prepare("SELECT r2_key FROM pages WHERE url = ? AND published = 1").bind(norm).first();
  if (!row) return null;
  const object = await env.R2.get(row.r2_key);
  if (!object) return null;
  return new Response(object.body, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-cavalier-source": "d1-managed"
    }
  });
}

async function managedArticle(env, pathname) {
  if (!env.DB || !env.R2) return null;
  const m = /^\/(nda-current-affairs|cds-ota-current-affairs)\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)\/?$/.exec(pathname);
  if (!m) return null;
  const norm = pathname.replace(/\/+$/, "");
  const row = await env.DB.prepare("SELECT r2_key FROM ca_articles WHERE url = ? AND published = 1").bind(norm).first();
  if (!row) return null;
  const object = await env.R2.get(row.r2_key);
  if (!object) return null;
  return new Response(object.body, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=120", "x-cavalier-source": "d1-article" }
  });
}

async function caArticlesList(request, env, url) {
  if (!env.DB) return json({ articles: [] });
  const exam = url.searchParams.get("exam");
  const limit = Math.min(50, parseInt(url.searchParams.get("limit") || "20", 10) || 20);
  const cols = "exam, date, slug, url, title, meta_description, category";
  let rows;
  if (exam && ["nda", "cds-ota"].includes(exam)) {
    rows = await env.DB.prepare(`SELECT ${cols} FROM ca_articles WHERE published = 1 AND exam = ? ORDER BY date DESC, created_at DESC LIMIT ?`).bind(exam, limit).all();
  } else {
    rows = await env.DB.prepare(`SELECT ${cols} FROM ca_articles WHERE published = 1 ORDER BY date DESC, created_at DESC LIMIT ?`).bind(limit).all();
  }
  return json({ articles: rows.results || [] });
}

async function managedPost(env, pathname) {
  if (!env.DB || !env.R2) return null;
  if (!pathname.startsWith("/post/")) return null;
  const norm = pathname.replace(/\/+$/, "");
  const row = await env.DB.prepare("SELECT r2_key FROM blog_posts WHERE url = ? AND published = 1").bind(norm).first();
  if (!row) return null;
  const object = await env.R2.get(row.r2_key);
  if (!object) return null;
  return new Response(object.body, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-cavalier-source": "d1-blog"
    }
  });
}

async function currentAffairsList(request, env, url) {
  if (!env.DB) return json({ entries: [] });
  const exam = url.searchParams.get("exam");
  const valid = ["nda", "cds-ota"];
  let rows;
  if (exam && valid.includes(exam)) {
    rows = await env.DB.prepare(
      "SELECT exam, type, date, title, description, r2_key FROM current_affairs WHERE exam = ? ORDER BY date DESC, created_at DESC"
    ).bind(exam).all();
  } else {
    rows = await env.DB.prepare(
      "SELECT exam, type, date, title, description, r2_key FROM current_affairs ORDER BY date DESC, created_at DESC"
    ).all();
  }
  // Weekly PDFs auto-expire from the listing after 6 months; monthly and the
  // six-month capsule are always shown.
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 6);
  const entries = (rows.results || [])
    .filter((row) => row.type !== "weekly" || new Date(row.date) >= cutoff)
    .map((row) => ({
      exam: row.exam,
      type: row.type,
      date: row.date,
      title: row.title,
      description: row.description,
      pdf: `/files/${row.r2_key}`
    }));
  return json({ entries });
}

async function serveFile(request, env, url) {
  if (!env.R2) return new Response("Not found", { status: 404 });
  const key = decodeURIComponent(url.pathname.replace(/^\/files\//, ""));
  if (!key || key.includes("..")) return new Response("Bad request", { status: 400 });

  const object = await env.R2.get(key);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=3600");
  if (!headers.has("content-type")) headers.set("content-type", "application/pdf");
  const filename = key.split("/").pop() || "download.pdf";
  headers.set("content-disposition", `inline; filename="${filename}"`);
  return new Response(object.body, { headers });
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}
