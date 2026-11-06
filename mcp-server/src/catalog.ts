import fs from "node:fs";
import path from "node:path";

export type EntryKind = "agent" | "skill";

export interface FrontmatterResult {
  data: Record<string, string | string[]>;
  body: string;
}

export interface CatalogEntry {
  id: string;
  kind: EntryKind;
  name: string;
  description: string;
  category: string;
  tags: string[];
  path: string;
  body: string;
}

export interface Catalog {
  rootDir: string;
  agents: CatalogEntry[];
  skills: CatalogEntry[];
}

export function parseFrontmatter(raw: string): FrontmatterResult {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized.trim() };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized.trim() };
  }
  const header = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data: Record<string, string | string[]> = {};

  for (const line of header.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const val = trimmed.slice(colon + 1).trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      const inner = val.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(",").map((item) => item.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
        : [];
    } else {
      data[key] = val.replace(/^["']|["']$/g, "");
    }
  }

  return { data, body };
}

export function resolveRepoRoot(fromDir: string): string {
  let current = path.resolve(fromDir);
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(current, "catalog", "registry.json"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return path.resolve(fromDir);
}

function asString(val: string | string[] | undefined, fallback = ""): string {
  if (typeof val === "string") return val;
  if (Array.isArray(val)) return val.join(", ");
  return fallback;
}

function asTags(val: string | string[] | undefined): string[] {
  if (Array.isArray(val)) return val.map((t) => t.toLowerCase().trim()).filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    return val.split(",").map((t) => t.toLowerCase().trim()).filter(Boolean);
  }
  return [];
}

export function loadCatalog(rootDir: string): Catalog {
  const agentsDir = path.join(rootDir, "agents");
  const skillsDir = path.join(rootDir, "skills");
  const agents: CatalogEntry[] = [];
  const skills: CatalogEntry[] = [];

  if (fs.existsSync(agentsDir)) {
    const files = fs.readdirSync(agentsDir).filter((f) => f.endsWith(".md")).sort();
    for (const file of files) {
      const relPath = `agents/${file}`;
      const raw = fs.readFileSync(path.join(agentsDir, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const id = file.replace(/\.md$/, "");
      agents.push({
        id,
        kind: "agent",
        name: asString(data.name, id),
        description: asString(data.description),
        category: asString(data.category, "general"),
        tags: asTags(data.tags),
        path: relPath,
        body
      });
    }
  }

  if (fs.existsSync(skillsDir)) {
    const dirs = fs.readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const dir of dirs) {
      const fullPath = path.join(skillsDir, dir, "SKILL.md");
      if (!fs.existsSync(fullPath)) continue;
      const relPath = `skills/${dir}/SKILL.md`;
      const raw = fs.readFileSync(fullPath, "utf8");
      const { data, body } = parseFrontmatter(raw);
      skills.push({
        id: dir,
        kind: "skill",
        name: asString(data.name, dir),
        description: asString(data.description),
        category: asString(data.category, "general"),
        tags: asTags(data.tags),
        path: relPath,
        body
      });
    }
  }

  return { rootDir, agents, skills };
}

export function filterEntries(
  entries: CatalogEntry[],
  options?: { category?: string; tag?: string }
): CatalogEntry[] {
  const cat = options?.category?.toLowerCase().trim();
  const tag = options?.tag?.toLowerCase().trim();
  return entries.filter((entry) => {
    if (cat && entry.category.toLowerCase() !== cat) return false;
    if (tag && !entry.tags.includes(tag)) return false;
    return true;
  });
}

export function getEntryById(entries: CatalogEntry[], id: string): CatalogEntry | undefined {
  const target = id.toLowerCase().trim();
  return entries.find((e) => e.id.toLowerCase() === target || e.name.toLowerCase() === target);
}

export interface SearchHit {
  entry: CatalogEntry;
  score: number;
}

export function searchCatalog(
  catalog: Catalog,
  query: string,
  options?: { kind?: EntryKind; limit?: number }
): SearchHit[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const pool: CatalogEntry[] =
    options?.kind === "agent"
      ? catalog.agents
      : options?.kind === "skill"
      ? catalog.skills
      : [...catalog.agents, ...catalog.skills];

  const hits: SearchHit[] = [];
  for (const entry of pool) {
    let score = 0;
    const idLower = entry.id.toLowerCase();
    const descLower = entry.description.toLowerCase();
    const catLower = entry.category.toLowerCase();
    const bodyLower = entry.body.toLowerCase();

    for (const term of terms) {
      if (idLower === term) score += 20;
      else if (idLower.includes(term)) score += 10;
      if (entry.tags.some((t) => t === term)) score += 8;
      else if (entry.tags.some((t) => t.includes(term))) score += 4;
      if (catLower.includes(term)) score += 5;
      if (descLower.includes(term)) score += 4;
      if (bodyLower.includes(term)) score += 1;
    }

    if (score > 0) {
      hits.push({ entry, score });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  const limit = options?.limit ?? 10;
  return hits.slice(0, limit);
}
