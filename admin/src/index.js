// Cavalier Admin — single Cloudflare Worker.
// Architecture modeled on the NEETgrid admin worker: one Worker serves an inline
// SPA shell on non-API routes and routes /api/* to the handlers below.
// Auth stays username/password (PBKDF2 + D1 sessions). Publishing commits to
// GitHub and triggers the public-site deploy hook, exactly as before.

import { renderPost, renderCard } from "../../worker/render.mjs";
import { HEADER_HTML, FOOTER_HTML, CHROME_CSS } from "../../worker/chrome.mjs";
import { LOGO_SYMBOL } from "../../worker/logo.mjs";
import { parseCaFilename } from "../../worker/ca-filename.mjs";
import { DEFAULT_POPUPS } from "../../worker/popups.mjs";
import { renderArticle, articleUrl, articleSlug, readingTime } from "../../worker/article.mjs";
import { CAV_LOGO_INNER, CAV_FONTS_CSS } from "../../worker/carousel-assets.mjs";

const SESSION_COOKIE = "cavalier_admin_session";
const SESSION_DAYS = 7;
const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

const COURSE_PAGES = [
  ["home", "Home", "content/pages/home.html"],
  ["best-nda-coaching", "Best NDA Coaching", "content/pages/best-nda-coaching.html"],
  ["best-cds-coaching", "Best CDS Coaching", "content/pages/best-cds-coaching.html"],
  ["ssb-interview-coaching", "SSB Interview Coaching", "content/pages/ssb-interview-coaching.html"],
  ["afcat-coaching", "AFCAT Coaching", "content/pages/afcat-coaching.html"],
  ["capf-coaching", "CAPF Coaching", "content/pages/capf-coaching.html"],
  ["gto-series", "GTO Series", "content/pages/gto-series.html"],
  ["tes-ssb-coaching", "TES SSB Coaching", "content/pages/tes-ssb-coaching.html"],
  ["nda-foundation-course-after-10th", "NDA Foundation After 10th", "content/pages/nda-foundation-course-after-10th.html"],
  ["nda-for-girls", "NDA for Girls", "content/pages/nda-for-girls.html"],
  ["sainik-military-school", "Sainik and Military School", "content/pages/sainik-military-school.html"],
  ["territorial-army", "Territorial Army", "content/pages/territorial-army.html"],
  ["upcoming-courses-cavalier-delhi", "Upcoming Courses", "content/pages/upcoming-courses-cavalier-delhi.html"],
  ["nda-cds-medical-standards", "NDA CDS Medical Standards", "content/pages/nda-cds-medical-standards.html"]
];

const EDITABLE_DATA_FILES = [
  ["admin-pages", "Created Pages Index", "data/admin-pages.json"],
  ["defence-news", "Defence News", "data/defence-news.json"],
  ["current-affairs-pdfs", "Current Affairs PDFs", "data/current-affairs-pdfs.json"],
  ["nda-topics", "NDA Study Material", "data/nda-topics.json"],
  ["cds-topics", "CDS OTA Study Material", "data/cds-topics.json"],
  ["afcat-topics", "AFCAT Study Material", "data/afcat-topics.json"],
  ["practice-nda", "NDA Daily Practice", "data/practice-nda.json"],
  ["practice-cds", "CDS Daily Practice", "data/practice-cds.json"],
  ["practice-ssb", "SSB Daily Practice", "data/practice-ssb.json"],
  ["old-blog", "Blog Posts JSON", "content/old-blog/posts.json"]
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (url.pathname.startsWith("/api/")) {
      // Worker-shaped context that the ported handlers expect.
      const context = { request, env, waitUntil: (p) => ctx.waitUntil(p) };
      try {
        return await api(context, url);
      } catch (error) {
        const status = error.status || 500;
        const message = status >= 500 ? "Server error" : error.message;
        console.error(JSON.stringify({ message: error.message, stack: error.stack, status }));
        return json({ error: message }, status, request, env);
      }
    }

    return html(adminHtml());
  }
};

async function api(context, url) {
  const { request, env } = context;
  const route = url.pathname.replace(/^\/api\/?/, "");
  const segments = route ? route.split("/").filter(Boolean) : ["health"];

  if (request.method === "GET" && segments[0] === "health") return handleHealth(context);
  if (request.method === "POST" && segments[0] === "setup") return handleSetup(context);
  if (segments[0] === "auth") return handleAuth(context, segments);

  const auth = await requireAuth(context);
  if (auth.response) return auth.response;

  // The 'social' role is locked to the Social Carousel tool — nothing else.
  if (auth.user.role === "social" && segments[0] !== "carousel") {
    return json({ error: "Forbidden" }, 403, request, env);
  }

  if (segments[0] === "users") return requireStaff(auth.user, () => handleUsers(context, segments, auth.user));
  if (segments[0] === "content") return handleContent(context, segments, auth.user);
  if (segments[0] === "blog") return handleBlog(context, segments, auth.user);
  if (segments[0] === "current-affairs") return handleCurrentAffairs(context, segments, auth.user);
  if (segments[0] === "chrome") return handleChrome(context, segments, auth.user);
  if (segments[0] === "popups") return handlePopups(context, segments, auth.user);
  if (segments[0] === "daily-pack") return handleDailyPack(context, segments, auth.user);
  if (segments[0] === "carousel") return handleCarousel(context, segments, auth.user);
  if (segments[0] === "ca-articles") return handleCaArticles(context, segments, auth.user);
  if (segments[0] === "drafts") return handleDrafts(context, segments, auth.user);
  if (segments[0] === "audit") return requireSuper(auth.user, () => handleAudit(context));

  return json({ error: "Not found" }, 404, request, env);
}

async function loadChromeSettings(env) {
  const out = { header_html: HEADER_HTML, footer_html: FOOTER_HTML, chrome_css: CHROME_CSS };
  try {
    const rows = await env.DB.prepare(
      "SELECT key, value FROM site_settings WHERE key IN ('header_html','footer_html','chrome_css')"
    ).all();
    for (const r of rows.results || []) if (r.value) out[r.key] = r.value;
  } catch { /* table may not exist yet -> defaults */ }
  return out;
}

async function handleChrome(context, segments, actor) {
  const { request, env } = context;
  if (request.method === "GET") {
    return json(await loadChromeSettings(env), 200, request, env);
  }
  if (request.method === "PUT" || request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const now = new Date().toISOString();
    const who = (actor && (actor.username || actor.email)) || "admin";
    let saved = 0;
    for (const key of ["header_html", "footer_html", "chrome_css"]) {
      if (typeof body[key] !== "string" || !body[key].trim()) continue;
      await env.DB.prepare(
        "INSERT INTO site_settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by"
      ).bind(key, body[key], now, who).run();
      saved++;
    }
    return json({ ok: true, saved }, 200, request, env);
  }
  return json({ error: "Method not allowed" }, 405, request, env);
}

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function caPdfTitle(type, from, to) {
  const M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const a = String(from || "").split("-"), b = String(to || from || "").split("-");
  if (type === "monthly") return `Monthly Current Affairs — ${MONTH_NAMES[(+a[1] || 1) - 1]} ${a[0]}`;
  if (type === "six-month") return `Six-Month Pre-Exam Capsule — ${MONTH_NAMES[(+a[1] || 1) - 1]} ${a[0]}`;
  if (a[0] === b[0] && a[1] === b[1]) return `Weekly Current Affairs — ${M[(+a[1] || 1) - 1]} ${+a[2]}–${+b[2]}, ${a[0]}`;
  return `Weekly Current Affairs — ${M[(+a[1] || 1) - 1]} ${+a[2]} – ${M[(+b[1] || 1) - 1]} ${+b[2]}, ${b[0]}`;
}

// Ingest a daily pack (already unzipped client-side): { articles:[...], pdfs:[...] }.
async function handleDailyPack(context, segments, actor) {
  const { request, env } = context;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, request, env);
  const body = await readJson(request);
  const articles = Array.isArray(body.articles) ? body.articles : [];
  const pdfs = Array.isArray(body.pdfs) ? body.pdfs : [];
  const now = new Date().toISOString();
  const summary = { articles: {}, pdfs: {}, warnings: [] };

  for (const a of articles) {
    try {
      const exam = String(a.exam || "");
      if (!CA_EXAMS.includes(exam)) { summary.warnings.push("article: bad exam '" + exam + "'"); continue; }
      const slug = articleSlug(a.slug || a.title);
      const date = String(a.date || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !slug) { summary.warnings.push("article: bad date/slug (" + (a.slug || a.title) + ")"); continue; }
      const url = articleUrl(exam, date, slug);
      const meta = { exam, date, slug, title: cleanText(a.title || slug, 200), meta_description: cleanText(a.meta_description || "", 320),
        category: cleanText(a.category || "", 80), tags: a.tags || [], faq: a.faq || [], related: a.related || [], reading_time: a.reading_time };
      const html = renderArticle(meta, String(a.bodyHtml || ""));
      const r2Key = `ca-articles/${exam}/${date}/${slug}.html`;
      await env.R2.put(r2Key, html, { httpMetadata: { contentType: "text/html; charset=utf-8" } });
      await env.DB.prepare(
        "INSERT INTO ca_articles (id,exam,date,slug,url,title,meta_description,category,tags,faq,related,reading_time,r2_key,published,created_by,created_at,updated_at) " +
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?) " +
        "ON CONFLICT(url) DO UPDATE SET title=excluded.title,meta_description=excluded.meta_description,category=excluded.category,tags=excluded.tags,faq=excluded.faq,related=excluded.related,reading_time=excluded.reading_time,r2_key=excluded.r2_key,published=1,updated_at=excluded.updated_at"
      ).bind(crypto.randomUUID(), exam, date, slug, url, meta.title, meta.meta_description, meta.category,
        JSON.stringify(meta.tags), JSON.stringify(meta.faq), JSON.stringify(meta.related),
        meta.reading_time || readingTime(a.bodyHtml || ""), r2Key, actor.id, now, now).run();
      summary.articles[exam] = (summary.articles[exam] || 0) + 1;
    } catch (e) { summary.warnings.push("article " + (a.slug || "?") + ": " + e.message); }
  }

  for (const p of pdfs) {
    try {
      const exam = String(p.exam || ""), type = String(p.type || "");
      if (!CA_EXAMS.includes(exam) || !CA_TYPES.includes(type)) { summary.warnings.push("pdf: bad exam/type"); continue; }
      const date = String(p.period_from || p.date || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { summary.warnings.push("pdf: bad date"); continue; }
      const base64 = String(p.base64 || "").replace(/^data:[^,]*,/, "").replace(/\s/g, "");
      const bytes = base64ToBytes(base64);
      if (bytes.byteLength > CA_MAX_PDF_BYTES) { summary.warnings.push("pdf too large"); continue; }
      const base = slugify(String(p.filename || (type + "-" + date)).replace(/\.pdf$/i, ""));
      const r2Key = `current-affairs/${exam}/${type}/${date}-${base}.pdf`;
      const title = cleanText(p.title || caPdfTitle(type, p.period_from, p.period_to), 180);
      await env.R2.put(r2Key, bytes, { httpMetadata: { contentType: "application/pdf" } });
      await env.DB.prepare(
        "INSERT INTO current_affairs (id,exam,type,date,title,description,r2_key,content_type,size_bytes,created_by,created_at) " +
        "VALUES (?,?,?,?,?,'',?,'application/pdf',?,?,?) " +
        "ON CONFLICT(r2_key) DO UPDATE SET title=excluded.title,date=excluded.date,size_bytes=excluded.size_bytes"
      ).bind(crypto.randomUUID(), exam, type, date, title, r2Key, bytes.byteLength, actor.id, now).run();
      summary.pdfs[exam] = (summary.pdfs[exam] || 0) + 1;
    } catch (e) { summary.warnings.push("pdf: " + e.message); }
  }

  // Optional: social-carousel content riding along in the same pack (manifest.carousel).
  try {
    const date = String(body.date || "").slice(0, 10);
    if (body.carousel && typeof body.carousel === "object" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const sets = Array.isArray(body.carousel.sets) ? body.carousel.sets : (Array.isArray(body.carousel) ? body.carousel : []);
      const clean = { date, sets: sanitizeCarouselSets(sets) };
      if (clean.sets.length) {
        await env.R2.put(`carousel/${date}.json`, JSON.stringify(clean), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
        summary.carousel = clean.sets.reduce(function (o, s) { o[s.exam] = (s.items || []).length; return o; }, {});
      }
    }
  } catch (e) { summary.warnings.push("carousel: " + e.message); }

  await logAudit(env, actor.id, "publish_daily_pack", "daily_pack", String(body.date || now), { articles: summary.articles, pdfs: summary.pdfs, carousel: summary.carousel });
  return json({ ok: true, summary }, 200, request, env);
}

// Validate/trim carousel sets: [{ exam, items:[{tag,headline,points:[...]}] }]
function sanitizeCarouselSets(sets) {
  const out = [];
  for (const s of (Array.isArray(sets) ? sets : [])) {
    const exam = String(s && s.exam || "").trim();
    if (!CA_EXAMS.includes(exam)) continue;
    const items = [];
    for (const it of (Array.isArray(s.items) ? s.items : [])) {
      const headline = cleanText(it && it.headline || "", 140);
      if (!headline) continue;
      const points = (Array.isArray(it.points) ? it.points : []).map(function (p) { return cleanText(p, 220); }).filter(Boolean).slice(0, 3);
      items.push({ tag: cleanText(it.tag || "", 40), headline, points });
    }
    if (items.length) out.push({ exam, items: items.slice(0, 5) });
  }
  return out;
}

// Carousel content API: GET /api/carousel -> available dates; GET /api/carousel/{date} -> sets.
async function handleCarousel(context, segments, actor) {
  const { request, env } = context;
  if (request.method === "GET" && !segments[1]) {
    const listing = await env.R2.list({ prefix: "carousel/", limit: 400 });
    const dates = (listing.objects || [])
      .map(function (o) { return String(o.key).replace(/^carousel\//, "").replace(/\.json$/, ""); })
      .filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); })
      .sort().reverse();
    return json({ dates }, 200, request, env);
  }
  if (request.method === "GET" && segments[1]) {
    const date = String(segments[1]).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Bad date" }, 400, request, env);
    const obj = await env.R2.get(`carousel/${date}.json`);
    if (!obj) return json({ error: "No carousel for that date" }, 404, request, env);
    const data = await obj.json().catch(function () { return null; });
    if (!data) return json({ error: "Corrupt carousel data" }, 500, request, env);
    return json(data, 200, request, env);
  }
  return json({ error: "Method not allowed" }, 405, request, env);
}

async function handleCaArticles(context, segments, actor) {
  const { request, env } = context;
  if (request.method === "GET") {
    const rows = await env.DB.prepare("SELECT exam, date, slug, url, title, published FROM ca_articles ORDER BY date DESC, created_at DESC LIMIT 200").all();
    return json({ articles: rows.results || [] }, 200, request, env);
  }
  if (request.method === "POST" && segments[1] === "delete") {
    const b = await readJson(request); requireFields(b, ["url"]);
    const row = await env.DB.prepare("SELECT r2_key FROM ca_articles WHERE url = ?").bind(String(b.url)).first();
    if (row) { await env.R2.delete(row.r2_key); await env.DB.prepare("DELETE FROM ca_articles WHERE url = ?").bind(String(b.url)).run(); }
    await logAudit(env, actor.id, "delete_ca_article", "ca_article", String(b.url), {});
    return json({ ok: true }, 200, request, env);
  }
  if (request.method === "POST" && segments[1] === "unpublish") {
    const b = await readJson(request); requireFields(b, ["url"]);
    await env.DB.prepare("UPDATE ca_articles SET published = 0 WHERE url = ?").bind(String(b.url)).run();
    return json({ ok: true }, 200, request, env);
  }
  return json({ error: "Not found" }, 404, request, env);
}

async function loadPopups(env) {
  try {
    const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'popups'").first();
    if (row && row.value) return JSON.parse(row.value);
  } catch { /* fall through to default */ }
  return DEFAULT_POPUPS;
}

async function handlePopups(context, segments, actor) {
  const { request, env } = context;
  if (request.method === "GET") return json(await loadPopups(env), 200, request, env);
  if (request.method === "PUT" || request.method === "POST") {
    const body = await readJson(request);
    if (!body || typeof body !== "object" || !body.categories) throw httpError(400, "Invalid popups config");
    const now = new Date().toISOString();
    const who = (actor && (actor.username || actor.email)) || "admin";
    await env.DB.prepare(
      "INSERT INTO site_settings (key, value, updated_at, updated_by) VALUES ('popups', ?, ?, ?) " +
      "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by"
    ).bind(JSON.stringify(body), now, who).run();
    return json({ ok: true }, 200, request, env);
  }
  return json({ error: "Method not allowed" }, 405, request, env);
}

async function handleHealth(context) {
  const { request, env } = context;
  ensureDb(env);
  const users = await countUsers(env);
  return json({
    ok: true,
    needsSetup: users === 0,
    setupConfigured: Boolean(env.SETUP_KEY),
    githubConfigured: Boolean(env.GITHUB_OWNER && env.GITHUB_REPO && env.GITHUB_TOKEN),
    deployHookConfigured: Boolean(env.PUBLIC_SITE_DEPLOY_HOOK)
  }, 200, request, env);
}

async function handleSetup(context) {
  const { request, env } = context;
  ensureDb(env);
  if (await countUsers(env) > 0) return json({ error: "Setup is already complete" }, 409, request, env);
  if (!env.SETUP_KEY) return json({ error: "SETUP_KEY secret is not configured" }, 500, request, env);

  const body = await readJson(request);
  requireFields(body, ["setupKey", "username", "name", "password"]);
  if (!await timingSafeTextEqual(body.setupKey, env.SETUP_KEY)) {
    return json({ error: "Invalid setup key" }, 403, request, env);
  }

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    username: normalizeUsername(body.username),
    email: body.email ? normalizeEmail(body.email) : `${normalizeUsername(body.username)}@cavalier.in`,
    name: cleanText(body.name, 120),
    role: "super_admin"
  };
  const password = await hashPassword(String(body.password));

  await env.DB.prepare(`
    INSERT INTO users (id, username, email, name, role, password_hash, password_salt, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `).bind(user.id, user.username, user.email, user.name, user.role, password.hash, password.salt, now, now).run();

  await logAudit(env, user.id, "setup_super_admin", "user", user.id, { email: user.email });
  const session = await createSession(env, user.id, request);
  return json({ user }, 201, request, env, {
    "set-cookie": sessionCookie(session.token, request)
  });
}

