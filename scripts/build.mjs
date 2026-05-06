import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const config = JSON.parse(await readFile(path.join(root, "site.config.json"), "utf8"));
const isProduction = process.env.CAVALIER_ENV === "production";
const basePath = process.env.CAVALIER_BASE_PATH || "";
const leadEndpoint = "https://script.google.com/macros/s/AKfycbzTYAn3Z_PH0u7IRezwOarSyrBFsxau2cUjhykYvw6RNkIAkpWDoyjSpZLBa1Xrw_TXnQ/exec";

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
  currentAffairsPdfs: JSON.parse(await readFile(path.join(root, "data/current-affairs-pdfs.json"), "utf8")),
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
  if (url === "/nda-current-affairs") {
    await writePage(url, currentAffairsPageHtml({ url, title, exam: "nda" }));
  } else if (url === "/cds-capf-current-affair") {
    await writePage(url, currentAffairsPageHtml({ url, title, exam: "cds-capf" }));
  } else if (customHtml) {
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
  if (url === "/nda-current-affairs") return currentAffairsListing("nda");
  if (url === "/cds-capf-current-affair") return currentAffairsListing("cds-capf");
  return `<p>This page is ready for final Cavalier content.</p>`;
}

function currentAffairsListing(exam) {
  const isNda = exam === "nda";
  const title = isNda ? "NDA Current Affairs PDF" : "CDS & CAPF Current Affairs PDF";
  const relatedTitle = isNda ? "NDA GAT current affairs" : "CDS GK and CAPF AC current affairs";
  const entries = currentAffairsItems(exam);
  const alternateUrl = isNda ? "/cds-capf-current-affair" : "/nda-current-affairs";
  const alternateText = isNda ? "CDS & CAPF Current Affairs" : "NDA Current Affairs";

  return `
    <section class="ca-page">
      <p class="ca-eyebrow">Weekly PDF Archive</p>
      <p class="ca-intro">${escapeHtml(title)} downloads for defence aspirants. This page is updated weekly from Cavalier PDF material and keeps only the latest 6 months visible.</p>
      <div class="ca-rule">
        <strong>Update rule:</strong> When a new weekly PDF is added, older PDFs beyond 6 months are automatically removed from this page during build.
      </div>
      ${entries.length ? `
        <div class="ca-list">
          ${entries.map((item) => currentAffairsCard(item, relatedTitle)).join("")}
        </div>
      ` : `
        <div class="ca-empty">
          <h2>Weekly PDFs will appear here</h2>
          <p>No ${escapeHtml(title)} file has been uploaded yet. Once the first PDF is added, the latest downloadable archive will appear on this page.</p>
        </div>
      `}
      <div class="ca-related">
        <a href="${publicPath("/free-resources")}">Free Resources</a>
        <a href="${publicPath(alternateUrl)}">${escapeHtml(alternateText)}</a>
        <a href="${publicPath("/exam-notifications")}">Exam Notifications</a>
      </div>
    </section>
  `;
}

function currentAffairsCard(item, relatedTitle) {
  const title = item.title || `${relatedTitle} - Week of ${formatDate(item.date)}`;
  return `
    <article class="ca-card">
      <div class="ca-card-top">
        <h2>${escapeHtml(title)}</h2>
        <span class="ca-date">${escapeHtml(formatDate(item.date))}</span>
      </div>
      <p>${escapeHtml(item.description || `Download the weekly ${relatedTitle} PDF prepared for exam revision.`)}</p>
      <a class="ca-download" href="${publicPath(item.pdf)}" download>Download PDF</a>
    </article>
  `;
}

function currentAffairsItems(exam) {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 6);
  return dataFiles.currentAffairsPdfs
    .filter((item) => item.exam === exam && item.pdf && item.date && new Date(item.date) >= cutoff)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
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
    ${oldBlogStyles()}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="article-wrap">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / Article</div>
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
  ${siteFooter()}
