import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const config = JSON.parse(await readFile(path.join(root, "site.config.json"), "utf8"));
const isProduction = process.env.CAVALIER_ENV === "production";
const basePath = process.env.CAVALIER_BASE_PATH || "";

const existingPages = [
  ["/", "Cavalier"],
  ["/about-us", "About Cavalier"],
  ["/contact-us", "Contact Us"],
  ["/faq", "FAQ"],
  ["/gallery", "Gallery"],
  ["/legal-disclaimer", "Legal Disclaimer"],
  ["/privacy-policy", "Privacy Policy"],
  ["/refund-policy", "Refund Policy"],
  ["/terms-conditions", "Terms and Conditions"],
  ["/best-nda-coaching", "Best NDA Coaching"],
  ["/best-cds-coaching", "Best CDS Coaching"],
  ["/ssb-interview-coaching", "SSB Interview Coaching"],
  ["/afcat-coaching", "AFCAT Coaching"],
  ["/capf-coaching", "CAPF Coaching"],
  ["/gto-series", "GTO Series"],
  ["/best-acc-coaching", "Best ACC Coaching"],
  ["/coast-guard-ac-coaching", "Coast Guard AC Coaching"],
  ["/tes-ssb-coaching", "TES SSB Coaching"],
  ["/nda-foundation-course-after-10th", "NDA Foundation Course After 10th"],
  ["/sainik-military-school", "Sainik and Military School"],
  ["/territorial-army", "Territorial Army"],
  ["/upcoming-courses-cavalier-delhi", "Upcoming Courses Cavalier Delhi"],
  ["/the-cavalier-classroom", "The Cavalier Classroom"],
  ["/nda-cds-medical-standards", "NDA CDS Medical Standards"],
  ["/nda-for-girls", "NDA for Girls"],
  ["/nda-pyq-answer-key", "NDA PYQ Answer Key"],
  ["/cds-pyq-answer-key", "CDS PYQ Answer Key"],
  ["/age-calculator", "Age Calculator"],
  ["/indian-army-salary-and-pay-scale-structure", "Indian Army Salary and Pay Scale Structure"],
  ["/exam-notifications", "Exam Notifications"],
  ["/career-in-defence-forces", "Career in Defence Forces"],
  ["/career-in-indian-army", "Career in Indian Army"],
  ["/career-in-indian-navy", "Career in Indian Navy"],
  ["/career-in-indian-air-force", "Career in Indian Air Force"],
  ["/career-in-defence-after-12th", "Career in Defence After 12th"],
  ["/career-in-defence-after-graduation", "Career in Defence After Graduation"],
  ["/women-in-defence-forces", "Women in Defence Forces"],
  ["/free-resources", "Free Resources"],
  ["/screening-test", "Screening Test"],
  ["/psychological-test", "Psychological Test"],
  ["/ppdt", "PPDT"],
  ["/thematic-apperception-test", "Thematic Apperception Test"],
  ["/tat-practice-pics-ssb", "TAT Practice Pictures SSB"],
  ["/situation-reaction-test-srt", "Situation Reaction Test"],
  ["/wat-examples-for-ssb-interviews", "WAT Examples for SSB Interviews"],
  ["/self-discription-sd", "Self Description SD"],
  ["/pi-in-ssb", "PI in SSB"],
  ["/ssb-interview-tips", "SSB Interview Tips"],
  ["/lecturette", "Lecturette"],
  ["/importance-of-offline-ssb-interview-coaching", "Importance of Offline SSB Interview Coaching"],
  ["/ssb-outdoor-training-images", "SSB Outdoor Training Images"],
  ["/group-testing-officers-gto", "Group Testing Officers GTO"],
  ["/command-task", "Command Task"],
  ["/progressive-group-task-pgt-ssb", "Progressive Group Task PGT SSB"],
  ["/half-group-task-hgt", "Half Group Task HGT"],
  ["/final-group-task", "Final Group Task"],
  ["/individual-obstacles", "Individual Obstacles"],
  ["/snake-race-in-ssb", "Snake Race in SSB"],
  ["/group-discussion-ssb", "Group Discussion SSB"],
  ["/group-planning-exercise-gpe-ssb", "Group Planning Exercise GPE SSB"],
  ["/success-stories", "Success Stories"],
  ["/the-cavalier-outdoors", "The Cavalier Outdoors"],
  ["/nda-current-affairs", "NDA Current Affairs"],
  ["/cds-capf-current-affair", "CDS CAPF Current Affairs"],
  ["/cds-capf-weekly-current-affairs", "CDS CAPF Weekly Current Affairs"]
];

