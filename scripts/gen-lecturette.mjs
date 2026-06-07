// Generator for lecturette spoke pages.
// Uses the SINGLE SOURCE OF TRUTH for site chrome (scripts/site-chrome.mjs →
// siteHeaderHtml / siteFooterHtml / chromeCss, which mirror worker/chrome.mjs and
// embed the real #cavalier-logo). The page's own article design lives in BODY_CSS,
// scoped under `.lx` so it can never touch the fixed header/footer — same discipline
// as scripts/build-samples.mjs (which scopes under `.smx`). Writes into content/pages/.
import { writeFile } from "node:fs/promises";
import path from "node:path";
// SINGLE SOURCE OF TRUTH: the live worker chrome (relative URLs, real #cavalier-logo,
// full mobile nav-burger + drawer + bottom mnav). This is what the production worker
// serves on every page, so our static spoke pages match the rest of the site exactly.
import { HEADER_HTML, FOOTER_HTML, CHROME_CSS } from "../worker/chrome.mjs";
import { LOGO_SYMBOL } from "../worker/logo.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const BASE = "https://www.cavalier.in";

// Article body design — scoped under `.lx` so it never collides with the chrome.
// Tokens not provided by chromeCss (--shadow) and the premium display/body fonts
// (the real site uses Playfair + DM Sans) are set here.
const BODY_CSS = `:root{--font-display:'Playfair Display',Georgia,serif;--font-body:'DM Sans',Arial,sans-serif}
body{font-family:var(--font-body)}
.lx{--red-light:#F5E8E8;--gray-900:#1A1A1A;--shadow:0 8px 32px rgba(0,0,0,.10);color:var(--gray-900);line-height:1.65}
.lx .wrap{max-width:1400px;margin:0 auto}
.lx .hero{background:linear-gradient(135deg,#0A0A0A 0%,#1A0505 50%,#2A0808 100%);padding:58px 48px;color:#fff}
.lx .hero-grid{display:grid;grid-template-columns:1fr 390px;gap:48px;align-items:start}
.lx .crumb{font-size:12px;color:rgba(255,255,255,.55);margin-bottom:16px}
.lx .crumb a{color:rgba(255,255,255,.75)}
.lx .crumb a:hover{color:#fff}
.lx .eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:11px;text-transform:uppercase;letter-spacing:1.8px;color:#ff6b6b;font-weight:800;margin-bottom:10px}
.lx .eyebrow:before{content:'';width:24px;height:2px;background:var(--red)}
.lx .cards-section .eyebrow,.lx .faq-section .eyebrow{color:var(--red)}
.lx h1{font-family:var(--font-display);font-size:48px;line-height:1.12;margin:0 0 16px;color:#fff}
.lx .hero-sub{font-size:17px;color:#D1D5DB;max-width:720px}
.lx .hero-actions{display:flex;gap:12px;margin-top:26px;flex-wrap:wrap}
.lx .hbtn{display:inline-flex;align-items:center;justify-content:center;border-radius:6px;padding:12px 22px;font-weight:800;font-size:14px}
.lx .hbtn-red{background:var(--red);color:#fff}
.lx .hbtn-red:hover{background:var(--red-dark);color:#fff}
.lx .hbtn-ghost{border:1px solid rgba(255,255,255,.32);color:#fff}
.lx .hbtn-ghost:hover{color:#fff;border-color:#fff}
.lx .hbtn-white{background:#fff;color:var(--red)}
.lx .hero-panel{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:22px}
.lx .hero-panel h2{font-family:var(--font-display);font-size:20px;margin-bottom:10px;color:#fff}
.lx .hero-panel ul{padding-left:20px;margin:0}
.lx .hero-panel li{margin:8px 0;color:#E5E7EB}
.lx .content-section{padding:56px 48px}
.lx .content-grid{display:grid;grid-template-columns:minmax(0,860px) 320px;gap:40px;align-items:start}
.lx .article h2,.lx .section-head h2,.lx .faq-wrap h2,.lx .cta-inner h2{font-family:var(--font-display);font-size:30px;line-height:1.2;color:var(--black);margin:30px 0 12px}
.lx .article h2:first-child{margin-top:0}
.lx .article h3{font-family:var(--font-display);font-size:22px;color:var(--black);margin:22px 0 8px}
.lx .article p,.lx .article li{font-size:16px;color:var(--gray-700);margin-bottom:14px}
.lx .article ol{padding-left:22px}
.lx .article ul{padding-left:22px}
.lx .article a{color:var(--red);font-weight:600}
.lx .article a:hover{text-decoration:underline}
.lx .topic-cols{columns:2;column-gap:32px}
.lx .topic-cols li{break-inside:avoid;margin-bottom:8px}
.lx .callout{background:var(--red-light);border-left:4px solid var(--red);padding:16px 18px;margin:24px 0;border-radius:4px;color:var(--gray-900)}
.lx .side{position:sticky;top:20px;border:1px solid var(--border);border-radius:10px;padding:20px;background:#fff;box-shadow:var(--shadow-sm)}
.lx .side h2{font-family:var(--font-display);font-size:20px;margin-bottom:12px}
.lx .side a{display:block;padding:10px 0;border-bottom:1px solid var(--border);font-size:14px;color:var(--gray-700)}
.lx .side a:last-child{border-bottom:none}
.lx .side a:hover{color:var(--red)}
.lx .cards-section{background:var(--gray-50);padding:56px 48px}
.lx .section-head{margin-bottom:24px}
.lx .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.lx .card{display:block;background:#fff;border:1px solid var(--border);border-radius:10px;padding:22px;min-height:170px;transition:.16s}
.lx .card:hover{border-color:var(--red);transform:translateY(-2px);box-shadow:var(--shadow)}
.lx .card h3{font-family:var(--font-display);font-size:21px;color:var(--black);margin-bottom:8px}
.lx .card p{font-size:14px;color:var(--gray-500)}
.lx .card span{display:inline-block;margin-top:14px;color:var(--red);font-weight:800;font-size:13px}
.lx .faq-section{padding:56px 48px}
.lx .faq-wrap{display:grid;grid-template-columns:320px 1fr;gap:40px}
.lx .faq-list details{border:1px solid var(--border);border-radius:8px;padding:16px 18px;margin-bottom:12px}
.lx .faq-list summary{font-weight:800;cursor:pointer}
.lx .faq-list p{margin-top:10px;color:var(--gray-700)}
.lx .cta-band{background:var(--red);color:#fff;padding:38px 48px}
.lx .cta-inner{display:flex;align-items:center;justify-content:space-between;gap:24px;max-width:1400px;margin:0 auto}
.lx .cta-inner h2{color:#fff;margin:0 0 6px}
.lx .cta-inner p{color:rgba(255,255,255,.82)}
@media(max-width:1024px){.lx .hero-grid,.lx .content-grid,.lx .faq-wrap{grid-template-columns:1fr}.lx .side{position:static}.lx .cards{grid-template-columns:repeat(2,1fr)}}
@media(max-width:768px){.lx .hero{padding:36px 16px}.lx .hero-grid{gap:24px}.lx h1{font-size:32px}.lx .hero-sub{font-size:15px}.lx .content-section,.lx .cards-section,.lx .faq-section{padding:40px 16px}.lx .cards{grid-template-columns:1fr}.lx .cta-band{padding:32px 16px}.lx .cta-inner{align-items:flex-start;flex-direction:column}}
@media(max-width:640px){.lx .topic-cols{columns:1}}`;