</body>
</html>`;
}

function currentAffairsPageHtml({ url, title, exam }) {
  const canonical = `${config.siteUrl}${url}`;
  const description = exam === "nda"
    ? "Download weekly NDA current affairs PDFs by The Cavalier. Updated weekly and limited to the latest 6 months for NDA exam revision."
    : "Download weekly CDS and CAPF current affairs PDFs by The Cavalier. Updated weekly and limited to the latest 6 months for CDS GK and CAPF AC revision.";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} PDF Downloads | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)} PDF Downloads">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <link rel="canonical" href="${canonical}">
  <style>
    ${oldBlogStyles()}
    .ca-shell{max-width:980px;margin:0 auto;padding:42px 22px 58px}
    .ca-shell .crumb{margin-bottom:24px}
    .ca-heading{font-family:var(--font-display);font-size:clamp(2.2rem,5vw,4rem);line-height:1.05;color:var(--black);margin:0 0 14px;letter-spacing:-.02em}
    .ca-shell .ca-page{background:#fff;border:1px solid var(--border);padding:clamp(22px,4vw,38px)}
    .ca-shell .ca-eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--red);margin:0 0 10px}
    .ca-shell .ca-intro{font-size:18px;line-height:1.75;color:#334155;margin:0 0 18px}
    .ca-shell .ca-rule{background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:14px 16px;color:#7c2d12;margin:0 0 22px;font-size:15px;line-height:1.6}
    .ca-shell .ca-list{display:grid;gap:14px;margin-top:20px}
    .ca-shell .ca-card{border:1px solid var(--border);border-radius:8px;padding:18px;background:#fff;display:grid;gap:12px}
    .ca-shell .ca-card-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
    .ca-shell .ca-card h2{font-family:var(--font-display);font-size:24px;line-height:1.25;margin:0;color:var(--black)}
    .ca-shell .ca-date{font-size:13px;color:var(--gray-500);font-weight:800;white-space:nowrap}
    .ca-shell .ca-card p{font-size:15px;line-height:1.7;color:#475569;margin:0}
    .ca-shell .ca-download{display:inline-flex;width:max-content;background:var(--red);color:#fff;padding:11px 17px;border-radius:6px;font-weight:800;text-decoration:none}
    .ca-shell .ca-download:hover{background:var(--red-dark);color:#fff}
    .ca-shell .ca-empty{border:1px dashed #cbd5e1;border-radius:8px;padding:28px;background:#f8fafc}
    .ca-shell .ca-empty h2{font-family:var(--font-display);margin:0 0 8px;font-size:26px}
    .ca-shell .ca-empty p{margin:0;color:#475569;font-size:16px;line-height:1.7}
    .ca-shell .ca-related{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
    .ca-shell .ca-related a{border:1px solid var(--border);border-radius:6px;padding:9px 13px;color:#0f172a;text-decoration:none;font-weight:800}
    .ca-shell .ca-related a:hover{border-color:var(--red);color:var(--red)}
    @media(max-width:640px){.ca-shell{padding:28px 16px 44px}.ca-shell .ca-page{border-left:none;border-right:none;padding:22px 0}.ca-shell .ca-card-top{display:block}.ca-shell .ca-date{display:block;margin-top:6px}.ca-shell .ca-intro{font-size:16px}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="ca-shell">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / Current Affairs</div>
      <h1 class="ca-heading">${escapeHtml(title)} PDF Downloads</h1>
      ${currentAffairsListing(exam)}
    </div>
  </main>
  ${siteFooter()}
</body>
</html>`;
}