const categoryPages = [
  ["/blog/categories/nda-preparation", "NDA Preparation"],
  ["/blog/categories/cds-exam-prep", "CDS Exam Prep"],
  ["/blog/categories/ssb-interview-prep", "SSB Interview Prep"],
  ["/blog/categories/afcat-insights", "AFCAT Insights"],
  ["/blog/categories/capf-ac", "CAPF AC"],
  ["/blog/categories/gto-ssb", "GTO SSB"],
  ["/blog/categories/current-affairs", "Current Affairs"]
];

const fixedNewPages = [
  ["/defence-news", "Defence News"],
  ["/ssb-current-affairs", "SSB Current Affairs"],
  ["/nda-study-material", "NDA Study Material"],
  ["/nda-study-material/maths", "NDA Maths Study Material"],
  ["/nda-study-material/physics", "NDA Physics Study Material"],
  ["/nda-study-material/chemistry", "NDA Chemistry Study Material"],
  ["/nda-study-material/biology", "NDA Biology Study Material"],
  ["/nda-study-material/history", "NDA History Study Material"],
  ["/nda-study-material/geography", "NDA Geography Study Material"],
  ["/nda-study-material/polity", "NDA Polity Study Material"],
  ["/nda-study-material/english", "NDA English Study Material"],
  ["/cds-ota-study-material", "CDS OTA Study Material"],
  ["/cds-ota-study-material/english", "CDS OTA English Study Material"],
  ["/cds-ota-study-material/history", "CDS OTA History Study Material"],
  ["/cds-ota-study-material/geography", "CDS OTA Geography Study Material"],
  ["/cds-ota-study-material/polity", "CDS OTA Polity Study Material"],
  ["/cds-ota-study-material/economy", "CDS OTA Economy Study Material"],
  ["/cds-ota-study-material/science", "CDS OTA Science Study Material"],
  ["/cds-ota-study-material/maths", "CDS OTA Maths Study Material"],
  ["/practice-daily", "Daily Practice"],
  ["/practice-daily/nda-exam", "NDA Daily Practice"],
  ["/practice-daily/cds-ota-exam", "CDS OTA Daily Practice"],
  ["/practice-daily/ssb-interview", "SSB Interview Daily Practice"]
];

const dataFiles = {
  nda: JSON.parse(await readFile(path.join(root, "data/nda-topics.json"), "utf8")),
  cds: JSON.parse(await readFile(path.join(root, "data/cds-topics.json"), "utf8")),
  practiceNda: JSON.parse(await readFile(path.join(root, "data/practice-nda.json"), "utf8")),
  practiceCds: JSON.parse(await readFile(path.join(root, "data/practice-cds.json"), "utf8")),
  practiceSsb: JSON.parse(await readFile(path.join(root, "data/practice-ssb.json"), "utf8")),
  defenceNews: JSON.parse(await readFile(path.join(root, "data/defence-news.json"), "utf8")),
  oldBlog: JSON.parse(await readOptionalFile(path.join(root, "content/old-blog/posts.json")) || "[]")
};

const allPages = [...existingPages, ...categoryPages, ...fixedNewPages];
const generatedUrls = [
  ...dataFiles.nda.map((item) => [item.url, item.title]),
  ...dataFiles.cds.map((item) => [item.url, item.title]),
  ...dataFiles.practiceNda.map((item) => [item.url, `${item.date} NDA Practice`]),
  ...dataFiles.practiceCds.map((item) => [item.url, `${item.date} CDS OTA Practice`]),
  ...dataFiles.practiceSsb.map((item) => [item.url, `${item.date} SSB Practice`]),
  ...dataFiles.defenceNews.map((item) => [item.url, item.title]),
  ...dataFiles.oldBlog.map((item) => [item.url, item.title])
];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await copyAssets();

for (const [url, title] of [...allPages, ...generatedUrls]) {
  const customHtml = await customHtmlForUrl(url);
  if (customHtml) {
    await writePage(url, prepareCustomHtml(customHtml, url));
  } else if (url.startsWith("/post/")) {
    await writePage(url, oldBlogPostHtml(dataFiles.oldBlog.find((post) => post.url === url)));
  } else {
    await writePage(url, pageHtml({ url, title, body: listingFor(url) }));
  }
}

await writeFile(path.join(dist, "robots.txt"), robotsTxt());
await writeFile(path.join(dist, "sitemap.xml"), sitemapXml([...allPages, ...generatedUrls].map(([url]) => url)));