async function handleAuth(context, segments) {
  const { request, env } = context;

  if (request.method === "POST" && segments[1] === "login") {
    const body = await readJson(request);
    requireFields(body, ["password"]);
    const user = await env.DB.prepare(`
      SELECT id, username, email, name, role, scope, password_hash, password_salt, is_active
      FROM users WHERE lower(email) = lower(?) OR lower(username) = lower(?)
    `).bind(normalizeLogin(body), normalizeLogin(body)).first();

    if (!user || !user.is_active) return json({ error: "Invalid login" }, 401, request, env);
    const ok = await verifyPassword(String(body.password), user.password_salt, user.password_hash);
    if (!ok) return json({ error: "Invalid login" }, 401, request, env);

    const session = await createSession(env, user.id, request);
    await logAudit(env, user.id, "login", "user", user.id, {});
    return json({
      user: publicUser(user)
    }, 200, request, env, {
      "set-cookie": sessionCookie(session.token, request)
    });
  }

  if (request.method === "POST" && segments[1] === "logout") {
    const token = readCookie(request, SESSION_COOKIE);
    if (token) {
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256Hex(token)).run();
    }
    return json({ ok: true }, 200, request, env, {
      "set-cookie": expiredSessionCookie(request)
    });
  }

  if (request.method === "GET" && segments[1] === "me") {
    const auth = await requireAuth(context);
    if (auth.response) return auth.response;
    return json({ user: auth.user }, 200, request, env);
  }

  return json({ error: "Not found" }, 404, request, env);
}

async function handleUsers(context, segments, actor) {
  const { request, env } = context;
  const isSuper = actor.role === "super_admin"; // Admins are scoped to 'social' accounts only.

  if (request.method === "GET" && segments.length === 1) {
    const rows = await env.DB.prepare(`
      SELECT id, username, email, name, role, scope, is_active, created_at, updated_at
      FROM users ORDER BY created_at DESC
    `).all();
    let users = (rows.results || []).map(function (u) {
      return { id: u.id, username: u.username, email: u.email, name: u.name,
        role: u.scope === "social" ? "social" : u.role, is_active: u.is_active,
        created_at: u.created_at, updated_at: u.updated_at };
    });
    if (!isSuper) users = users.filter(function (u) { return u.role === "social"; });
    return json({ users }, 200, request, env);
  }

  if (request.method === "POST" && segments.length === 1) {
    const body = await readJson(request);
    requireFields(body, ["username", "name", "password", "role"]);
    const role = normalizeRole(body.role);
    if (!isSuper && role !== "social") return json({ error: "Admins can only create Social Media accounts" }, 403, request, env);
    const username = normalizeUsername(body.username);
    const now = new Date().toISOString();
    const password = await hashPassword(String(body.password));
    const user = {
      id: crypto.randomUUID(),
      username,
      email: body.email ? normalizeEmail(body.email) : `${username}@cavalier.in`,
      name: cleanText(body.name, 120),
      role
    };

    // Store the restricted role as role='admin' + scope='social' to satisfy the CHECK constraint.
    const dbRole = role === "social" ? "admin" : role;
    const dbScope = role === "social" ? "social" : null;
    await env.DB.prepare(`
      INSERT INTO users (id, username, email, name, role, scope, password_hash, password_salt, is_active, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    `).bind(user.id, user.username, user.email, user.name, dbRole, dbScope, password.hash, password.salt, actor.id, now, now).run();

    await logAudit(env, actor.id, "create_user", "user", user.id, { email: user.email, role: user.role });
    return json({ user }, 201, request, env);
  }

  if (request.method === "PATCH" && segments.length === 2) {
    const body = await readJson(request);
    const target = await getUserById(env, segments[1]);
    if (!target) return json({ error: "User not found" }, 404, request, env);

    if (!isSuper) {
      if (target.role !== "social") return json({ error: "Admins can only manage Social Media accounts" }, 403, request, env);
      if (body.role !== undefined && normalizeRole(body.role) !== "social") return json({ error: "Admins cannot change a Social Media account's role" }, 403, request, env);
    }

    const next = {
      username: body.username === undefined ? target.username : normalizeUsername(body.username),
      email: body.email === undefined ? target.email : normalizeEmail(body.email),
      name: body.name === undefined ? target.name : cleanText(body.name, 120),
      role: body.role === undefined ? target.role : normalizeRole(body.role),
      is_active: body.is_active === undefined ? target.is_active : body.is_active ? 1 : 0
    };

    if (target.id === actor.id && (!next.is_active || next.role !== "super_admin")) {
      return json({ error: "You cannot remove your own Super Admin access" }, 400, request, env);
    }
    if (target.role === "super_admin" && next.role !== "super_admin") {
      await ensureAnotherActiveSuperAdmin(env, target.id);
    }
    if (target.role === "super_admin" && !next.is_active) {
      await ensureAnotherActiveSuperAdmin(env, target.id);
    }

    const nextDbRole = next.role === "social" ? "admin" : next.role;
    const nextDbScope = next.role === "social" ? "social" : null;
    if (body.password) {
      const password = await hashPassword(String(body.password));
      await env.DB.prepare(`
        UPDATE users
        SET username = ?, email = ?, name = ?, role = ?, scope = ?, is_active = ?, password_hash = ?, password_salt = ?, updated_at = ?
        WHERE id = ?
      `).bind(next.username, next.email, next.name, nextDbRole, nextDbScope, next.is_active, password.hash, password.salt, new Date().toISOString(), target.id).run();
    } else {
      await env.DB.prepare(`
        UPDATE users SET username = ?, email = ?, name = ?, role = ?, scope = ?, is_active = ?, updated_at = ? WHERE id = ?
      `).bind(next.username, next.email, next.name, nextDbRole, nextDbScope, next.is_active, new Date().toISOString(), target.id).run();
    }

    await logAudit(env, actor.id, "update_user", "user", target.id, {
      email: target.email,
      role: next.role,
      is_active: Boolean(next.is_active),
      passwordChanged: Boolean(body.password)
    });
    return json({ user: await getUserById(env, target.id) }, 200, request, env);
  }

  return json({ error: "Not found" }, 404, request, env);
}

// Pages are stored fully on Cloudflare: metadata in D1 (pages), full HTML in R2.
// Edits publish directly to the live site (both Admin and Super Admin); the
// public _worker.js serves these pages from D1 + R2, so changes are instant.
async function handleContent(context, segments, actor) {
  const { request, env } = context;
  if (!env.R2) throw httpError(500, "R2 bucket binding is missing");

  if (request.method === "GET" && segments[1] === "catalog") {
    const rows = await env.DB.prepare(
      "SELECT slug, url, title, source, updated_at FROM pages ORDER BY source, title"
    ).all();
    return json({ pages: rows.results || [] }, 200, request, env);
  }

  if (request.method === "GET" && segments[1] === "page") {
    const url = String(new URL(request.url).searchParams.get("url") || "");
    const row = await env.DB.prepare("SELECT slug, url, title, r2_key, source FROM pages WHERE url = ?").bind(url).first();
    if (!row) return json({ error: "Page not found" }, 404, request, env);
    const object = await env.R2.get(row.r2_key);
    const html = object ? await object.text() : "";
    return json({ slug: row.slug, url: row.url, title: row.title, source: row.source, html }, 200, request, env);
  }

  if (request.method === "POST" && segments[1] === "page") {
    const body = await readJson(request);
    requireFields(body, ["url", "html"]);
    const row = await env.DB.prepare("SELECT slug, r2_key FROM pages WHERE url = ?").bind(String(body.url)).first();
    if (!row) return json({ error: "Page not found" }, 404, request, env);
    if (String(body.html).length > 1500000) throw httpError(413, "Page HTML is too large");
    await env.R2.put(row.r2_key, String(body.html), { httpMetadata: { contentType: "text/html; charset=utf-8" } });
    const now = new Date().toISOString();
    if (body.title) {
      await env.DB.prepare("UPDATE pages SET title = ?, published = 1, updated_by = ?, updated_at = ? WHERE slug = ?")
        .bind(cleanText(body.title, 180), actor.id, now, row.slug).run();
    } else {
      await env.DB.prepare("UPDATE pages SET published = 1, updated_by = ?, updated_at = ? WHERE slug = ?")
        .bind(actor.id, now, row.slug).run();
    }
    await logAudit(env, actor.id, "publish_page", "page", row.slug, { url: body.url });
    return json({ ok: true }, 200, request, env);
  }

  if (request.method === "POST" && segments[1] === "new-page") {
    const body = await readJson(request);
    requireFields(body, ["title", "slug", "description", "body"]);
    const slug = slugify(body.slug);
    const url = `/${slug}`;
    const existing = await env.DB.prepare("SELECT slug FROM pages WHERE slug = ? OR url = ?").bind(slug, url).first();
    if (existing) return json({ error: "A page with this slug already exists" }, 409, request, env);
    const html = buildCustomPageHtml(body);
    const r2Key = `pages/${slug}.html`;
    await env.R2.put(r2Key, html, { httpMetadata: { contentType: "text/html; charset=utf-8" } });
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO pages (slug, url, title, r2_key, source, published, updated_by, updated_at) VALUES (?, ?, ?, ?, 'custom', 1, ?, ?)"
    ).bind(slug, url, cleanText(body.title, 180), r2Key, actor.id, now).run();
    await logAudit(env, actor.id, "create_page", "page", slug, { url });
    return json({ ok: true, url }, 201, request, env);
  }

  if (request.method === "POST" && segments[1] === "unpublish-page") {
    const body = await readJson(request);
    requireFields(body, ["url"]);
    const row = await env.DB.prepare("SELECT slug, source FROM pages WHERE url = ?").bind(String(body.url)).first();
    if (!row) return json({ error: "Page not found" }, 404, request, env);
    if (row.source !== "custom") return json({ error: "Only custom pages can be unpublished" }, 400, request, env);
    await env.DB.prepare("UPDATE pages SET published = 0, updated_at = ? WHERE slug = ?").bind(new Date().toISOString(), row.slug).run();
    await logAudit(env, actor.id, "unpublish_page", "page", row.slug, { url: body.url });
    return json({ ok: true }, 200, request, env);
  }

  return json({ error: "Not found" }, 404, request, env);
}

async function handleDrafts(context, segments, actor) {
  const { request, env } = context;

  if (request.method === "GET" && segments.length === 1) {
    const status = new URL(request.url).searchParams.get("status");
    const rows = actor.role === "super_admin"
      ? await listDraftsForSuperAdmin(env, status)
      : await listDraftsForAdmin(env, actor.id, status);
    return json({ drafts: rows }, 200, request, env);
  }

  if (segments.length < 2) return json({ error: "Not found" }, 404, request, env);
  const draft = await getDraftForUser(env, segments[1], actor);
  if (!draft) return json({ error: "Draft not found" }, 404, request, env);

  if (request.method === "GET" && segments.length === 2) {
    return json({ draft: expandDraft(draft) }, 200, request, env);
  }

  if (request.method === "POST" && segments[2] === "submit") {
    if (!["draft", "rejected"].includes(draft.status)) {
      return json({ error: "Only draft or rejected content can be submitted" }, 400, request, env);
    }
    const now = new Date().toISOString();
    await env.DB.prepare(`
      UPDATE content_drafts SET status = 'submitted', submitted_by = ?, submitted_at = ?, updated_at = ? WHERE id = ?
    `).bind(actor.id, now, now, draft.id).run();
    await logAudit(env, actor.id, "submit_draft", "draft", draft.id, { title: draft.title, path: draft.path });
    return json({ draft: await getDraftForUser(env, draft.id, actor) }, 200, request, env);
  }

  if (request.method === "POST" && segments[2] === "reject") {
    return requireSuper(actor, async () => {
      const body = await readJson(request);
      const now = new Date().toISOString();
      await env.DB.prepare(`
        UPDATE content_drafts
        SET status = 'rejected', reviewed_by = ?, rejected_at = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `).bind(actor.id, now, cleanText(body.notes || "", 500), now, draft.id).run();
      await logAudit(env, actor.id, "reject_draft", "draft", draft.id, { title: draft.title });
      return json({ draft: await getDraftForUser(env, draft.id, actor) }, 200, request, env);
    });
  }

  if (request.method === "POST" && segments[2] === "publish") {
    return requireSuper(actor, async () => publishDraft(context, draft, actor));
  }

  return json({ error: "Not found" }, 404, request, env);
}