function oldBlogStyles() {
  return `:root{--red:#CC1F1F;--red-dark:#A81818;--red-light:#F5E8E8;--black:#0D0D0D;--dark:#1A1A1A;--gray-900:#1A1A1A;--gray-700:#2A2A2A;--gray-500:#777;--gray-300:#BBB;--gray-100:#F5F5F5;--gray-50:#FAFAFA;--white:#FFFFFF;--border:#E8E8E8;--shadow-sm:0 1px 3px rgba(0,0,0,0.08);--shadow-md:0 4px 16px rgba(0,0,0,0.10);--shadow-lg:0 8px 32px rgba(0,0,0,0.12);--font-display:Georgia,'Times New Roman',serif;--font-body:Arial,Helvetica,sans-serif;--font-mono:'Courier New',monospace}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--font-body);color:var(--gray-900);background:var(--white);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{text-decoration:none;color:inherit}
a:hover{color:var(--red)}
img{display:block;max-width:100%}
.utility-bar{background:#1A1A1A;border-bottom:1px solid #2a2a2a;height:36px;display:flex;align-items:center;padding:0 48px;gap:0}
.utility-bar-links{display:flex;align-items:center;gap:0;flex:1}
.utility-bar-links a{font-size:13px;font-weight:500;color:rgba(255,255,255,0.55);padding:0 14px;height:36px;display:flex;align-items:center;border-right:1px solid rgba(255,255,255,0.08);white-space:nowrap}
.utility-bar-links a:first-child{padding-left:0}
.utility-bar-links a.ub-highlight{color:var(--red);font-weight:700}
.utility-bar-phone{margin-left:auto;flex-shrink:0}
.utility-bar-phone a{font-size:12px;font-weight:700;color:white;display:flex;align-items:center;gap:6px;padding:5px 10px;background:var(--red);border-radius:4px}
.header{position:sticky;top:0;z-index:100;background:var(--white);border-bottom:1px solid var(--border);box-shadow:var(--shadow-sm)}
.header-top{display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;max-width:1400px;margin:0 auto}
.logo{display:flex;align-items:center;gap:12px}
.logo-mark-old{width:44px;height:44px;background:var(--red);border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-size:18px;font-weight:800;color:#fff;letter-spacing:-.5px;flex-shrink:0}
.logo-text{display:flex;flex-direction:column;line-height:1.2}
.logo-name{font-family:var(--font-display);font-size:17px;font-weight:700;color:var(--black);letter-spacing:.2px}
.logo-tagline{font-size:10px;color:var(--gray-500);letter-spacing:1.5px;text-transform:uppercase;font-weight:500}
.header-right{display:flex;align-items:center;gap:16px}
.header-social{display:flex;align-items:center;gap:6px}
.header-social-link{width:30px;height:30px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--gray-500);background:var(--gray-100);border:1px solid var(--border)}
.header-social-link:hover{background:var(--red);color:white;border-color:var(--red)}
.header-whatsapp:hover,.header-mobile-wa{background:#25D366!important;border-color:#25D366!important;color:#fff!important}
.header-ctas{display:flex;align-items:center;gap:10px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 20px;border-radius:5px;font-size:13px;font-weight:700;font-family:var(--font-body);border:none;letter-spacing:.2px}
.btn-solid{background:var(--red);color:var(--white);border:1.5px solid var(--red)}
.btn-solid:hover{background:var(--red-dark);border-color:var(--red-dark);color:#fff}
.header-nav{border-top:1px solid var(--border);background:var(--gray-50)}
.nav-inner{display:flex;align-items:center;gap:0;padding:0 48px;max-width:1400px;margin:0 auto;height:42px;overflow-x:auto}
.nav-link{padding:0 16px;height:42px;display:flex;align-items:center;font-size:14px;font-weight:500;color:var(--gray-700);border-bottom:2px solid transparent;white-space:nowrap}
.nav-link:hover{color:var(--red);border-bottom-color:var(--red)}
.nav-divider{width:1px;height:20px;background:var(--border);margin:0 8px;flex-shrink:0}
main{background:linear-gradient(var(--gray-50),#fff 280px)}
.article-wrap{max-width:880px;margin:0 auto;padding:44px 22px 56px}
.crumb{font-size:.95rem;color:var(--gray-500);margin-bottom:28px}
.crumb a{color:var(--red);font-weight:700}
.article{background:#fff;border:1px solid var(--border);padding:clamp(22px,4vw,46px)}
.hero-image{display:block;width:100%;height:auto;margin:0 0 30px;border:1px solid var(--border)}
h1{font-family:var(--font-display);font-size:clamp(2rem,5vw,3.45rem);line-height:1.08;margin:0 0 16px;color:var(--black);letter-spacing:-.01em}
.meta{display:flex;gap:12px;flex-wrap:wrap;color:var(--gray-500);font-size:.98rem;margin-bottom:28px}
.excerpt{font-size:1.18rem;line-height:1.7;color:#334155;border-left:4px solid var(--red);padding-left:18px;margin:0 0 32px}
.content h2,.content h3,.content h4{color:var(--black);line-height:1.22;margin:34px 0 12px}
.content h2{font-family:var(--font-display);font-size:1.8rem}
.content h3{font-size:1.45rem}
.content p,.content li{font-size:1.08rem;line-height:1.82}
.content p{margin:0 0 18px}
.content ul,.content ol{padding-left:24px;margin:0 0 22px}
.content a{color:var(--red);text-decoration:underline;text-underline-offset:2px}
.cta{margin-top:38px;padding:22px;border:1px solid var(--border);background:var(--gray-50)}
.cta strong{display:block;color:var(--black);font-size:1.2rem;margin-bottom:8px}
.cta p{margin:0}
.cta a{display:inline-block;margin-top:12px;background:var(--red);color:#fff;padding:12px 18px;font-weight:700;border-radius:5px}
.footer{background:var(--white);border-top:3px solid var(--red)}
.footer-inner{max-width:1400px;margin:0 auto}
.footer-top{padding:36px 48px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border);gap:24px;flex-wrap:wrap;background:var(--gray-50)}
.footer-brand-block{display:flex;align-items:center;gap:14px;flex-shrink:0}
.footer-brand-text .brand-name{font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--black);line-height:1.2}
.footer-brand-text .brand-est{font-size:12px;color:var(--red);font-weight:700;margin-top:2px}
.footer-brand-text .brand-sub{font-size:11px;color:var(--gray-500);margin-top:2px;letter-spacing:.5px}
.footer-contact-strip{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.footer-contact-item{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fff;border:1.5px solid var(--border);border-radius:8px}
.footer-contact-item:hover{border-color:var(--red);box-shadow:var(--shadow-sm)}
.fci-icon{color:var(--red)}
.fci-text{display:flex;flex-direction:column;font-size:13px;color:var(--gray-700);line-height:1.25}
.fci-text strong{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--gray-500);margin-bottom:2px}
.footer-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;padding:40px 48px}
.footer-col{padding:0 24px;border-right:1px solid var(--border)}
.footer-col:first-child{padding-left:0}
.footer-col:last-child{border-right:none;padding-right:0}
.footer-col-head{display:flex;align-items:center;gap:8px;margin-bottom:14px}
.footer-col-head h5{font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:var(--black)}
.footer-links{list-style:none}
.footer-links li{margin-bottom:8px}
.footer-links a{font-size:14px;color:var(--gray-500)}
.footer-links a:hover{color:var(--red)}
.footer-connect-details{display:flex;flex-direction:column;gap:12px}
.connect-item{display:flex;align-items:flex-start;gap:10px}
.connect-icon{color:var(--red);flex-shrink:0}
.connect-text{font-size:13px;color:var(--gray-500);line-height:1.5}
.connect-text strong{display:block;color:var(--black);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:2px}
.footer-cta-btns{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.footer-btn-wa,.footer-btn-primary,.footer-btn-secondary{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:6px;font-size:13px;font-weight:700}
.footer-btn-wa{background:#25D366;color:white}
.footer-btn-primary{background:var(--red);color:white}
.footer-btn-secondary{border:1.5px solid var(--border);color:var(--gray-700)}
.footer-bottom{display:flex;align-items:center;justify-content:space-between;padding:16px 48px;gap:20px;background:var(--gray-50);border-top:1px solid var(--border)}
.footer-copy{font-size:12px;color:var(--gray-500);font-family:var(--font-mono)}
.footer-copy span{color:var(--red);font-weight:700}
.footer-legal{display:flex;gap:20px;flex-wrap:wrap}
.footer-legal a{font-size:12px;color:var(--gray-500)}
.footer-legal a:hover{color:var(--red)}
@media(max-width:1024px){.header-social{display:none}.footer-grid{grid-template-columns:1fr 1fr;gap:28px}.footer-col{border-right:none;padding:0}.footer-col:nth-child(odd){padding-right:18px}.footer-col:nth-child(even){padding-left:18px}}
@media(max-width:768px){.utility-bar{display:none}.header-top{padding:0 16px;height:56px}.logo-mark-old{width:36px;height:36px;font-size:15px}.logo-name{font-size:14px}.logo-tagline{display:none}.header-right{gap:8px}.header-ctas .btn-solid{padding:9px 14px;font-size:12px}.header-mobile-wa{display:flex!important;width:36px;height:36px;border-radius:6px;align-items:center;justify-content:center;flex-shrink:0}.header-nav{display:none}.article-wrap{padding:28px 16px 44px}.article{border-left:none;border-right:none;padding:22px 0}.footer-top{padding:24px 16px;flex-direction:column;align-items:flex-start}.footer-contact-strip{flex-direction:column;width:100%;gap:10px}.footer-contact-item{width:100%}.footer-grid{grid-template-columns:1fr 1fr;padding:0 16px;gap:0}.footer-col{padding:20px 0!important;border-bottom:1px solid var(--border)}.footer-col:nth-child(odd){padding-right:14px!important}.footer-col:nth-child(even){padding-left:14px!important}.footer-bottom{flex-direction:column;gap:12px;text-align:center;padding:16px}.footer-legal{justify-content:center;gap:12px}}
@media(max-width:420px){.footer-grid{grid-template-columns:1fr}.footer-col{padding-left:0!important;padding-right:0!important}}`;
}

