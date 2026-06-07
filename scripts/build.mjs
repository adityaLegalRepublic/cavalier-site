import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { LOGO_SYMBOL } from "../worker/logo.mjs";
import { renderSpoke, renderHub, renderSubjectHub } from "./study-material-page.mjs";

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
  ["/registration", "Register for Upcoming Batch"],
  ["/special-discount", "Special Discount for Defence Wards"],
  ["/the-cavalier-classroom", "The Cavalier Classroom"],
  ["/nda-cds-medical-standards", "NDA CDS Medical Standards"],
  ["/nda-for-girls", "NDA for Girls"],
  ["/nda-pyq", "NDA Previous Year Papers with Solutions"],
  ["/cds-pyq", "CDS Previous Year Papers with Solutions"],
  ["/afcat-pyq", "AFCAT Previous Year Papers with Solutions"],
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
  ["/blog", "Cavalier Blog"],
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
  ["/lecturette-topics-for-ssb", "100+ Lecturette Topics for SSB Interview"],
  ["/lecturette-topics-with-answers", "Lecturette Topics with Answers"],
  ["/lecturette-topics-2026", "Latest Lecturette Topics 2026"],
  ["/how-to-give-lecturette", "How to Give a Lecturette in SSB"],
  ["/lecturette-format-time-rules", "Lecturette Format, Time & Rules"],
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
  ["/cds-ota-current-affairs", "CDS OTA Current Affairs"],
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
  ["/afcat-study-material", "AFCAT Study Material"],
  ["/afcat-study-material/english", "AFCAT English Study Material"],
  ["/afcat-study-material/general-awareness", "AFCAT General Awareness Study Material"],
  ["/afcat-study-material/numerical-ability", "AFCAT Numerical Ability Study Material"],
  ["/afcat-study-material/reasoning-military-aptitude", "AFCAT Reasoning and Military Aptitude Study Material"],
  ["/capf-study-material", "CAPF Study Material"],
  ["/capf-study-material/general-mental-ability", "CAPF General Mental Ability Study Material"],
  ["/capf-study-material/general-science", "CAPF General Science Study Material"],
  ["/capf-study-material/current-affairs", "CAPF Current Affairs Study Material"],
  ["/capf-study-material/history", "CAPF History Study Material"],
  ["/capf-study-material/geography", "CAPF Geography Study Material"],
  ["/capf-study-material/polity", "CAPF Polity Study Material"],
  ["/capf-study-material/economy", "CAPF Economy Study Material"],
  ["/capf-study-material/english", "CAPF English Study Material"],
  ["/capf-study-material/essay", "CAPF Essay Study Material"],
  ["/practice-daily", "Daily Practice"],
  ["/practice-daily/nda-exam", "NDA Daily Practice"],
  ["/practice-daily/cds-ota-exam", "CDS OTA Daily Practice"],
  ["/practice-daily/ssb-interview", "SSB Interview Daily Practice"]
];

const launchDeferredExactPaths = new Set([
  "/the-cavalier-outdoors",
  "/cds-capf-current-affair",
  "/cds-capf-weekly-current-affairs"
]);

const launchDeferredPrefixes = [
  // NDA/CDS/AFCAT study material is LIVE. CAPF study material stays deferred (no content yet).
  "/capf-study-material",
  "/practice-daily",
  "/defence-news",
  "/ssb-current-affairs",
  "/blog/categories"
];

const dataFiles = {
  nda: JSON.parse(await readFile(path.join(root, "data/nda-topics.json"), "utf8")),
  cds: JSON.parse(await readFile(path.join(root, "data/cds-topics.json"), "utf8")),
  afcat: JSON.parse(await readFile(path.join(root, "data/afcat-topics.json"), "utf8")),
  capf: JSON.parse(await readFile(path.join(root, "data/capf-topics.json"), "utf8")),
  practiceNda: JSON.parse(await readFile(path.join(root, "data/practice-nda.json"), "utf8")),
  practiceCds: JSON.parse(await readFile(path.join(root, "data/practice-cds.json"), "utf8")),
  practiceSsb: JSON.parse(await readFile(path.join(root, "data/practice-ssb.json"), "utf8")),
  defenceNews: JSON.parse(await readFile(path.join(root, "data/defence-news.json"), "utf8")),
  currentAffairsPdfs: JSON.parse(await readFile(path.join(root, "data/current-affairs-pdfs.json"), "utf8")),
  adminPages: JSON.parse(await readOptionalFile(path.join(root, "data/admin-pages.json")) || "[]"),
  oldBlog: JSON.parse(await readOptionalFile(path.join(root, "content/old-blog/posts.json")) || "[]"),
  selections: JSON.parse(await readOptionalFile(path.join(root, "data/selections.json")) || "[]"),
  pyq: await loadPyqPapers(path.join(root, "data/pyq"))
};

// ── "Our Selections" results band: real recommended candidates, scrolling under the
// header on major conversion pages. Data: data/selections.json (extracted from success-stories).
const MAJOR_PAGES = new Set([
  "/", "/best-nda-coaching", "/best-cds-coaching", "/ssb-interview-coaching",
  "/upcoming-courses-cavalier-delhi", "/afcat-coaching", "/capf-coaching",
  "/best-acc-coaching", "/coast-guard-ac-coaching", "/tes-ssb-coaching",
  "/nda-foundation-course-after-10th", "/territorial-army",
  "/registration", "/special-discount", "/the-cavalier-classroom"
]);
function resultsBandHtml() {
  const sel = (dataFiles.selections || []).filter((s) => s && s.img && s.name);
  if (!sel.length) return "";
  const card = (s) => `<a class="cav-c" href="${publicPath("/success-stories")}" title="${escapeHtml(s.name)} — ${escapeHtml(s.detail || s.service)}"><img class="cav-av" src="${publicPath(s.img)}" width="42" height="42" loading="lazy" alt="${escapeHtml(s.name)}"><span class="cav-tx"><span class="cav-nm">${escapeHtml(s.name)}</span><span class="cav-tg">${escapeHtml(s.detail || s.service)}</span></span></a>`;
  const cards = sel.map(card).join("");
  return `<style>
.cav-band{background:#FAFAFA;border-bottom:1px solid #E8E8E8;padding:11px 0;overflow:hidden;position:relative;font-family:Arial,Helvetica,sans-serif}
.cav-band .cav-lead{position:absolute;left:0;top:0;bottom:0;display:flex;align-items:center;gap:7px;padding:0 16px;background:#CC1F1F;color:#fff;font-size:12px;font-weight:800;z-index:2;white-space:nowrap}
.cav-trk{display:flex;gap:10px;width:max-content;animation:cavscr 70s linear infinite;padding-left:172px}
.cav-band:hover .cav-trk{animation-play-state:paused}
@keyframes cavscr{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.cav-c{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid #E8E8E8;border-radius:34px;padding:5px 16px 5px 5px;white-space:nowrap;text-decoration:none}
.cav-c:hover{border-color:#CC1F1F;box-shadow:0 3px 10px rgba(0,0,0,0.08)}
.cav-av{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #CC1F1F;flex-shrink:0;background:#eee}
.cav-tx{display:flex;flex-direction:column;line-height:1.15}
.cav-nm{font-weight:700;font-size:13px;color:#0D0D0D}
.cav-tg{font-size:11px;color:#CC1F1F;font-weight:700}
@media(max-width:640px){.cav-band .cav-lead{display:none}.cav-trk{padding-left:14px}}
</style>
<div class="cav-band" aria-label="Cavalier selected candidates"><div class="cav-lead">🏅 Our Selections</div><div class="cav-trk">${cards}${cards}</div></div>`;
}
const RESULTS_BAND = resultsBandHtml();

// ── Study material: hub + subject-hub + spoke routing (NDA / CDS / AFCAT live) ──
// `dir` is the content/study-material/<dir> folder; `key` is the EXAM key used by
// the renderer (data/cds-topics.json uses exam:"cds-ota").
const smExams = [
  { key: "nda",     base: "/nda-study-material",     dir: "nda",   topics: dataFiles.nda },
  { key: "cds-ota", base: "/cds-ota-study-material", dir: "cds",   topics: dataFiles.cds },
  { key: "afcat",   base: "/afcat-study-material",   dir: "afcat", topics: dataFiles.afcat }
];
const smTopicByUrl = new Map();   // topic url -> { exam, topic }
const smHubByUrl = new Map();     // hub/subject-hub url -> { exam, subject|null }
for (const exam of smExams) {
  smHubByUrl.set(exam.base, { exam, subject: null });
  const seen = new Set();
  for (const topic of exam.topics) {
    smTopicByUrl.set(topic.url, { exam, topic });
    if (!seen.has(topic.subject)) {
      seen.add(topic.subject);
      smHubByUrl.set(`${exam.base}/${topic.subject}`, { exam, subject: topic.subject });
    }
  }
}
async function loadSpokeContent(exam, topic) {
  const slug = topic.url.split("/").pop();
  const file = path.join(root, "content/study-material", exam.dir, topic.subject, `${slug}.json`);
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return null; }
}