async function handleAudit(context) {
  const { request, env } = context;
  const rows = await env.DB.prepare(`
    SELECT audit_log.*, users.email AS actor_email, users.name AS actor_name
    FROM audit_log
    LEFT JOIN users ON users.id = audit_log.actor_id
    ORDER BY audit_log.created_at DESC
    LIMIT 150
  `).all();
  return json({ events: rows.results || [] }, 200, request, env);
}

async function publishDraft(context, draft, actor) {
  const { request, env } = context;
  if (!["submitted", "draft"].includes(draft.status)) {
    return json({ error: "Only submitted content can be published" }, 400, request, env);
  }

  const files = draft.files_json
    ? JSON.parse(draft.files_json)
    : [{ path: draft.path, content: draft.body, sha: draft.base_sha || null }];

  if (!files.length) return json({ error: "Draft has no files to publish" }, 400, request, env);

  const commits = [];
  for (const file of files) {
    const safePath = assertAllowedContentPath(file.path);
    const result = await githubPutFile(env, {
      path: safePath,
      content: String(file.content ?? ""),
      sha: file.sha || undefined,
      message: `Publish: ${draft.title}`
    });
    commits.push({
      path: safePath,
      sha: result.content && result.content.sha,
      commit: result.commit && result.commit.sha
    });
  }

  const now = new Date().toISOString();
  await env.DB.prepare(`
    UPDATE content_drafts
    SET status = 'published', reviewed_by = ?, published_by = ?, published_at = ?, published_commit_sha = ?, updated_at = ?
    WHERE id = ?
  `).bind(actor.id, actor.id, now, commits.map((commit) => commit.commit).filter(Boolean).join(","), now, draft.id).run();

  await logAudit(env, actor.id, "publish_draft", "draft", draft.id, {
    title: draft.title,
    files: commits.map((commit) => commit.path)
  });

  if (env.PUBLIC_SITE_DEPLOY_HOOK) {
    context.waitUntil(fetch(env.PUBLIC_SITE_DEPLOY_HOOK, { method: "POST" }).catch((error) => {
      console.error(JSON.stringify({ message: "Deploy hook failed", error: error.message }));
    }));
  }

  return json({ ok: true, commits, draft: await getDraftForUser(env, draft.id, actor) }, 200, request, env);
}

// Blog posts: metadata in D1 (blog_posts), full pre-rendered HTML in R2
// (blog/<slug>.html), served live by the public _worker.js at /post/<slug>.
// The /blog index is a managed page (pages/blog.html) regenerated on every
// change. Both Admin and Super Admin publish directly. No GitHub.
async function handleBlog(context, segments, actor) {
  const { request, env } = context;
  if (!env.R2) throw httpError(500, "R2 bucket binding is missing");

  if (request.method === "GET" && segments.length === 1) {
    const rows = await env.DB.prepare(
      "SELECT slug, url, title, excerpt, category, published_date FROM blog_posts ORDER BY published_date DESC, sort_order ASC LIMIT 400"
    ).all();
    return json({ posts: rows.results || [] }, 200, request, env);
  }

  if (request.method === "GET" && segments[1] === "post") {
    const slug = slugify(String(new URL(request.url).searchParams.get("slug") || ""));
    const row = await env.DB.prepare("SELECT * FROM blog_posts WHERE slug = ?").bind(slug).first();
    if (!row) return json({ error: "Post not found" }, 404, request, env);
    return json({ post: row }, 200, request, env);
  }

  if (request.method === "POST" && segments.length === 1) {
    const body = await readJson(request);
    requireFields(body, ["title", "slug", "excerpt", "contentHtml"]);
    const slug = slugify(body.slug);
    const existing = await env.DB.prepare("SELECT slug FROM blog_posts WHERE slug = ?").bind(slug).first();
    if (existing) return json({ error: "A blog post with this slug already exists" }, 409, request, env);

    const post = {
      title: cleanText(body.title, 220),
      slug,
      url: `/post/${slug}`,
      excerpt: cleanText(body.excerpt, 320),
      publishedDate: /^\d{4}-\d{2}-\d{2}$/.test(body.publishedDate || "") ? body.publishedDate : new Date().toISOString().slice(0, 10),
      timeToRead: estimateReadTime(body.contentHtml),
      category: cleanText(body.category || "NDA Preparation", 80),
      image: body.image ? cleanText(body.image, 300) : "",
      contentHtml: String(body.contentHtml)
    };

    await env.R2.put(`blog/${slug}.html`, renderPost(post), { httpMetadata: { contentType: "text/html; charset=utf-8" } });
    const now = new Date().toISOString();
    await env.DB.prepare(`
      INSERT INTO blog_posts (slug, url, title, excerpt, category, r2_key, published_date, time_to_read, published, updated_by, updated_at, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0)
    `).bind(post.slug, post.url, post.title, post.excerpt, post.category, `blog/${slug}.html`, post.publishedDate, post.timeToRead, actor.id, now).run();

    await regenerateBlogIndex(env);
    await logAudit(env, actor.id, "publish_blog_post", "blog_post", slug, { url: post.url });
    return json({ ok: true, url: post.url }, 201, request, env);
  }

  if (request.method === "POST" && segments[1] === "remove") {
    const body = await readJson(request);
    requireFields(body, ["slug"]);
    const slug = slugify(body.slug);
    const row = await env.DB.prepare("SELECT r2_key FROM blog_posts WHERE slug = ?").bind(slug).first();
    if (!row) return json({ error: "Post not found" }, 404, request, env);
    await env.R2.delete(row.r2_key);
    await env.DB.prepare("DELETE FROM blog_posts WHERE slug = ?").bind(slug).run();
    await regenerateBlogIndex(env);
    await logAudit(env, actor.id, "remove_blog_post", "blog_post", slug, {});
    return json({ ok: true }, 200, request, env);
  }

  return json({ error: "Not found" }, 404, request, env);
}

// Rebuild the /blog index grid + count from the live D1 post list, keeping the
// surrounding chrome/category-strip from the stored index HTML untouched.
async function regenerateBlogIndex(env) {
  const indexObject = await env.R2.get("pages/blog.html");
  if (!indexObject) return; // index not seeded yet
  let html = await indexObject.text();

  const rows = await env.DB.prepare(
    "SELECT slug, url, title, excerpt, category, published_date, time_to_read FROM blog_posts WHERE published = 1 ORDER BY published_date DESC, sort_order ASC"
  ).all();
  const posts = (rows.results || []).map((r) => ({
    url: r.url, title: r.title, excerpt: r.excerpt, publishedDate: r.published_date,
    timeToRead: r.time_to_read || ""
  }));
  const grid = posts.map(renderCard).join("");

  html = html.replace(
    /(<section class="blog-grid"[^>]*>)([\s\S]*?)(<\/section>)/,
    (_m, open, _inner, close) => `${open}${grid}${close}`
  );
  html = html.replace(/(<div class="blog-count"><strong>)\d+(<\/strong>)/, `$1${posts.length}$2`);

  await env.R2.put("pages/blog.html", html, { httpMetadata: { contentType: "text/html; charset=utf-8" } });
}

const CA_EXAMS = ["nda", "cds-ota"];
const CA_TYPES = ["weekly", "monthly", "six-month"];
const CA_MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB

