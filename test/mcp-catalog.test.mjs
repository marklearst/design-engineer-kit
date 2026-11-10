import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as catalogModule from "../mcp-server/src/catalog.ts";

const { parseFrontmatter, loadCatalog, filterEntries, getEntryById, searchCatalog, validateRegistry } = catalogModule;
import { repoRoot } from "./helpers/markdown.mjs";

const fixture = (name) => fs.readFileSync(path.join(repoRoot, "test/fixtures/frontmatter", name), "utf8");

test("parseFrontmatter reads scalars and single-line tag lists", () => {
  const { data, body } = parseFrontmatter(fixture("valid-agent.md"));
  assert.equal(data.name, "sample-agent");
  assert.equal(data.category, "systems");
  assert.deepEqual(data.tags, ["tokens", "quoted-tag", "wcag-2.2"]);
  assert.match(body, /^# Sample Agent/);
});

test("parseFrontmatter returns an empty tag list for tags: []", () => {
  const { data } = parseFrontmatter(fixture("empty-tags.md"));
  assert.deepEqual(data.tags, []);
});

test("parseFrontmatter falls back to the raw body when frontmatter is missing or unclosed", () => {
  for (const name of ["missing-closing-fence.md", "no-frontmatter.md"]) {
    const raw = fixture(name);
    const { data, body } = parseFrontmatter(raw);
    assert.deepEqual(data, {}, name + ": expected no parsed frontmatter");
    assert.equal(body, raw.trim());
  }
});

test("parseFrontmatter normalizes CRLF line endings", () => {
  const raw = fixture("valid-agent.md").replace(/\n/g, "\r\n");
  const { data } = parseFrontmatter(raw);
  assert.equal(data.name, "sample-agent");
  assert.deepEqual(data.tags, ["tokens", "quoted-tag", "wcag-2.2"]);
});

test("getEntryById resolves ids case-insensitively and ignores surrounding whitespace", () => {
  const catalog = loadCatalog(repoRoot);
  assert.equal(getEntryById(catalog.agents, "TOKEN-ARCHITECT")?.id, "token-architect");
  assert.equal(getEntryById(catalog.agents, " Motion-Choreographer ")?.id, "motion-choreographer");
  assert.equal(getEntryById(catalog.skills, "  dtcg-token-layering ")?.id, "dtcg-token-layering");
  assert.equal(getEntryById(catalog.skills, "missing-skill"), undefined);
});

test("filterEntries matches tags case-insensitively and combines category with tag", () => {
  const catalog = loadCatalog(repoRoot);
  const dtcg = filterEntries(catalog.agents, { tag: "DTCG" });
  assert.deepEqual(dtcg.map((a) => a.id), ["token-architect"]);
  const combined = filterEntries(catalog.skills, { category: "Tokens-And-Systems", tag: "tokens" });
  assert.ok(combined.length >= 1);
  assert.ok(combined.every((s) => s.category === "tokens-and-systems" && s.tags.includes("tokens")));
  assert.deepEqual(filterEntries(catalog.skills, { tag: "no-such-tag" }), []);
});

