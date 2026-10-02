import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * Minimal YAML frontmatter reader for agent and skill markdown.
 * Supports plain scalars and single-line [a, b, c] lists, which is the
 * frontmatter style used across agents/ and skills/.
 */
export function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) {
    return { ok: false, error: "missing opening frontmatter fence", data: {}, body: text, keys: [] };
  }
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) {
    return { ok: false, error: "missing closing frontmatter fence", data: {}, body: text, keys: [] };
  }
  const data = {};
  const keys = [];
  for (const line of text.slice(4, end).split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();
    keys.push(key);
    if (value.startsWith("[") && value.endsWith("]")) {
      const inner = value.slice(1, -1).trim();
      data[key] = inner ? inner.split(",").map((item) => item.trim().replace(/^["']|["']$/g, "")).filter(Boolean) : [];
    } else {
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }
  return { ok: true, data, body: text.slice(end + 5).trim(), keys };
}

export function readMarkdown(relPath) {
  const raw = fs.readFileSync(path.join(repoRoot, relPath), "utf8");
  return { relPath, raw, ...parseFrontmatter(raw) };
}

export function listAgents() {
  const dir = path.join(repoRoot, "agents");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => ({ id: f.replace(/\.md$/, ""), ...readMarkdown(`agents/${f}`) }));
}

export function listSkills() {
  const dir = path.join(repoRoot, "skills");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, "SKILL.md")))
    .map((d) => d.name)
    .sort()
    .map((slug) => ({ id: slug, ...readMarkdown(`skills/${slug}/SKILL.md`) }));
}

export function loadRegistry() {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, "catalog", "registry.json"), "utf8"));
}

export function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), "utf8"));
}

export function exists(relPath) {
  return fs.existsSync(path.join(repoRoot, relPath));
}

/** Return [{ level, text }] for ATX headings outside fenced code blocks. */
export function headings(body) {
  const out = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (m) out.push({ level: m[1].length, text: m[2] });
  }
  return out;
}

/** Return the lines belonging to the ## section with the given title. */
export function sectionLines(body, title) {
  const lines = body.split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${title}`);
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^##\s+/.test(l));
  return end === -1 ? rest : rest.slice(0, end);
}

export function listItems(lines) {
  return (lines ?? []).filter((l) => /^\s*(-|\d+\.)\s+\S/.test(l));
}

export function codeFences(body) {
  return (body.match(/^```/gm) ?? []).length / 2;
}

export function tableRows(body) {
  return body.split("\n").filter((l) => /^\|.*\|\s*$/.test(l)).length;
}

/** Collect repo-relative markdown references such as agents/foo.md or skills/bar/SKILL.md. */
export function markdownReferences(body) {
  const refs = new Set();
  for (const m of body.matchAll(/\b(agents\/[a-z0-9-]+\.md|skills\/[a-z0-9-]+(?:\/SKILL\.md)?)\b/g)) {
    refs.add(m[1]);
  }
  return [...refs];
}

export const TAG_PATTERN = /^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
