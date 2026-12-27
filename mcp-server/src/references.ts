import fs from "node:fs";
import path from "node:path";
import { parseFrontmatter } from "./catalog.ts";

export interface ReferenceDoc {
  slug: string;
  title: string;
  category: string;
  summary: string;
  path: string;
  body: string;
}

export function loadReferences(rootDir: string): ReferenceDoc[] {
  const refDir = path.join(rootDir, "references");
  if (!fs.existsSync(refDir)) return [];

  const files = fs
    .readdirSync(refDir)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const docs: ReferenceDoc[] = [];
  for (const file of files) {
    const absPath = path.join(refDir, file);
    const raw = fs.readFileSync(absPath, "utf8");
    const { data, body } = parseFrontmatter(raw);
    const fallbackSlug = file.replace(/\.md$/i, "");
    const slug = typeof data.slug === "string" && data.slug ? data.slug : fallbackSlug;
    const title = typeof data.title === "string" && data.title ? data.title : fallbackSlug;
    const category = typeof data.category === "string" && data.category ? data.category : "reference";
    const summary = typeof data.summary === "string" && data.summary ? data.summary : "";
    docs.push({
      slug,
      title,
      category,
      summary,
      path: path.relative(rootDir, absPath).replace(/\\/g, "/"),
      body
    });
  }
  return docs;
}

export function getReferenceBySlug(rootDir: string, slug: string): ReferenceDoc | undefined {
  const normalized = slug.trim().toLowerCase();
  return loadReferences(rootDir).find((doc) => doc.slug.toLowerCase() === normalized);
}