function listingFor(url) {
  if (url === "/nda-study-material") return listItems(dataFiles.nda);
  if (url.startsWith("/nda-study-material/")) return listItems(dataFiles.nda.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/cds-ota-study-material") return listItems(dataFiles.cds);
  if (url.startsWith("/cds-ota-study-material/")) return listItems(dataFiles.cds.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/practice-daily") return listItems([...dataFiles.practiceNda, ...dataFiles.practiceCds, ...dataFiles.practiceSsb], "topic");
  if (url === "/practice-daily/nda-exam") return listItems(dataFiles.practiceNda, "topic");
  if (url === "/practice-daily/cds-ota-exam") return listItems(dataFiles.practiceCds, "topic");
  if (url === "/practice-daily/ssb-interview") return listItems(dataFiles.practiceSsb, "topic");
  if (url === "/ssb-current-affairs") return listItems(dataFiles.practiceSsb, "topic");
  if (url === "/defence-news") return listItems(dataFiles.defenceNews);
  return `<p>This page is ready for final Cavalier content.</p>`;
}

function listItems(items, label = "title") {
  if (!items.length) return `<p>New content will appear here after publishing.</p>`;
  return `<ul>${items.map((item) => `<li><a href="${escapeHtml(publicPath(item.url))}">${escapeHtml(item[label] || item.title)}</a></li>`).join("")}</ul>`;
}

async function writePage(url, html) {
  const cleanPath = url === "/" ? "index.html" : `${url.slice(1)}/index.html`;
  const filePath = path.join(dist, cleanPath);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, html);
}

function pageHtml({ url, title, body }) {
  const canonical = `${config.siteUrl}${url === "/" ? "" : url}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(config.description)}">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <link rel="canonical" href="${canonical}">
  <style>
    body{font-family:Arial,sans-serif;margin:0;color:#172033;background:#fff}
    header,main,footer{max-width:1080px;margin:auto;padding:24px}
    header{border-bottom:1px solid #e5e7eb}
    nav a{margin-right:16px;color:#173f7a;text-decoration:none}
    h1{font-size:clamp(2rem,4vw,3.4rem);line-height:1.1;margin:48px 0 16px}
    p,li{font-size:1.05rem;line-height:1.7}
    a{color:#0b5cab}
    footer{border-top:1px solid #e5e7eb;margin-top:56px;color:#526070}
  </style>
</head>
<body>
  <header>
    <strong>${escapeHtml(config.siteName)}</strong>
    <nav aria-label="Primary">
      <a href="${publicPath("/")}">Home</a>
      <a href="${publicPath("/best-nda-coaching")}">NDA</a>
      <a href="${publicPath("/best-cds-coaching")}">CDS</a>
      <a href="${publicPath("/ssb-interview-coaching")}">SSB</a>
      <a href="${publicPath("/contact-us")}">Contact</a>
    </nav>
  </header>
  <main>
    <h1>${escapeHtml(title)}</h1>
    ${body}
  </main>
  <footer>Copyright ${new Date().getFullYear()} Cavalier</footer>
</body>
</html>`;
}

function oldBlogPostHtml(post) {
  const canonical = `${config.siteUrl}${post.url}`;
  const description = post.excerpt || config.description;
  const displayDate = formatDate(post.publishedDate);
  const timeToRead = post.timeToRead ? `${escapeHtml(post.timeToRead)} min read` : "";
  const imagePath = `/assets/old-blog/${post.slug}.svg`;
  const imageUrl = `${config.siteUrl}${imagePath}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(post.title)} | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(post.title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${imageUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(post.title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${imageUrl}">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <link rel="canonical" href="${canonical}">
  <style>
    :root{--navy:#0d1f3a;--red:#d71920;--ink:#172033;--muted:#5f6b7a;--line:#e6e9ee;--soft:#f7f9fc}
    *{box-sizing:border-box}
    body{margin:0;font-family:Arial,Helvetica,sans-serif;color:var(--ink);background:#fff}
    a{color:#0b5cab;text-decoration:none}
    a:hover{text-decoration:underline}
    .topbar{background:var(--navy);color:#fff}
    .topbar-inner,.article-wrap,.footer-inner{max-width:1100px;margin:0 auto;padding:18px 22px}
    .brand{font-weight:800;letter-spacing:.02em}
    .nav{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px}
    .nav a{color:#fff;font-size:.95rem}
    main{background:linear-gradient(#f7f9fc,#fff 260px)}
    .article-wrap{max-width:880px;padding-top:44px;padding-bottom:56px}
    .crumb{font-size:.95rem;color:var(--muted);margin-bottom:28px}
    .article{background:#fff;border:1px solid var(--line);padding:clamp(22px,4vw,46px)}
    .hero-image{display:block;width:100%;height:auto;margin:0 0 30px;border:1px solid var(--line)}
    h1{font-size:clamp(2rem,5vw,3.45rem);line-height:1.08;margin:0 0 16px;color:var(--navy)}
    .meta{display:flex;gap:12px;flex-wrap:wrap;color:var(--muted);font-size:.98rem;margin-bottom:28px}
    .excerpt{font-size:1.18rem;line-height:1.7;color:#334155;border-left:4px solid var(--red);padding-left:18px;margin:0 0 32px}
    .content h2,.content h3,.content h4{color:var(--navy);line-height:1.22;margin:34px 0 12px}
    .content h2{font-size:1.8rem}
    .content h3{font-size:1.45rem}
    .content p,.content li{font-size:1.08rem;line-height:1.82}
    .content p{margin:0 0 18px}
    .content ul,.content ol{padding-left:24px;margin:0 0 22px}
    .cta{margin-top:38px;padding:22px;border:1px solid var(--line);background:var(--soft)}
    .cta strong{display:block;color:var(--navy);font-size:1.2rem;margin-bottom:8px}
    .cta a{display:inline-block;margin-top:12px;background:var(--red);color:#fff;padding:12px 18px;font-weight:700}
    footer{border-top:1px solid var(--line);color:var(--muted)}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">${escapeHtml(config.siteName)}</div>
      <nav class="nav" aria-label="Primary">
        <a href="${publicPath("/")}">Home</a>
        <a href="${publicPath("/best-nda-coaching")}">NDA Coaching</a>
        <a href="${publicPath("/best-cds-coaching")}">CDS Coaching</a>
        <a href="${publicPath("/ssb-interview-coaching")}">SSB Coaching</a>
        <a href="${publicPath("/free-resources")}">Free Resources</a>
        <a href="${publicPath("/contact-us")}">Contact</a>
      </nav>
    </div>
  </header>
  <main>
    <div class="article-wrap">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / Old Blog Archive</div>
      <article class="article">
        <img class="hero-image" src="${publicPath(imagePath)}" alt="${escapeHtml(post.title)}">
        <h1>${escapeHtml(post.title)}</h1>
        <div class="meta">
          ${displayDate ? `<span>${escapeHtml(displayDate)}</span>` : ""}
          ${timeToRead ? `<span>${timeToRead}</span>` : ""}
        </div>
        ${post.excerpt ? `<p class="excerpt">${escapeHtml(post.excerpt)}</p>` : ""}
        <div class="content">
          ${rewriteInternalRootPaths(post.contentHtml || "")}
        </div>
        <div class="cta">
          <strong>Need guidance for NDA, CDS or SSB preparation?</strong>
          <p>Speak with Cavalier Delhi for course details, batches and counselling.</p>
          <a href="${publicPath("/contact-us")}">Contact Cavalier</a>
        </div>
      </article>
    </div>
  </main>
  <footer>
    <div class="footer-inner">Copyright ${new Date().getFullYear()} Cavalier</div>
  </footer>
</body>
</html>`;
}

async function copyAssets() {
  await cp(path.join(root, "content/assets"), path.join(dist, "assets"), {
    recursive: true,
    force: true
  }).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

function prepareCustomHtml(html, url) {
  const canonical = `${config.siteUrl}${url === "/" ? "" : url}`;
  let prepared = html;
  if (!prepared.includes('rel="canonical"')) {
    prepared = prepared.replace("</title>", `</title>\n  <link rel="canonical" href="${canonical}">`);
  }
  if (!isProduction && !prepared.includes('name="robots"')) {
    prepared = prepared.replace("</title>", '</title>\n  <meta name="robots" content="noindex, nofollow">');
  }
  if (isProduction) {
    prepared = prepared.replace(/\s*<meta name="robots" content="noindex, nofollow">\n?/g, "\n");
  }
  return rewriteInternalRootPaths(prepared);
}

function sitemapXml(urls) {
  const unique = [...new Set(urls)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map((url) => `  <url><loc>${config.siteUrl}${url === "/" ? "" : url}</loc></url>`).join("\n")}
</urlset>
`;
}

function robotsTxt() {
  if (!isProduction) return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\nSitemap: ${config.siteUrl}/sitemap.xml\n`;
}

function publicPath(url) {
  if (!basePath || !url.startsWith("/")) return url;
  return url === "/" ? `${basePath}/` : `${basePath}${url}`;
}

function rewriteInternalRootPaths(html) {
  if (!basePath) return html;
  return html.replace(/\b(href|src)="\/(?!\/)([^"#?]*)([^"]*)"/g, (_match, attr, pathname, suffix) => {
    const pathValue = pathname ? `/${pathname}` : "/";
    return `${attr}="${publicPath(pathValue)}${suffix}"`;
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

async function readOptionalFile(filePath) {
  try {
    return await readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}

async function customHtmlForUrl(url) {
  const filename = url === "/" ? "home.html" : `${url.slice(1)}.html`;
  return readOptionalFile(path.join(root, "content/pages", filename));
}