// Current affairs PDF management — fully Cloudflare-native, no GitHub.
// Metadata lives in D1 (current_affairs), the PDF lives in R2 (cavalier-assets).
// Both Admin and Super Admin can publish directly; the public site reads this
// live via its _worker.js, so updates appear instantly with no rebuild.
async function handleCurrentAffairs(context, segments, actor) {
  const { request, env } = context;
  if (!env.R2) throw httpError(500, "R2 bucket binding is missing");

  if (request.method === "GET" && segments.length === 1) {
    const rows = await env.DB.prepare(
      "SELECT id, exam, type, date, title, description, r2_key FROM current_affairs ORDER BY date DESC, created_at DESC"
    ).all();
    const entries = (rows.results || []).map((row) => ({ ...row, pdf: `/files/${row.r2_key}` }));
    return json({ entries }, 200, request, env);
  }

  if (request.method === "POST" && segments.length === 1) {
    const body = await readJson(request);
    requireFields(body, ["filename", "pdfBase64"]);

    // Everything except the PDF (and exam) is auto-derived from the filename.
    // Explicit fields, if sent, still win (manual override).
    const parsed = parseCaFilename(body.filename) || {};
    const exam = String(body.exam || parsed.exam || "cds-ota");
    const type = String(body.type || parsed.type || "");
    const date = String(body.date || parsed.date || "").trim();
    const title = cleanText(body.title || parsed.title || "", 180);
    if (!CA_EXAMS.includes(exam)) throw httpError(400, "Invalid exam (use nda or cds-ota)");
    if (!CA_TYPES.includes(type)) throw httpError(400, "Couldn't read the type from the filename. Name it like MONTHLY_2026-04_April.pdf or weekly_2026-04-W1.pdf.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw httpError(400, "Couldn't read the date from the filename. Use the MONTHLY_YYYY-MM / weekly_YYYY-MM-W# naming.");
    if (!title) throw httpError(400, "Couldn't build a title from the filename.");

    const base64 = String(body.pdfBase64).replace(/^data:[^,]*,/, "").replace(/\s/g, "");
    if (!base64) throw httpError(400, "PDF data is missing");
    if (!/^[a-z0-9+/]+=*$/i.test(base64)) throw httpError(400, "PDF data is not valid base64");
    const bytes = base64ToBytes(base64);
    if (bytes.byteLength > CA_MAX_PDF_BYTES) throw httpError(413, "PDF is larger than 8 MB");

    const baseName = slugify(String(body.filename).replace(/\.pdf$/i, ""));
    const r2Key = `current-affairs/${exam}/${type}/${date}-${baseName}.pdf`;

    // 1. Store the PDF in R2.
    await env.R2.put(r2Key, bytes, { httpMetadata: { contentType: "application/pdf" } });

    // 2. Record the metadata in D1.
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await env.DB.prepare(`
      INSERT INTO current_affairs (id, exam, type, date, title, description, r2_key, content_type, size_bytes, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'application/pdf', ?, ?, ?)
      ON CONFLICT(r2_key) DO UPDATE SET
        exam = excluded.exam, type = excluded.type, date = excluded.date,
        title = excluded.title, description = excluded.description,
        size_bytes = excluded.size_bytes
    `).bind(
      id, exam, type, date,
      title, cleanText(body.description || "", 320),
      r2Key, bytes.byteLength, actor.id, now
    ).run();

    await logAudit(env, actor.id, "publish_current_affairs", "current_affairs", r2Key, { exam, type, date });
    return json({ ok: true, entry: { id, exam, type, date, title, pdf: `/files/${r2Key}` } }, 201, request, env);
  }

  if (request.method === "POST" && segments[1] === "remove") {
    const body = await readJson(request);
    requireFields(body, ["pdf"]);
    const r2Key = String(body.pdf).replace(/^\/files\//, "");
    const existing = await env.DB.prepare("SELECT id FROM current_affairs WHERE r2_key = ?").bind(r2Key).first();
    if (!existing) return json({ error: "Entry not found" }, 404, request, env);
    await env.R2.delete(r2Key);
    await env.DB.prepare("DELETE FROM current_affairs WHERE r2_key = ?").bind(r2Key).run();
    await logAudit(env, actor.id, "remove_current_affairs", "current_affairs", r2Key, {});
    return json({ ok: true }, 200, request, env);
  }

  return json({ error: "Not found" }, 404, request, env);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function createDraft(env, actor, input) {
  const now = new Date().toISOString();
  const draft = {
    id: crypto.randomUUID(),
    content_type: input.contentType,
    path: input.path || null,
    title: input.title,
    body: input.body || null,
    files_json: input.files ? JSON.stringify(input.files) : null,
    metadata: JSON.stringify(input.metadata || {}),
    status: input.status || "draft",
    base_sha: input.baseSha || null,
    created_by: actor.id,
    submitted_by: input.status === "submitted" ? actor.id : null,
    submitted_at: input.status === "submitted" ? now : null,
    created_at: now,
    updated_at: now
  };

  await env.DB.prepare(`
    INSERT INTO content_drafts (
      id, content_type, path, title, body, files_json, metadata, status, base_sha,
      created_by, submitted_by, created_at, updated_at, submitted_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    draft.id,
    draft.content_type,
    draft.path,
    draft.title,
    draft.body,
    draft.files_json,
    draft.metadata,
    draft.status,
    draft.base_sha,
    draft.created_by,
    draft.submitted_by,
    draft.created_at,
    draft.updated_at,
    draft.submitted_at
  ).run();

  return expandDraft(draft);
}

async function listDraftsForSuperAdmin(env, status) {
  const sql = `
    SELECT content_drafts.*, users.email AS created_by_email, users.name AS created_by_name
    FROM content_drafts
    LEFT JOIN users ON users.id = content_drafts.created_by
    ${status ? "WHERE content_drafts.status = ?" : ""}
    ORDER BY content_drafts.updated_at DESC
    LIMIT 200
  `;
  const result = status
    ? await env.DB.prepare(sql).bind(status).all()
    : await env.DB.prepare(sql).all();
  return (result.results || []).map(expandDraft);
}

async function listDraftsForAdmin(env, userId, status) {
  const sql = `
    SELECT content_drafts.*, users.email AS created_by_email, users.name AS created_by_name
    FROM content_drafts
    LEFT JOIN users ON users.id = content_drafts.created_by
    WHERE content_drafts.created_by = ?
    ${status ? "AND content_drafts.status = ?" : ""}
    ORDER BY content_drafts.updated_at DESC
    LIMIT 200
  `;
  const result = status
    ? await env.DB.prepare(sql).bind(userId, status).all()
    : await env.DB.prepare(sql).bind(userId).all();
  return (result.results || []).map(expandDraft);
}

async function getDraftForUser(env, draftId, actor) {
  const draft = await env.DB.prepare("SELECT * FROM content_drafts WHERE id = ?").bind(draftId).first();
  if (!draft) return null;
  if (actor.role !== "super_admin" && draft.created_by !== actor.id) return null;
  return draft;
}

function expandDraft(draft) {
  return {
    ...draft,
    metadata: safeJson(draft.metadata, {}),
    files: safeJson(draft.files_json, null)
  };
}

async function requireAuth(context) {
  const { request, env } = context;
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return { response: json({ error: "Authentication required" }, 401, request, env) };

  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();
  const row = await env.DB.prepare(`
    SELECT users.id, users.username, users.email, users.name, users.role, users.scope, users.is_active, sessions.id AS session_id
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ? AND users.is_active = 1
  `).bind(tokenHash, now).first();

  if (!row) return { response: json({ error: "Authentication required" }, 401, request, env) };
  context.waitUntil(env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE id = ?").bind(now, row.session_id).run());
  return { user: publicUser(row) };
}

function requireSuper(user, handler) {
  if (user.role !== "super_admin") {
    return json({ error: "Super Admin access required" }, 403);
  }
  return handler();
}

// Admin or Super Admin (the staff who manage accounts). Used for user management:
// Super Admins manage everyone; Admins manage only Social Media accounts.
function requireStaff(user, handler) {
  if (user.role !== "super_admin" && user.role !== "admin") {
    return json({ error: "Admin access required" }, 403);
  }
  return handler();
}

async function createSession(env, userId, request) {
  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await env.DB.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, last_seen_at, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    tokenHash,
    expires.toISOString(),
    now.toISOString(),
    now.toISOString(),
    request.headers.get("user-agent") || ""
  ).run();

  return { token, expires };
}

async function githubGetFile(env, path) {
  assertGithubConfigured(env);
  const branch = env.GITHUB_BRANCH || "main";
  const response = await fetch(githubUrl(env, `/contents/${encodeURIComponentPath(path)}?ref=${encodeURIComponent(branch)}`), {
    headers: githubHeaders(env)
  });

  if (response.status === 404) throw httpError(404, `File not found: ${path}`);
  const data = await response.json();
  if (!response.ok) throw httpError(response.status, data.message || "GitHub file read failed");
  if (data.type !== "file") throw httpError(400, "Requested path is not a file");

  return {
    path,
    sha: data.sha,
    content: decodeBase64Text(data.content || "")
  };
}

async function assertGithubFileMissing(env, path) {
  try {
    await githubGetFile(env, path);
    throw httpError(409, "A file already exists at this path");
  } catch (error) {
    if (error.status === 404) return;
    throw error;
  }
}

async function githubPutFile(env, file) {
  assertGithubConfigured(env);
  const branch = env.GITHUB_BRANCH || "main";
  const payload = {
    message: file.message,
    content: encodeBase64Text(file.content),
    branch
  };
  if (file.sha) payload.sha = file.sha;

  const response = await fetch(githubUrl(env, `/contents/${encodeURIComponentPath(file.path)}`), {
    method: "PUT",
    headers: githubHeaders(env),
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw httpError(response.status, data.message || "GitHub publish failed");
  }
  return data;
}

function githubUrl(env, suffix) {
  return `https://api.github.com/repos/${encodeURIComponent(env.GITHUB_OWNER)}/${encodeURIComponent(env.GITHUB_REPO)}${suffix}`;
}

function githubHeaders(env) {
  return {
    "accept": "application/vnd.github+json",
    "authorization": `Bearer ${env.GITHUB_TOKEN}`,
    "content-type": "application/json; charset=utf-8",
    "user-agent": "cavalier-admin-publisher",
    "x-github-api-version": "2022-11-28"
  };
}

function assertGithubConfigured(env) {
  if (!env.GITHUB_OWNER || !env.GITHUB_REPO || !env.GITHUB_TOKEN) {
    throw httpError(500, "GitHub publishing secrets are not configured");
  }
}

function assertAllowedContentPath(value) {
  const path = String(value || "").trim().replace(/^\/+/, "").replaceAll("\\", "/");
  if (!path || path.includes("..")) throw httpError(400, "Invalid content path");
  if (/^content\/pages\/[a-z0-9-]+\.html$/.test(path)) return path;
  if (/^content\/assets\/uploads\/[a-z0-9][a-z0-9/_-]*\.(png|jpg|jpeg|webp|svg|pdf)$/i.test(path)) return path;
  if (path === "content/old-blog/posts.json") return path;
  if (EDITABLE_DATA_FILES.some((entry) => entry[2] === path)) return path;
  throw httpError(400, "This path is not editable from the admin panel");
}

// Every custom page is wrapped in the REAL site chrome (LOGO_SYMBOL + HEADER_HTML +
// CHROME_CSS + FOOTER_HTML — the single source of truth). The public worker also
// re-injects the current chrome on `<header class="header">` / `<footer class="footer">`
// at serve time, so any future header/footer edit propagates to these pages too.
// The author's body is scoped under `.cav-page` so it can never touch the chrome.
function buildCustomPageHtml(input) {
  const title = cleanText(input.title, 180);
  const description = cleanText(input.description, 260);
  const slug = slugify(input.slug);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | The Cavalier</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="https://www.cavalier.in/${slug}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>${CHROME_CSS}
  /* page body (scoped under .cav-page so it never touches the injected chrome) */
  :root{--font-display:'Playfair Display',Georgia,serif;--font-body:'DM Sans',Arial,sans-serif}
  body{font-family:var(--font-body)}
  .cav-page{--red-light:#F5E8E8;--gray-900:#1A1A1A;color:var(--gray-900);line-height:1.7}
  .cav-page .cav-hero{background:linear-gradient(135deg,#0A0A0A 0%,#1A0505 55%,#2A0808 100%);color:#fff;padding:54px 24px}
  .cav-page .cav-hero-in{max-width:1080px;margin:0 auto}
  .cav-page .cav-crumb{font-size:12px;color:rgba(255,255,255,.55);margin-bottom:14px}
  .cav-page .cav-crumb a{color:rgba(255,255,255,.75)}
  .cav-page .cav-hero h1{font-family:var(--font-display);font-size:clamp(2rem,5vw,3.2rem);line-height:1.12;margin:0;color:#fff}
  .cav-page .cav-body{max-width:820px;margin:0 auto;padding:40px 24px}
  .cav-page .cav-body h2{font-family:var(--font-display);font-size:1.7rem;color:var(--black);margin:30px 0 12px}
  .cav-page .cav-body h3{font-family:var(--font-display);font-size:1.25rem;color:var(--black);margin:22px 0 8px}
  .cav-page .cav-body p,.cav-page .cav-body li{font-size:1.05rem;color:var(--gray-700);margin-bottom:14px}
  .cav-page .cav-body ul,.cav-page .cav-body ol{padding-left:22px}
  .cav-page .cav-body a{color:var(--red);font-weight:600}
  .cav-page .cav-cta{max-width:820px;margin:0 auto 48px;padding:24px;border-radius:12px;background:var(--red);color:#fff}
  .cav-page .cav-cta strong{font-size:1.15rem;display:block;margin-bottom:6px}
  .cav-page .cav-cta p{margin:0 0 14px;color:rgba(255,255,255,.85)}
  .cav-page .cav-cta a{display:inline-block;background:#fff;color:var(--red);padding:11px 20px;border-radius:6px;text-decoration:none;font-weight:800}
  </style>
</head>
<body>
${LOGO_SYMBOL}${HEADER_HTML}
  <main class="cav-page">
    <section class="cav-hero"><div class="cav-hero-in">
      <div class="cav-crumb"><a href="/">Home</a> / ${escapeHtml(title)}</div>
      <h1>${escapeHtml(title)}</h1>
    </div></section>
    <div class="cav-body">
      ${String(input.body)}
    </div>
    <div class="cav-cta">
      <strong>Need guidance for NDA, CDS or SSB preparation?</strong>
      <p>Speak with The Cavalier Delhi for course details, batch dates and counselling.</p>
      <a href="/contact-us">Contact Cavalier</a>
    </div>
  </main>
${FOOTER_HTML}
</body>
</html>`;
}

async function countUsers(env) {
  const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM users").first();
  return Number(row && row.count) || 0;
}

async function getUserById(env, id) {
  const user = await env.DB.prepare(`
      SELECT id, username, email, name, role, scope, is_active, created_at, updated_at
    FROM users WHERE id = ?
  `).bind(id).first();
  return user ? publicUser(user) : null;
}

async function ensureAnotherActiveSuperAdmin(env, userId) {
  const row = await env.DB.prepare(`
    SELECT COUNT(*) AS count FROM users
    WHERE role = 'super_admin' AND is_active = 1 AND id != ?
  `).bind(userId).first();
  if (!row || Number(row.count) < 1) {
    throw httpError(400, "At least one active Super Admin must remain");
  }
}

async function logAudit(env, actorId, action, targetType, targetId, details) {
  await env.DB.prepare(`
    INSERT INTO audit_log (id, actor_id, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    actorId || null,
    action,
    targetType,
    targetId || null,
    JSON.stringify(details || {}),
    new Date().toISOString()
  ).run();
}

async function hashPassword(password, saltHex) {
  if (password.length < 8) throw httpError(400, "Password must be at least 8 characters");
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", utf8(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    // Cloudflare Workers caps PBKDF2 iterations at 100000.
    iterations: 100000,
    hash: "SHA-256"
  }, key, 256);
  return {
    salt: bytesToHex(salt),
    hash: bytesToHex(new Uint8Array(bits))
  };
}

async function verifyPassword(password, salt, expectedHash) {
  const actual = await hashPassword(password, salt);
  return constantTimeEqual(actual.hash, expectedHash);
}

async function sha256Hex(value) {
  const hash = await crypto.subtle.digest("SHA-256", utf8(value));
  return bytesToHex(new Uint8Array(hash));
}

async function timingSafeTextEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const leftHash = await sha256Hex(left);
  const rightHash = await sha256Hex(right);
  return left.length === right.length && constantTimeEqual(leftHash, rightHash);
}

function constantTimeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return diff === 0;
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return base64Url(bytes);
}

function sessionCookie(token, request) {
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toUTCString();
  return [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Expires=${expires}`,
    isLocalRequest(request) ? "" : "Secure"
  ].filter(Boolean).join("; ");
}

function expiredSessionCookie(request) {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
    isLocalRequest(request) ? "" : "Secure"
  ].filter(Boolean).join("; ");
}

function isLocalRequest(request) {
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1";
}

function readCookie(request, name) {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    // scope='social' is the restricted Social-Carousel-only role (stored role stays 'admin').
    role: user.scope === "social" ? "social" : user.role,
    is_active: Number(user.is_active) === 1
  };
}

async function readJson(request) {
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) throw httpError(415, "Expected JSON request");
  return request.json();
}

function json(payload, status = 200, request, env, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...corsHeaders(request, env),
      ...extraHeaders
    }
  });
}

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow"
    }
  });
}

function corsHeaders(request, env) {
  if (!request) return {};
  const origin = request.headers.get("origin");
  const allowed = env && env.CORS_ORIGIN;
  if (!origin) return {};
  if (allowed && origin !== allowed) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-credentials": "true",
    "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
    "access-control-allow-headers": "content-type"
  };
}

function requireFields(body, fields) {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
      throw httpError(400, `${field} is required`);
    }
  }
}

function normalizeEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Invalid email");
  return email;
}

function normalizeUsername(value) {
  const username = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
  if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)) throw httpError(400, "Invalid username");
  return username;
}

function normalizeLogin(body) {
  const value = String(body.login || body.email || body.username || "").trim().toLowerCase();
  if (!value) throw httpError(400, "Username or email is required");
  return value;
}

function normalizeRole(value) {
  const role = String(value || "").trim();
  if (!["admin", "super_admin", "social"].includes(role)) throw httpError(400, "Invalid role");
  return role;
}

function cleanText(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function slugify(value) {
  const slug = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) throw httpError(400, "Invalid slug");
  return slug;
}

function estimateReadTime(html) {
  const words = String(html || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function parseJsonArray(content, path) {
  const value = safeJson(content, null);
  if (!Array.isArray(value)) throw httpError(400, `${path} must contain a JSON array`);
  return value;
}

function safeJson(value, fallback) {
  try {
    return JSON.parse(value || "");
  } catch {
    return fallback;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function utf8(value) {
  return new TextEncoder().encode(String(value));
}

function bytesToHex(bytes) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function encodeBase64Text(value) {
  const bytes = utf8(value);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.slice(index, index + 0x8000));
  }
  return btoa(binary);
}

function decodeBase64Text(value) {
  const clean = String(value || "").replace(/\s/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new TextDecoder().decode(bytes);
}

function encodeURIComponentPath(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function ensureDb(env) {
  if (!env.DB) throw httpError(500, "D1 DB binding is missing");
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// ---------------------------------------------------------------------------
// SPA shell. Mirrors the NEETgrid admin worker: one inline HTML document with a
// dark sidebar layout. Client script is written with string concatenation (no
// template literals) so it nests cleanly inside this template literal.
// ---------------------------------------------------------------------------

function adminHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cavalier Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#0D0D0D">
  <style>
    :root {
      color-scheme: light;
      --bg: #f5f6f8;
      --panel: #ffffff;
      --ink: #14181f;
      --muted: #6a7585;
      --line: #e3e7ee;
      --line-strong: #cbd2dd;
      --accent: #cc1f1f;
      --accent-dark: #9d1414;
      --accent-soft: #fdecec;
      --ink-panel: #0d0f14;
      --good: #1f8a4c;
      --good-soft: #e7f5ec;
      --warn: #ad6b00;
      --warn-soft: #fff3da;
      --danger: #b4232c;
      --danger-soft: #fde8e8;
      --shadow: 0 12px 30px rgba(13, 13, 13, 0.07);
      --sidebar: 252px;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; min-height: 100%; background: var(--bg); color: var(--ink); font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    button, input, select, textarea { font: inherit; }
    button { border: 0; cursor: pointer; }
    h1, h2, h3, p { margin: 0; }
    h1 { font-size: 23px; line-height: 1.2; }
    h2 { font-size: 19px; line-height: 1.25; }
    h3 { font-size: 14px; line-height: 1.3; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
    code { background: #f0f2f6; padding: 1px 5px; border-radius: 4px; font-size: 12px; }
    a { color: var(--accent-dark); }
    .boot { min-height: 100vh; display: grid; place-items: center; gap: 12px; color: var(--muted); }

    /* Login */
    .login { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; }
    .login-form { display: grid; place-items: center; padding: 28px; }
    .login-box { width: min(420px, 100%); }
    .login-side { background: linear-gradient(150deg, #0d0f14, #1b1d24 60%, #3a1414); color: #f4f5f7; padding: 48px; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
    .login-side h1 { font-size: 30px; line-height: 1.18; max-width: 440px; }
    .login-side p { color: #c4c8d2; max-width: 440px; line-height: 1.6; }
    @media (max-width: 820px) { .login { grid-template-columns: 1fr; } .login-side { display: none; } }

    .brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .mark { width: 46px; height: 46px; border-radius: 9px; background: var(--accent); color: #fff; display: grid; place-items: center; font-weight: 900; letter-spacing: .02em; flex: 0 0 auto; }
    .brand small { color: var(--muted); display: block; }
    .eyebrow { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--accent-dark); }

    .field { display: grid; gap: 7px; margin-top: 15px; }
    label { color: #2b333f; font-size: 13px; font-weight: 700; }
    input, select, textarea { width: 100%; min-height: 42px; border: 1px solid var(--line-strong); border-radius: 8px; background: #fff; color: var(--ink); padding: 0 12px; outline: none; }
    textarea { min-height: 150px; padding: 12px; resize: vertical; line-height: 1.5; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; }
    textarea.tall { min-height: 320px; }
    textarea.short { min-height: 84px; font-family: inherit; font-size: 14px; }
    input:focus, select:focus, textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 4px rgba(204,31,31,.12); }

    /* App shell */
    .app { min-height: 100vh; display: grid; grid-template-columns: var(--sidebar) 1fr; }
    .side { background: var(--ink-panel); color: #eef0f4; padding: 22px 16px; position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; }
    .side .mark { background: #eef0f4; color: var(--ink-panel); }
    .side .brand small { color: #aab0bd; }
    .side .brand strong { color: #fff; }
    .nav { display: grid; gap: 6px; margin-top: 26px; }
    .nav button { min-height: 42px; border-radius: 8px; padding: 0 12px; color: #cdd2dd; background: transparent; text-align: left; font-weight: 700; font-size: 14px; }
    .nav button.active, .nav button:hover { background: var(--accent); color: #fff; }
    .side-foot { margin-top: auto; display: grid; gap: 10px; font-size: 12px; color: #99a0ad; }

    .main { min-width: 0; }
    .top { min-height: 70px; padding: 16px 28px; background: rgba(255,255,255,.92); border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 16px; position: sticky; top: 0; z-index: 5; backdrop-filter: blur(10px); }
    .top .meta { color: var(--muted); font-size: 13px; margin-top: 3px; }
    .content { padding: 24px 28px 48px; display: grid; gap: 18px; }

    .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; box-shadow: var(--shadow); padding: 18px; display: grid; gap: 12px; align-content: start; }
    .grid { display: grid; gap: 16px; }
    .grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    @media (max-width: 900px) { .grid.two, .grid.three { grid-template-columns: 1fr; } .app { grid-template-columns: 1fr; } .side { position: static; height: auto; } }

    .metric strong { display: block; font-size: 40px; line-height: 1; margin: 8px 0 4px; }
    .toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .btn { min-height: 40px; border-radius: 8px; padding: 0 16px; background: #eef1f6; color: var(--ink); font-weight: 700; border: 1px solid var(--line-strong); font-size: 14px; }
    .btn:hover { border-color: var(--muted); }
    .btn.primary { background: var(--accent); color: #fff; border-color: var(--accent); }
    .btn.primary:hover { background: var(--accent-dark); }
    .btn.good { background: var(--good); color: #fff; border-color: var(--good); }
    .btn.danger { background: var(--danger); color: #fff; border-color: var(--danger); }
    .btn:disabled { opacity: .55; cursor: not-allowed; }

    .pill { display: inline-flex; align-items: center; min-height: 24px; padding: 0 10px; border-radius: 999px; font-size: 12px; font-weight: 800; background: #eef1f6; color: #44505f; text-transform: capitalize; }
    .pill.submitted { background: var(--warn-soft); color: var(--warn); }
    .pill.published { background: var(--good-soft); color: var(--good); }
    .pill.rejected { background: var(--danger-soft); color: var(--danger); }
    .pill.draft { background: #e9eefc; color: #2a4bb8; }

    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 11px 10px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
    th { color: #51607a; font-size: 12px; letter-spacing: .02em; text-transform: uppercase; }

    .list { display: grid; gap: 10px; }
    .item { border: 1px solid var(--line); border-radius: 9px; padding: 13px; background: #fbfcfe; display: grid; gap: 6px; }
    .item.clickable { cursor: pointer; }
    .item.clickable:hover { border-color: var(--accent); background: #fff; }
    .item-title { display: flex; gap: 8px; align-items: center; justify-content: space-between; font-weight: 700; }
    .item-path { font-family: ui-monospace, monospace; font-size: 12px; color: var(--muted); word-break: break-all; }
    .muted { color: var(--muted); }
    .small { font-size: 12px; }

    .notice { border: 1px solid var(--line); background: #f7f9fc; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #3a4452; }
    .success { background: var(--good-soft); color: var(--good); border-radius: 8px; padding: 9px 12px; font-size: 13px; font-weight: 600; }
    .error { background: var(--danger-soft); color: var(--danger); border-radius: 8px; padding: 9px 12px; font-size: 13px; font-weight: 600; }
    .preview { width: 100%; height: 320px; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
  </style>
</head>
<body>
  <div id="app"><div class="boot"><div class="mark">TC</div><p>Loading Cavalier Admin&hellip;</p></div></div>
  <script src="https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js"></script>
  <style id="cap-fonts">${CAV_FONTS_CSS}</style>
  <script>window.CAP_LOGO_SVG=${JSON.stringify('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1308 986" width="308" height="232">' + CAV_LOGO_INNER + '</svg>')};</script>
  <script>${clientScript()}</script>
</body>
</html>`;
}

function clientScript() {
  // Written without template literals so it nests inside adminHtml() cleanly.
  return String.raw`
"use strict";
var app = document.querySelector("#app");
var state = {
  health: null, user: null, view: "dashboard",
  catalog: null, selectedFile: null, selectedBody: "", selectedSha: "",
  drafts: [], users: [], audit: [], caEntries: []
};
var views = {
  dashboard: "Dashboard", content: "Edit Content", currentAffairs: "Current Affairs",
  chrome: "Header & Footer", popups: "Popups", dailyPack: "Daily Pack", carousel: "Social Carousel",
  newPage: "New Page", newBlog: "New Blog", drafts: "Drafts", users: "Users", audit: "Audit Log"
};

boot();

async function boot() {
  try {
    state.health = await api("/api/health");
    var me = await api("/api/auth/me").catch(function () { return null; });
    state.user = me && me.user;
    if (state.user) await loadAll();
    render();
  } catch (error) {
    app.innerHTML = '<div class="boot"><div class="error">' + esc(error.message) + '</div></div>';
  }
}

async function loadAll() {
  if (state.user.role === "social") return; // carousel-only operator: nothing else to preload
  await Promise.all([loadCatalog(), loadCurrentAffairs()]);
  if (state.user.role === "super_admin") await Promise.all([loadUsers(), loadAudit()]);
  else if (state.user.role === "admin") await loadUsers();
}

async function api(path, options) {
  options = options || {};
  var init = {
    method: options.method || "GET",
    credentials: "include",
    headers: options.body ? { "content-type": "application/json" } : {},
    body: options.body ? JSON.stringify(options.body) : undefined
  };
  var response = await fetch(path, init);
  var data = await response.json().catch(function () { return {}; });
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function render() {
  if (!state.user) return renderAuth();
  renderApp();
}

function renderAuth() {
  var setup = state.health && state.health.needsSetup;
  app.innerHTML =
    '<div class="login">' +
      '<div class="login-form"><div class="login-box">' +
        '<div class="brand" style="margin-bottom:20px"><div class="mark">TC</div><div><strong>Cavalier Admin</strong><small>admin.cavalier.in</small></div></div>' +
        '<p class="eyebrow">' + (setup ? "First Setup" : "Admin Login") + '</p>' +
        '<h1 style="margin:6px 0 4px">' + (setup ? "Create the first Super Admin" : "Welcome back") + '</h1>' +
        '<p class="muted small">' + (setup ? "Use the private setup key once. After this, only Super Admins create users." : "Sign in with your Cavalier username or email.") + '</p>' +
        '<div id="auth-message" style="margin-top:12px"></div>' +
        (setup ? setupForm() : loginForm()) +
      '</div></div>' +
      '<div class="login-side">' +
        '<p class="eyebrow" style="color:#ff9a9a">admin.cavalier.in</p>' +
        '<h1>Publish course pages and study content with approval control.</h1>' +
        '<p>Admins prepare drafts. Super Admins approve, publish, manage users and review the audit trail. The public site stays static and fast.</p>' +
      '</div>' +
    '</div>';
  var form = document.querySelector("form");
  form.addEventListener("submit", setup ? submitSetup : submitLogin);
}

function loginForm() {
  return '<form>' +
    '<div class="field"><label>Username or email</label><input name="login" autocomplete="username" required></div>' +
    '<div class="field"><label>Password</label><input name="password" type="password" autocomplete="current-password" required></div>' +
    '<button class="btn primary" type="submit" style="margin-top:18px;width:100%">Sign In</button>' +
  '</form>';
}

function setupForm() {
  return '<form>' +
    '<div class="field"><label>Setup key</label><input name="setupKey" type="password" required></div>' +
    '<div class="field"><label>Username</label><input name="username" required></div>' +
    '<div class="field"><label>Name</label><input name="name" required></div>' +
    '<div class="field"><label>Email</label><input name="email" type="email"></div>' +
    '<div class="field"><label>Password</label><input name="password" type="password" minlength="8" required></div>' +
    '<button class="btn primary" type="submit" style="margin-top:18px;width:100%">Create Super Admin</button>' +
  '</form>';
}

async function submitLogin(event) {
  event.preventDefault();
  var body = formData(event.target);
  await withMessage("auth-message", async function () {
    var result = await api("/api/auth/login", { method: "POST", body: body });
    state.user = result.user;
    await loadAll();
    render();
  });
}

async function submitSetup(event) {
  event.preventDefault();
  var body = formData(event.target);
  await withMessage("auth-message", async function () {
    var result = await api("/api/setup", { method: "POST", body: body });
    state.user = result.user;
    await loadAll();
    render();
  });
}

function renderApp() {
  var role = state.user.role;
  if (role === "social" && state.view !== "carousel") state.view = "carousel";
  var navHtml = role === "social"
    ? navButton("carousel")
    : (navButton("dashboard") + navButton("content") + navButton("currentAffairs") + navButton("dailyPack") + navButton("carousel") + navButton("newPage") + navButton("newBlog") +
       navButton("users") +
       (role === "super_admin" ? navButton("chrome") + navButton("popups") + navButton("audit") : ""));
  var metaText = role === "super_admin" ? "Super Admin &middot; approve, publish and manage users"
    : role === "social" ? "Social Media &middot; generate daily carousels"
    : "Admin &middot; create drafts, publish, manage Social Media accounts";
  app.innerHTML =
    '<div class="app">' +
      '<aside class="side">' +
        '<div class="brand"><div class="mark">TC</div><div><strong>Cavalier Admin</strong><small>' + esc(state.user.name) + ' &middot; ' + roleLabel(state.user.role) + '</small></div></div>' +
        '<nav class="nav">' + navHtml + '</nav>' +
        '<div class="side-foot"><div>Public site: cavalier.in</div><button class="btn" id="logoutBtn" style="width:100%">Sign Out</button></div>' +
      '</aside>' +
      '<main class="main">' +
        '<header class="top">' +
          '<div><h1>' + esc(views[state.view]) + '</h1><div class="meta">' + metaText +
          '</div></div>' +
          '<div class="toolbar"><button class="btn" data-refresh>Refresh</button></div>' +
        '</header>' +
        '<section class="content" id="view"></section>' +
      '</main>' +
    '</div>';
  var nav = document.querySelectorAll("[data-view]");
  for (var i = 0; i < nav.length; i++) {
    nav[i].addEventListener("click", function (e) { state.view = e.currentTarget.dataset.view; renderApp(); });
  }
  document.querySelector("#logoutBtn").addEventListener("click", logout);
  document.querySelector("[data-refresh]").addEventListener("click", refreshCurrent);
  renderView();
}

function navButton(view) {
  return '<button class="' + (state.view === view ? "active" : "") + '" data-view="' + view + '">' + views[view] + '</button>';
}

function renderView() {
  var container = document.querySelector("#view");
  if (state.view === "dashboard") container.innerHTML = dashboardView();
  if (state.view === "content") { container.innerHTML = contentView(); bindContentView(); }
  if (state.view === "currentAffairs") { container.innerHTML = currentAffairsView(); bindCurrentAffairs(); }
  if (state.view === "chrome") { container.innerHTML = chromeView(); bindChrome(); }
  if (state.view === "popups") { container.innerHTML = popupsView(); bindPopups(); }
  if (state.view === "dailyPack") { container.innerHTML = dailyPackView(); bindDailyPack(); }
  if (state.view === "carousel") { container.innerHTML = carouselView(); bindCarousel(); }
  if (state.view === "newPage") {
    container.innerHTML = newPageView();
    document.querySelector("#newPageForm").addEventListener("submit", submitNewPage);
    document.querySelector("[name='title']").addEventListener("input", syncSlug);
  }
  if (state.view === "newBlog") {
    container.innerHTML = newBlogView();
    document.querySelector("#newBlogForm").addEventListener("submit", submitNewBlog);
    document.querySelector("[name='title']").addEventListener("input", syncSlug);
  }
  if (state.view === "drafts") { container.innerHTML = draftsView(); bindDraftActions(); }
  if (state.view === "users") { container.innerHTML = usersView(); bindUsersView(); }
  if (state.view === "audit") container.innerHTML = auditView();
}

function dashboardView() {
  var pages = state.catalog && state.catalog.pages ? state.catalog.pages : [];
  var course = pages.filter(function (p) { return p.source === "course"; }).length;
  var custom = pages.filter(function (p) { return p.source === "custom"; }).length;
  return '' +
    '<div class="grid three">' +
      metric("Course Pages", course, "Editable course pages") +
      metric("Custom Pages", custom, "Pages you created") +
      metric("Current Affairs", state.caEntries.length, "Published PDFs") +
    '</div>' +
    '<div class="grid two">' +
      '<div class="panel"><h2>How publishing works</h2><p class="muted small">Everything is served live from Cloudflare (D1 + R2). When you publish a page or a current-affairs PDF, it appears on cavalier.in immediately &mdash; no rebuild, no waiting. Both Admin and Super Admin can publish.</p><div class="success">Cloudflare-native. No deploy step.</div></div>' +
      '<div class="panel"><h2>Quick Actions</h2><div class="toolbar">' +
        '<button class="btn primary" data-go="content">Edit a Page</button>' +
        '<button class="btn" data-go="newPage">Create Page</button>' +
        '<button class="btn" data-go="currentAffairs">Current Affairs</button>' +
      '</div></div>' +
    '</div>' +
    bindGo();
}

function bindGo() {
  // attach after render via microtask
  setTimeout(function () {
    var btns = document.querySelectorAll("[data-go]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function (e) { state.view = e.currentTarget.dataset.go; renderApp(); });
    }
  }, 0);
  return "";
}

function metric(label, value, note) {
  return '<div class="panel metric"><p class="eyebrow">' + esc(label) + '</p><strong>' + value + '</strong><p class="muted small">' + esc(note) + '</p></div>';
}

function u8ToB64(u8) { var s = "", CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }

function dailyPackView() {
  return '' +
    '<div id="dp-message"></div>' +
    '<div class="panel">' +
      '<h2>Daily Pack</h2>' +
      '<p class="muted small">Drop the daily ZIP from your pipeline (manifest + article HTML + any weekly/monthly PDFs). It publishes everything for NDA + CDS at once, and is safe to re-upload (updates in place).</p>' +
      '<form id="dpForm">' +
        '<div class="field"><label>Daily ZIP</label><input type="file" id="dpFile" accept=".zip,application/zip,application/x-zip-compressed"></div>' +
        '<div id="dp-preview" class="muted small" style="margin:8px 0"></div>' +
        '<button class="btn primary" type="submit" id="dpSubmit" disabled>Publish pack</button>' +
      '</form>' +
    '</div>' +
    '<div class="panel"><h2>Recent articles</h2><div id="dp-list"><p class="muted small">Loading&hellip;</p></div></div>';
}

function dpLoadList() {
  api("/api/ca-articles").then(function (d) {
    var box = document.querySelector("#dp-list"); if (!box) return;
    var a = d.articles || [];
    if (!a.length) { box.innerHTML = '<p class="muted small">No articles published yet.</p>'; return; }
    box.innerHTML = '<div class="list">' + a.map(function (x) {
      return '<div class="item"><div class="item-title"><span>' + esc(x.title) + '</span><span class="pill">' + esc(x.exam) + ' &middot; ' + esc(x.date) + (x.published ? '' : ' &middot; hidden') + '</span></div>' +
        '<div class="item-path">' + esc(x.url) + '</div>' +
        '<div class="toolbar"><a class="btn" href="https://cavalier.in' + escAttr(x.url) + '" target="_blank" rel="noopener">View</a>' +
        '<button class="btn" data-caa-unpub="' + escAttr(x.url) + '">Unpublish</button>' +
        '<button class="btn danger" data-caa-del="' + escAttr(x.url) + '">Delete</button></div></div>';
    }).join("") + '</div>';
    bindAll("[data-caa-del]", function (el) { if (!confirm("Delete this article?")) return; withMessage("dp-message", async function () { await api("/api/ca-articles/delete", { method: "POST", body: { url: el.dataset.caaDel } }); dpLoadList(); }, "Deleted."); });
    bindAll("[data-caa-unpub]", function (el) { withMessage("dp-message", async function () { await api("/api/ca-articles/unpublish", { method: "POST", body: { url: el.dataset.caaUnpub } }); dpLoadList(); }, "Unpublished."); });
  }).catch(function (err) { var box = document.querySelector("#dp-list"); if (box) box.innerHTML = '<p class="error">' + esc(err.message) + '</p>'; });
}

function bindDailyPack() {
  dpLoadList();
  var parsed = null;
  var fileEl = document.querySelector("#dpFile"), submit = document.querySelector("#dpSubmit"), prev = document.querySelector("#dp-preview");
  fileEl.addEventListener("change", function () {
    parsed = null; submit.disabled = true;
    var f = fileEl.files && fileEl.files[0];
    if (!f) { prev.innerHTML = ""; return; }
    if (typeof fflate === "undefined") { prev.innerHTML = '<span class="error">ZIP library not loaded — refresh the page.</span>'; return; }
    prev.innerHTML = "Reading&hellip;";
    f.arrayBuffer().then(function (buf) {
      try {
        var zip = fflate.unzipSync(new Uint8Array(buf));
        if (!zip["manifest.json"]) throw new Error("manifest.json missing");
        var man = JSON.parse(fflate.strFromU8(zip["manifest.json"]));
        var articles = (man.articles || []).map(function (a) { return Object.assign({}, a, { bodyHtml: zip[a.body] ? fflate.strFromU8(zip[a.body]) : "" }); });
        var pdfs = (man.pdfs || []).map(function (p) { return Object.assign({}, p, { base64: zip[p.file] ? u8ToB64(zip[p.file]) : "", filename: String(p.file || "").split("/").pop() }); });
        var carousel = man.carousel || (zip["carousel.json"] ? JSON.parse(fflate.strFromU8(zip["carousel.json"])) : null);
        parsed = { date: man.date, articles: articles, pdfs: pdfs, carousel: carousel };
        var by = function (arr) { var o = {}; arr.forEach(function (x) { o[x.exam] = (o[x.exam] || 0) + 1; }); return JSON.stringify(o); };
        prev.innerHTML = '<span class="success" style="display:inline-block">Pack ' + esc(man.date || "") + ': ' + articles.length + ' articles ' + esc(by(articles)) + ', ' + pdfs.length + ' PDF(s) ' + esc(by(pdfs)) + '</span>';
        submit.disabled = false;
      } catch (err) { prev.innerHTML = '<span class="error">Could not read ZIP: ' + esc(err.message) + '</span>'; }
    });
  });
  document.querySelector("#dpForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!parsed) return;
    var msgEl = document.querySelector("#dp-message");
    msgEl.innerHTML = '<div class="muted small">Publishing&hellip;</div>'; submit.disabled = true;
    try {
      var res = await api("/api/daily-pack", { method: "POST", body: { date: parsed.date, articles: parsed.articles, pdfs: parsed.pdfs, carousel: parsed.carousel } });
      var s = res.summary || {};
      var warn = (s.warnings && s.warnings.length) ? '<pre class="muted small" style="white-space:pre-wrap;max-height:160px;overflow:auto">' + esc(s.warnings.join("\n")) + '</pre>' : '';
      msgEl.innerHTML = '<div class="success">Published. Articles ' + esc(JSON.stringify(s.articles || {})) + ' &middot; PDFs ' + esc(JSON.stringify(s.pdfs || {})) + (s.warnings && s.warnings.length ? ' &middot; ' + s.warnings.length + ' warning(s)' : '') + '</div>' + warn;
      parsed = null; fileEl.value = ""; prev.innerHTML = ""; dpLoadList();
    } catch (err) { msgEl.innerHTML = '<div class="error">' + esc(err.message) + '</div>'; submit.disabled = false; }
  });
}

// ===================== Social Carousel =====================
var CAP_EXAMS = { "nda": "NDA", "cds-ota": "CDS / OTA" };
var CAP_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var CAP_SLIDE_CSS = "*{margin:0;padding:0;box-sizing:border-box}"
  + ".cap-slide{width:1080px;height:1080px;overflow:hidden;position:relative;background:#f4f6fb;color:#13161d;display:flex;flex-direction:column;font-family:'Plus Jakarta Sans',system-ui,sans-serif}"
  + ".cap-slide .band{background:#CC1F1F;color:#fff;padding:46px 60px;display:flex;justify-content:space-between;align-items:center}"
  + ".cap-slide .band .d{font:800 32px/1 'Archivo';letter-spacing:1px}"
  + ".cap-slide .wm{background:#fff;border-radius:12px;padding:10px 14px;display:inline-block}"
  + ".cap-slide .logo-mark{height:58px;width:77px;display:block}"
  + ".cap-slide .body{padding:56px 60px;display:flex;flex-direction:column;flex:1}"
  + ".cap-slide .examchip{align-self:flex-start;background:#fde8e8;color:#CC1F1F;padding:14px 28px;border-radius:10px;font:800 27px/1 'Archivo';letter-spacing:2px}"
  + ".cap-slide .cover-h{font:900 116px/1 'Archivo';margin-top:auto}"
  + ".cap-slide .cover-h em{color:#CC1F1F;font-style:normal}"
  + ".cap-slide .cover-sub{font-size:38px;color:#5a6275;margin-top:30px;margin-bottom:auto;font-weight:600}"
  + ".cap-slide .nhead{font:800 66px/1.08 'Archivo';margin-top:18px;color:#13161d}"
  + ".cap-slide ul{list-style:none;margin-top:40px;display:flex;flex-direction:column;gap:28px}"
  + ".cap-slide li{display:flex;gap:24px;align-items:flex-start;font-size:40px;line-height:1.3;color:#2d3340}"
  + ".cap-slide li .tick{flex:0 0 auto;width:54px;height:54px;border-radius:13px;background:#CC1F1F;color:#fff;font:800 36px/54px 'Archivo';text-align:center}"
  + ".cap-slide .foot{margin-top:auto;padding-top:34px;display:flex;justify-content:space-between;align-items:center;color:#8a91a1;font-size:28px;font-weight:700;border-top:3px solid #e2e6ef}"
  + ".cap-slide .foot b{color:#CC1F1F}";
var capLogoPng = null;       // cached rasterized logo PNG (data URL)
var capData = null;          // { date, sets:[{exam,items}] }
var capGenerated = null;     // { exam, date, files:{name:Uint8Array} }

function capFontCss() { var el = document.getElementById("cap-fonts"); return el ? el.textContent : ""; }
function capEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function capFmtDate(iso) { var p = String(iso || "").split("-"); if (p.length !== 3) return iso || ""; return p[2] + " " + (CAP_MONTHS[(+p[1] || 1) - 1]) + " " + p[0]; }

function capEnsureLogo() {
  if (capLogoPng) return Promise.resolve(capLogoPng);
  return new Promise(function (res, rej) {
    var im = new Image();
    im.onload = function () { var c = document.createElement("canvas"); c.width = 308; c.height = 232; c.getContext("2d").drawImage(im, 0, 0, 308, 232); capLogoPng = c.toDataURL("image/png"); res(capLogoPng); };
    im.onerror = function () { rej(new Error("logo failed to load")); };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.CAP_LOGO_SVG || "");
    setTimeout(function () { rej(new Error("logo timeout")); }, 6000);
  });
}

function capBand(right) { return '<div class="band"><div class="wm"><img class="logo-mark" src="' + capLogoPng + '"/></div><div class="d">' + capEsc(right) + '</div></div>'; }

function capBuildSet(examCode, dateIso, items) {
  var label = CAP_EXAMS[examCode] || examCode, TOTAL = items.length + 2, S = [];
  S.push('<div class="cap-slide">' + capBand(capFmtDate(dateIso)) + '<div class="body"><div class="examchip">' + capEsc(label) + ' &#183; CURRENT AFFAIRS</div><div class="cover-h">Today&#39;s<br/><em>Top News</em></div><div class="cover-sub">' + items.length + ' must-know updates for your exam &#8212; swipe &#8594;</div><div class="foot"><span>The Cavalier &#183; Est. 2001</span><span><b>1</b> / ' + TOTAL + '</span></div></div></div>');
  items.forEach(function (n, i) {
    var pts = (n.points || []).map(function (p, j) { return '<li><span class="tick">' + (j + 1) + '</span><span>' + capEsc(p) + '</span></li>'; }).join("");
    S.push('<div class="cap-slide">' + capBand(n.tag || "Current Affairs") + '<div class="body"><div class="nhead">' + capEsc(n.headline) + '</div><ul>' + pts + '</ul><div class="foot"><span>Swipe for more &#8594;</span><span><b>' + (i + 2) + '</b> / ' + TOTAL + '</span></div></div></div>');
  });
  S.push('<div class="cap-slide">' + capBand("Follow us") + '<div class="body"><div class="examchip">JOIN THE CAVALIER</div><div class="cover-h" style="font-size:86px">Daily CA on<br/><em>Telegram</em></div><div class="cover-sub">t.me/TheCavalierOfficial &#183; Crack ' + capEsc(label) + ' with Cavalier</div><div class="foot"><span>The Cavalier &#183; Est. 2001</span><span><b>' + TOTAL + '</b> / ' + TOTAL + '</span></div></div></div>');
  return S;
}

function capSlideToPng(slideHtml) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><foreignObject x="0" y="0" width="1080" height="1080"><div xmlns="http://www.w3.org/1999/xhtml"><style>' + capFontCss() + CAP_SLIDE_CSS + '</style>' + slideHtml + '</div></foreignObject></svg>';
  var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return new Promise(function (res, rej) {
    var im = new Image();
    im.onload = function () { var c = document.createElement("canvas"); c.width = 1080; c.height = 1080; c.getContext("2d").drawImage(im, 0, 0, 1080, 1080); res(c.toDataURL("image/png")); };
    im.onerror = function () { rej(new Error("slide render failed")); };
    im.src = url;
    setTimeout(function () { rej(new Error("slide render timeout")); }, 12000);
  });
}

function carouselView() {
  return ''
    + '<div id="cap-message"></div>'
    + '<div class="panel">'
    +   '<h2>Social Carousel</h2>'
    +   '<p class="muted small">Pick a day and Generate. The slides come from the daily pack (the same ZIP you publish). Each exam exports a 1080&times;1080 PNG set &mdash; cover + one slide per news + a Telegram call-to-action &mdash; bundled as a ZIP you post to Telegram / Facebook.</p>'
    +   '<div class="grid two">'
    +     '<div class="field"><label>Day</label><select id="cap-date"><option>Loading&hellip;</option></select></div>'
    +     '<div class="field"><label>Exam</label><select id="cap-exam"><option value="">&mdash;</option></select></div>'
    +   '</div>'
    +   '<div class="toolbar"><button class="btn primary" id="cap-gen" disabled>Generate &amp; preview</button> <button class="btn" id="cap-zip" disabled>Download ZIP</button></div>'
    + '</div>'
    + '<div class="panel"><h2>Preview</h2><div id="cap-preview" class="muted small">Pick a day, choose the exam, then Generate.</div></div>';
}

function capPopulateExam(date) {
  var examSel = document.querySelector("#cap-exam"), gen = document.querySelector("#cap-gen"), zip = document.querySelector("#cap-zip");
  zip.disabled = true; capGenerated = null;
  api("/api/carousel/" + date).then(function (d) {
    capData = d || { sets: [] };
    var sets = capData.sets || [];
    if (!sets.length) { examSel.innerHTML = '<option value="">No content</option>'; gen.disabled = true; return; }
    examSel.innerHTML = sets.map(function (s) { return '<option value="' + escAttr(s.exam) + '">' + esc(CAP_EXAMS[s.exam] || s.exam) + ' (' + (s.items || []).length + ' news)</option>'; }).join("");
    gen.disabled = false;
  }).catch(function (err) { examSel.innerHTML = '<option value="">Error</option>'; gen.disabled = true; document.querySelector("#cap-message").innerHTML = '<div class="error">' + esc(err.message) + '</div>'; });
}

function bindCarousel() {
  var dateSel = document.querySelector("#cap-date"), examSel = document.querySelector("#cap-exam");
  var gen = document.querySelector("#cap-gen"), zipBtn = document.querySelector("#cap-zip"), prev = document.querySelector("#cap-preview");
  api("/api/carousel").then(function (d) {
    var dates = (d && d.dates) || [];
    if (!dates.length) { dateSel.innerHTML = '<option value="">No content</option>'; prev.innerHTML = '<p class="muted small">No carousel content yet. Publish a daily pack whose ZIP includes <code>carousel.json</code> and it will appear here.</p>'; return; }
    dateSel.innerHTML = dates.map(function (x) { return '<option value="' + escAttr(x) + '">' + esc(capFmtDate(x)) + '</option>'; }).join("");
    capPopulateExam(dates[0]);
  }).catch(function (err) { dateSel.innerHTML = '<option value="">Error</option>'; prev.innerHTML = '<div class="error">' + esc(err.message) + '</div>'; });

  dateSel.addEventListener("change", function () { if (dateSel.value) capPopulateExam(dateSel.value); });

  gen.addEventListener("click", async function () {
    var exam = examSel.value, date = dateSel.value;
    if (!exam || !date || !capData) return;
    var set = (capData.sets || []).filter(function (s) { return s.exam === exam; })[0];
    if (!set || !(set.items || []).length) { prev.innerHTML = '<div class="error">No news items for this exam.</div>'; return; }
    gen.disabled = true; zipBtn.disabled = true; prev.innerHTML = '<p class="muted small">Rendering slides&hellip;</p>';
    try {
      await capEnsureLogo();
      try { await document.fonts.load("900 80px Archivo"); await document.fonts.load("700 40px 'Plus Jakarta Sans'"); } catch (e) {}
      await document.fonts.ready;
      var slides = capBuildSet(exam, date, set.items), files = {}, thumbs = "";
      for (var i = 0; i < slides.length; i++) {
        var url = await capSlideToPng(slides[i]);
        thumbs += '<img src="' + url + '" style="width:150px;height:150px;border:1px solid var(--line);border-radius:6px;margin:0 8px 8px 0">';
        var bin = atob(url.split(",")[1]), u8 = new Uint8Array(bin.length);
        for (var k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
        files[exam + "-" + ("0" + (i + 1)).slice(-2) + ".png"] = u8;
      }
      capGenerated = { exam: exam, date: date, files: files };
      prev.innerHTML = '<div style="display:flex;flex-wrap:wrap">' + thumbs + '</div><p class="muted small">' + slides.length + ' slides ready. Click <strong>Download ZIP</strong>.</p>';
      zipBtn.disabled = false;
    } catch (err) { prev.innerHTML = '<div class="error">' + esc(err.message) + '</div>'; }
    gen.disabled = false;
  });

  zipBtn.addEventListener("click", function () {
    if (!capGenerated) return;
    try {
      var zipped = fflate.zipSync(capGenerated.files);
      var blob = new Blob([zipped], { type: "application/zip" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "carousel-" + capGenerated.exam + "-" + capGenerated.date + ".zip";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    } catch (err) { document.querySelector("#cap-message").innerHTML = '<div class="error">' + esc(err.message) + '</div>'; }
  });
}

var popData = null;
function popLabels() { return { nda: "NDA", cds: "CDS / OTA", afcat: "AFCAT", ssb: "SSB Interview", capf: "CAPF AC", "current-affairs": "Current Affairs (subscribe)" }; }

function popupsView() {
  return '' +
    '<div id="pop-message"></div>' +
    '<div class="panel">' +
      '<h2>Lead Popups</h2>' +
      '<p class="muted small">Category-aware popups for NDA, CDS, AFCAT, SSB, CAPF and Current Affairs. Each appears only on its own pages (exit-intent on desktop, scroll on mobile, once per visitor per week) and submissions go to your enquiry sheet, tagged by category. No popup on the homepage or blog.</p>' +
      '<div id="pop-load" class="muted">Loading&hellip;</div>' +
      '<div id="pop-editor" style="display:none">' +
        '<label class="small" style="display:block;margin-bottom:10px"><input type="checkbox" id="pop-enabled"> <strong>Popups enabled site-wide</strong></label>' +
        '<div class="field"><label>Edit which popup</label><select id="pop-cat"></select></div>' +
        '<div id="pop-fields"></div>' +
        '<div class="toolbar" style="margin-top:14px"><button class="btn primary" id="pop-save">Save &amp; publish</button></div>' +
      '</div>' +
    '</div>';
}

function bindPopups() {
  api("/api/popups").then(function (d) {
    popData = d || {}; if (!popData.categories) popData.categories = {};
    document.querySelector("#pop-load").style.display = "none";
    document.querySelector("#pop-editor").style.display = "block";
    document.querySelector("#pop-enabled").checked = popData.enabled !== false;
    var sel = document.querySelector("#pop-cat"); var labels = popLabels();
    sel.innerHTML = Object.keys(popData.categories).map(function (k) { return '<option value="' + escAttr(k) + '">' + esc(labels[k] || k) + '</option>'; }).join("");
    popRenderFields(sel.value);
    sel.addEventListener("change", function () { popReadFields(); popRenderFields(sel.value); });
    document.querySelector("#pop-save").addEventListener("click", function () {
      popReadFields();
      popData.enabled = document.querySelector("#pop-enabled").checked;
      withMessage("pop-message", async function () { await api("/api/popups", { method: "PUT", body: popData }); }, "Saved. Popups update across the site within ~1 minute.");
    });
  }).catch(function (err) { document.querySelector("#pop-load").innerHTML = '<div class="error">' + esc(err.message) + '</div>'; });
}

function popInput(label, id, val, ph) { return '<div class="field"><label>' + esc(label) + '</label><input id="' + id + '" value="' + escAttr(val || "") + '" placeholder="' + escAttr(ph || "") + '"></div>'; }

function popRenderFields(key) {
  var c = popData.categories[key] || {}; var st = c.stats || [];
  function pair(i) { var p = st[i] || ["", ""]; return '<div class="grid two">' + popInput("Stat " + (i + 1) + " value", "pf-s" + i + "n", p[0], "500+") + popInput("Stat " + (i + 1) + " label", "pf-s" + i + "l", p[1], "Officers selected") + '</div>'; }
  document.querySelector("#pop-fields").innerHTML = '' +
    '<label class="small" style="display:block;margin:6px 0"><input type="checkbox" id="pf-enabled" ' + (c.enabled !== false ? "checked" : "") + '> This popup enabled</label>' +
    popInput("Badge", "pf-badge", c.badge, "NDA · Admission Open") +
    popInput("Headline", "pf-headline", c.headline) +
    '<div class="field"><label>Subtext</label><textarea class="short" id="pf-sub">' + esc(c.sub || "") + '</textarea></div>' +
    popInput("Offer line (free PDF, etc.)", "pf-offer", c.offer, "Free current-affairs PDF + a free counselling call") +
    pair(0) + pair(1) + pair(2) +
    popInput("Button text (CTA)", "pf-cta", c.cta) +
    popInput("Small note under button", "pf-note", c.note) +
    popInput("Accent colour (hex)", "pf-accent", c.accent, "#CC1F1F");
  document.querySelector("#pop-fields").dataset.key = key;
}

function popReadFields() {
  var box = document.querySelector("#pop-fields"); var key = box && box.dataset.key; if (!key) return;
  var v = function (id) { var el = document.querySelector("#" + id); return el ? el.value : ""; };
  var c = popData.categories[key] || {};
  c.enabled = document.querySelector("#pf-enabled").checked;
  c.badge = v("pf-badge"); c.headline = v("pf-headline"); c.sub = v("pf-sub"); c.offer = v("pf-offer");
  c.stats = [["pf-s0n", "pf-s0l"], ["pf-s1n", "pf-s1l"], ["pf-s2n", "pf-s2l"]].map(function (p) { return [v(p[0]), v(p[1])]; }).filter(function (p) { return p[0] || p[1]; });
  c.cta = v("pf-cta"); c.note = v("pf-note"); c.accent = v("pf-accent") || "#CC1F1F";
  if (!c.label) c.label = popLabels()[key] || key;
  popData.categories[key] = c;
}

function chromeView() {
  var ta = 'spellcheck="false" style="width:100%;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.5;padding:10px;border:1px solid #d8dee9;border-radius:8px;box-sizing:border-box"';
  return '' +
    '<div id="chrome-message"></div>' +
    '<div class="panel">' +
      '<h2>Header &amp; Footer</h2>' +
      '<p class="muted small">One shared header and footer for <strong>every</strong> page on cavalier.in (current and future). Edit below and save &mdash; all pages update within about a minute. This is raw HTML/CSS, so change carefully.</p>' +
      '<div id="chromeLoading" class="muted">Loading current header &amp; footer&hellip;</div>' +
      '<form id="chromeForm" style="display:none">' +
        '<label class="small" style="font-weight:700">Header HTML</label>' +
        '<textarea name="header_html" rows="10" ' + ta + '></textarea>' +
        '<label class="small" style="font-weight:700;margin-top:12px;display:block">Footer HTML</label>' +
        '<textarea name="footer_html" rows="16" ' + ta + '></textarea>' +
        '<label class="small" style="font-weight:700;margin-top:12px;display:block">Header / Footer CSS</label>' +
        '<textarea name="chrome_css" rows="10" ' + ta + '></textarea>' +
        '<div class="toolbar" style="margin-top:12px">' +
          '<button class="btn primary" type="submit">Save &amp; publish to all pages</button>' +
          '<button class="btn" type="button" id="chromeReset">Restore default</button>' +
        '</div>' +
      '</form>' +
    '</div>';
}

function bindChrome() {
  var defaults = null;
  api("/api/chrome").then(function (d) {
    defaults = d;
    var f = document.querySelector("#chromeForm");
    f.header_html.value = d.header_html || "";
    f.footer_html.value = d.footer_html || "";
    f.chrome_css.value = d.chrome_css || "";
    document.querySelector("#chromeLoading").style.display = "none";
    f.style.display = "block";
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = document.querySelector("#chrome-message");
      msg.innerHTML = '<div class="muted small">Saving&hellip;</div>';
      api("/api/chrome", { method: "PUT", body: {
        header_html: f.header_html.value, footer_html: f.footer_html.value, chrome_css: f.chrome_css.value
      } }).then(function () {
        msg.innerHTML = '<div class="success">Saved. Every page on cavalier.in reflects this within ~1 minute. Hard-refresh to see it.</div>';
      }).catch(function (err) { msg.innerHTML = '<div class="error">' + esc(err.message) + '</div>'; });
    });
    document.querySelector("#chromeReset").addEventListener("click", function () {
      if (!defaults) return;
      f.header_html.value = defaults.header_html || "";
      f.footer_html.value = defaults.footer_html || "";
      f.chrome_css.value = defaults.chrome_css || "";
    });
  }).catch(function (err) {
    document.querySelector("#chromeLoading").innerHTML = '<div class="error">' + esc(err.message) + '</div>';
  });
}

function contentView() {
  var pages = state.catalog && state.catalog.pages ? state.catalog.pages : [];
  var course = pages.filter(function (p) { return p.source === "course"; });
  var custom = pages.filter(function (p) { return p.source === "custom"; });
  return '' +
    '<div id="content-message"></div>' +
    '<div class="grid two">' +
      '<div class="panel">' +
        '<h2>Pages</h2>' +
        '<p class="muted small">Edit a page&rsquo;s full HTML and publish. Changes go live on cavalier.in immediately.</p>' +
        '<h3>Course Pages</h3><div class="list">' + course.map(pageItem).join("") + '</div>' +
        (custom.length ? '<h3 style="margin-top:14px">Custom Pages</h3><div class="list">' + custom.map(pageItem).join("") + '</div>' : "") +
      '</div>' +
      '<div class="panel">' +
        (state.selectedFile ? editorForm() : '<h2>Select a page</h2><p class="muted">Choose a page on the left to edit its HTML.</p>') +
      '</div>' +
    '</div>';
}

function pageItem(p) {
  return '<div class="item clickable" data-page-url="' + escAttr(p.url) + '" data-title="' + escAttr(p.title) + '">' +
    '<div class="item-title"><span>' + esc(p.title) + '</span><span class="pill">' + esc(p.source) + '</span></div>' +
    '<div class="item-path">' + esc(p.url) + '</div>' +
  '</div>';
}

function editorForm() {
  return '' +
    '<form id="editorForm">' +
      '<input type="hidden" name="url" value="' + escAttr(state.selectedFile.url) + '">' +
      '<div class="field"><label>Page</label><input name="title" value="' + escAttr(state.selectedFile.title) + '" required></div>' +
      '<div class="muted small" style="margin:-4px 0 4px">' + esc(state.selectedFile.url) + ' &middot; ' + esc(state.selectedFile.source) + ' page</div>' +
      '<div class="field"><label>Full page HTML</label><textarea name="html" class="tall" required>' + esc(state.selectedBody) + '</textarea></div>' +
      '<div class="toolbar" style="margin-top:14px">' +
        '<button class="btn primary" type="submit">Publish to live site</button>' +
        '<a class="btn" href="https://cavalier-main-website.pages.dev' + escAttr(state.selectedFile.url) + '" target="_blank" rel="noopener">View live</a>' +
      '</div>' +
    '</form>' +
    '<h3 style="margin-top:14px">Preview</h3><iframe class="preview" sandbox srcdoc="' + escAttr(state.selectedBody) + '"></iframe>';
}

function bindContentView() {
  var items = document.querySelectorAll("[data-page-url]");
  for (var i = 0; i < items.length; i++) {
    items[i].addEventListener("click", function (e) {
      var el = e.currentTarget;
      withMessage("content-message", async function () {
        var result = await api("/api/content/page?url=" + encodeURIComponent(el.dataset.pageUrl));
        state.selectedFile = { url: result.url, title: result.title, source: result.source };
        state.selectedBody = result.html;
        renderApp();
      });
    });
  }
  var form = document.querySelector("#editorForm");
  if (form) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var body = formData(form);
      await withMessage("content-message", async function () {
        await api("/api/content/page", { method: "POST", body: body });
        state.selectedBody = body.html;
        if (state.selectedFile) state.selectedFile.title = body.title;
        await loadCatalog();
        renderApp();
      }, "Published. Live on cavalier.in now.");
    });
  }
}

function currentAffairsView() {
  return '' +
    '<div id="ca-message"></div>' +
    '<div class="grid two">' +
      '<div class="panel">' +
        '<h2>Upload Current Affairs PDF</h2>' +
        '<p class="muted small">Pick the exam and type, set the <strong>period</strong> (week range for Weekly, month for Monthly), then choose the PDF. Goes live instantly. Both Admin and Super Admin can publish.</p>' +
        '<form id="caForm">' +
          '<div class="grid two">' +
            '<div class="field"><label>Exam</label><select name="exam"><option value="cds-ota">CDS OTA</option><option value="nda">NDA</option></select></div>' +
            '<div class="field"><label>Type</label><select name="type" id="ca-type"><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="six-month">Six-Month Capsule</option></select></div>' +
          '</div>' +
          '<div id="ca-period"></div>' +
          '<div class="field"><label>PDF file</label><input name="pdf" type="file" accept="application/pdf,.pdf" required></div>' +
          '<div id="ca-detect" class="muted small" style="margin:8px 0 0"></div>' +
          '<button class="btn primary" type="submit" style="margin-top:14px">Publish PDF</button>' +
        '</form>' +
      '</div>' +
      '<div class="panel">' +
        '<h2>Published PDFs</h2>' +
        '<div id="ca-list"><p class="muted small">Loading&hellip;</p></div>' +
      '</div>' +
    '</div>';
}

function renderCaList() {
  var container = document.querySelector("#ca-list");
  if (!container) return;
  if (!state.caEntries.length) { container.innerHTML = '<p class="muted small">No current affairs PDFs published yet.</p>'; return; }
  var examName = { nda: "NDA", "cds-ota": "CDS OTA" };
  var typeName = { weekly: "Weekly", monthly: "Monthly", "six-month": "Six-Month" };
  var sorted = state.caEntries.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  container.innerHTML = '<div class="list">' + sorted.map(function (e) {
    return '<div class="item">' +
      '<div class="item-title"><span>' + esc(e.title) + '</span><span class="pill">' + esc(examName[e.exam] || e.exam) + ' &middot; ' + esc(typeName[e.type] || e.type) + '</span></div>' +
      '<div class="item-path">' + esc(e.pdf) + '</div>' +
      '<p class="muted small">' + esc(formatDate(e.date)) + '</p>' +
      '<div class="toolbar"><a class="btn" href="https://cavalier-main-website.pages.dev' + esc(e.pdf) + '" target="_blank" rel="noopener">View</a><button class="btn danger" data-ca-remove="' + escAttr(e.pdf) + '">Remove</button></div>' +
    '</div>';
  }).join("") + '</div>';
  bindAll("[data-ca-remove]", function (el) {
    if (!confirm("Remove this PDF from the site listing?")) return;
    withMessage("ca-message", async function () {
      await api("/api/current-affairs/remove", { method: "POST", body: { pdf: el.dataset.caRemove } });
      await loadCurrentAffairs();
      renderCaList();
    }, "Removed. Site will rebuild shortly.");
  });
}

function caMonths() { return ["January","February","March","April","May","June","July","August","September","October","November","December"]; }
function caPad(n) { n = String(n); return n.length < 2 ? "0" + n : n; }
function caLastDay(y, m) { return new Date(y, m, 0).getDate(); }
function caMonthOpts(sel) { var m = caMonths(), o = ""; for (var i = 0; i < 12; i++) o += '<option value="' + (i + 1) + '"' + ((i + 1) === sel ? " selected" : "") + '>' + m[i] + '</option>'; return o; }
function caYearInput(id, val) { return '<input id="' + id + '" type="number" min="2018" max="2035" value="' + (val || "") + '" placeholder="2026">'; }

function caPeriodFields(type, pre) {
  pre = pre || {};
  if (type === "monthly")
    return '<div class="grid two"><div class="field"><label>Month</label><select id="ca-month">' + caMonthOpts(pre.month) + '</select></div><div class="field"><label>Year</label>' + caYearInput("ca-year", pre.year) + '</div></div>';
  if (type === "six-month")
    return '<div class="grid two"><div class="field"><label>From month</label><select id="ca-fm">' + caMonthOpts(pre.fromMonth) + '</select></div><div class="field"><label>From year</label>' + caYearInput("ca-fy", pre.fromYear) + '</div></div>' +
           '<div class="grid two"><div class="field"><label>To month</label><select id="ca-tm">' + caMonthOpts(pre.toMonth) + '</select></div><div class="field"><label>To year</label>' + caYearInput("ca-ty", pre.toYear) + '</div></div>';
  return '<div class="grid two"><div class="field"><label>Week from</label><input id="ca-from" type="date" value="' + (pre.start || "") + '"></div><div class="field"><label>Week to</label><input id="ca-to" type="date" value="' + (pre.end || "") + '"></div></div>';
}

function caFmtRange(a, b) {
  var M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var x = a.split("-"), y = b.split("-");
  var ay = +x[0], am = +x[1], ad = +x[2], by = +y[0], bm = +y[1], bd = +y[2];
  if (ay === by && am === bm) return M[am - 1] + " " + ad + "–" + bd + ", " + ay;
  if (ay === by) return M[am - 1] + " " + ad + " – " + M[bm - 1] + " " + bd + ", " + ay;
  return M[am - 1] + " " + ad + ", " + ay + " – " + M[bm - 1] + " " + bd + ", " + by;
}

function caCompute(type) {
  var months = caMonths();
  if (type === "monthly") {
    var mo = +document.querySelector("#ca-month").value, y = +document.querySelector("#ca-year").value;
    if (!y) return null;
    return { type: "monthly", date: y + "-" + caPad(mo) + "-" + caPad(caLastDay(y, mo)), title: "Monthly Current Affairs — " + months[mo - 1] + " " + y };
  }
  if (type === "six-month") {
    var fm = +document.querySelector("#ca-fm").value, fy = +document.querySelector("#ca-fy").value;
    var tm = +document.querySelector("#ca-tm").value, ty = +document.querySelector("#ca-ty").value;
    if (!fy || !ty) return null;
    return { type: "six-month", date: ty + "-" + caPad(tm) + "-" + caPad(caLastDay(ty, tm)), title: "Six-Month Pre-Exam Capsule — " + months[fm - 1] + " " + fy + " to " + months[tm - 1] + " " + ty };
  }
  var a = document.querySelector("#ca-from").value, b = document.querySelector("#ca-to").value;
  if (!a || !b) return null;
  if (b < a) { var t = a; a = b; b = t; }
  return { type: "weekly", date: a, title: "Weekly Current Affairs — " + caFmtRange(a, b) };
}

function bindCurrentAffairs() {
  loadCurrentAffairs().then(renderCaList).catch(function (err) {
    var c = document.querySelector("#ca-list"); if (c) c.innerHTML = '<p class="error">' + esc(err.message) + '</p>';
  });
  var form = document.querySelector("#caForm");
  var typeSel = document.querySelector("#ca-type");
  var periodBox = document.querySelector("#ca-period");
  function renderPeriod(pre) { periodBox.innerHTML = caPeriodFields(typeSel.value, pre); }
  renderPeriod();
  typeSel.addEventListener("change", function () { renderPeriod(); });
  var fileInput = form.querySelector("[name='pdf']");
  fileInput.addEventListener("change", function () {
    var f = fileInput.files && fileInput.files[0];
    var box = document.querySelector("#ca-detect");
    if (!f) { box.innerHTML = ""; return; }
    var d = caDetect(f.name);
    if (d) {
      typeSel.value = d.type; renderPeriod(d.pre || {});
      box.innerHTML = '<span class="success" style="display:inline-block">Auto-filled from filename (' + esc(d.typeLabel) + '). Adjust the period if needed.</span>';
    } else {
      box.innerHTML = '<span class="muted">Set the type and period above, then publish.</span>';
    }
  });
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var msg = document.querySelector("#ca-message");
    var file = fileInput.files && fileInput.files[0];
    if (!file) { msg.innerHTML = '<div class="error">Choose a PDF file.</div>'; return; }
    if (file.size > 8 * 1024 * 1024) { msg.innerHTML = '<div class="error">PDF is larger than 8 MB.</div>'; return; }
    var period = caCompute(typeSel.value);
    if (!period) { msg.innerHTML = '<div class="error">Fill in the period — week dates, or month &amp; year.</div>'; return; }
    await withMessage("ca-message", async function () {
      var dataUrl = await fileToBase64(file);
      await api("/api/current-affairs", { method: "POST", body: {
        exam: form.querySelector("[name='exam']").value,
        type: period.type, date: period.date, title: period.title,
        filename: file.name, pdfBase64: dataUrl
      } });
      form.reset(); renderPeriod(); document.querySelector("#ca-detect").innerHTML = "";
      await loadCurrentAffairs(); renderCaList();
    }, "Published and live. It now shows on the current-affairs page.");
  });
}

// Optional convenience: pre-fill type + period from a recognised filename.
function caDetect(filename) {
  var raw = String(filename || "").replace(/\.pdf$/i, "").trim();
  var name = raw.replace(/^(nda|cds-?ota|cds)[_-]/i, "");
  var m = name.match(/^month(?:ly)?[_-](\d{4})-(\d{2})/i);
  if (m) return { type: "monthly", typeLabel: "Monthly", pre: { month: +m[2], year: +m[1] } };
  m = name.match(/^week(?:ly)?[_-](\d{4})-(\d{2})-(\d{2})_to_(\d{4})-(\d{2})-(\d{2})/i);
  if (m) return { type: "weekly", typeLabel: "Weekly", pre: { start: m[1] + "-" + m[2] + "-" + m[3], end: m[4] + "-" + m[5] + "-" + m[6] } };
  m = name.match(/^week(?:ly)?[_-](\d{4})-(\d{2})-W(\d)/i);
  if (m) { var y = +m[1], mo = +m[2], w = +m[3]; var s = [1, 8, 15, 22][w - 1] || 1, e = [7, 14, 21, 28][w - 1] || 7; var p = function (n) { return n < 10 ? "0" + n : "" + n; }; return { type: "weekly", typeLabel: "Weekly · Week " + w, pre: { start: y + "-" + p(mo) + "-" + p(s), end: y + "-" + p(mo) + "-" + p(e) } }; }
  m = name.match(/^six[_-]?month/i);
  if (m) return { type: "six-month", typeLabel: "Six-Month", pre: {} };
  return null;
}

function fileToBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = function () { reject(new Error("Could not read the file")); };
    reader.readAsDataURL(file);
  });
}

function newPageView() {
  return '' +
    '<div id="new-page-message"></div>' +
    '<div class="panel">' +
      '<h2>Create New Page</h2>' +
      '<p class="muted small">Creates a new page at <code>/your-slug</code> and publishes it live immediately. The body is wrapped in the Cavalier page template.</p>' +
      '<form id="newPageForm">' +
        '<div class="grid two"><div class="field"><label>Title</label><input name="title" required></div><div class="field"><label>Slug</label><input name="slug" required></div></div>' +
        '<div class="field"><label>SEO description</label><input name="description" maxlength="260" required></div>' +
        '<div class="field"><label>Body HTML</label><textarea class="tall" name="body" required>&lt;p&gt;Write the page content here.&lt;/p&gt;</textarea></div>' +
        '<div class="toolbar" style="margin-top:14px"><button class="btn primary" type="submit">Publish page</button></div>' +
      '</form>' +
    '</div>';
}

function newBlogView() {
  return '' +
    '<div id="new-blog-message"></div>' +
    '<div class="panel">' +
      '<h2>Create Blog Post</h2>' +
      '<p class="muted small">Publishes live at <code>/post/your-slug</code> and adds it to the <code>/blog</code> index immediately.</p>' +
      '<form id="newBlogForm">' +
        '<div class="grid two"><div class="field"><label>Title</label><input name="title" required></div><div class="field"><label>Slug</label><input name="slug" required></div></div>' +
        '<div class="grid two"><div class="field"><label>Category</label><input name="category" value="NDA Preparation"></div><div class="field"><label>Publish date</label><input name="publishedDate" type="date" value="' + today() + '"></div></div>' +
        '<div class="field"><label>Hero image URL (optional)</label><input name="image" placeholder="/assets/old-blog/your-slug.svg or full URL"></div>' +
        '<div class="field"><label>Excerpt</label><textarea class="short" name="excerpt" required></textarea></div>' +
        '<div class="field"><label>Article HTML</label><textarea class="tall" name="contentHtml" required>&lt;p&gt;Write the blog article here.&lt;/p&gt;</textarea></div>' +
        '<div class="toolbar" style="margin-top:14px"><button class="btn primary" type="submit">Publish post</button></div>' +
      '</form>' +
    '</div>';
}

async function submitNewPage(event) {
  event.preventDefault();
  var body = formData(event.target);
  await withMessage("new-page-message", async function () {
    var result = await api("/api/content/new-page", { method: "POST", body: body });
    await loadCatalog();
    state.selectedFile = null;
    state.view = "content";
    renderApp();
    var msg = document.querySelector("#content-message");
    if (msg) msg.innerHTML = '<div class="success">Page published at ' + esc(result.url) + ' &mdash; live now.</div>';
  }, "Page created and published.");
}

async function submitNewBlog(event) {
  event.preventDefault();
  var body = formData(event.target);
  await withMessage("new-blog-message", async function () {
    var result = await api("/api/blog", { method: "POST", body: body });
    event.target.reset();
    var msg = document.querySelector("#new-blog-message");
    if (msg) msg.innerHTML = '<div class="success">Published at ' + esc(result.url) + ' &mdash; live now, and added to /blog.</div>';
  }, "Blog post published.");
}

function draftsView() {
  return '' +
    '<div id="draft-message"></div>' +
    '<div class="panel"><h2>Draft Queue</h2><div class="list">' +
      (state.drafts.length ? state.drafts.map(draftItem).join("") : '<p class="muted">No drafts yet.</p>') +
    '</div></div>';
}

function draftItem(draft) {
  var files = draft.files ? draft.files.map(function (f) { return f.path; }).join(", ") : draft.path;
  var actions = "";
  if (draft.status === "draft" || draft.status === "rejected") actions += '<button class="btn" data-submit-draft="' + draft.id + '">Submit</button>';
  if (state.user.role === "super_admin" && (draft.status === "draft" || draft.status === "submitted")) actions += '<button class="btn good" data-publish-draft="' + draft.id + '">Publish</button>';
  if (state.user.role === "super_admin" && draft.status !== "published") actions += '<button class="btn danger" data-reject-draft="' + draft.id + '">Reject</button>';
  return '<div class="item">' +
    '<div class="item-title"><span>' + esc(draft.title) + '</span><span class="pill ' + esc(draft.status) + '">' + esc(draft.status) + '</span></div>' +
    '<div class="item-path">' + esc(files || "") + '</div>' +
    '<p class="muted small">' + esc(draft.content_type) + ' &middot; Updated ' + esc(formatDate(draft.updated_at)) + (draft.created_by_name ? ' &middot; ' + esc(draft.created_by_name) : "") + '</p>' +
    (draft.notes ? '<div class="notice">' + esc(draft.notes) + '</div>' : "") +
    (actions ? '<div class="toolbar">' + actions + '</div>' : "") +
  '</div>';
}

function bindDraftActions() {
  bindAll("[data-submit-draft]", function (el) { mutateDraft(el.dataset.submitDraft, "submit"); });
  bindAll("[data-publish-draft]", function (el) { mutateDraft(el.dataset.publishDraft, "publish"); });
  bindAll("[data-reject-draft]", function (el) {
    var notes = prompt("Reason for rejection") || "";
    mutateDraft(el.dataset.rejectDraft, "reject", { notes: notes });
  });
}

async function mutateDraft(id, action, body) {
  await withMessage("draft-message", async function () {
    await api("/api/drafts/" + id + "/" + action, { method: "POST", body: body || {} });
    await loadDrafts();
    if (state.user.role === "super_admin") await loadAudit();
    renderApp();
  }, action === "publish" ? "Published." : "Draft updated.");
}

function usersView() {
  return '' +
    '<div id="user-message"></div>' +
    '<div class="grid two">' +
      '<div class="panel"><h2>Create User</h2><form id="createUserForm">' +
        '<div class="field"><label>Username</label><input name="username" required></div>' +
        '<div class="field"><label>Name</label><input name="name" required></div>' +
        '<div class="field"><label>Email</label><input name="email" type="email"></div>' +
        '<div class="field"><label>Role</label><select name="role">' +
          (state.user.role === "super_admin"
            ? '<option value="social">Social Media (carousel only)</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option>'
            : '<option value="social">Social Media (carousel only)</option>') +
        '</select></div>' +
        '<div class="field"><label>Temporary password</label><input name="password" type="password" minlength="8" required></div>' +
        '<button class="btn primary" type="submit" style="margin-top:16px">Create User</button>' +
      '</form></div>' +
      '<div class="panel"><h2>Users</h2><table>' +
        '<thead><tr><th>User</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>' +
        state.users.map(userRow).join("") +
        '</tbody></table></div>' +
    '</div>';
}

function userRow(user) {
  var toggle = user.id === state.user.id ? "" :
    '<button class="btn" data-toggle-user="' + user.id + '" data-active="' + (user.is_active ? "0" : "1") + '">' + (user.is_active ? "Disable" : "Enable") + '</button>';
  return '<tr>' +
    '<td><strong>' + esc(user.name) + '</strong><br><span class="muted small">' + esc(user.username) + ' &middot; ' + esc(user.email) + '</span></td>' +
    '<td>' + roleLabel(user.role) + '</td>' +
    '<td>' + (user.is_active ? "Active" : "Disabled") + '</td>' +
    '<td>' + toggle + '</td>' +
  '</tr>';
}

function bindUsersView() {
  document.querySelector("#createUserForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    var target = event.target;
    var body = formData(target);
    await withMessage("user-message", async function () {
      await api("/api/users", { method: "POST", body: body });
      target.reset();
      await loadUsers();
      renderApp();
    }, "User created.");
  });
  bindAll("[data-toggle-user]", function (el) {
    withMessage("user-message", async function () {
      await api("/api/users/" + el.dataset.toggleUser, { method: "PATCH", body: { is_active: el.dataset.active === "1" } });
      await loadUsers();
      renderApp();
    }, "User updated.");
  });
}

function auditView() {
  return '<div class="panel"><h2>Audit Log</h2><table>' +
    '<thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead><tbody>' +
    state.audit.map(function (e) {
      return '<tr><td>' + esc(formatDate(e.created_at)) + '</td><td>' + esc(e.actor_name || e.actor_email || "System") + '</td><td>' + esc(e.action) + '</td><td>' + esc(e.target_type) + ' ' + esc(e.target_id || "") + '</td></tr>';
    }).join("") +
    '</tbody></table></div>';
}

async function refreshCurrent() { await loadAll(); renderApp(); }
async function loadCatalog() { state.catalog = await api("/api/content/catalog"); }
async function loadDrafts() { var r = await api("/api/drafts"); state.drafts = r.drafts || []; }
async function loadUsers() { var r = await api("/api/users"); state.users = r.users || []; }
async function loadCurrentAffairs() { var r = await api("/api/current-affairs"); state.caEntries = r.entries || []; }
async function loadAudit() { var r = await api("/api/audit"); state.audit = r.events || []; }

async function logout() {
  await api("/api/auth/logout", { method: "POST", body: {} }).catch(function () { return null; });
  state.user = null;
  state.view = "dashboard";
  render();
}

async function withMessage(id, task, successText) {
  var target = document.querySelector("#" + id);
  if (target) target.innerHTML = "";
  try {
    await task();
    if (target && successText) target.innerHTML = '<div class="success">' + esc(successText) + '</div>';
  } catch (error) {
    if (target) target.innerHTML = '<div class="error">' + esc(error.message) + '</div>';
    else alert(error.message);
  }
}

function bindAll(selector, handler) {
  var els = document.querySelectorAll(selector);
  for (var i = 0; i < els.length; i++) {
    els[i].addEventListener("click", function (e) { handler(e.currentTarget); });
  }
}

function formData(form) {
  var out = {};
  var fd = new FormData(form);
  fd.forEach(function (value, key) { out[key] = value; });
  return out;
}

function syncSlug(event) {
  var form = event.target.closest("form");
  var slug = form.querySelector("[name='slug']");
  if (slug && !slug.dataset.touched) slug.value = slugify(event.target.value);
  slug.addEventListener("input", function () { slug.dataset.touched = "1"; }, { once: true });
}

function slugify(value) {
  return String(value || "").trim().toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function roleLabel(role) { return role === "super_admin" ? "Super Admin" : role === "social" ? "Social Media" : "Admin"; }

function today() { return new Date().toISOString().slice(0, 10); }

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function esc(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escAttr(value) { return esc(value).replace(/'/g, "&#39;"); }
`;
}