function siteHeader() {
  return `<div class="utility-bar">
    <div class="utility-bar-links">
      <a href="${publicPath("/success-stories")}">Success Stories</a>
      <a href="${publicPath("/career-in-defence-forces")}">Career in Armed Forces</a>
      <a href="${publicPath("/women-in-defence-forces")}" class="ub-highlight">Women in Armed Forces</a>
      <a href="${publicPath("/free-resources")}">Free Resources</a>
      <a href="${publicPath("/contact-us")}">Contact Us</a>
    </div>
    <div class="utility-bar-phone"><a href="tel:+919818632779">+91 98186 32779</a></div>
  </div>
  <header class="header">
    <div class="header-top">
      <a href="${publicPath("/")}" class="logo">
        <span class="logo-mark-old">TC</span>
        <span class="logo-text">
          <span class="logo-name">The Cavalier</span>
          <span class="logo-tagline">Est. 2001 &middot; Defence Exam Coaching</span>
        </span>
      </a>
      <div class="header-right">
        <div class="header-social">
          <a href="https://www.youtube.com/@TheCavalierAcademy" target="_blank" rel="noopener" class="header-social-link" title="YouTube">YT</a>
          <a href="https://www.instagram.com/cavalier.in/" target="_blank" rel="noopener" class="header-social-link" title="Instagram">IG</a>
          <a href="https://t.me/TheCavalierOfficial" target="_blank" rel="noopener" class="header-social-link" title="Telegram">TG</a>
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-social-link header-whatsapp" title="WhatsApp">WA</a>
        </div>
        <div class="header-ctas">
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-mobile-wa" title="WhatsApp" style="display:none">WA</a>
          <a href="${publicPath("/contact-us")}" class="btn btn-solid">Enquire &rarr;</a>
        </div>
      </div>
    </div>
    <nav class="header-nav">
      <div class="nav-inner">
        <a href="${publicPath("/best-nda-coaching")}" class="nav-link">NDA</a>
        <a href="${publicPath("/best-cds-coaching")}" class="nav-link">CDS / OTA</a>
        <a href="${publicPath("/ssb-interview-coaching")}" class="nav-link">SSB Interview</a>
        <a href="${publicPath("/afcat-coaching")}" class="nav-link">AFCAT</a>
        <a href="${publicPath("/capf-coaching")}" class="nav-link">CAPF</a>
        <a href="${publicPath("/gto-series")}" class="nav-link">GTO Series</a>
        <div class="nav-divider"></div>
        <a href="${publicPath("/nda-study-material")}" class="nav-link">NDA Study Material</a>
        <a href="${publicPath("/cds-ota-study-material")}" class="nav-link">CDS Study Material</a>
        <a href="${publicPath("/practice-daily")}" class="nav-link">Daily Practice</a>
        <a href="${publicPath("/defence-news")}" class="nav-link">Defence News</a>
      </div>
    </nav>
  </header>`;
}