const SIDEBAR = (slug) => {
  const links = [
    ["/lecturette", "Lecturette in SSB (Guide)"],
    ["/lecturette-topics-for-ssb", "100+ Lecturette Topics"],
    ["/lecturette-topics-with-answers", "Topics with Answers"],
    ["/lecturette-topics-2026", "Latest Topics 2026"],
    ["/how-to-give-lecturette", "How to Give a Lecturette"],
    ["/lecturette-format-time-rules", "Format, Time &amp; Rules"],
    ["/group-discussion-ssb", "Group Discussion"],
    ["/group-testing-officers-gto", "GTO Tasks"]
  ].filter(([u]) => u !== slug);
  return `<aside class="side"><h2>More Lecturette Pages</h2>${links.map(([u, t]) => `<a href="${u}">${t}</a>`).join("")}</aside>`;
};

const breadcrumbLd = (slug, name, isHub) => {
  const items = [
    { name: "Home", item: BASE + "/" },
    { name: "SSB Interview", item: BASE + "/ssb-interview-coaching" },
    { name: "Lecturette in SSB", item: BASE + "/lecturette" }
  ];
  if (!isHub) items.push({ name, item: BASE + slug });
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.item }))
  });
};

const articleLd = (slug, headline, description) => JSON.stringify({
  "@context": "https://schema.org", "@type": "Article", headline, description, url: BASE + slug,
  publisher: { "@type": "EducationalOrganization", name: "The Cavalier", url: BASE },
  mainEntityOfPage: { "@type": "WebPage", "@id": BASE + slug }
});

const faqLd = (faqs) => JSON.stringify({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
});

function page(p) {
  const faqHtml = p.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n        ");
  const cardsHtml = p.cards.map((c) => `<a class="card" href="${c.href}"><h3>${c.h3}</h3><p>${c.p}</p><span>Explore →</span></a>`).join("\n        ");
  const crumbHtml = p.isHub
    ? `<a href="/">Home</a> / <a href="/ssb-interview-coaching">SSB Interview</a> / ${p.crumbName}`
    : `<a href="/">Home</a> / <a href="/ssb-interview-coaching">SSB Interview</a> / <a href="/lecturette">Lecturette</a> / ${p.crumbName}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.title}</title>
<meta name="description" content="${p.metaDesc}">
<link rel="canonical" href="${BASE}${p.slug}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="article">
<meta property="og:url" content="${BASE}${p.slug}">
<meta property="og:title" content="${p.ogTitle}">
<meta property="og:description" content="${p.metaDesc}">
<meta property="og:image" content="${BASE}/assets/icons/icon-512.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${p.ogTitle}">
<meta name="twitter:description" content="${p.metaDesc}">
<meta name="theme-color" content="#CC1F1F">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">${articleLd(p.slug, p.ogTitle, p.metaDesc)}</script>
<script type="application/ld+json">${breadcrumbLd(p.slug, p.crumbName, p.isHub)}</script>
<script type="application/ld+json">${faqLd(p.faqs)}</script>
<style>${CHROME_CSS}
/* ---- lecturette article body (scoped under .lx, does not touch the fixed chrome) ---- */
${BODY_CSS}</style>
</head>
<body>
${LOGO_SYMBOL}${HEADER_HTML}
<main class="lx">
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <div class="crumb">${crumbHtml}</div>
        <div class="eyebrow">${p.eyebrow}</div>
        <h1>${p.h1}</h1>
        <p class="hero-sub">${p.heroSub}</p>
        <div class="hero-actions">
          <a class="hbtn hbtn-red" href="/contact-us">Enquire Now</a>
          <a class="hbtn hbtn-ghost" href="https://wa.me/919818632779" target="_blank" rel="noopener">WhatsApp Us</a>
        </div>
      </div>
      <aside class="hero-panel">
        <h2>What This Page Covers</h2>
        <ul>${p.covers.map((c) => `<li>${c}</li>`).join("")}</ul>
      </aside>
    </div>
  </section>
  <section class="content-section">
    <div class="wrap content-grid">
      <article class="article">
${p.body}
      </article>
      ${SIDEBAR(p.slug)}
    </div>
  </section>
  <section class="cards-section">
    <div class="wrap">
      <div class="section-head">
        <div class="eyebrow">${p.cardsEyebrow}</div>
        <h2>${p.cardsHead}</h2>
      </div>
      <div class="cards">
        ${cardsHtml}
      </div>
    </div>
  </section>
  <section class="faq-section">
    <div class="wrap faq-wrap">
      <div>
        <div class="eyebrow">FAQ</div>
        <h2>Common Questions</h2>
      </div>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </div>
  </section>
  <section class="cta-band">
    <div class="cta-inner">
      <div>
        <h2>${p.ctaH2}</h2>
        <p>${p.ctaP}</p>
      </div>
      <a class="hbtn hbtn-white" href="/contact-us">Speak to Cavalier</a>
    </div>
  </section>
</main>
${FOOTER_HTML}
</body>
</html>`;
}

const CARDS_DEFAULT = [
  { href: "/lecturette-topics-for-ssb", h3: "Topic List", p: "100+ expected lecturette topics, grouped by theme." },
  { href: "/lecturette-topics-with-answers", h3: "With Answers", p: "Sample lecturettes with model content." },
  { href: "/how-to-give-lecturette", h3: "How To", p: "Structure, delivery and overcoming nerves." },
  { href: "/lecturette-format-time-rules", h3: "Format & Rules", p: "Timing, the topic card and assessment." }
];

