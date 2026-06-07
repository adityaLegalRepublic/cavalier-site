// Renders a daily current-affairs article (body fragment -> full page) at upload
// time; the result is stored in R2 and served as-is. Header/footer/popup are
// injected by the public worker at serve time, so we include the canonical
// chrome markup (replaced on serve) and the chrome CSS (so it styles correctly).
import { HEADER_HTML, FOOTER_HTML, CHROME_CSS } from "./chrome.mjs";

const SITE = "https://cavalier.in";
export const HUB_PATH = { nda: "nda-current-affairs", "cds-ota": "cds-ota-current-affairs" };
export const EXAM_LABEL = { nda: "NDA", "cds-ota": "CDS / OTA" };
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function articleUrl(exam, date, slug) { return `/${HUB_PATH[exam] || exam}/${date}/${slug}`; }
export function articleSlug(s) { const t = String(s || "").trim().replace(/\/+$/, ""); return (t.split("/").pop() || t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function prettyDate(d) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || "")); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : String(d || ""); }
function jsonLd(obj) { return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`; }
export function readingTime(html) { const words = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length; return Math.max(1, Math.round(words / 220)); }

const ARTICLE_CSS = `
main{background:linear-gradient(var(--gray-50,#FAFAFA),#fff 300px)}
.art-wrap{max-width:780px;margin:0 auto;padding:34px 20px 58px}
.art-crumb{font-size:13px;color:var(--gray-500);margin-bottom:20px}
.art-crumb a{color:var(--red);font-weight:700;text-decoration:none}
.art{background:#fff;border:1px solid var(--border);border-radius:10px;padding:clamp(20px,4vw,42px)}
.art-eyebrow{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--red);margin-bottom:10px}
.art h1{font-family:var(--font-display);font-size:clamp(1.7rem,3.6vw,2.5rem);line-height:1.15;color:var(--black);margin:0 0 12px;letter-spacing:-.01em}
.art-byline{font-size:13px;color:var(--gray-500);border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:22px;font-weight:600}
.art-content{font-size:16px;line-height:1.75;color:#1f2937}
.art-content h2{font-family:var(--font-display);font-size:1.5rem;color:var(--black);margin:30px 0 10px;line-height:1.25}
.art-content h3{font-size:1.2rem;color:var(--black);margin:22px 0 8px}
.art-content p{margin:0 0 16px}
.art-content ul,.art-content ol{margin:0 0 16px;padding-left:22px}
.art-content li{margin-bottom:6px}
.art-content a{color:var(--red);text-decoration:underline;text-underline-offset:2px}
.art-content strong{color:var(--black)}
.art-content table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14px;display:block;overflow-x:auto}
.art-content th,.art-content td{border:1px solid var(--border);padding:8px 10px;text-align:left;vertical-align:top}
.art-content th{background:var(--gray-50,#f5f5f5);font-weight:700;color:var(--black)}
.art-content tr:nth-child(even) td{background:#fafafa}
.art-faq{margin-top:32px;border-top:2px solid var(--border);padding-top:20px}
.art-faq h2{font-family:var(--font-display);font-size:1.4rem;margin:0 0 14px}
.art-faq details{border:1px solid var(--border);border-radius:8px;padding:12px 14px;margin-bottom:10px}
.art-faq summary{font-weight:700;cursor:pointer;color:var(--black)}
.art-faq details>div{margin:8px 0 0;color:#374151;font-size:15px;line-height:1.7}
.art-related{margin-top:30px;border-top:1px solid var(--border);padding-top:18px}
.art-related h3{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--gray-500);margin:0 0 10px}
.art-related a{display:block;color:var(--red);font-weight:700;text-decoration:none;padding:5px 0}
.art-back{margin-top:26px}.art-back a{color:var(--red);font-weight:700;text-decoration:none}
@media(max-width:640px){.art{border-left:none;border-right:none;border-radius:0;padding:22px 0}.art-wrap{padding:24px 14px 44px}}`;

// meta: { exam, date, slug, title, meta_description, category, tags[], faq[], related[], reading_time }
export function renderArticle(meta, bodyHtml) {
  const exam = meta.exam, hub = HUB_PATH[exam] || exam, label = EXAM_LABEL[exam] || exam.toUpperCase();
  const url = articleUrl(exam, meta.date, meta.slug);
  const canonical = SITE + url;
  const pretty = prettyDate(meta.date);
  const rt = meta.reading_time || readingTime(bodyHtml);
  // Drop a leading <h1> in the body that duplicates the title.
  let body = String(bodyHtml || "").replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i, "").trim();

  const faq = Array.isArray(meta.faq) ? meta.faq.filter((f) => f && f.q && f.a) : [];
  const faqHtml = faq.length ? `<section class="art-faq"><h2>Frequently asked questions</h2>${faq.map((f) =>
    `<details><summary>${esc(f.q)}</summary><div>${esc(f.a)}</div></details>`).join("")}</section>` : "";
  const related = Array.isArray(meta.related) ? meta.related.filter((r) => r && r.title) : [];
  const relHtml = related.length ? `<section class="art-related"><h3>Related</h3>${related.map((r) =>
    r.url ? `<a href="${esc(r.url)}">${esc(r.title)} &rarr;</a>` : `<span>${esc(r.title)}</span>`).join("")}</section>` : "";

  const ld = [
    jsonLd({ "@context": "https://schema.org", "@type": "NewsArticle", headline: meta.title,
      description: meta.meta_description || "", datePublished: meta.date, dateModified: meta.date,
      author: { "@type": "Organization", name: "The Cavalier" },
      publisher: { "@type": "Organization", name: "The Cavalier", logo: { "@type": "ImageObject", url: SITE + "/assets/students/student-1.webp" } },
      mainEntityOfPage: canonical, articleSection: meta.category || "Current Affairs",
      keywords: (meta.tags || []).join(", ") }),
    jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: label + " Current Affairs", item: SITE + "/" + hub + "/" },
      { "@type": "ListItem", position: 3, name: meta.title, item: canonical } ] }),
    faq.length ? jsonLd({ "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) : ""
  ].join("\n  ");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)} | The Cavalier</title>
  <meta name="description" content="${esc(meta.meta_description || "")}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.meta_description || "")}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  ${ld}
  <style>${CHROME_CSS}${ARTICLE_CSS}</style>
</head>
<body>
  ${HEADER_HTML}
  <main>
    <div class="art-wrap">
      <nav class="art-crumb"><a href="/">Home</a> / <a href="/${hub}/">${esc(label)} Current Affairs</a> / ${esc(pretty)}</nav>
      <article class="art">
        <div class="art-eyebrow">${esc(label)} Current Affairs &middot; ${esc(meta.category || "Daily")} &middot; ${esc(pretty)}</div>
        <h1>${esc(meta.title)}</h1>
        <div class="art-byline">By The Cavalier &middot; ${esc(pretty)} &middot; ${rt} min read</div>
        <div class="art-content">${body}</div>
        ${faqHtml}
        ${relHtml}
        <div class="art-back"><a href="/${hub}/">&larr; All ${esc(label)} current affairs</a></div>
      </article>
    </div>
  </main>
  ${FOOTER_HTML}
</body>
</html>`;
}
