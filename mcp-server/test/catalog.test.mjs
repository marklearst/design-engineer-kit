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