const pages = [
  // ───────────────────────── 0. HUB — /lecturette ─────────────────────────
  {
    slug: "/lecturette",
    isHub: true,
    crumbName: "Lecturette in SSB",
    title: "Lecturette in SSB Interview — Topics, Format, Time & How to Speak | The Cavalier",
    ogTitle: "Lecturette in SSB Interview — Complete Guide",
    metaDesc: "Complete guide to the lecturette in the SSB interview — what it is, the four-topic card, time duration, the winning 3-minute structure, 100+ topics, sample answers and preparation tips.",
    eyebrow: "GTO Task",
    h1: "Lecturette in SSB",
    heroSub: "The lecturette is a short solo talk in the GTO series that tests your ability to organise thoughts and speak with composure before a group. This guide covers the format, timing, structure, topics and preparation — with deeper resources for each.",
    covers: ["What the lecturette is &amp; how it works", "Format, time &amp; the topic card", "The winning 3-minute structure", "100+ topics, samples &amp; prep plan"],
    cardsEyebrow: "Explore the Lecturette",
    cardsHead: "Lecturette Resources",
    cards: CARDS_DEFAULT,
    ctaH2: "Prepare for SSB with live guidance.",
    ctaP: "Practise psychology, interview and GTO tasks with structured feedback at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["What is the lecturette in the SSB interview?", "The lecturette is a short, prepared solo speech of about three minutes that you deliver before your group during the GTO testing. It assesses your knowledge, your ability to organise thoughts clearly, and your confidence in speaking under observation."],
      ["How long is the lecturette and how much prep time is given?", "You usually get about three minutes of preparation after choosing your topic, followed by roughly three minutes of speaking. Exact timing can vary slightly between selection boards."],
      ["How many topics are given and can I choose?", "You are shown a card of four topics arranged in increasing difficulty and you may choose any one. There is no extra credit for attempting the hardest — pick the one you can structure best."],
      ["Is the lecturette only about knowledge?", "No. Knowledge matters, but structure, balance, clarity and confidence matter just as much. A simple topic delivered with a clear opening, two points and a conclusion beats an ambitious topic delivered in a muddle."]
    ],
    body: `<h2>What Is the Lecturette in SSB?</h2>
<p>The lecturette is one of the tasks in the Group Testing Officer (GTO) series of the SSB interview. The word means "a brief lecture" — you are handed a card listing four topics, you choose one, you get a few minutes to prepare, and then you speak for about three minutes in front of your group while the GTO observes. It is one of the only SSB tasks where you alone hold the floor, which is exactly why it reveals so much about your clarity of thought and your composure under pressure.</p>
<p>Crucially, the lecturette is not a test of fancy vocabulary or rare knowledge. The assessor is watching whether you can take an ordinary topic, build a clear line of thought around it, and deliver it calmly and audibly. A candidate who speaks simply but with structure almost always scores better than one who attempts a grand topic and rambles. This page is the hub for everything lecturette — use the linked guides below to go deep on each part.</p>

<h2>How the Lecturette Works — The Topic Card</h2>
<p>You are given a card with four topics, usually rising in difficulty: an easy general topic, a common social or general-knowledge topic, a current-affairs or defence topic, and a harder abstract or technical topic. You may pick any one of them. There is no compulsion to attempt the hardest, and no extra marks for doing so — choose the topic on which you can clearly state an opening, two solid points and a conclusion within the first ten seconds of reading the card. For the full breakdown of the card, the rules and exactly how assessors mark you, read our guide to the <a href="/lecturette-format-time-rules">lecturette format, time &amp; rules</a>.</p>

<h2>Lecturette Time &amp; Format</h2>
<p>The timing is deliberately short because it tests whether you can get to the point. You typically get about three minutes of preparation after selecting your topic, and then about three minutes of speaking before the group. You are usually not allowed to carry written notes while you speak. Treat these durations as the standard — the key is to plan for roughly three minutes of well-structured speech, neither a thirty-second summary nor a ten-minute essay. The full timing and etiquette are covered in <a href="/lecturette-format-time-rules">format, time &amp; rules</a>.</p>

<h2>The Winning 3-Minute Structure</h2>
<p>Every strong lecturette follows the same simple frame. Master it once and it works for any topic:</p>
<ol>
<li><strong>Opening (15–20 seconds):</strong> Define the topic in one line and say why it matters today. A crisp opening signals clarity of thought.</li>
<li><strong>Body — point one (45 seconds):</strong> Your strongest point, supported by one concrete example, fact or recent event.</li>
<li><strong>Body — point two (45 seconds):</strong> A second angle — often the other side of the issue, a challenge, or the way forward. Showing balance is what separates an officer-like talk from a one-sided rant.</li>
<li><strong>Conclusion (20–30 seconds):</strong> Tie the two points together into a fair, forward-looking close.</li>
</ol>
<p>You only ever need two solid points — trying to cram in five is the fastest way to lose your thread and the group's attention. For a full walkthrough of delivery, body language, using your prep time and handling nerves, see <a href="/how-to-give-lecturette">how to give a lecturette</a>.</p>

<div class="callout">
  <strong>Cavalier approach:</strong> Learn the task, practise under real conditions, get feedback, and improve your natural behaviour instead of memorising fixed answers. A rehearsed, recited lecturette is obvious to an assessor within seconds.
</div>

<h2>What Topics Come in the Lecturette?</h2>
<p>Lecturette topics are drawn from a few recurring themes: defence and national security, current affairs and polity, the economy, science and technology, social issues, international relations, the environment, and abstract or personality topics. The board leans towards defence and current-affairs themes because it is selecting future officers who are expected to read and reflect on the world around them.</p>
<p>To practise, build a bank of topics across these categories. We have compiled a master list of <a href="/lecturette-topics-for-ssb">100+ lecturette topics for SSB</a>, grouped by theme, and a regularly refreshed list of the <a href="/lecturette-topics-2026">latest lecturette topics for 2026</a> built from the year's headlines. Prepare a clear two-point view on fifteen to twenty of these and you will rarely be caught off guard at the card.</p>

<h2>See It in Action — Sample Lecturettes</h2>
<p>Reading a topic is not the same as being able to speak on it. The best way to internalise the structure is to see worked examples — how to open, develop two points and conclude on real topics like Artificial Intelligence, women in the Armed Forces or Make in India. Our page of <a href="/lecturette-topics-with-answers">lecturette topics with answers</a> gives you model talks you can study for shape (not memorise), then rebuild in your own words.</p>

<h2>How to Prepare for the Lecturette</h2>
<ol>
<li><strong>Build the bank:</strong> Read a newspaper daily and note two facts plus a balanced opinion on each major topic.</li>
<li><strong>Add structure:</strong> Force every practice talk into the opening–body–conclusion frame. Record yourself and review pace and filler words.</li>
<li><strong>Add pressure:</strong> Pick four topics blind, choose one in thirty seconds, prepare in three minutes, and speak standing up.</li>
<li><strong>Polish delivery:</strong> Work on posture, eye contact, audibility and a calm, even pace — ideally with feedback from a mentor or peer group.</li>
</ol>
<p>Two weeks of this routine does more than any amount of silent reading. The detailed method is in <a href="/how-to-give-lecturette">how to give a lecturette</a>.</p>

<h2>Common Mistakes to Avoid</h2>
<ul>
<li>Choosing a topic you cannot structure, just because it sounds impressive.</li>
<li>Speaking too fast out of nervousness and finishing in ninety seconds.</li>
<li>Being completely one-sided when the topic clearly has two sides.</li>
<li>Memorising and reciting — assessors easily spot a rehearsed monologue.</li>
<li>Mumbling, looking at the floor, or ending abruptly with no conclusion.</li>
</ul>

<h2>Where the Lecturette Fits in the SSB</h2>
<p>The lecturette sits within the <a href="/group-testing-officers-gto">GTO tasks</a>, alongside the <a href="/group-discussion-ssb">group discussion</a> and outdoor tasks. The qualities it reveals — clarity, balance and confidence — are the same ones tested in the <a href="/pi-in-ssb">personal interview</a> and across the whole assessment, so improving your lecturette lifts your overall performance. At The Cavalier in Rajouri Garden, Delhi, you practise the lecturette under real SSB conditions with structured feedback from experienced assessors — the fastest way to turn a shaky talk into a confident, officer-like one.</p>`
  },

  // ───────────────────────── 1. MASTER TOPIC LIST (100+) ─────────────────────────
  {
    slug: "/lecturette-topics-for-ssb",
    crumbName: "Lecturette Topics for SSB",
    title: "100+ Lecturette Topics for SSB Interview (2026) | The Cavalier",
    ogTitle: "100+ Lecturette Topics for SSB Interview (2026)",
    metaDesc: "A master list of 100+ latest lecturette topics for the SSB interview — defence, current affairs, economy, science, social and abstract topics — with category-wise grouping and a proven 3-minute speaking structure.",
    eyebrow: "Lecturette Resource",
    h1: "100+ Lecturette Topics for SSB Interview",
    heroSub: "A regularly updated master list of the latest SSB lecturette topics — grouped by defence, current affairs, economy, science, social and abstract themes — plus the exact 3-minute structure assessors look for.",
    covers: ["100+ topics, grouped by theme", "How the topic card works", "3-minute speaking structure", "Preparation plan &amp; mistakes to avoid"],
    cardsEyebrow: "Keep Practising",
    cardsHead: "More Lecturette Resources",
    cards: CARDS_DEFAULT.filter((c) => c.href !== "/lecturette-topics-for-ssb"),
    ctaH2: "Practise the lecturette under real SSB conditions.",
    ctaP: "Get structured feedback on topic selection, structure and delivery at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["How many lecturette topics are given in the SSB interview?", "You are usually shown a card with four topics of increasing difficulty and you choose any one. The first topic is the easiest and the fourth is the most abstract or technical."],
      ["How much time do you get for a lecturette?", "You get about three minutes of preparation time after picking your topic, followed by roughly three minutes of speaking before the group, though timing can vary slightly by assessor."],
      ["What are the best lecturette topics to choose in SSB?", "Choose a topic you can speak on with structure and balance — usually a current-affairs, defence or social topic where you know two or three concrete points and a fair conclusion. Avoid a topic just because it sounds impressive."],
      ["Do I need to be an expert on the lecturette topic?", "No. The lecturette assesses your ability to organise thoughts and speak with clarity and confidence, not your depth of expertise. A simple, well-structured talk beats a scattered expert monologue."]
    ],
    body: `<h2>Lecturette Topics for SSB — The Complete List</h2>
<p>The lecturette is one of the most visible tasks in the GTO series of the SSB interview. You are handed a card with four topics, you pick one, you get roughly three minutes to organise your thoughts, and then you speak for about three minutes in front of the group. It is not a test of fancy vocabulary or rare knowledge — it is a test of whether you can take an ordinary topic, build a clear line of thought around it, and deliver it with composure while others watch.</p>
<p>This page brings together more than a hundred of the most commonly repeated and most expected lecturette topics, organised into the themes that the cards actually draw from. Use it as a practice bank: pick three topics at random each day, give yourself three minutes of prep, and speak aloud. Over a few weeks this single habit does more for your lecturette than any amount of reading. For the wider context of how this task fits the assessment, start with our <a href="/lecturette">Lecturette in SSB</a> guide.</p>

<h2>Defence &amp; National Security Topics</h2>
<p>These are the most expected topics because the board is selecting future officers. You should be comfortable with at least two clear points and a balanced conclusion on each.</p>
<ul class="topic-cols">
  <li>Role of women in the Armed Forces</li>
  <li>Theaterisation and integrated commands</li>
  <li>Agnipath scheme and the Agniveer model</li>
  <li>Indigenisation of defence under Make in India</li>
  <li>Cyber warfare and national security</li>
  <li>Drones and unmanned warfare</li>
  <li>India's nuclear doctrine and No First Use</li>
  <li>Cross-border terrorism</li>
  <li>Importance of border infrastructure</li>
  <li>Internal security challenges in India</li>
  <li>Role of paramilitary forces</li>
  <li>Defence budget — is it enough?</li>
  <li>Self-reliance in defence manufacturing</li>
  <li>Hybrid warfare and grey-zone conflict</li>
  <li>Space as the new military frontier</li>
</ul>

<h2>Current Affairs &amp; Polity Topics</h2>
<p>The board expects an officer-aspirant to read the newspaper. These topics reward you for staying updated with India's major developments.</p>
<ul class="topic-cols">
  <li>India's G20 presidency and its legacy</li>
  <li>One Nation One Election</li>
  <li>Uniform Civil Code</li>
  <li>New Criminal Laws (Bharatiya Nyaya Sanhita)</li>
  <li>Electoral reforms in India</li>
  <li>Federalism and Centre-State relations</li>
  <li>Right to Information</li>
  <li>Reservation policy in India</li>
  <li>Population — asset or liability?</li>
  <li>Demographic dividend</li>
  <li>Good governance and e-governance</li>
  <li>Role of the Election Commission</li>
  <li>Freedom of the press</li>
  <li>Judicial reforms and pendency of cases</li>
  <li>Coalition politics in India</li>
</ul>

<h2>Economy &amp; Development Topics</h2>
<ul class="topic-cols">
  <li>India as a 5 trillion dollar economy</li>
  <li>Make in India</li>
  <li>Atmanirbhar Bharat (self-reliant India)</li>
  <li>Start-up India and the unicorn boom</li>
  <li>GST and tax reform</li>
  <li>Digital payments and UPI revolution</li>
  <li>Privatisation and disinvestment</li>
  <li>Unemployment and the skilling challenge</li>
  <li>Agriculture and farmer welfare</li>
  <li>Inflation and the common citizen</li>
  <li>Foreign Direct Investment in India</li>
  <li>Gig economy and the future of work</li>
  <li>Rural-urban divide</li>
  <li>Public sector banks and NPAs</li>
  <li>Infrastructure as a growth engine</li>
</ul>

<h2>Science, Technology &amp; Space Topics</h2>
<ul class="topic-cols">
  <li>Artificial Intelligence — boon or bane</li>
  <li>ISRO and India's space programme</li>
  <li>Chandrayaan and Gaganyaan missions</li>
  <li>5G and the digital future</li>
  <li>Cyber security in everyday life</li>
  <li>Electric vehicles in India</li>
  <li>Renewable and solar energy</li>
  <li>Semiconductor mission</li>
  <li>Genetic engineering and ethics</li>
  <li>Quantum computing</li>
  <li>Social media — impact on society</li>
  <li>Data privacy and Digital India</li>
  <li>Robotics and automation of jobs</li>
  <li>Space tourism</li>
  <li>Misinformation and deepfakes</li>
</ul>

<h2>Social Issues Topics</h2>
<ul class="topic-cols">
  <li>Women empowerment in India</li>
  <li>Beti Bachao Beti Padhao</li>
  <li>Education system — needs and reforms</li>
  <li>New Education Policy 2020</li>
  <li>Online education vs classroom learning</li>
  <li>Mental health awareness</li>
  <li>Drug abuse among youth</li>
  <li>Brain drain</li>
  <li>Corruption in society</li>
  <li>Role of youth in nation building</li>
  <li>Discipline in life</li>
  <li>Caste system in modern India</li>
  <li>Sports culture in India</li>
  <li>Importance of physical fitness</li>
  <li>Joint family vs nuclear family</li>
</ul>

<h2>International Relations &amp; Geopolitics Topics</h2>
<ul class="topic-cols">
  <li>India-China relations</li>
  <li>India-US strategic partnership</li>
  <li>India-Russia relations</li>
  <li>BRICS and its expansion</li>
  <li>QUAD and the Indo-Pacific</li>
  <li>SCO (Shanghai Cooperation Organisation)</li>
  <li>India's Neighbourhood First policy</li>
  <li>Strategic importance of the Indian Ocean</li>
  <li>Russia-Ukraine war and its impact on India</li>
  <li>India and the United Nations Security Council</li>
  <li>Globalisation — pros and cons</li>
  <li>India's soft power and diaspora</li>
  <li>Energy security and oil diplomacy</li>
  <li>Refugee crisis</li>
  <li>India-Middle East relations</li>
</ul>

<h2>Environment Topics</h2>
<ul class="topic-cols">
  <li>Climate change and India</li>
  <li>Global warming</li>
  <li>Net zero by 2070</li>
  <li>Water scarcity and conservation</li>
  <li>Plastic pollution</li>
  <li>Sustainable development</li>
  <li>Air pollution in Indian cities</li>
  <li>Deforestation</li>
  <li>Disaster management</li>
  <li>Wildlife conservation</li>
</ul>

<h2>Abstract &amp; Personality Topics</h2>
<p>The fourth topic on the card is often abstract. There is no "wrong" content here — the assessor wants to see how you give shape to an open-ended idea.</p>
<ul class="topic-cols">
  <li>Honesty is the best policy</li>
  <li>Failure is the stepping stone to success</li>
  <li>Where there is a will there is a way</li>
  <li>Leadership is born or made</li>
  <li>Time and tide wait for none</li>
  <li>Knowledge is power</li>
  <li>Unity in diversity</li>
  <li>Change is the only constant</li>
  <li>Attitude matters more than ability</li>
  <li>Courage is not the absence of fear</li>
</ul>

<div class="callout">
  <strong>Cavalier tip:</strong> Do not pick a topic because it sounds impressive. Pick the one where you can confidently say "introduction, two solid points, balanced conclusion" within the first ten seconds of seeing it. A simple topic delivered with structure always beats a grand topic delivered in a muddle.
</div>

<h2>How to Speak on Any Lecturette Topic — The 3-Minute Structure</h2>
<p>The single biggest reason candidates stumble is that they treat the lecturette as a memory test instead of a structure test. Use this repeatable frame for every topic on this page:</p>
<ol>
  <li><strong>Opening (15–20 seconds):</strong> Define the topic in one line and state why it matters today. A crisp opening signals clarity of thought.</li>
  <li><strong>Body — point one (45 seconds):</strong> Your strongest point, supported by one concrete example, fact or recent event.</li>
  <li><strong>Body — point two (45 seconds):</strong> A second angle — often the opposite side, a challenge, or the way forward. Showing balance is what separates an officer-like talk from a one-sided rant.</li>
  <li><strong>Conclusion (20–30 seconds):</strong> Tie the two points together into a fair, forward-looking close. Avoid ending abruptly or trailing off.</li>
</ol>
<p>Notice that you only ever need two solid points. Trying to cram five points into three minutes is the fastest way to lose the group's attention and your own thread.</p>

<h2>A 4-Week Lecturette Preparation Plan</h2>
<p>Reading topics is not the same as being able to speak on them. Convert this list into spoken practice:</p>
<ol>
  <li><strong>Week 1 — Build the bank:</strong> Read a newspaper daily and note two facts per major topic above. Speak on one topic a day, even if roughly.</li>
  <li><strong>Week 2 — Add structure:</strong> Force every talk into the opening-body-conclusion frame. Record yourself on your phone and review pace and filler words.</li>
  <li><strong>Week 3 — Add pressure:</strong> Pick four topics blind, choose one in thirty seconds, prepare in three minutes, and speak standing up.</li>
  <li><strong>Week 4 — Polish delivery:</strong> Work on eye contact, posture, audibility and a calm, even pace. Get feedback from a mentor or peer group.</li>
</ol>

<h2>Common Mistakes to Avoid</h2>
<ul>
  <li>Choosing a topic you cannot structure, just because it sounds advanced.</li>
  <li>Speaking too fast out of nervousness — pace shows composure.</li>
  <li>Being completely one-sided when the topic clearly has two sides.</li>
  <li>Memorising and reciting — assessors easily spot a rehearsed monologue.</li>
  <li>Running out of content at ninety seconds because you never planned a conclusion.</li>
</ul>
<p>For sample talks with model content on the most expected themes, see our <a href="/lecturette-topics-with-answers">lecturette topics with answers</a>, and for the rules, timing and format read <a href="/lecturette-format-time-rules">lecturette format, time &amp; rules</a>. To understand where this task sits within the full assessment, visit the <a href="/group-testing-officers-gto">GTO tasks</a> overview.</p>`
  },

  // ───────────────────────── 2. TOPICS WITH ANSWERS ─────────────────────────
  {
    slug: "/lecturette-topics-with-answers",
    crumbName: "Topics with Answers",
    title: "Lecturette Topics with Answers for SSB Interview | The Cavalier",
    ogTitle: "Lecturette Topics with Answers for SSB Interview",
    metaDesc: "Sample SSB lecturette topics with model answers — see how to open, build two points and conclude on AI, women in the Armed Forces, Make in India and more in a 3-minute talk.",
    eyebrow: "Lecturette Resource",
    h1: "Lecturette Topics with Answers",
    heroSub: "See exactly how a strong three-minute lecturette is built. Each sample below follows the opening–body–conclusion frame so you can model your own talk, not memorise it.",
    covers: ["Worked sample lecturettes", "Opening–body–conclusion frame", "Most expected themes", "How to use samples correctly"],
    cardsEyebrow: "Keep Practising",
    cardsHead: "More Lecturette Resources",
    cards: CARDS_DEFAULT.filter((c) => c.href !== "/lecturette-topics-with-answers"),
    ctaH2: "Get your lecturette assessed by ex-assessors.",
    ctaP: "Practise with structured feedback on content, structure and delivery at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["Should I memorise lecturette answers?", "No. Memorised answers sound rehearsed and assessors spot them instantly. Use sample answers only to learn the structure and the kind of points that work, then build your own talk in your own words."],
      ["How long should a lecturette answer be?", "About three minutes of speaking. That is roughly an opening line, two developed points of 45 seconds each, and a short conclusion — not a long essay."],
      ["How many points should a lecturette cover?", "Two solid, well-supported points are enough. Trying to cover four or five points in three minutes makes the talk shallow and hard to follow."],
      ["Where can I find more topics to practise?", "See our master list of 100+ lecturette topics for SSB and the latest 2026 topics page, both linked on this page."]
    ],
    body: `<h2>Lecturette Topics with Model Answers</h2>
<p>The best way to improve your lecturette is to see how a clear three-minute talk is actually built — and then practise building your own. The samples below are deliberately simple. Each one opens by defining the topic, develops exactly two points with a concrete example, and closes with a balanced, forward-looking conclusion. This is the same frame you should apply to every topic in our <a href="/lecturette-topics-for-ssb">master list of 100+ lecturette topics</a>.</p>
<p>A word of warning before you start: do not memorise these. Assessors at the SSB have heard thousands of lecturettes and a recited answer is obvious within seconds. Read the samples to understand the <em>shape</em> of a good talk, then speak in your own words with your own examples.</p>

<h2>Sample 1 — Artificial Intelligence: Boon or Bane</h2>
<p><strong>Opening:</strong> "Artificial Intelligence is the ability of machines to perform tasks that once needed human intelligence. Today it touches everything from our phones to the battlefield, which is why it is one of the most debated topics of our time."</p>
<p><strong>Point one — the boon:</strong> AI is improving lives and national capability. In healthcare it helps detect diseases earlier; in defence it powers surveillance drones and threat analysis. For a country like India, AI can multiply the strength of a limited workforce.</p>
<p><strong>Point two — the concern:</strong> The same technology raises real worries — job displacement in routine work, misuse through deepfakes, and over-dependence on systems we do not fully control. Technology without responsibility can do harm.</p>
<p><strong>Conclusion:</strong> "AI is neither purely a boon nor a bane — it is a powerful tool. With the right regulation, ethics and skilling, India can harness it for growth and security while guarding against its risks." Artificial Intelligence is one of the most frequently repeated topics on the card, so prepare it well — it appears in our <a href="/lecturette-topics-for-ssb">master list of topics</a> too.</p>

<h2>Sample 2 — Role of Women in the Armed Forces</h2>
<p><strong>Opening:</strong> "Women have moved from support roles to the front line of India's Armed Forces, and this change reflects a more capable and inclusive military."</p>
<p><strong>Point one:</strong> Women now serve as fighter pilots, command units and have gained permanent commission — proof that merit, not gender, decides capability. This widens the talent pool the forces can draw from.</p>
<p><strong>Point two:</strong> Challenges remain in infrastructure and mindset, and these must be addressed practically rather than used as reasons to limit opportunity.</p>
<p><strong>Conclusion:</strong> "A force that judges its people on competence alone is a stronger force. The continued inclusion of women makes our military more representative of the nation it defends."</p>

<h2>Sample 3 — Make in India / Atmanirbhar Bharat in Defence</h2>
<p><strong>Opening:</strong> "Make in India aims to turn the country from an importer into a manufacturer, and nowhere is this more important than in defence."</p>
<p><strong>Point one:</strong> Self-reliance in weapons and equipment reduces dependence on foreign suppliers, saves foreign exchange, and ensures supply during a conflict when imports may be blocked.</p>
<p><strong>Point two:</strong> It also builds domestic jobs, technology and exports — India is now exporting defence equipment, which was unthinkable two decades ago.</p>
<p><strong>Conclusion:</strong> "Self-reliance in defence is not just an economic goal but a strategic necessity. Make in India is steadily making our security our own responsibility."</p>

<h2>Sample 4 — An Abstract Topic: Failure is the Stepping Stone to Success</h2>
<p><strong>Opening:</strong> "Every successful person has a history of failures behind them, which is why we say failure is the stepping stone to success."</p>
<p><strong>Point one:</strong> Failure teaches lessons that success cannot — it shows us what does not work and builds resilience. A candidate who clears the SSB on the second or third attempt often does so because earlier failures sharpened them.</p>
<p><strong>Point two:</strong> But failure only helps if we learn from it. Repeating the same mistake is not a stepping stone; honest self-review is what turns failure into progress.</p>
<p><strong>Conclusion:</strong> "Failure is not the opposite of success but a part of it. What matters is the courage to get up, learn, and try again."</p>

<div class="callout"><strong>How to use these samples:</strong> Pick one topic, read the sample once, close this page, and deliver your own three-minute talk aloud on the same topic using only the frame — opening, two points, conclusion. Record it and compare. Within a week the structure becomes automatic.</div>

<h2>Build Your Own Answer — The Universal Frame</h2>
<ol>
<li><strong>Opening (15–20s):</strong> Define the topic in one line and say why it matters now.</li>
<li><strong>Point one (45s):</strong> Your strongest argument plus one concrete example.</li>
<li><strong>Point two (45s):</strong> A second angle — usually the other side or the way forward.</li>
<li><strong>Conclusion (20–30s):</strong> A fair, forward-looking close that ties the points together.</li>
</ol>
<p>Apply this to any topic and you will never run out of things to say. To go deeper on delivery, read <a href="/how-to-give-lecturette">how to give a lecturette</a>, and to understand timing and the topic card, see <a href="/lecturette-format-time-rules">lecturette format, time &amp; rules</a>. For fresh themes, check the <a href="/lecturette-topics-2026">latest lecturette topics for 2026</a>.</p>`
  },

  // ───────────────────────── 3. LATEST TOPICS 2026 ─────────────────────────
  {
    slug: "/lecturette-topics-2026",
    crumbName: "Latest Topics 2026",
    title: "Latest Lecturette Topics 2026 for SSB Interview | The Cavalier",
    ogTitle: "Latest Lecturette Topics 2026 for SSB Interview",
    metaDesc: "The most expected lecturette topics for the SSB interview in 2026 — current defence, geopolitics, economy and technology themes from the year's headlines, with how to prepare each.",
    eyebrow: "Updated for 2026",
    h1: "Latest Lecturette Topics 2026",
    heroSub: "The lecturette card is drawn from the year's headlines. These are the freshest, most expected topics for SSB interviews in 2026 — built from current defence, geopolitics, economy and technology developments.",
    covers: ["Freshest 2026 topics", "Why each is in the news", "Defence &amp; geopolitics focus", "How to prepare quickly"],
    cardsEyebrow: "Go Deeper",
    cardsHead: "More Lecturette Resources",
    cards: CARDS_DEFAULT.filter((c) => c.href !== "/lecturette-topics-2026"),
    ctaH2: "Stay current with guided SSB preparation.",
    ctaP: "Practise the latest topics with daily current-affairs briefings and feedback at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["What are the latest lecturette topics for 2026?", "The most expected 2026 topics centre on defence indigenisation, AI in warfare, India's evolving geopolitics (BRICS, QUAD, Indo-Pacific), the economy, and major technology and space developments. The full list is on this page."],
      ["How often do lecturette topics change?", "The core themes stay stable, but specific topics refresh with the news. Anything that dominated headlines in the last six to twelve months is fair game, so keep reading a daily newspaper."],
      ["Are old lecturette topics still asked?", "Yes. Evergreen topics like discipline, leadership and women in the Armed Forces still appear alongside current-affairs topics, so prepare both."],
      ["How do I prepare current-affairs lecturette topics fast?", "Note two facts and one balanced opinion per topic, and practise speaking on it for three minutes. Our daily current-affairs resource helps you stay updated efficiently."]
    ],
    body: `<h2>Latest Lecturette Topics for SSB Interview in 2026</h2>
<p>Unlike a fixed syllabus, the lecturette card changes with the world. The assessors deliberately include topics from the year's headlines to see whether an officer-aspirant reads, reflects and forms balanced views. The list below is built from the developments shaping 2026 — use it alongside our evergreen <a href="/lecturette-topics-for-ssb">master list of 100+ topics</a> so you are ready for both current and timeless themes.</p>
<p>For each topic, do not just memorise facts. Know <em>why it is in the news</em>, two clear points, and a fair conclusion. That is exactly what wins a lecturette.</p>

<h2>Defence &amp; Security — Most Expected in 2026</h2>
<ul class="topic-cols">
<li>Theaterisation and integrated theatre commands</li>
<li>Agnipath / Agniveer — review and impact</li>
<li>AI and autonomous systems in warfare</li>
<li>Drone warfare and counter-drone technology</li>
<li>Indigenisation of defence — Make in India progress</li>
<li>India's defence exports milestone</li>
<li>Cyber security as a national defence priority</li>
<li>Space and satellite power in modern conflict</li>
<li>Lessons from recent global conflicts for India</li>
<li>Border infrastructure along the LAC</li>
</ul>

<h2>Geopolitics &amp; International Relations</h2>
<ul class="topic-cols">
<li>BRICS expansion and a multipolar world</li>
<li>QUAD and the Indo-Pacific strategy</li>
<li>India-China relations and the LAC</li>
<li>India's growing role in global forums</li>
<li>Russia-Ukraine war — impact on India</li>
<li>India and West Asia / Middle East ties</li>
<li>Strategic importance of the Indian Ocean</li>
<li>India's energy security and diplomacy</li>
<li>Reform of the UN Security Council</li>
<li>India's neighbourhood and connectivity projects</li>
</ul>

<h2>Economy &amp; Technology</h2>
<ul class="topic-cols">
<li>India towards a 5 trillion dollar economy</li>
<li>Semiconductor and chip manufacturing mission</li>
<li>Artificial Intelligence — opportunity and risk</li>
<li>Digital India and UPI's global expansion</li>
<li>Electric vehicles and green mobility</li>
<li>Renewable energy and net zero by 2070</li>
<li>Start-up ecosystem and the gig economy</li>
<li>Data privacy and the digital economy</li>
<li>Space economy and private space companies</li>
<li>Skilling India's youth for new jobs</li>
</ul>

<h2>Society &amp; Environment</h2>
<ul class="topic-cols">
<li>Women in combat and leadership roles</li>
<li>New Education Policy in action</li>
<li>Mental health and the youth</li>
<li>Climate change and extreme weather in India</li>
<li>Water security and conservation</li>
<li>Misinformation, deepfakes and social media</li>
<li>Sports culture and India at global games</li>
<li>Urbanisation and sustainable cities</li>
</ul>

<div class="callout"><strong>Cavalier tip:</strong> In 2026, defence-and-technology crossover topics (AI in warfare, drones, space, cyber) are especially likely. If you can speak confidently on two or three of these, you will rarely be caught off guard at the card.</div>

<h2>How to Prepare 2026 Topics Quickly</h2>
<ol>
<li><strong>Read daily:</strong> One good newspaper or current-affairs brief. Note two facts per major story.</li>
<li><strong>Form a view:</strong> For each topic, decide your two points and a balanced conclusion in writing.</li>
<li><strong>Speak it:</strong> Practise a three-minute talk aloud using the opening–body–conclusion frame.</li>
<li><strong>Refresh weekly:</strong> News changes; revisit your notes every week so your examples stay current.</li>
</ol>
<p>Want the model structure with worked examples? See <a href="/lecturette-topics-with-answers">lecturette topics with answers</a>, learn delivery in <a href="/how-to-give-lecturette">how to give a lecturette</a>, and check the <a href="/lecturette-format-time-rules">format, time &amp; rules</a> so the mechanics never surprise you. You can also follow our <a href="/ssb-current-affairs">SSB current affairs</a> to stay updated through the year.</p>

<h2>Evergreen Topics That Still Appear in 2026</h2>
<p>While current affairs dominate the cards, the SSB also keeps a stock of timeless topics that never go out of date. Do not neglect these — they appear just as often as the latest headlines, and because they are open-ended, candidates who only crammed the news often fumble them. Prepare a clear two-point view on each of the following so you are never caught short at the card.</p>
<ul class="topic-cols">
<li>Discipline in life</li>
<li>Leadership — born or made</li>
<li>Honesty is the best policy</li>
<li>Role of youth in nation building</li>
<li>Importance of physical fitness</li>
<li>Failure is the stepping stone to success</li>
<li>Unity in diversity</li>
<li>Knowledge is power</li>
</ul>

<h2>Why Current-Affairs Topics Are Weighted in 2026</h2>
<p>The Armed Forces want officers who are aware of the world they will serve in. A candidate who can speak intelligently about theaterisation, BRICS or AI in warfare signals that they read, reflect and care about national affairs — exactly the disposition expected of an officer. That is why current-affairs topics carry such weight on the card. The good news is that you do not need to be an analyst: two informed points and a balanced conclusion on any major story of the year is enough to deliver a confident, officer-like lecturette.</p>

<h2>Putting It Together for 2026</h2>
<p>Aim to be ready with a structured three-minute talk on at least fifteen to twenty topics across these categories before your SSB. Mix five defence topics, five geopolitics or economy topics, and a handful of evergreen and social topics. With that bank prepared and rehearsed aloud, whatever appears on the four-topic card, at least one will be squarely in your comfort zone — and that is all you need.</p>`
  },

  // ───────────────────────── 4. HOW TO GIVE A LECTURETTE ─────────────────────────
  {
    slug: "/how-to-give-lecturette",
    crumbName: "How to Give a Lecturette",
    title: "How to Give a Lecturette in SSB — Structure, Tips & Delivery | The Cavalier",
    ogTitle: "How to Give a Lecturette in SSB Interview",
    metaDesc: "A step-by-step guide to delivering a confident SSB lecturette — how to use prep time, the 3-minute structure, body language, handling nerves and the mistakes that cost marks.",
    eyebrow: "How-To Guide",
    h1: "How to Give a Lecturette in SSB",
    heroSub: "The lecturette rewards clear thinking and calm delivery, not big words. This step-by-step guide shows you how to use your prep time, structure the talk, and speak with confidence in front of the group.",
    covers: ["Using the prep time", "The 3-minute structure", "Body language &amp; voice", "Handling nervousness"],
    cardsEyebrow: "Keep Going",
    cardsHead: "More Lecturette Resources",
    cards: CARDS_DEFAULT.filter((c) => c.href !== "/how-to-give-lecturette"),
    ctaH2: "Practise your delivery with expert feedback.",
    ctaP: "Get coached on structure, voice and confidence under real SSB conditions at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["How do I start a lecturette?", "Open by defining the topic in one simple line and stating why it matters today. A calm, clear opening sets the tone and buys you a moment to settle your nerves."],
      ["How do I not run out of words in a lecturette?", "Plan two points before you speak, each with one example, plus a conclusion. With a structure in place you always know what comes next and never freeze."],
      ["How can I control nervousness during the lecturette?", "Breathe slowly before you begin, speak a little slower than feels natural, and focus on your structure rather than the audience. Practising aloud beforehand is the single biggest confidence builder."],
      ["Does body language matter in the lecturette?", "Yes. Stand straight, make easy eye contact across the group, avoid fidgeting, and let your voice stay audible and even. Composure is part of what is being assessed."]
    ],
    body: `<h2>How to Give a Lecturette in the SSB Interview</h2>
<p>The lecturette is a short solo talk in the GTO series: you pick one topic from a card of four, get a few minutes to prepare, and then speak for about three minutes in front of the group. Many candidates over-think it. The truth is simple — the assessor is not testing how much you know, but whether you can organise a thought and deliver it calmly. This guide breaks the task into steps you can actually practise. For the wider context, start with our <a href="/lecturette">Lecturette in SSB</a> guide.</p>

<h2>Step 1 — Choosing the Right Topic</h2>
<p>You will see four topics, usually rising in difficulty. Do not pick the hardest one to look impressive. Within the first ten seconds, ask yourself: "On which of these can I clearly state an opening, two points and a conclusion?" Choose that one. A simple topic delivered with structure always beats an ambitious topic delivered in a muddle. Browse our <a href="/lecturette-topics-for-ssb">100+ topics list</a> to see the kinds of topics that appear.</p>

<h2>Step 2 — Using Your Preparation Time Well</h2>
<p>You get roughly three minutes to prepare. Do not try to write full sentences. Instead, jot a tiny skeleton:</p>
<ol>
<li>One line that defines the topic.</li>
<li>Point one + one example.</li>
<li>Point two + one example.</li>
<li>A one-line conclusion.</li>
</ol>
<p>That is it. Four anchors are enough to carry a three-minute talk. Trying to script every word is the fastest way to freeze when you stand up.</p>

<h2>Step 3 — The 3-Minute Structure</h2>
<p>Every strong lecturette follows the same frame:</p>
<ol>
<li><strong>Opening (15–20s):</strong> Define the topic and say why it matters now. This signals clarity.</li>
<li><strong>Body — point one (45s):</strong> Your strongest point with a concrete example or fact.</li>
<li><strong>Body — point two (45s):</strong> A second angle — often the other side or the way forward. Balance is officer-like.</li>
<li><strong>Conclusion (20–30s):</strong> Tie it together with a fair, forward-looking close. Never trail off.</li>
</ol>
<p>See this frame applied to real topics in our <a href="/lecturette-topics-with-answers">lecturette topics with answers</a>.</p>

<h2>Step 4 — Voice and Body Language</h2>
<ul>
<li><strong>Posture:</strong> Stand straight and steady; avoid swaying or shifting weight.</li>
<li><strong>Eye contact:</strong> Look across the whole group, not at the floor or one person.</li>
<li><strong>Pace:</strong> Speak slightly slower than feels natural. A measured pace reads as confidence.</li>
<li><strong>Voice:</strong> Stay audible and even. Pause briefly between points instead of filling gaps with "umm".</li>
<li><strong>Hands:</strong> Let them rest naturally or use small, purposeful gestures — no fidgeting.</li>
</ul>

<div class="callout"><strong>Cavalier tip:</strong> Composure is contagious. If you begin calmly and end calmly — even if the middle wobbles — the overall impression is of a steady, confident speaker. Assessors remember how you carried yourself as much as what you said.</div>

<h2>Step 5 — Handling Nervousness</h2>
<p>Nerves are normal; the goal is to manage them, not eliminate them. Take one slow breath before your opening line. Anchor yourself to your four-point skeleton so you always know what comes next. And remember that the group is not judging you the way you fear — they are mostly relieved it is your turn and not theirs. The more you practise aloud beforehand, the smaller the nerves on the day.</p>

<h2>Common Mistakes That Cost Marks</h2>
<ul>
<li>Picking a topic you cannot structure.</li>
<li>Speaking too fast and finishing in ninety seconds.</li>
<li>Being completely one-sided on a two-sided topic.</li>
<li>Memorising and reciting — it always sounds rehearsed.</li>
<li>Mumbling or looking at the floor.</li>
<li>Ending abruptly with no conclusion.</li>
</ul>

<h2>What to Do if You Go Blank</h2>
<p>It happens to almost everyone at some point: you start strongly and then your mind empties. The recovery is simple if you have a structure. Pause, take a breath, and fall back on your skeleton — if you have finished point one, move to point two; if you have done both, go straight to your conclusion. A short, composed silence followed by a clear next sentence reads far better than panicked rambling. This is the hidden value of the opening–body–conclusion frame: it gives you a map to return to whenever you lose your way, so you never truly freeze.</p>

<h2>A Simple Practice Routine</h2>
<p>Pick three random topics a day from our <a href="/lecturette-topics-2026">2026 topics list</a>. Give yourself three minutes to prepare and three to speak, standing up, recording on your phone. Review pace, filler words and eye contact. Two weeks of this does more than any amount of silent reading. To understand the timing, the card and the assessment, also read <a href="/lecturette-format-time-rules">lecturette format, time &amp; rules</a>.</p>

<h2>How the Lecturette Connects to the Rest of the SSB</h2>
<p>The qualities the lecturette reveals — clarity, confidence and balanced thinking — are the same ones tested in the <a href="/group-discussion-ssb">group discussion</a>, the <a href="/pi-in-ssb">personal interview</a> and the wider <a href="/group-testing-officers-gto">GTO tasks</a>. Improving your lecturette therefore lifts your whole performance: a candidate who can organise a thought in three minutes under observation is usually the same candidate who communicates well across every stage of the selection. Treat lecturette practice as communication practice for the entire SSB, not an isolated drill.</p>`
  },

  // ───────────────────────── 5. FORMAT, TIME & RULES ─────────────────────────
  {
    slug: "/lecturette-format-time-rules",
    crumbName: "Format, Time & Rules",
    title: "Lecturette Format, Time Duration & Rules in SSB | The Cavalier",
    ogTitle: "Lecturette Format, Time Duration & Rules in SSB",
    metaDesc: "Everything about the SSB lecturette format — meaning, the four-topic card, preparation time, speaking duration, do's and don'ts, and how assessors evaluate your talk.",
    eyebrow: "Format & Rules",
    h1: "Lecturette Format, Time & Rules",
    heroSub: "Know exactly how the lecturette works before you face it — what the topic card looks like, how much time you get, the rules to follow, and what the assessor is actually marking.",
    covers: ["Meaning of lecturette", "The four-topic card", "Prep &amp; speaking time", "Do's, don'ts &amp; assessment"],
    cardsEyebrow: "Go Deeper",
    cardsHead: "More Lecturette Resources",
    cards: CARDS_DEFAULT.filter((c) => c.href !== "/lecturette-format-time-rules"),
    ctaH2: "Master every SSB task with expert guidance.",
    ctaP: "Prepare the full GTO series, psychology and interview with structured feedback at The Cavalier, Rajouri Garden, Delhi.",
    faqs: [
      ["What is the meaning of lecturette in SSB?", "A lecturette is a short, prepared solo speech of about three minutes that you deliver before the group during the GTO testing. It assesses your knowledge, your ability to organise thoughts, and your confidence in speaking."],
      ["How much time is given for the lecturette?", "You typically get about three minutes of preparation after choosing your topic, followed by roughly three minutes of speaking. Exact timing can vary slightly between boards and assessors."],
      ["How many topics are on the lecturette card?", "Usually four topics arranged in increasing order of difficulty. You may choose any one of them — there is no compulsion to attempt the hardest."],
      ["What does the assessor look for in a lecturette?", "Clarity of thought and structure, relevant content, balanced views, confidence and composure, and clear delivery — not vocabulary or expertise."]
    ],
    body: `<h2>What Is the Lecturette? — Meaning</h2>
<p>The lecturette is a short, individual speech you deliver during the Group Testing Officer (GTO) phase of the SSB interview. The word itself means "a brief lecture". You are given a card of topics, you choose one, you prepare briefly, and you speak for about three minutes in front of your group while the GTO observes. It is one of the few SSB tasks where you hold the floor alone, which is exactly why it reveals so much about your clarity and composure. For the complete overview, see our <a href="/lecturette">Lecturette in SSB</a> guide and the wider <a href="/group-testing-officers-gto">GTO tasks</a> series.</p>

<h2>The Topic Card — How Topic Selection Works</h2>
<p>You are handed a card listing four topics, usually arranged in increasing order of difficulty:</p>
<ul>
<li><strong>Topic 1</strong> — the easiest, often a general or everyday subject.</li>
<li><strong>Topic 2</strong> — a common social or general-knowledge subject.</li>
<li><strong>Topic 3</strong> — a current-affairs or defence subject.</li>
<li><strong>Topic 4</strong> — the hardest, often abstract or technical.</li>
</ul>
<p>You may choose any one. There is no extra credit for picking the hardest topic — what is marked is how well you speak, not how difficult your choice was. Pick the topic you can structure most clearly. Our <a href="/lecturette-topics-for-ssb">100+ topics list</a> shows the kinds of subjects that appear on these cards.</p>

<h2>Lecturette Time Duration</h2>
<p>The timing is short and that is deliberate — it tests whether you can get to the point.</p>
<ol>
<li><strong>Preparation time:</strong> roughly <strong>3 minutes</strong> after you select your topic, to organise your thoughts. You are usually not allowed to write notes to carry while speaking.</li>
<li><strong>Speaking time:</strong> roughly <strong>3 minutes</strong> of delivery before the group.</li>
</ol>
<p>Exact durations can vary slightly between selection boards and assessors, so treat these as the standard rather than a fixed rule. The key takeaway: plan for about three minutes of well-structured speech — not a thirty-second summary and not a ten-minute essay.</p>

<div class="callout"><strong>Cavalier tip:</strong> Practise with a real timer. Most candidates either rush and finish in ninety seconds or ramble past three minutes. Hitting the three-minute mark comfortably is a skill you build only by rehearsing aloud against a clock.</div>

<h2>Rules and Etiquette</h2>
<ul>
<li>Choose your topic quickly and commit — do not waste prep time second-guessing.</li>
<li>Speak in the language you are most fluent in (English or Hindi as permitted by the board).</li>
<li>Stand and address the whole group, not just the GTO.</li>
<li>Stay within the time; do not stop abruptly the moment you run dry — conclude properly.</li>
<li>Maintain decorum — no controversial, communal or politically charged ranting.</li>
</ul>

<h2>How the Lecturette Is Assessed</h2>
<p>The GTO is not grading you like an examiner marking facts. The lecturette feeds into officer-like qualities such as:</p>
<ul>
<li><strong>Clarity of thought:</strong> Is there a logical opening, body and conclusion?</li>
<li><strong>Knowledge and relevance:</strong> Do you show awareness of the topic with relevant points?</li>
<li><strong>Balance:</strong> Can you see more than one side of an issue?</li>
<li><strong>Confidence and composure:</strong> Do you stay calm and steady under observation?</li>
<li><strong>Communication:</strong> Are you audible, well-paced and easy to follow?</li>
</ul>
<p>Notice that vocabulary and expertise are not on this list. A simple, clear, confident talk scores far better than a complex, scattered one.</p>

<h2>Do's and Don'ts</h2>
<ul>
<li><strong>Do</strong> pick a topic you can structure in seconds.</li>
<li><strong>Do</strong> open with a definition and close with a conclusion.</li>
<li><strong>Do</strong> keep a calm, even pace and clear voice.</li>
<li><strong>Don't</strong> memorise and recite a rehearsed answer.</li>
<li><strong>Don't</strong> be one-sided or controversial.</li>
<li><strong>Don't</strong> fill silence with "umm" — pause instead.</li>
</ul>

<h2>Lecturette vs Group Discussion — Don't Confuse Them</h2>
<p>Candidates often blur the lecturette with the group discussion, but they test different things. The lecturette is a <strong>solo, prepared</strong> talk where you alone hold the floor for three minutes — it tests individual clarity and composure. The <a href="/group-discussion-ssb">group discussion</a> is an <strong>unprepared, collective</strong> exchange where you must contribute, listen and build on others — it tests social and reasoning skills within a group. Both are part of the GTO series, but the lecturette is the only task where the spotlight is entirely on you, which is why preparation and structure matter so much here.</p>

<h2>How Much Preparation Does the Lecturette Need?</h2>
<p>Less than most candidates fear, but more than zero. You cannot predict the exact topic, so rote learning is pointless. What you can do is build a bank of fifteen to twenty topics across defence, current affairs, social and abstract themes, prepare two points and a conclusion for each, and rehearse them aloud against a timer. With that foundation, the three minutes of prep time on the day becomes enough to shape any topic — even one you have not specifically practised — because the structure is already second nature.</p>

<p>Now that the mechanics are clear, learn the delivery in <a href="/how-to-give-lecturette">how to give a lecturette</a>, see worked <a href="/lecturette-topics-with-answers">topics with answers</a>, and review the <a href="/lecturette-topics-2026">latest 2026 topics</a> to practise with.</p>`
  }
];

for (const p of pages) {
  const file = path.join(root, "content/pages", p.slug.slice(1) + ".html");
  await writeFile(file, page(p));
  console.log("wrote", file);
}
console.log("done:", pages.length, "pages");