function siteFooter() {
  return `<footer class="footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand-block">
          <span class="logo-mark-old">TC</span>
          <div class="footer-brand-text">
            <div class="brand-name">The Cavalier</div>
            <div class="brand-est">Serving India's Defence Aspirants Since 2001</div>
            <div class="brand-sub">NDA &middot; CDS &middot; SSB &middot; AFCAT &middot; CAPF &middot; Delhi</div>
          </div>
        </div>
        <div class="footer-contact-strip">
          <a href="tel:+919818632779" class="footer-contact-item"><span class="fci-icon">Call</span><span class="fci-text"><strong>Call Us</strong>+91 98186 32779</span></a>
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="footer-contact-item footer-wa"><span class="fci-icon">WA</span><span class="fci-text"><strong>WhatsApp</strong>Message Us</span></a>
        </div>
      </div>
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Prepare</h5></div>
          <ul class="footer-links">
            <li><a href="${publicPath("/best-nda-coaching")}">NDA Coaching</a></li>
            <li><a href="${publicPath("/best-cds-coaching")}">CDS / OTA Coaching</a></li>
            <li><a href="${publicPath("/ssb-interview-coaching")}">SSB Interview Coaching</a></li>
            <li><a href="${publicPath("/afcat-coaching")}">AFCAT Coaching</a></li>
            <li><a href="${publicPath("/capf-coaching")}">CAPF AC Coaching</a></li>
            <li><a href="${publicPath("/gto-series")}">GTO Series</a></li>
            <li><a href="${publicPath("/tes-ssb-coaching")}">TES SSB Coaching</a></li>
            <li><a href="${publicPath("/nda-foundation-course-after-10th")}">NDA Foundation After 10th</a></li>
            <li><a href="${publicPath("/upcoming-courses-cavalier-delhi")}">Upcoming Courses</a></li>
            <li><a href="${publicPath("/about-us")}">About Us</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Study</h5></div>
          <ul class="footer-links">
            <li><a href="${publicPath("/nda-study-material")}">NDA Study Material</a></li>
            <li><a href="${publicPath("/cds-ota-study-material")}">CDS OTA Study Material</a></li>
            <li><a href="${publicPath("/practice-daily/nda-exam")}">NDA Daily Practice</a></li>
            <li><a href="${publicPath("/practice-daily/cds-ota-exam")}">CDS Daily Practice</a></li>
            <li><a href="${publicPath("/practice-daily/ssb-interview")}">SSB Daily Practice</a></li>
            <li><a href="${publicPath("/nda-pyq-answer-key")}">NDA PYQ Answer Key</a></li>
            <li><a href="${publicPath("/cds-pyq-answer-key")}">CDS PYQ Answer Key</a></li>
            <li><a href="${publicPath("/nda-cds-medical-standards")}">Medical Standards</a></li>
            <li><a href="${publicPath("/age-calculator")}">NDA CDS Age Calculator</a></li>
            <li><a href="${publicPath("/free-resources")}">Free Resources</a></li>
            <li><a href="${publicPath("/faq")}">FAQ</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Stay Updated</h5></div>
          <ul class="footer-links">
            <li><a href="${publicPath("/nda-current-affairs")}">NDA Current Affairs</a></li>
            <li><a href="${publicPath("/cds-capf-current-affair")}">CDS CAPF Current Affairs</a></li>
            <li><a href="${publicPath("/ssb-current-affairs")}">SSB Current Affairs</a></li>
            <li><a href="${publicPath("/defence-news")}">Defence News</a></li>
            <li><a href="${publicPath("/exam-notifications")}">Exam Notifications</a></li>
            <li><a href="${publicPath("/blog/categories/nda-preparation")}">NDA Preparation Blog</a></li>
            <li><a href="${publicPath("/blog/categories/cds-exam-prep")}">CDS Exam Blog</a></li>
            <li><a href="${publicPath("/blog/categories/ssb-interview-prep")}">SSB Interview Blog</a></li>
            <li><a href="${publicPath("/free-resources")}">All Articles</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Connect</h5></div>
          <div class="footer-connect-details">
            <div class="connect-item"><span class="connect-icon">Map</span><div class="connect-text"><strong>Address</strong>C-73, Inner Ring Road, Marble Market,<br>Sharda Puri, Rajouri Garden,<br>New Delhi - 110015</div></div>
            <div class="connect-item"><span class="connect-icon">Call</span><div class="connect-text"><strong>Phone / WhatsApp</strong><a href="tel:+919818632779">+91 98186 32779</a></div></div>
            <div class="connect-item"><span class="connect-icon">@</span><div class="connect-text"><strong>Email</strong>info@cavalier.in</div></div>
            <div class="connect-item"><span class="connect-icon">Time</span><div class="connect-text"><strong>Hours</strong>Mon - Sat: 9AM to 7PM</div></div>
          </div>
          <div class="footer-cta-btns">
            <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="footer-btn-wa">WhatsApp Us</a>
            <a href="tel:+919818632779" class="footer-btn-secondary">Call: 98186 32779</a>
            <a href="${publicPath("/contact-us")}" class="footer-btn-primary">Enquire Now &rarr;</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="footer-copy">&copy; 2026 <span>The Cavalier</span> &middot; cavalier.in &middot; Serving Defence Aspirants Since <span>2001</span></div>
        <div class="footer-legal">
          <a href="${publicPath("/privacy-policy")}">Privacy Policy</a>
          <a href="${publicPath("/terms-conditions")}">Terms & Conditions</a>
          <a href="${publicPath("/refund-policy")}">Refund Policy</a>
          <a href="${publicPath("/legal-disclaimer")}">Legal Disclaimer</a>
        </div>
      </div>
    </div>
  </footer>`;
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
  prepared = injectLeadCapture(prepared);
  return rewriteInternalRootPaths(prepared);
}

