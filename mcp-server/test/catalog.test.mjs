import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, getEntryById, filterEntries } from "../src/catalog.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");

test("loadCatalog loads all 10 agents and 30 skills from disk", () => {
  const catalog = loadCatalog(repoRoot);
  assert.equal(catalog.agents.length, 10);
  assert.equal(catalog.skills.length, 30);
});

test("getEntryById finds agent and skill entries cleanly", () => {
  const catalog = loadCatalog(repoRoot);
  const agent = getEntryById(catalog.agents, "token-architect");
  assert.ok(agent);
  assert.equal(agent.category, "systems");

  const skill = getEntryById(catalog.skills, "anti-ai-slop-ui-pass");
  assert.ok(skill);
  assert.equal(skill.category, "accessibility-and-craft");
});

test("filterEntries filters by category and tag", () => {
  const catalog = loadCatalog(repoRoot);
  const motionSkills = filterEntries(catalog.skills, { category: "motion-and-interaction" });
  assert.equal(motionSkills.length, 6);
  const dtcgSkills = filterEntries(catalog.skills, { tag: "dtcg" });
  assert.ok(dtcgSkills.length >= 2);
});

import { searchCatalog } from "../src/catalog.ts";

test("searchCatalog ranks exact id and tag matches highest", () => {
  const catalog = loadCatalog(repoRoot);
  const hits = searchCatalog(catalog, "spring physics");
  assert.ok(hits.length > 0);
  assert.equal(hits[0].entry.id, "spring-physics-calibration");

  const agentOnly = searchCatalog(catalog, "wcag", { kind: "agent" });
  assert.ok(agentOnly.length > 0);
  assert.equal(agentOnly[0].entry.id, "a11y-auditor");
});

import { validateRegistry } from "../src/catalog.ts";

test("validateRegistry passes with zero errors across all 10 agents and 30 skills", () => {
  const report = validateRegistry(repoRoot);
  assert.equal(report.ok, true, report.errors.join("; "));
  assert.equal(report.agentCount, 10);
  assert.equal(report.skillCount, 30);
  assert.deepEqual(report.errors, []);
});
