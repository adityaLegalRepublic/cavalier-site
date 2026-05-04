import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const posts = JSON.parse(await readFile(path.join(root, "content/old-blog/posts.json"), "utf8"));
const outputDir = path.join(root, "content/assets/old-blog");

await mkdir(outputDir, { recursive: true });

for (const post of posts) {
  const svg = titleCardSvg(post);
  await writeFile(path.join(outputDir, `${post.slug}.svg`), svg);
}

console.log(`Generated ${posts.length} old blog insight images.`);

function titleCardSvg(post) {
  const insight = insightLine(post);
  const lines = wrapTitle(insight, 32, 4);
  const startY = lines.length > 4 ? 190 : 215;
  const lineHeight = lines.length > 4 ? 64 : 70;
  const ariaLabel = `${insight} - ${post.title}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(ariaLabel)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#071b33"/>
      <stop offset="0.58" stop-color="#102f55"/>
      <stop offset="1" stop-color="#0a1426"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="54" y="54" width="1092" height="522" rx="0" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="2"/>
  <rect x="78" y="86" width="134" height="8" fill="#d71920"/>
  <text x="78" y="138" fill="#d7deea" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" letter-spacing="3">CAVALIER INSIGHT</text>
  ${lines.map((line, index) => `<text x="78" y="${startY + index * lineHeight}" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="800">${escapeXml(line)}</text>`).join("\n  ")}
  <g transform="translate(78 536)">
    <rect x="0" y="-42" width="252" height="58" fill="#ffffff"/>
    <text x="22" y="-4" fill="#071b33" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="900" letter-spacing="2">CAVALIER</text>
    <rect x="268" y="-42" width="6" height="58" fill="#d71920"/>
    <text x="292" y="-6" fill="#d7deea" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700">NDA | CDS | SSB</text>
  </g>
</svg>
`;
}

function insightLine(post) {
  const title = String(post.title || "");
  const slug = String(post.slug || "");
  const haystack = `${title} ${slug}`.toLowerCase();

  if (haystack.includes("best-cds-coaching")) return "CDS Coaching Is Trust, Not Just Fees";
  if (haystack.includes("cds") && haystack.includes("coaching")) return "CDS Success Needs Mentorship, Not Guesswork";
  if (haystack.includes("best-nda-coaching")) return "NDA Coaching Is Discipline, Not Just Classes";
  if (haystack.includes("nda") && haystack.includes("crash")) return "A Short Course Works Only With Sharp Direction";
  if (haystack.includes("nda") && haystack.includes("attempt")) return "Every NDA Attempt Needs A Smarter Plan";
  if (haystack.includes("nda") && haystack.includes("form")) return "One Form Mistake Can Cost One Attempt";
  if (haystack.includes("nda") && haystack.includes("math")) return "NDA Maths Rewards Practice, Not Panic";
  if (haystack.includes("nda")) return "NDA Preparation Is A Daily Discipline";
  if (haystack.includes("ssb") && haystack.includes("fail")) return "SSB Failure Usually Starts Before The Interview";
  if (haystack.includes("ssb") && haystack.includes("coaching")) return "SSB Coaching Is Mentorship, Not Memorisation";
  if (haystack.includes("ssb") && haystack.includes("gto")) return "GTO Tasks Test Behaviour Under Pressure";
  if (haystack.includes("gto")) return "Leadership Shows Up In Group Tasks";
  if (haystack.includes("wat")) return "WAT Reveals Thinking, Not Vocabulary";
  if (haystack.includes("tat")) return "TAT Stories Must Show Practical Thinking";
  if (haystack.includes("srt")) return "SRT Is About Response, Not Drama";
  if (haystack.includes("conference")) return "Conference Day Rewards Consistency";
  if (haystack.includes("interview")) return "A Good Interview Sounds Honest And Prepared";
  if (haystack.includes("afcat")) return "AFCAT Is The First Step, AFSB Is The Test";
  if (haystack.includes("capf")) return "CAPF Preparation Needs Fitness And Clarity";
  if (haystack.includes("tes")) return "TES Entry Needs Early SSB Readiness";
  if (haystack.includes("army") || haystack.includes("navy") || haystack.includes("air force")) return "A Defence Career Starts With The Right Entry";
  if (haystack.includes("medical")) return "Medical Fitness Must Be Planned Early";
  if (haystack.includes("current affairs") || haystack.includes("defence deals")) return "Current Affairs Matter When You Can Explain Them";
  if (haystack.includes("answer key") || haystack.includes("paper analysis")) return "Analysis Matters More Than Marks Alone";
  if (haystack.includes("documents")) return "Documents Should Never Delay Selection";
  if (haystack.includes("confidence") || haystack.includes("communication")) return "Confidence Grows From Clear Preparation";

  return "Preparation Works Better With The Right Mentor";
}

function wrapTitle(title, maxCharacters, maxLines) {
  const words = String(title || "Cavalier Blog").replace(/\s+/g, " ").trim().split(" ");
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= maxCharacters) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }

  if (line) lines.push(line);

  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:\s-]+$/, "")}...`;
  return kept;
}

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