function injectLeadCapture(html) {
  if (!html.includes("<form") || html.includes("data-cavalier-lead-endpoint")) return html;
  return html.replace("</body>", `${leadCaptureScript()}\n</body>`);
}

function leadCaptureScript() {
  return `<script data-cavalier-lead-endpoint="${leadEndpoint}">
(function () {
  var endpoint = document.currentScript.getAttribute("data-cavalier-lead-endpoint");
  if (!endpoint) return;

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || form.tagName !== "FORM" || !isLeadForm(form)) return;
    if (form.dataset.cavalierLeadBusy === "1") return;

    form.dataset.cavalierLeadBusy = "1";
    window.setTimeout(function () {
      delete form.dataset.cavalierLeadBusy;
    }, 4000);

    var payload = buildLeadPayload(form);
    try {
      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: payload
      }).catch(function () {});
    } catch (error) {}
  }, true);

  function isLeadForm(form) {
    return !!(
      form.matches(".cavalier-form") ||
      form.closest(".hero-form-box") ||
      form.querySelector("[name='phone'], [name='mobile'], [name='whatsapp'], input[type='tel']")
    );
  }

  function buildLeadPayload(form) {
    var original = new FormData(form);
    var payload = new FormData();
    var page = new URLSearchParams(window.location.search);

    payload.append("name", firstValue(original, form, ["name", "full_name", "fullname"], "[id*='name'], input[type='text']"));
    payload.append("phone", firstValue(original, form, ["phone", "mobile", "whatsapp"], "input[type='tel'], [id*='phone'], [id*='mobile'], [id*='whatsapp']"));
    payload.append("email", firstValue(original, form, ["email"], "input[type='email'], [id*='email']"));
    payload.append("course", firstValue(original, form, ["course", "exam", "program", "interested_in"], "[id*='course'], [id*='exam'], [id*='batch'], select"));
    payload.append("city", firstValue(original, form, ["city", "location"], "[id*='city'], [id*='location']"));
    payload.append("message", messageValue(original, form));
    payload.append("page_title", document.title || "");
    payload.append("page_url", window.location.href);
    payload.append("form_id", form.id || form.getAttribute("name") || form.className || "cavalier-form");
    payload.append("utm_source", page.get("utm_source") || "");
    payload.append("utm_medium", page.get("utm_medium") || "");
    payload.append("utm_campaign", page.get("utm_campaign") || "");
    payload.append("user_agent", navigator.userAgent || "");

    return payload;
  }

  function firstValue(data, form, names, fallbackSelector) {
    for (var i = 0; i < names.length; i += 1) {
      var value = data.get(names[i]);
      if (value) return String(value).trim();
    }
    var field = fallbackSelector ? form.querySelector(fallbackSelector) : null;
    if (field && field.value) return field.value.trim();
    return "";
  }

  function messageValue(data, form) {
    var message = String(data.get("message") || "").trim();
    if (!message) {
      var messageField = form.querySelector("textarea[name='message'], textarea[id*='message']");
      if (messageField && messageField.value) message = messageField.value.trim();
    }
    var extras = [];
    data.forEach(function (value, key) {
      if (!value || ["name", "full_name", "fullname", "phone", "mobile", "whatsapp", "email", "course", "exam", "program", "interested_in", "city", "location", "message", "timestamp"].indexOf(key) !== -1) return;
      extras.push(key + ": " + value);
    });
    return extras.length ? (message ? message + "\\n" : "") + extras.join("\\n") : message;
  }
})();
</script>`;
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
