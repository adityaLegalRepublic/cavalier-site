import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const source = process.argv[2] || "/Users/tiwari/Downloads/Posts.csv";
const output = path.join(root, "content/old-blog/posts.json");

const csv = (await readFile(source, "utf8")).replace(/^\uFEFF/, "");
const rows = parseCsv(csv);
const header = rows.shift();
const columns = Object.fromEntries(header.map((name, index) => [name, index]));

const posts = rows
  .filter((row) => row.length > 1)
  .map((row) => postFromRow(row, columns))
  .filter((post) => post.url.startsWith("/post/") && post.slug && post.title);

const urls = new Set();
const duplicates = [];
for (const post of posts) {
  if (urls.has(post.url)) duplicates.push(post.url);
  urls.add(post.url);
}

if (duplicates.length) {
  throw new Error(`Duplicate old blog URLs found: ${duplicates.join(", ")}`);
}

await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(posts, null, 2)}\n`);

console.log(`Imported ${posts.length} old blog posts to ${path.relative(root, output)}.`);

function postFromRow(row, columns) {
  const slug = value(row, columns, "Slug");
  const url = normalizeUrl(value(row, columns, "Post Page URL") || `/post/${slug}`);
  const richContent = value(row, columns, "Rich Content");
  const plainContent = value(row, columns, "Plain Content");
  const contentHtml = renderRichContent(richContent) || plainTextHtml(plainContent);

  return {
    title: value(row, columns, "Title"),
    slug,
    url,
    excerpt: value(row, columns, "Excerpt"),
    publishedDate: value(row, columns, "Published Date"),
    lastPublishedDate: value(row, columns, "Last Published Date"),
    timeToRead: value(row, columns, "Time To Read"),
    contentHtml
  };
}

function value(row, columns, name) {
  return String(row[columns[name]] ?? "").trim();
}

function normalizeUrl(url) {
  const cleanUrl = url.trim().replace(/^https?:\/\/(?:www\.)?cavalier\.in/i, "");
  return cleanUrl.endsWith("/") && cleanUrl !== "/" ? cleanUrl.slice(0, -1) : cleanUrl;
}

function renderRichContent(raw) {
  if (!raw) return "";
  try {
    const document = JSON.parse(raw);
    return renderNodes(document.nodes || []).trim();
  } catch {
    return "";
  }
}

function renderNodes(nodes) {
  return nodes.map(renderNode).filter(Boolean).join("\n");
}

function renderNode(node) {
  if (!node || node.type === "IMAGE") return "";
  if (node.type === "PARAGRAPH") return paragraphHtml(renderInlineNodes(node.nodes || []));
  if (node.type === "HEADING") return headingHtml(node);
  if (node.type === "BULLETED_LIST") return listHtml(node, "ul");
  if (node.type === "ORDERED_LIST") return listHtml(node, "ol");
  if (node.type === "LIST_ITEM") return `<li>${renderNodes(node.nodes || [])}</li>`;
  return renderNodes(node.nodes || []);
}

function paragraphHtml(inner) {
  const content = inner.trim();
  return content ? `<p>${content}</p>` : "";
}

function headingHtml(node) {
  const level = Math.min(Math.max(Number(node.headingData?.level || 2), 2), 4);
  const content = renderInlineNodes(node.nodes || []).trim();
  return content ? `<h${level}>${content}</h${level}>` : "";
}

function listHtml(node, tag) {
  const items = (node.nodes || []).map(renderNode).filter(Boolean).join("\n");
  return items ? `<${tag}>\n${items}\n</${tag}>` : "";
}

function renderInlineNodes(nodes) {
  return nodes.map((node) => {
    if (node.type !== "TEXT") return renderNode(node);

    const textData = node.textData || {};
    let text = escapeHtml(textData.text || "");
    const decorations = textData.decorations || [];
    const linkDecoration = decorations.find((decoration) => decoration.type === "LINK");

    if (decorations.some((decoration) => decoration.type === "BOLD")) text = `<strong>${text}</strong>`;
    if (decorations.some((decoration) => decoration.type === "ITALIC")) text = `<em>${text}</em>`;
    if (linkDecoration?.linkData?.link?.url) {
      text = `<a href="${escapeHtml(rewriteCavalierUrl(linkDecoration.linkData.link.url))}">${text}</a>`;
    }

    return text;
  }).join("");
}

function plainTextHtml(text) {
  return String(text || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("\n");
}

function rewriteCavalierUrl(url) {
  const cleanUrl = String(url || "").trim();
  return cleanUrl.replace(/^https?:\/\/(?:www\.)?cavalier\.in/i, "") || cleanUrl;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (character === '"' && next === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (character !== "\r") {
      field += character;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}