const adminPages = dataFiles.adminPages
  .filter((item) => item && item.url && item.title)
  .map((item) => [item.url, item.title]);

const visibleCategoryPages = categoryPages.filter(([url]) => !isDeferredLaunchPath(url));

const allPages = filterLaunchPages([...existingPages, ...categoryPages, ...fixedNewPages, ...adminPages]);
// Study-material hub + subject-hub URLs derived from data (not the hand-kept list),
// so every subject that has content gets a hub even if fixedNewPages misses it.
const smHubPages = [...smHubByUrl.keys()].map((url) => [url, url]);
const generatedUrls = filterLaunchPages([
  ...dataFiles.nda.map((item) => [item.url, item.title]),
  ...dataFiles.cds.map((item) => [item.url, item.title]),
  ...dataFiles.afcat.map((item) => [item.url, item.title]),
  ...dataFiles.capf.map((item) => [item.url, item.title]),
  ...smHubPages,
  ...dataFiles.practiceNda.map((item) => [item.url, `${item.date} NDA Practice`]),
  ...dataFiles.practiceCds.map((item) => [item.url, `${item.date} CDS OTA Practice`]),
  ...dataFiles.practiceSsb.map((item) => [item.url, `${item.date} SSB Practice`]),
  ...dataFiles.defenceNews.map((item) => [item.url, item.title]),
  ...dataFiles.oldBlog.map((item) => [item.url, item.title]),
  ...dataFiles.pyq.map((paper) => [paper.url, paper.title])
]);

// Dedupe by URL (smHubPages can overlap fixedNewPages) — first title wins.
const renderList = [...new Map([...allPages, ...generatedUrls].map(([u, t]) => [u, t])).entries()];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await copyAssets();

for (const [url, title] of renderList) {
  const customHtml = await customHtmlForUrl(url);
  if (url === "/nda-current-affairs") {
    await writePage(url, currentAffairsPageHtml({ url, title, exam: "nda" }));
  } else if (url === "/cds-ota-current-affairs") {
    await writePage(url, currentAffairsPageHtml({ url, title, exam: "cds-ota" }));
  } else if (url === "/nda-pyq") {
    await writePage(url, pyqHubHtml({ url, title, exam: "nda" }));
  } else if (url === "/cds-pyq") {
    await writePage(url, pyqHubHtml({ url, title, exam: "cds" }));
  } else if (url === "/afcat-pyq") {
    await writePage(url, pyqHubHtml({ url, title, exam: "afcat" }));
  } else if (url.startsWith("/nda-pyq/") || url.startsWith("/cds-pyq/") || url.startsWith("/afcat-pyq/")) {
    const paper = dataFiles.pyq.find((p) => p.url === url);
    if (paper) await writePage(url, pyqPaperHtml(paper));
  } else if (smHubByUrl.has(url)) {
    const { exam, subject } = smHubByUrl.get(url);
    await writePage(url, subject
      ? renderSubjectHub(exam.key, subject, exam.topics, { indexable: isProduction })
      : renderHub(exam.key, exam.topics, { indexable: isProduction }));
  } else if (smTopicByUrl.has(url)) {
    const { exam, topic } = smTopicByUrl.get(url);
    const content = await loadSpokeContent(exam, topic);
    if (content) {
      const siblings = exam.topics.filter((s) => s.subject === topic.subject);
      await writePage(url, renderSpoke(topic, content, siblings, { indexable: isProduction }));
    } else {
      await writePage(url, pageHtml({ url, title, body: "<p>Notes coming soon.</p>" }));
    }
  } else if (customHtml) {
    await writePage(url, prepareCustomHtml(customHtml, url));
  } else if (url.startsWith("/post/")) {
    await writePage(url, oldBlogPostHtml(dataFiles.oldBlog.find((post) => post.url === url)));
  } else if (url === "/blog") {
    await writePage(url, blogIndexHtml());
  } else {
    await writePage(url, pageHtml({ url, title, body: listingFor(url) }));
  }
}

await writeFile(path.join(dist, "404.html"), notFoundHtml());
await writeFile(path.join(dist, "robots.txt"), robotsTxt());
await writeFile(path.join(dist, "sitemap.xml"), sitemapXml(renderList.map(([url]) => url)));
await writeFile(path.join(dist, "_redirects"), redirectsFile());
// Cloudflare Pages advanced mode: this worker serves the static assets plus the
// live /api/current-affairs and /files/* routes backed by D1 + R2, and injects
// the shared header/footer. Pages deploys _worker.js as a single file (no
// bundler), so we inline the imported modules (logo.mjs, chrome.mjs) here.
await writeFile(path.join(dist, "_worker.js"), await bundleWorker());

