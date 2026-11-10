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

test("searchCatalog returns no hits for blank queries and respects a zero limit", () => {
  const catalog = loadCatalog(repoRoot);
  assert.deepEqual(searchCatalog(catalog, ""), []);
  assert.deepEqual(searchCatalog(catalog, "   "), []);
  assert.deepEqual(searchCatalog(catalog, "spring", { limit: 0 }), []);
});

test("searchCatalog scores exact id matches above partial matches", () => {
  const catalog = loadCatalog(repoRoot);
  const hits = searchCatalog(catalog, "a11y-auditor", { limit: 20 });
  assert.equal(hits[0].entry.id, "a11y-auditor");
  for (let i = 1; i < hits.length; i++) assert.ok(hits[i - 1].score >= hits[i].score);
});

/** Copy the catalog inputs into a temp dir so validation failures can be simulated safely. */
function makeFixtureRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dek-registry-"));
  for (const rel of ["agents", "skills", "catalog"]) {
    fs.cpSync(path.join(repoRoot, rel), path.join(dir, rel), { recursive: true });
  }
  return dir;
}

test("validateRegistry reports agents and skills that exist on disk but are missing from the registry", () => {
  const dir = makeFixtureRepo();
  try {
    const registryPath = path.join(dir, "catalog/registry.json");
    const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const [removedAgent] = registry.agents.splice(0, 1);
    const [removedSkill] = registry.skills.splice(0, 1);
    fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2));
    const report = validateRegistry(dir);
    assert.equal(report.ok, false);
    assert.ok(report.errors.includes("Unregistered agent on disk: agents/" + removedAgent.id + ".md"), report.errors.join("; "));
    assert.ok(report.errors.includes("Unregistered skill on disk: skills/" + removedSkill.id + "/SKILL.md"), report.errors.join("; "));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("validateRegistry reports registry records whose files are missing and duplicate ids", () => {
  const dir = makeFixtureRepo();
  try {
    const registryPath = path.join(dir, "catalog/registry.json");
    const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const victim = registry.skills[0];
    fs.rmSync(path.join(dir, victim.path));
    registry.agents.push({ ...registry.agents[0] });
    fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2));
    const report = validateRegistry(dir);
    assert.equal(report.ok, false);
    assert.ok(report.errors.includes("Missing skill file: " + victim.path), report.errors.join("; "));
    assert.ok(report.errors.includes("Duplicate agent id in registry: " + registry.agents[0].id), report.errors.join("; "));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("validateRegistry reports a missing registry file", () => {
  const dir = makeFixtureRepo();
  try {
    fs.rmSync(path.join(dir, "catalog/registry.json"));
    const report = validateRegistry(dir);
    assert.equal(report.ok, false);
    assert.deepEqual(report.errors, ["Missing catalog/registry.json"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
