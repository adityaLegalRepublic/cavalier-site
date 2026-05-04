import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const posts = JSON.parse(await readFile(path.join(root, "content/old-blog/posts.json"), "utf8"));
const outputDir = path.join(root, "content/assets/old-blog");

await mkdir(outputDir, { recursive: true });

for (const post of posts) {
  const svg = titleCardSvg(post.title);
  await writeFile(path.join(outputDir, `${post.slug}.svg`), svg);
}

console.log(`Generated ${posts.length} old blog title images.`);

function titleCardSvg(title) {
  const lines = wrapTitle(title, 34, 5);
  const startY = lines.length > 4 ? 190 : 215;
  const lineHeight = lines.length > 4 ? 64 : 70;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(title)}">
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
  <text x="78" y="138" fill="#d7deea" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" letter-spacing="3">CAVALIER BLOG ARCHIVE</text>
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