async function bundleWorker() {
  const read = (p) => readFile(path.join(root, p), "utf8");
  const logo = (await read("worker/logo.mjs")).replace(/^export\s+/m, "");
  const chrome = (await read("worker/chrome.mjs"))
    .replace(/^import\s+\{[^}]*\}\s+from\s+["']\.\/logo\.mjs["'];?\s*$/m, "")
    .replace(/^export\s+const/gm, "const");
  const popups = (await read("worker/popups.mjs")).replace(/^export\s+const/gm, "const");
  const worker = (await read("worker/public-worker.js"))
    .replace(/^import\s+\{[^}]*\}\s+from\s+["']\.\/chrome\.mjs["'];?\s*$/m, "")
    .replace(/^import\s+\{[^}]*\}\s+from\s+["']\.\/popups\.mjs["'];?\s*$/m, "");
  return `// AUTO-GENERATED by scripts/build.mjs — edit worker/*.mjs instead.\n${logo}\n${chrome}\n${popups}\n${worker}`;
}

function notFoundHtml() {
  const links = [
    ["/", "Home"],
    ["/best-nda-coaching", "NDA Coaching"],
    ["/best-cds-coaching", "CDS / OTA Coaching"],
    ["/afcat-coaching", "AFCAT Coaching"],
    ["/ssb-interview-coaching", "SSB Interview"],
    ["/capf-coaching", "CAPF Coaching"],
    ["/nda-study-material", "NDA Study Material"],
    ["/cds-ota-study-material", "CDS / OTA Study Material"],
    ["/nda-current-affairs", "Current Affairs"],
    ["/nda-pyq", "Previous Year Papers"],
    ["/blog", "Blog & Current Affairs"],
    ["/contact-us", "Contact Us"]
  ];
  const cards = links.map(([u, t]) => `<a class="nf-link" href="${publicPath(u)}">${escapeHtml(t)} <span>&rarr;</span></a>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page Not Found (404) | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="The page you were looking for could not be found. Explore Cavalier's NDA, CDS, AFCAT, SSB and CAPF coaching, study material and current affairs.">
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="${config.siteUrl}/404">
  <style>
    ${oldBlogStyles()}
    .nf-shell{max-width:880px;margin:0 auto;padding:64px 22px 72px;text-align:center}
    .nf-code{font-family:var(--font-display);font-size:clamp(4.5rem,16vw,9rem);line-height:1;color:var(--red);letter-spacing:-.03em;margin:0}
    .nf-title{font-family:var(--font-display);font-size:clamp(1.6rem,4vw,2.4rem);color:var(--black);margin:6px 0 12px}
    .nf-sub{font-size:17px;line-height:1.7;color:#475569;max-width:560px;margin:0 auto 14px}
    .nf-note{font-size:14px;color:var(--gray-500);margin:0 0 34px}
    .nf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;text-align:left;max-width:760px;margin:0 auto}
    .nf-link{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid var(--border);border-radius:10px;padding:15px 18px;background:var(--gray-50);color:var(--black);font-weight:700;font-size:15px;transition:border-color .15s,background .15s,transform .15s}
    .nf-link:hover{border-color:var(--red);background:#fff;transform:translateY(-2px);text-decoration:none}
    .nf-link span{color:var(--red);font-weight:800}
    .nf-cta{margin-top:34px}
    .nf-cta a{display:inline-block;background:var(--red);color:#fff;font-weight:800;padding:14px 30px;border-radius:8px;text-decoration:none}
    .nf-cta a:hover{background:var(--red-dark)}
    @media(max-width:600px){.nf-shell{padding:44px 16px 56px}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="nf-shell">
      <p class="nf-code">404</p>
      <h1 class="nf-title">This page took an unexpected posting</h1>
      <p class="nf-sub">The page you were looking for may have moved, been renamed, or no longer exists. Let's get you back on track &mdash; pick a destination below.</p>
      <p class="nf-note">If you typed the address, do check the spelling.</p>
      <div class="nf-grid">${cards}</div>
      <div class="nf-cta"><a href="${publicPath("/")}">Go to Homepage &rarr;</a></div>
    </div>
  </main>
  ${siteFooter()}
</body>
</html>`;
}

function redirectsFile() {
  // Old CDS/CAPF current-affairs URLs now consolidate into the CDS OTA page.
  const rules = [
    ["/cds-capf-current-affair", "/cds-ota-current-affairs"],
    ["/cds-capf-weekly-current-affairs", "/cds-ota-current-affairs"],
    ["/student-testimonials", "/success-stories"],
    // Old PYQ answer-key landing pages now consolidate into the full PYQ hubs.
    ["/nda-pyq-answer-key", "/nda-pyq"],
    ["/cds-pyq-answer-key", "/cds-pyq"],
    // ── Legacy Wix URLs still indexed by Google → their current pages ──
    // Old /courses/* structure → current coaching pages.
    ["/courses/nda", "/best-nda-coaching"],
    ["/courses/written-coaching/nda", "/best-nda-coaching"],
    ["/courses/cds", "/best-cds-coaching"],
    ["/courses/written-coaching/cds", "/best-cds-coaching"],
    ["/courses/afcat", "/afcat-coaching"],
    ["/courses/written-coaching/afcat", "/afcat-coaching"],
    ["/courses/capf-assistant-commandant", "/capf-coaching"],
    ["/courses/written-coaching/capf", "/capf-coaching"],
    ["/courses/ssb-interview-coaching", "/ssb-interview-coaching"],
    ["/courses/test-b-tech", "/tes-ssb-coaching"],
    ["/courses/acc", "/upcoming-courses-cavalier-delhi"],
    ["/courses/coast-guard", "/upcoming-courses-cavalier-delhi"],
    ["/courses/trumpet-basics", "/upcoming-courses-cavalier-delhi"],
    ["/courses", "/upcoming-courses-cavalier-delhi"],
    // Old SSB psychology tests.
    ["/ssb-tips/phychology-tests/situation-reaction-test-srt", "/situation-reaction-test-srt"],
    ["/ssb-tips/phychology-tests/word-association-test", "/wat-examples-for-ssb-interviews"],
    ["/ssb-tips/phychology-tests/self-discription-sd", "/self-discription-sd"],
    ["/ssb-tips/phychology-tests", "/psychological-test"],
    // Old SSB GTO tasks.
    ["/ssb-tips/gto/progressive-group-task-pgt", "/progressive-group-task-pgt-ssb"],
    ["/ssb-tips/gto/group-discussion-gd", "/group-discussion-ssb"],
    ["/ssb-tips/gto/command-task", "/command-task"],
    ["/ssb-tips/gto/snake-race", "/snake-race-in-ssb"],
    ["/ssb-tips/gto/lecturette", "/lecturette"],
    ["/ssb-tips/gto/final-group-task", "/final-group-task"],
    ["/ssb-tips/gto/individual-obstacles", "/individual-obstacles"],
    ["/ssb-tips/gto/half-group-task-hgt", "/half-group-task-hgt"],
    ["/ssb-tips/gto/group-planning-exercise-gpe", "/group-planning-exercise-gpe-ssb"],
    ["/ssb-tips/gto", "/group-testing-officers-gto"],
    // Old SSB screening / conference / medical.
    ["/ssb-tips/screening-test/ppdt", "/ppdt"],
    ["/ssb-tips/screening-test", "/screening-test"],
    ["/ssb-tips/conference", "/ssb-interview-tips"],
    ["/ssb-tips/medical-standards/sweaty-palm", "/nda-cds-medical-standards"],
    ["/ssb-tips/medical-standards/flat-feet", "/nda-cds-medical-standards"],
    ["/ssb-tips/ssb-tips/medical-standards", "/nda-cds-medical-standards"],
    // Old top-level Wix slugs.
    ["/thematic-apperception-test-tat", "/thematic-apperception-test"],
    ["/home", "/"],
    ["/blogs", "/blog"],
    ["/answer-key", "/nda-pyq"],
    ["/officer-rank-army", "/career-in-indian-army"],
    ["/women-entry-scheme", "/women-in-defence-forces"],
    ["/medical-standards", "/nda-cds-medical-standards"],
    ["/ranks-pay-scale", "/indian-army-salary-and-pay-scale-structure"],
    ["/engineering-entries", "/career-in-defence-forces"],
    ["/naval-academy", "/career-in-indian-navy"],
    ["/tes-army", "/tes-ssb-coaching"],
    ["/group-obstacle-race-in-ssb", "/snake-race-in-ssb"],
    ["/snake-race-1", "/snake-race-in-ssb"],
    ["/inquiry-form", "/contact-us"],
    ["/copy-of-faq", "/faq"]
  ];
  // Section-level fallbacks for any OTHER legacy URLs Google still has indexed,
  // so they land on a relevant hub instead of a soft-404 homepage. Splats come
  // AFTER the exact rules above so a specific match always wins; and more
  // specific prefixes come before broader ones.
  const fallbacks = [
    "/ssb-tips/phychology-tests/* /psychological-test 301",
    "/ssb-tips/gto/* /group-testing-officers-gto 301",
    "/ssb-tips/screening-test/* /screening-test 301",
    "/ssb-tips/medical-standards/* /nda-cds-medical-standards 301",
    "/ssb-tips/* /ssb-interview-coaching 301",
    "/courses/written-coaching/* /upcoming-courses-cavalier-delhi 301",
    "/courses/* /upcoming-courses-cavalier-delhi 301"
  ];
  // Emit both the bare and trailing-slash form so either inbound URL redirects
  // (Pages _redirects matches the exact path; the slash variant won't otherwise).
  const exact = rules.flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`]);
  return `${[...exact, ...fallbacks].join("\n")}\n`;
}

function listingFor(url) {
  if (url === "/nda-study-material") return listItems(dataFiles.nda);
  if (url.startsWith("/nda-study-material/")) return listItems(dataFiles.nda.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/cds-ota-study-material") return listItems(dataFiles.cds);
  if (url.startsWith("/cds-ota-study-material/")) return listItems(dataFiles.cds.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/afcat-study-material") return listItems(dataFiles.afcat);
  if (url.startsWith("/afcat-study-material/")) return listItems(dataFiles.afcat.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/capf-study-material") return listItems(dataFiles.capf);
  if (url.startsWith("/capf-study-material/")) return listItems(dataFiles.capf.filter((item) => url.endsWith(`/${item.subject}`)));
  if (url === "/practice-daily") return listItems([...dataFiles.practiceNda, ...dataFiles.practiceCds, ...dataFiles.practiceSsb], "topic");
  if (url === "/practice-daily/nda-exam") return listItems(dataFiles.practiceNda, "topic");
  if (url === "/practice-daily/cds-ota-exam") return listItems(dataFiles.practiceCds, "topic");
  if (url === "/practice-daily/ssb-interview") return listItems(dataFiles.practiceSsb, "topic");
  if (url === "/ssb-current-affairs") return listItems(dataFiles.practiceSsb, "topic");
  if (url === "/defence-news") return listItems(dataFiles.defenceNews);
  if (url === "/nda-current-affairs") return currentAffairsListing("nda");
  if (url === "/cds-ota-current-affairs") return currentAffairsListing("cds-ota");
  return `<p>This page is ready for final Cavalier content.</p>`;
}

function currentAffairsListing(exam) {
  const buckets = [
    { type: "weekly", heading: "Weekly", note: "New PDF every week · latest 6 months." },
    { type: "monthly", heading: "Monthly", note: "Month-by-month compilations." },
    { type: "six-month", heading: "Six-Month Capsule", note: "Full pre-exam revision capsule." }
  ];
  const isNda = exam === "nda";
  const examLabel = isNda ? "NDA" : "CDS / OTA";
  const alternateUrl = isNda ? "/cds-ota-current-affairs" : "/nda-current-affairs";
  const alternateText = isNda ? "CDS / OTA" : "NDA";

  // The PDF cards are rendered live in the browser from /api/current-affairs
  // (served by the public _worker.js from D1 + R2), so new uploads appear
  // instantly with no rebuild.
  const sections = buckets.map((bucket) => `
      <section class="ca-bucket">
        <div class="ca-bucket-head">
          <h2>${escapeHtml(bucket.heading)}</h2>
          <p class="ca-bucket-note">${escapeHtml(bucket.note)}</p>
        </div>
        <div class="ca-list" data-bucket="${bucket.type}"><p class="muted">Loading&hellip;</p></div>
      </section>
    `).join("");

  return `
    <section class="ca-page" data-ca-exam="${escapeHtml(exam)}">
      <p class="ca-intro">Free ${escapeHtml(examLabel)} current affairs &mdash; daily articles plus weekly &amp; monthly PDFs.</p>
      <section class="ca-bucket">
        <div class="ca-bucket-head"><h2>Latest Articles</h2><p class="ca-bucket-note">Daily ${escapeHtml(examLabel)} current-affairs explainers.</p></div>
        <div class="ca-art-list" data-ca-articles><p class="ca-bucket-note">Loading&hellip;</p></div>
      </section>
      ${sections}
      <div class="ca-related">
        <a href="${publicPath("/free-resources")}">Free Resources</a>
        <a href="${publicPath(alternateUrl)}">${escapeHtml(alternateText)} Current Affairs</a>
        <a href="${publicPath("/exam-notifications")}">Exam Notifications</a>
      </div>
    </section>
    <script>(${currentAffairsBrowserRender.toString()})(${JSON.stringify(exam)});</script>
  `;
}

// Serialized to a string and shipped to the browser; never executed in Node.
function currentAffairsBrowserRender(exam) {
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var fmt = function (d) { try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } };
  var fill = function (html) {
    var cs = document.querySelectorAll("[data-bucket]");
    for (var i = 0; i < cs.length; i++) cs[i].innerHTML = html;
  };
  fetch("/api/current-affairs?exam=" + encodeURIComponent(exam))
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var byType = { weekly: [], monthly: [], "six-month": [] };
      (data.entries || []).forEach(function (e) { if (byType[e.type]) byType[e.type].push(e); });
      var cs = document.querySelectorAll("[data-bucket]");
      for (var i = 0; i < cs.length; i++) {
        var list = byType[cs[i].getAttribute("data-bucket")] || [];
        if (!list.length) { cs[i].innerHTML = '<div class="ca-empty"><p>No PDF here yet. Check back soon.</p></div>'; continue; }
        cs[i].innerHTML = list.map(function (e) {
          var t = String(e.title == null ? "" : e.title)
            .replace(/^(weekly|monthly)\s+current affairs\s*[—-]\s*/i, "")
            .replace(/^six-month pre-exam capsule\s*[—-]?\s*/i, "Capsule — ");
          return '<a class="ca-card" href="' + esc(e.pdf) + '" target="_blank" rel="noopener">' +
            '<span class="ca-card-t">' + esc(t) + '</span>' +
            '<span class="ca-card-m">' + esc(fmt(e.date)) + ' &middot; PDF &darr;</span></a>';
        }).join("");
      }
    })
    .catch(function () { fill('<div class="ca-empty"><p>Could not load PDFs right now.</p></div>'); });

  fetch("/api/ca-articles?exam=" + encodeURIComponent(exam) + "&limit=15")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var box = document.querySelector("[data-ca-articles]"); if (!box) return;
      var list = data.articles || [];
      if (!list.length) { box.innerHTML = '<p class="ca-bucket-note">Daily articles coming soon.</p>'; return; }
      var card = function (a) {
        return '<a class="ca-art-card" href="' + esc(a.url) + '"><span class="ca-art-date">' + esc(fmt(a.date)) + '</span><span class="ca-art-title">' + esc(a.title) + '</span></a>';
      };
      var N = 4, cards = list.map(card);
      var hiddenCount = cards.length - N;
      box.innerHTML = cards.slice(0, N).join("") +
        (hiddenCount > 0
          ? '<div class="ca-more" hidden>' + cards.slice(N).join("") + '</div>' +
            '<button type="button" class="ca-more-btn">Read more (' + hiddenCount + ') &darr;</button>'
          : "");
      var btn = box.querySelector(".ca-more-btn");
      if (btn) btn.addEventListener("click", function () {
        var more = box.querySelector(".ca-more"); if (!more) return;
        more.hidden = !more.hidden;
        btn.innerHTML = more.hidden ? ("Read more (" + hiddenCount + ") &darr;") : "Show less &uarr;";
      });
    })
    .catch(function () { var box = document.querySelector("[data-ca-articles]"); if (box) box.innerHTML = ""; });
}

function listItems(items, label = "title") {
  if (!items.length) return `<p>New content will appear here after publishing.</p>`;
  return `<ul>${items.map((item) => `<li><a href="${escapeHtml(publicPath(item.url))}">${escapeHtml(item[label] || item.title)}</a></li>`).join("")}</ul>`;
}

async function loadPyqPapers(dir) {
  let files;
  try { files = await readdir(dir); } catch { return []; }
  const papers = [];
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    try {
      const data = JSON.parse(await readFile(path.join(dir, file), "utf8"));
      if (data && data.url && data.title) papers.push(data);
    } catch { /* skip malformed */ }
  }
  return papers.sort((a, b) => b.year - a.year || a.session.localeCompare(b.session) || a.paper.localeCompare(b.paper));
}

function pyqHubHtml({ url, title, exam }) {
  const papers = dataFiles.pyq.filter((p) => p.exam === exam);
  const canonical = `${config.siteUrl}${url}`;
  const examLabel = { nda: "NDA", cds: "CDS", afcat: "AFCAT" }[exam] || exam.toUpperCase();
  const description = `${examLabel} previous year question papers with solutions (last 8 years). Free online paper-wise access with answer key and brief explanations — prepared by The Cavalier, Delhi.`;

  const byYear = {};
  for (const p of papers) {
    const key = `${p.year}-${p.session}`;
    if (!byYear[key]) byYear[key] = { year: p.year, session: p.session, papers: [] };
    byYear[key].papers.push(p);
  }
  const groups = Object.values(byYear).sort((a, b) => b.year - a.year || a.session.localeCompare(b.session));

  const rows = groups.length
    ? groups.map((g) => `
      <div class="pyq-group">
        <h2>${examLabel} ${g.session} ${g.year}</h2>
        <div class="pyq-cards">${g.papers.map((p) => `
          <a class="pyq-card" href="${escapeHtml(publicPath(p.url))}">
            <strong>${escapeHtml(p.paperLabel || p.paper.toUpperCase())}</strong>
            <span>${p.totalQuestions} Questions &middot; ${p.totalMarks} Marks</span>
            ${p.verified ? '<span class="pyq-badge">Verified</span>' : ''}
          </a>`).join("")}
        </div>
      </div>`).join("")
    : `<p>Papers are being added — check back soon.</p>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <link rel="canonical" href="${canonical}">
  <style>
    ${oldBlogStyles()}
    .pyq-shell{max-width:1080px;margin:0 auto;padding:42px 22px 58px}
    .pyq-shell .crumb{margin-bottom:24px}
    .pyq-heading{font-family:var(--font-display);font-size:clamp(2rem,5vw,3.4rem);line-height:1.06;color:var(--black);margin:0 0 14px;letter-spacing:-.02em}
    .pyq-intro{font-size:17px;line-height:1.75;color:#334155;margin:0 0 30px;max-width:760px}
    .pyq-group{margin-bottom:34px}
    .pyq-group h2{font-family:var(--font-display);font-size:1.4rem;border-bottom:2px solid var(--red);padding-bottom:6px;margin:0 0 14px;color:var(--black)}
    .pyq-cards{display:flex;flex-wrap:wrap;gap:12px}
    .pyq-card{display:block;border:1px solid var(--border);border-radius:8px;padding:14px 18px;color:var(--black);min-width:180px;background:var(--gray-50);transition:border-color .15s,background .15s}
    .pyq-card:hover{border-color:var(--red);background:#fff}
    .pyq-card strong{display:block;font-size:1.05rem;margin-bottom:4px}
    .pyq-card span{display:block;font-size:12px;color:var(--gray-500)}
    .pyq-badge{display:inline-block;background:#e8f5ec;color:#1a6b38;font-size:11px;font-weight:700;padding:2px 7px;border-radius:4px;margin-top:6px}
    @media(max-width:640px){.pyq-shell{padding:28px 16px 44px}.pyq-card{min-width:140px;flex:1}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="pyq-shell">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / ${escapeHtml(examLabel)} Previous Year Papers</div>
      <h1 class="pyq-heading">${escapeHtml(title)}</h1>
      <p class="pyq-intro">${escapeHtml(description)}</p>
      ${rows}
    </div>
  </main>
  ${siteFooter()}
</body>
</html>`;
}

function pyqPaperHtml(paper) {
  const canonical = `${config.siteUrl}${paper.url}`;
  const examLabel = { nda: "NDA", cds: "CDS", afcat: "AFCAT" }[paper.exam] || paper.exam.toUpperCase();
  const description = `${paper.title} — complete question paper with answer key and brief explanations. Prepared by The Cavalier for defence exam aspirants.`;
  // Maths papers carry LaTeX ($$...$$); load MathJax only for those.
  const hasMath = paper.paper === "maths" ||
    (paper.questions || []).some((q) => /\$|\\\(|\\\[/.test(`${q.text || ""}${JSON.stringify(q.options || {})}`));
  const mathJax = hasMath ? `
  <script>window.MathJax={tex:{inlineMath:[["$","$"],["\\\\(","\\\\)"]],displayMath:[["$$","$$"],["\\\\[","\\\\]"]]},svg:{fontCache:"global"}};</script>
  <script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>` : "";

  const questions = (paper.questions || []).map((q) => {
    const opts = q.options || {};
    const optKeys = ["a", "b", "c", "d"];
    const optHtml = optKeys.filter((k) => opts[k]).map((k) =>
      `<li class="opt ${q.answer === k ? "correct" : ""}"><span class="opt-key">(${k})</span> ${escapeHtml(opts[k])}${q.answer === k ? " <span class=\"ans-mark\">&#10003;</span>" : ""}</li>`
    ).join("");
    const unverified = q.verified === false ? '<span class="unverified-flag">&#9888; Answer needs review</span>' : "";
    return `
    <div class="question" id="q${q.qno}">
      <p class="q-num">Q.${q.qno}${q.section ? ` <span class="q-section">[${escapeHtml(q.section)}]</span>` : ""}</p>
      <p class="q-text">${escapeHtml(q.text)}</p>
      <ul class="options">${optHtml}</ul>
      ${q.explanation ? `<div class="explanation"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>` : ""}
      ${unverified}
    </div>`;
  }).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(paper.title)} with Solutions | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(paper.title)} with Solutions">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  <link rel="canonical" href="${canonical}">${mathJax}
  <style>
    ${oldBlogStyles()}
    .pyq-shell{max-width:900px;margin:0 auto;padding:42px 22px 58px}
    .pyq-shell .crumb{margin-bottom:20px}
    .pyq-heading{font-family:var(--font-display);font-size:clamp(1.6rem,3.5vw,2.6rem);line-height:1.15;color:var(--black);margin:0 0 10px;letter-spacing:-.01em}
    .paper-meta{display:flex;flex-wrap:wrap;gap:8px 18px;color:var(--gray-500);font-size:.95rem;margin-bottom:30px;padding-bottom:18px;border-bottom:1px solid var(--border)}
    .paper-meta strong{color:var(--gray-700)}
    .question{border:1px solid var(--border);border-radius:8px;padding:18px;margin-bottom:16px;background:var(--gray-50)}
    .q-num{font-weight:700;color:var(--red);margin:0 0 6px;font-size:.95rem}
    .q-section{font-weight:400;color:var(--gray-500);font-size:.85rem}
    .q-text{margin:0 0 12px;font-size:1rem;line-height:1.6;color:var(--gray-900)}
    .options{list-style:none;margin:0;padding:0;display:grid;gap:6px}
    .opt{padding:7px 10px;border-radius:5px;border:1px solid var(--border);font-size:.95rem;background:#fff}
    .opt-key{font-weight:700;margin-right:4px}
    .opt.correct{background:#e8f5ec;border-color:#4caf50;font-weight:600}
    .ans-mark{color:#1a6b38;font-weight:700}
    .explanation{margin-top:12px;padding:10px 12px;background:#f0f4ff;border-left:3px solid #3b6fd4;border-radius:0 5px 5px 0;font-size:.93rem;color:#2a3a5c;line-height:1.6}
    .unverified-flag{display:block;margin-top:8px;color:#b85c00;font-size:.85rem}
    .section-head{font-size:1.1rem;font-weight:700;margin:32px 0 14px;padding:8px 0;border-bottom:2px solid var(--border);color:var(--black)}
    @media(max-width:640px){.pyq-shell{padding:28px 16px 44px}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="pyq-shell">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / <a href="${publicPath(`/${paper.exam}-pyq`)}">${escapeHtml(examLabel)} Previous Year Papers</a> / Solutions</div>
      <h1 class="pyq-heading">${escapeHtml(paper.title)} with Solutions</h1>
      <div class="paper-meta">
        <span><strong>Exam:</strong> ${escapeHtml(examLabel)}</span>
        <span><strong>Year:</strong> ${paper.year} (Session ${escapeHtml(paper.session)})</span>
        <span><strong>Questions:</strong> ${paper.totalQuestions}</span>
        <span><strong>Marks:</strong> ${paper.totalMarks}</span>
        <span><strong>Negative Marking:</strong> ${escapeHtml(paper.negativeMarking || "1/3")}</span>
      </div>
      ${questions || "<p>Questions are being added to this paper.</p>"}
    </div>
  </main>
  ${siteFooter()}
</body>
</html>`;
}

function filterLaunchPages(pages) {
  return pages.filter(([url]) => !isDeferredLaunchPath(url));
}

function isDeferredLaunchPath(value) {
  const url = normalizePath(value);
  return launchDeferredExactPaths.has(url) || launchDeferredPrefixes.some((prefix) => url === prefix || url.startsWith(`${prefix}/`));
}

function normalizePath(value) {
  const pathValue = String(value || "/").split("#")[0].split("?")[0] || "/";
  if (pathValue === "/") return "/";
  return pathValue.replace(/\/$/, "");
}

async function writePage(url, html) {
  if (RESULTS_BAND && MAJOR_PAGES.has(url) && html.includes("</header>")) {
    html = html.replace("</header>", `</header>\n${RESULTS_BAND}`, 1);
  }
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

function blogIndexScript() {
  return `(function(){
  var EX={nda:"NDA","cds-ota":"CDS"};
  fetch("/api/ca-articles?limit=8").then(function(r){return r.json();}).then(function(d){
    var list=(d&&d.articles)||[]; if(!list.length) return;
    var box=document.querySelector("[data-ca-blog]"); if(!box) return;
    box.innerHTML=list.map(function(a){
      var t=String(a.title||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
      return '<a class="ca-strip-card" href="'+a.url+'"><span class="ca-strip-tag">'+(EX[a.exam]||a.exam)+'</span><span class="ca-strip-title">'+t+'</span><span class="ca-strip-date">'+(a.date||"")+'</span></a>';
    }).join("");
    var s=document.getElementById("ca-strip"); if(s) s.hidden=false;
  }).catch(function(){});
  var PER=12;
  var cards=[].slice.call(document.querySelectorAll(".blog-grid .blog-card"));
  var pager=document.getElementById("blog-pager");
  if(!pager||cards.length<=PER) return;
  var pages=Math.ceil(cards.length/PER), page=1;
  function show(p){ page=p; for(var i=0;i<cards.length;i++){ cards[i].style.display=(i>=(p-1)*PER&&i<p*PER)?"":"none"; } render(); }
  function btn(p,label,on,dis){ return '<button data-pg="'+p+'"'+(on?' class="on"':'')+(dis?' disabled':'')+'>'+label+'</button>'; }
  function render(){
    var h=btn(page-1,"Prev",false,page<=1);
    for(var i=1;i<=pages;i++){ if(i==1||i==pages||Math.abs(i-page)<=1){ h+=btn(i,String(i),i==page,false); } else if(Math.abs(i-page)==2){ h+='<span class="gap">&hellip;</span>'; } }
    h+=btn(page+1,"Next",false,page>=pages);
    pager.innerHTML=h;
    var bs=pager.querySelectorAll("button[data-pg]");
    for(var j=0;j<bs.length;j++){ bs[j].addEventListener("click",function(){ var p=+this.getAttribute("data-pg"); if(p>=1&&p<=pages){ show(p); window.scrollTo({top:0,behavior:"smooth"}); } }); }
  }
  show(1);
})();`;
}

function blogIndexHtml() {
  const canonical = `${config.siteUrl}/blog`;
  const description = "Read Cavalier defence exam blogs for NDA, CDS, SSB, AFCAT, CAPF and current affairs preparation.";
  const posts = [...dataFiles.oldBlog].sort((a, b) => dateValue(b.lastPublishedDate || b.publishedDate) - dateValue(a.lastPublishedDate || a.publishedDate));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cavalier Blog | ${escapeHtml(config.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Cavalier Blog">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  ${isProduction ? "" : '<meta name="robots" content="noindex, nofollow">'}
  <link rel="canonical" href="${canonical}">
  <style>
    ${oldBlogStyles()}
    body{overflow-x:hidden}
    .blog-shell{max-width:1240px;margin:0 auto;padding:38px 22px 58px}
    .blog-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px;align-items:end;margin:0 0 22px}
    .blog-hero>*{min-width:0}
    .blog-eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--red);margin:0 0 8px}
    .blog-hero h1{font-size:clamp(2.25rem,5vw,4.3rem);margin:0 0 10px}
    .blog-intro{max-width:680px;font-size:17px;line-height:1.7;color:#475569;margin:0;overflow-wrap:anywhere}
    .blog-count{border:1px solid var(--border);background:#fff;border-radius:8px;padding:14px 16px;min-width:132px;text-align:center;box-shadow:var(--shadow-sm)}
    .blog-count strong{display:block;font-family:var(--font-display);font-size:30px;line-height:1;color:var(--black)}
    .blog-count span{display:block;margin-top:5px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--gray-500)}
    .blog-category-strip{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 0 14px;margin:0 0 10px}
    .blog-category-strip::-webkit-scrollbar{display:none}
    .blog-category-strip a{flex:0 0 auto;border:1px solid var(--border);background:#fff;border-radius:6px;padding:8px 11px;font-size:13px;font-weight:800;color:#0f172a}
    .blog-category-strip a:hover{border-color:var(--red);color:var(--red)}
    .blog-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(248px,1fr));gap:12px;min-width:0}
    .ca-strip{margin:0 0 24px;border:1px solid var(--border);border-radius:10px;padding:16px 18px;background:linear-gradient(180deg,#fff,var(--gray-50))}
    .ca-strip-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap}
    .ca-strip-head h2{font-family:var(--font-display);font-size:1.3rem;margin:0;color:var(--black)}
    .ca-strip-links{display:flex;gap:14px}
    .ca-strip-links a{font-size:12px;font-weight:800;color:var(--red);text-decoration:none;text-transform:uppercase;letter-spacing:.04em}
    .ca-strip-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
    .ca-strip-card{display:flex;flex-direction:column;gap:6px;border:1px solid var(--border);border-radius:8px;padding:11px 13px;background:#fff;text-decoration:none;transition:border-color .15s,box-shadow .15s}
    .ca-strip-card:hover{border-color:var(--red);box-shadow:var(--shadow-sm)}
    .ca-strip-tag{font-size:10px;font-weight:800;letter-spacing:.05em;color:#fff;background:var(--red);align-self:flex-start;padding:2px 7px;border-radius:4px}
    .ca-strip-title{font-family:var(--font-display);font-size:14px;font-weight:700;color:var(--black);line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .ca-strip-date{font-size:11px;color:var(--gray-500);font-weight:700}
    .blog-pager{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:30px 0 0}
    .blog-pager button{min-width:38px;height:38px;padding:0 10px;border:1px solid var(--border);background:#fff;border-radius:7px;font-weight:700;color:var(--gray-700);cursor:pointer;font-family:inherit;font-size:14px}
    .blog-pager button.on{background:var(--red);color:#fff;border-color:var(--red)}
    .blog-pager button:disabled{opacity:.4;cursor:default}
    .blog-pager .gap{display:flex;align-items:center;padding:0 4px;color:var(--gray-500)}
    .blog-card{background:#fff;border:1px solid var(--border);border-radius:8px;padding:14px;min-height:214px;min-width:0;display:flex;flex-direction:column;box-shadow:0 1px 0 rgba(15,23,42,.03);transition:border-color .16s ease,box-shadow .16s ease,transform .16s ease}
    .blog-card:hover{border-color:#d6d6d6;box-shadow:var(--shadow-sm);transform:translateY(-1px)}
    .blog-card-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--gray-500);margin-bottom:9px}
    .blog-card-meta span+span::before{content:"";display:inline-block;width:4px;height:4px;border-radius:50%;background:var(--red);margin:0 8px 2px 0}
    .blog-card h2{font-family:var(--font-display);font-size:19px;line-height:1.22;margin:0 0 8px;color:var(--black);letter-spacing:0}
    .blog-card h2 a{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
    .blog-card p{font-size:13px;line-height:1.55;color:#475569;margin:0 0 12px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
    .blog-read{margin-top:auto;color:var(--red);font-size:13px;font-weight:800}
    .blog-empty{border:1px dashed #cbd5e1;background:#fff;border-radius:8px;padding:24px;color:#475569}
    @media(max-width:760px){.blog-shell{padding:28px 16px 44px}.blog-hero{display:block}.blog-count{display:inline-block;margin-top:18px;text-align:left}.blog-grid{grid-template-columns:1fr}.blog-card{min-height:0}.blog-card h2 a{-webkit-line-clamp:2}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="blog-shell">
      <div class="crumb"><a href="${publicPath("/")}">Home</a> / Blog</div>
      <section class="blog-hero">
        <div>
          <p class="blog-eyebrow">Cavalier Articles</p>
          <h1>Blogs &amp; Current Affairs</h1>
          <p class="blog-intro">Daily current-affairs explainers plus short, practical reads for NDA, CDS, SSB, AFCAT and CAPF aspirants.</p>
        </div>
        <div class="blog-count"><strong>${posts.length}</strong><span>Articles</span></div>
      </section>
      ${visibleCategoryPages.length ? `
        <nav class="blog-category-strip" aria-label="Blog categories">
          ${visibleCategoryPages.map(([url, title]) => `<a href="${publicPath(url)}">${escapeHtml(title)}</a>`).join("")}
        </nav>
      ` : ""}
      <section class="ca-strip" id="ca-strip" hidden>
        <div class="ca-strip-head"><h2>Current Affairs</h2><div class="ca-strip-links"><a href="${publicPath("/nda-current-affairs")}/">NDA &rarr;</a><a href="${publicPath("/cds-ota-current-affairs")}/">CDS &rarr;</a></div></div>
        <div class="ca-strip-list" data-ca-blog></div>
      </section>
      ${posts.length ? `<section class="blog-grid" aria-label="Blog posts">${posts.map(blogCardHtml).join("")}</section>` : `<div class="blog-empty">Blog posts will appear here after publishing.</div>`}
      <nav class="blog-pager" id="blog-pager" aria-label="Blog pages"></nav>
    </div>
  </main>
  <script>${blogIndexScript()}</script>
  ${siteFooter()}
</body>
</html>`;
}

function blogCardHtml(post) {
  const displayDate = formatDate(post.lastPublishedDate || post.publishedDate);
  const timeToRead = post.timeToRead ? `${escapeHtml(post.timeToRead)} min read` : "";
  return `<article class="blog-card">
    <div class="blog-card-meta">
      ${displayDate ? `<span>${escapeHtml(displayDate)}</span>` : ""}
      ${timeToRead ? `<span>${timeToRead}</span>` : ""}
    </div>
    <h2><a href="${publicPath(post.url)}">${escapeHtml(post.title)}</a></h2>
    ${post.excerpt ? `<p>${escapeHtml(post.excerpt)}</p>` : ""}
    <a class="blog-read" href="${publicPath(post.url)}">Read article</a>
  </article>`;
}

function currentAffairsPageHtml({ url, title, exam }) {
  const canonical = `${config.siteUrl}${url}`;
  const description = exam === "nda"
    ? "Download NDA current affairs PDFs by The Cavalier — weekly updates, monthly compilations and the six-month pre-exam capsule for NDA GAT revision."
    : "Download CDS OTA current affairs PDFs by The Cavalier — weekly updates, monthly compilations and the six-month pre-exam capsule for CDS GK revision.";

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
    .ca-heading{font-family:var(--font-display);font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.08;color:var(--black);margin:0 0 6px;letter-spacing:-.02em}
    .ca-shell .ca-page{background:#fff;border:1px solid var(--border);padding:clamp(22px,4vw,38px)}
    .ca-shell .ca-eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--red);margin:0 0 10px}
    .ca-shell .ca-intro{font-size:15px;line-height:1.6;color:#475569;margin:0 0 14px}
    .ca-shell .ca-rule{background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:14px 16px;color:#7c2d12;margin:0 0 22px;font-size:15px;line-height:1.6}
    .ca-shell .ca-bucket{margin:18px 0 6px;padding-top:16px;border-top:2px solid var(--border)}
    .ca-shell .ca-bucket:first-of-type{border-top:none;padding-top:0}
    .ca-shell .ca-bucket-head h2{font-family:var(--font-display);font-size:19px;line-height:1.2;margin:0;color:var(--red)}
    .ca-shell .ca-bucket-note{font-size:12.5px;color:var(--gray-500);margin:2px 0 0}
    .ca-shell .ca-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:12px}
    .ca-shell .ca-card{display:flex;flex-direction:column;gap:3px;border:1px solid var(--border);border-radius:8px;padding:12px 14px;background:#fff;text-decoration:none;transition:border-color .15s,box-shadow .15s,transform .1s}
    .ca-shell .ca-card:hover{border-color:var(--red);box-shadow:var(--shadow-sm);transform:translateY(-1px)}
    .ca-shell .ca-card-t{font-family:var(--font-display);font-size:15px;font-weight:700;color:var(--black);line-height:1.25}
    .ca-shell .ca-card-m{font-size:12px;color:var(--gray-500);font-weight:700}
    .ca-shell .ca-art-list{display:grid;gap:8px;margin-top:12px}
    .ca-shell .ca-art-card{display:flex;gap:12px;align-items:baseline;border:1px solid var(--border);border-radius:8px;padding:11px 14px;background:#fff;text-decoration:none;transition:border-color .15s}
    .ca-shell .ca-art-card:hover{border-color:var(--red)}
    .ca-shell .ca-art-date{font-size:11px;font-weight:800;color:var(--gray-500);white-space:nowrap;min-width:62px}
    .ca-shell .ca-art-title{font-family:var(--font-display);font-size:15px;font-weight:700;color:var(--black);line-height:1.3}
    .ca-shell .ca-more{display:grid;gap:8px;margin-top:8px}
    .ca-shell .ca-more[hidden]{display:none}
    .ca-shell .ca-more-btn{margin-top:10px;display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid var(--red);color:var(--red);font-weight:700;font-size:13px;padding:9px 18px;border-radius:6px;cursor:pointer;font-family:var(--font-body);transition:all .15s}
    .ca-shell .ca-more-btn:hover{background:var(--red);color:#fff}
    .ca-shell .ca-empty{border:1px dashed #cbd5e1;border-radius:8px;padding:28px;background:#f8fafc}
    .ca-shell .ca-empty h2{font-family:var(--font-display);margin:0 0 8px;font-size:26px}
    .ca-shell .ca-empty p{margin:0;color:#475569;font-size:16px;line-height:1.7}
    .ca-shell .ca-related{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
    .ca-shell .ca-related a{border:1px solid var(--border);border-radius:6px;padding:9px 13px;color:#0f172a;text-decoration:none;font-weight:800}
    .ca-shell .ca-related a:hover{border-color:var(--red);color:var(--red)}
    @media(max-width:640px){.ca-shell{padding:24px 16px 40px}.ca-shell .ca-page{border-left:none;border-right:none;padding:20px 0}.ca-shell .ca-intro{font-size:14px}.ca-shell .ca-list{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}}
  </style>
</head>
<body>
  ${siteHeader()}
  <main>
    <div class="ca-shell">
      <div class="crumb"><a href="${publicPath("/free-resources")}">Free Resources</a> / Current Affairs</div>
      <h1 class="ca-heading">${escapeHtml(title)}</h1>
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
.logo-svg-header{width:44px;height:44px;border-radius:6px;display:block;flex-shrink:0}
.logo-svg-footer{width:52px;height:52px;border-radius:8px;display:block;flex-shrink:0}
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
@media(max-width:420px){.footer-grid{grid-template-columns:1fr}.footer-col{padding-left:0!important;padding-right:0!important}}
/* --- mobile nav upgrade: bigger logo, hamburger drawer, chip strip, bottom action bar --- */
.header .logo-svg-header{width:58px;height:44px}
.nav-burger{display:none;width:42px;height:42px;border:1px solid var(--border);border-radius:8px;background:#fff;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;flex-shrink:0;padding:0}
.nav-burger span{width:18px;height:2px;background:var(--black);border-radius:2px}
.nav-scrim{position:fixed;inset:0;background:rgba(13,13,13,.5);z-index:1200;opacity:0;pointer-events:none;transition:opacity .2s}
.nav-scrim.open{opacity:1;pointer-events:auto}
.nav-drawer{position:fixed;top:0;right:0;bottom:0;width:84%;max-width:340px;background:#fff;z-index:1201;transform:translateX(100%);transition:transform .25s;overflow-y:auto;box-shadow:-8px 0 24px rgba(0,0,0,.18);font-family:var(--font-body)}
.nav-drawer.open{transform:none}
.nd-top{display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid var(--border)}
.nd-top span{font-family:var(--font-display);font-weight:700;font-size:16px}
.nd-x{margin-left:auto;width:34px;height:34px;border:none;background:var(--gray-100);border-radius:8px;font-size:22px;line-height:1;cursor:pointer;color:var(--black)}
.nd-sec{padding:12px 16px;border-bottom:1px solid var(--border)}
.nd-sec h4{font-size:11px;letter-spacing:.6px;text-transform:uppercase;color:#97a0b0;margin:0 0 8px}
.nd-sec a{display:block;padding:9px 0;font-size:15px;font-weight:600;color:var(--black);text-decoration:none}
.nd-sec a:hover{color:var(--red)}
.nd-cta{display:block;margin:16px;background:var(--red);color:#fff;text-align:center;padding:13px;border-radius:9px;font-weight:700;text-decoration:none}
.mnav{display:none}
@media(max-width:768px){
.nav-burger{display:flex}
.header .logo-svg-header{width:54px!important;height:41px!important}
.header-nav{display:block!important;border-top:1px solid var(--border);overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.header-nav::-webkit-scrollbar{display:none}
.header-nav .nav-inner{display:flex;flex-wrap:nowrap;gap:8px;padding:8px 14px;width:max-content;max-width:none}
.header-nav .nav-link{flex:0 0 auto;border:1px solid var(--border);background:var(--gray-50);border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;white-space:nowrap}
.header-nav .nav-divider{display:none}
.mnav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:1100;background:#fff;border-top:1px solid var(--border);box-shadow:0 -3px 14px rgba(0,0,0,.08)}
.mnav a{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:58px;text-decoration:none;font-size:15px;font-weight:800;font-family:var(--font-body)}
.mnav a svg{width:20px;height:20px}
.mnav .mnav-call{color:var(--red)}
.mnav .mnav-wa{color:#fff;background:#25D366}
.mnav .mnav-sep{flex:0 0 1px;background:var(--border)}
body{padding-bottom:58px}
}`;
}

function siteHeader() {
  return `${LOGO_SYMBOL}<div class="utility-bar">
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
        <svg class="logo-svg-header" role="img" aria-label="The Cavalier"><use href="#cavalier-logo"/></svg>
        <span class="logo-text">
          <span class="logo-name">The Cavalier</span>
          <span class="logo-tagline">Est. 2001 &middot; Defence Exam Coaching</span>
        </span>
      </a>
      <div class="header-right">
        <div class="header-social">
          <a href="https://www.youtube.com/@TheCavalierAcademy" target="_blank" rel="noopener" class="header-social-link" title="YouTube" aria-label="YouTube"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
          <a href="https://www.instagram.com/cavalier.in/" target="_blank" rel="noopener" class="header-social-link" title="Instagram" aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.718-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.718 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/></svg></a>
          <a href="https://t.me/TheCavalierOfficial" target="_blank" rel="noopener" class="header-social-link" title="Telegram" aria-label="Telegram"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></a>
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-social-link header-whatsapp" title="WhatsApp" aria-label="WhatsApp"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.359.101 11.945c0 2.096.549 4.142 1.595 5.945L0 24l6.335-1.652a11.945 11.945 0 0 0 5.71 1.454h.006c6.585 0 11.946-5.359 11.949-11.945a11.89 11.89 0 0 0-3.495-8.411"/></svg></a>
        </div>
        <div class="header-ctas">
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-mobile-wa" title="WhatsApp" aria-label="WhatsApp" style="display:none"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885"/></svg></a>
          <a href="${publicPath("/contact-us")}" class="btn btn-solid">Enquire &rarr;</a>
          <button class="nav-burger" id="navBurger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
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
        <a href="${publicPath("/blog")}" class="nav-link">Blog &amp; Current Affairs</a>
      </div>
    </nav>
  </header>
  <div class="nav-scrim" id="navScrim"></div>
  <aside class="nav-drawer" id="navDrawer" aria-hidden="true">
    <div class="nd-top"><span>Menu</span><button class="nd-x" id="navClose" aria-label="Close menu">&times;</button></div>
    <div class="nd-sec"><h4>Courses</h4><a href="${publicPath("/best-nda-coaching")}">NDA Coaching</a><a href="${publicPath("/best-cds-coaching")}">CDS / OTA Coaching</a><a href="${publicPath("/ssb-interview-coaching")}">SSB Interview Coaching</a><a href="${publicPath("/afcat-coaching")}">AFCAT</a><a href="${publicPath("/capf-coaching")}">CAPF AC</a><a href="${publicPath("/best-acc-coaching")}">ACC</a><a href="${publicPath("/coast-guard-ac-coaching")}">Coast Guard AC</a><a href="${publicPath("/tes-ssb-coaching")}">TES</a><a href="${publicPath("/territorial-army")}">Territorial Army</a></div>
    <div class="nd-sec"><h4>SSB Process</h4><a href="${publicPath("/screening-test")}">Screening &amp; PPDT</a><a href="${publicPath("/psychological-test")}">Psychology Tests</a><a href="${publicPath("/gto-series")}">GTO Tasks</a><a href="${publicPath("/pi-in-ssb")}">Personal Interview</a></div>
    <div class="nd-sec"><h4>Resources</h4><a href="${publicPath("/free-resources")}">Free Resources</a><a href="${publicPath("/nda-pyq-answer-key")}">NDA PYQ &amp; Keys</a><a href="${publicPath("/cds-pyq-answer-key")}">CDS PYQ &amp; Keys</a><a href="${publicPath("/blog")}">Blog &amp; Current Affairs</a><a href="${publicPath("/exam-notifications")}">Exam Notifications</a></div>
    <div class="nd-sec"><h4>Academy</h4><a href="${publicPath("/success-stories")}">Success Stories</a><a href="${publicPath("/career-in-defence-forces")}">Careers in Armed Forces</a><a href="${publicPath("/about-us")}">About Us</a><a href="${publicPath("/contact-us")}">Contact</a></div>
    <a class="nd-cta" href="${publicPath("/contact-us")}">Enquire Now &rarr;</a>
  </aside>`;
}

function siteFooter() {
  return `<footer class="footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand-block">
          <svg class="logo-svg-footer" role="img" aria-label="The Cavalier"><use href="#cavalier-logo"/></svg>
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
            <li><a href="${publicPath("/cds-ota-study-material")}">CDS / OTA Study Material</a></li>
            <li><a href="${publicPath("/afcat-study-material")}">AFCAT Study Material</a></li>
            <li><a href="${publicPath("/nda-pyq")}">NDA Previous Year Papers</a></li>
            <li><a href="${publicPath("/cds-pyq")}">CDS Previous Year Papers</a></li>
            <li><a href="${publicPath("/nda-cds-medical-standards")}">Medical Standards</a></li>
            <li><a href="${publicPath("/age-calculator")}">NDA CDS Age Calculator</a></li>
            <li><a href="${publicPath("/free-resources")}">Free Resources</a></li>
            <li><a href="${publicPath("/faq")}">FAQ</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Stay Updated</h5></div>
          <ul class="footer-links">
            <li><a href="${publicPath("/exam-notifications")}">Exam Notifications</a></li>
            <li><a href="${publicPath("/blog")}">All Articles</a></li>
            <li><a href="${publicPath("/free-resources")}">Free Resources</a></li>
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
  </footer>
  <nav class="mnav" aria-label="Quick contact">
    <a class="mnav-call" href="tel:+919818632779"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></svg>Call Now</a>
    <span class="mnav-sep"></span>
    <a class="mnav-wa" href="https://wa.me/919818632779"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.7-.8-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5l-1-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.8.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z"/></svg>WhatsApp</a>
  </nav>
  <script>(function(){var b=document.getElementById('navBurger'),d=document.getElementById('navDrawer'),s=document.getElementById('navScrim'),x=document.getElementById('navClose');if(!b||!d)return;function o(){d.classList.add('open');if(s)s.classList.add('open');b.setAttribute('aria-expanded','true');d.setAttribute('aria-hidden','false');}function c(){d.classList.remove('open');if(s)s.classList.remove('open');b.setAttribute('aria-expanded','false');d.setAttribute('aria-hidden','true');}b.addEventListener('click',o);if(x)x.addEventListener('click',c);if(s)s.addEventListener('click',c);})();</script>`;
}

async function copyAssets() {
  await cp(path.join(root, "content/assets"), path.join(dist, "assets"), {
    recursive: true,
    force: true
  }).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  await writeStudyFeed();
}

// Build the homepage "Topic-wise Notes" feed: every published NDA + CDS study-material
// topic, interleaved so each rotating set of 4 mixes both exams. Consumed client-side by
// the homepage (rotates 4/day, cycling). Fresh on every deploy.
async function writeStudyFeed() {
  const toEntries = (arr, exam) => (Array.isArray(arr) ? arr : [])
    .filter((t) => t && t.url && (t.topic || t.title))
    .map((t) => ({ e: exam, s: t.subjectTitle || t.subject || "", t: t.topic || t.title, u: t.url }));
  const nda = toEntries(dataFiles.nda, "NDA");
  const cds = toEntries(dataFiles.cds, "CDS");
  const feed = [];
  for (let i = 0; i < Math.max(nda.length, cds.length); i++) {
    if (nda[i]) feed.push(nda[i]);
    if (cds[i]) feed.push(cds[i]);
  }
  const outDir = path.join(dist, "assets", "data");
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "study-feed.json"), JSON.stringify(feed));
  console.log(`study-feed.json: ${feed.length} topics (NDA ${nda.length} + CDS ${cds.length})`);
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
  prepared = removeLaunchDeferredContent(prepared, url);
  return rewriteInternalRootPaths(prepared);
}

function removeLaunchDeferredContent(html, url) {
  let prepared = html;
  // Strip each homepage section only while its destination is launch-deferred,
  // so live sections (study material, current affairs) stay and deferred ones
  // (daily practice) are removed. Order on the page: STUDY MATERIAL → DAILY
  // PRACTICE BAND → CURRENT AFFAIRS.
  if (url === "/") {
    if (isDeferredLaunchPath("/nda-study-material")) {
      prepared = removeBlockBetween(prepared, "<!-- ═══ STUDY MATERIAL", "<!-- ═══ DAILY PRACTICE BAND");
    }
    if (isDeferredLaunchPath("/practice-daily")) {
      prepared = removeBlockBetween(prepared, "<!-- ═══ DAILY PRACTICE BAND", "<!-- ═══ CURRENT AFFAIRS");
    }
  }
  prepared = removeDeferredLaunchLinks(prepared);
  return ensureBlogNavLink(prepared);
}

function removeBlockBetween(html, startNeedle, endNeedle) {
  const start = html.indexOf(startNeedle);
  if (start === -1) return html;
  const end = html.indexOf(endNeedle, start);
  if (end === -1) return html;
  return `${html.slice(0, start)}${html.slice(end)}`;
}

function removeDeferredLaunchLinks(html) {
  return html.replace(/<a\b[^>]*\bhref=(["'])([^"']+)\1[^>]*>[\s\S]*?<\/a>/gi, (match, _quote, href) => {
    return isDeferredLaunchHref(href) ? "" : match;
  });
}

function ensureBlogNavLink(html) {
  if (/\bhref=(["'])\/blog\1/.test(html)) return html;
  return html.replace(/(<div class="nav-divider"><\/div>\s*)/, `$1<a href="/blog" class="nav-link">Blog &amp; Current Affairs</a>\n      `);
}

function isDeferredLaunchHref(href) {
  if (!href || /^(mailto:|tel:|https?:\/\/(?!www\.cavalier\.in|cavalier\.in)|#)/i.test(href)) return false;
  try {
    const parsed = new URL(href, config.siteUrl);
    if (parsed.hostname && !["www.cavalier.in", "cavalier.in"].includes(parsed.hostname)) return false;
    return isDeferredLaunchPath(parsed.pathname);
  } catch {
    return false;
  }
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

function dateValue(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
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
