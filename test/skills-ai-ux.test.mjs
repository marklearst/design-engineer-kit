import test from "node:test";
import assert from "node:assert/strict";
import {
  listSkills,
  loadRegistry,
  headings,
  sectionLines,
  listItems,
  codeFences,
  tableRows,
  TAG_PATTERN,
  SLUG_PATTERN
} from "./helpers/markdown.mjs";

const CATEGORY = "tooling-perf-and-ai-ui";
const LABEL = "Tooling, Perf & AI UI";
const EXPECTED = 6;
const REQUIRED_KEYS = ["name", "description", "category", "tags"];
const inCategory = () => listSkills().filter((s) => s.data.category === CATEGORY);

test(LABEL + ": frontmatter has exactly name, description, category, and tags", () => {
  const skills = inCategory();
  assert.ok(skills.length > 0, "expected skills in " + CATEGORY);
  for (const skill of skills) {
    assert.equal(skill.ok, true, skill.relPath + ": " + skill.error);
    for (const key of REQUIRED_KEYS) {
      assert.ok(skill.keys.includes(key), skill.relPath + ": missing frontmatter " + key);
    }
    assert.deepEqual(skill.keys.filter((k) => !REQUIRED_KEYS.includes(k)), [], skill.relPath + ": unexpected frontmatter keys");
  }
});

test(LABEL + ": frontmatter name matches the directory slug and uses kebab-case", () => {
  for (const skill of inCategory()) {
    assert.equal(skill.data.name, skill.id, skill.relPath + ": name should equal directory slug");
    assert.match(skill.id, SLUG_PATTERN, skill.relPath + ": slug is not kebab-case");
    assert.equal(skill.data.category, CATEGORY);
  }
});

test(LABEL + ": descriptions are specific and within catalog length limits", () => {
  for (const skill of inCategory()) {
    const description = String(skill.data.description ?? "");
    assert.ok(description.length >= 40 && description.length <= 200, skill.relPath + ": description length " + description.length + " outside 40-200");
  }
});

test(LABEL + ": headings include one H1 followed by When to use, Rules, and Verification", () => {
  for (const skill of inCategory()) {
    const hs = headings(skill.body);
    assert.equal(hs[0]?.level, 1, skill.relPath + ": body should start with an H1");
    assert.equal(hs.filter((h) => h.level === 1).length, 1, skill.relPath + ": expected exactly one H1");
    const sections = hs.filter((h) => h.level === 2).map((h) => h.text);
    for (const required of ["When to use", "Rules", "Verification"]) {
      assert.ok(sections.includes(required), skill.relPath + ": missing ## " + required);
    }
    assert.ok(sections.indexOf("When to use") < sections.indexOf("Rules"), skill.relPath + ": When to use should precede Rules");
    assert.ok(sections.indexOf("Rules") < sections.indexOf("Verification"), skill.relPath + ": Rules should precede Verification");
    assert.equal(new Set(sections).size, sections.length, skill.relPath + ": duplicate section headings");
  }
});

test(LABEL + ": H1 titles match the registry display names", () => {
  const names = new Map(loadRegistry().skills.map((r) => [r.id, r.name]));
  for (const skill of inCategory()) {
    const h1 = headings(skill.body).find((h) => h.level === 1);
    if (!names.has(skill.id)) continue; // registered by the catalog commit that follows
    assert.equal(h1?.text, names.get(skill.id), skill.relPath + ": H1 should match registry name");
  }
});

test(LABEL + ": rules and verification read as checklists", () => {
  for (const skill of inCategory()) {
    const rules = listItems(sectionLines(skill.body, "Rules"));
    const verification = listItems(sectionLines(skill.body, "Verification"));
    assert.ok(rules.length >= 3, skill.relPath + ": Rules should list at least 3 items, found " + rules.length);
    assert.ok(verification.length >= 1, skill.relPath + ": Verification should list at least 1 check");
    const when = (sectionLines(skill.body, "When to use") ?? []).join(" ").trim();
    assert.ok(when.length >= 30, skill.relPath + ": When to use should explain the trigger");
  }
});

test(LABEL + ": every skill includes a verification checklist, example, table, or reference section", () => {
  for (const skill of inCategory()) {
    const extraSections = headings(skill.body).filter((h) => h.level === 2).length - 3;
    const checks = listItems(sectionLines(skill.body, "Verification")).length;
    const concrete = codeFences(skill.body) + tableRows(skill.body) + Math.max(extraSections, 0) + checks;
    assert.ok(concrete >= 1, skill.relPath + ": no code example, table, or supplemental reference section");
  }
});

test(LABEL + ": tags are unique, tag-safe, and number at least three", () => {
  for (const skill of inCategory()) {
    const tags = skill.data.tags;
    assert.ok(Array.isArray(tags), skill.relPath + ": tags must be a list");
    assert.ok(tags.length >= 3, skill.relPath + ": expected at least 3 tags");
    assert.equal(new Set(tags).size, tags.length, skill.relPath + ": duplicate tags");
    for (const tag of tags) assert.match(tag, TAG_PATTERN, skill.relPath + ": malformed tag " + tag);
  }
});

test(LABEL + ": skill markdown has no trailing whitespace or tab indentation", () => {
  for (const skill of inCategory()) {
    skill.raw.split("\n").forEach((line, i) => {
      assert.doesNotMatch(line, / +$/, skill.relPath + ":" + (i + 1) + ": trailing whitespace");
      assert.doesNotMatch(line, /\t/, skill.relPath + ":" + (i + 1) + ": tab character");
    });
  }
});

test(LABEL + ": category contains the expected number of skills", () => {
  const skills = inCategory();
  assert.equal(skills.length, EXPECTED, "expected " + EXPECTED + " skills in " + CATEGORY + ", found " + skills.length);
});

test(LABEL + ": registry records match skill files, categories, and tags", () => {
  const registry = loadRegistry();
  const skills = inCategory();
  const records = registry.skills.filter((r) => r.category === CATEGORY);
  assert.equal(records.length, skills.length, CATEGORY + ": registry lists " + records.length + " skills, disk has " + skills.length);
  const byId = new Map(skills.map((s) => [s.id, s]));
  for (const rec of records) {
    const skill = byId.get(rec.id);
    assert.ok(skill, "registry skill " + rec.id + " is not on disk in " + CATEGORY);
    assert.equal(rec.path, "skills/" + skill.id + "/SKILL.md", rec.id + ": registry path mismatch");
    assert.deepEqual(rec.tags, skill.data.tags, rec.id + ": registry tags differ from frontmatter");
    assert.equal(rec.summary, skill.data.description, rec.id + ": registry summary differs from description");
  }
});

test(LABEL + ": skill ids do not collide with other categories", () => {
  const ids = listSkills().map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate skill ids");
  const registryIds = loadRegistry().skills.map((r) => r.id);
  assert.equal(new Set(registryIds).size, registryIds.length, "duplicate skill ids in registry");
  for (const skill of inCategory()) {
    assert.ok(registryIds.includes(skill.id), skill.relPath + ": not registered in catalog/registry.json");
  }
});

test(LABEL + ": refinement sections added during review are present and non-empty", () => {
  const expected = {
  "inp-responsiveness-audit": "Long Animation Frames (LoAF)",
  "ast-token-codemod": "Dry-Run Contract",
  "playwright-visual-a11y-ci": "Axe Tag Preset",
  "human-in-the-loop-review-ui": "Optimistic Undo Pattern",
  "storybook-interaction-tests": "Keyboard Assertion Pattern"
  };
  const skills = new Map(inCategory().map((s) => [s.id, s]));
  for (const [id, section] of Object.entries(expected)) {
    const skill = skills.get(id);
    assert.ok(skill, "missing skill " + id + " in " + CATEGORY);
    const lines = sectionLines(skill.body, section);
    assert.ok(lines, skill.relPath + ": missing refinement section ## " + section);
    assert.ok(lines.join("\n").trim().length >= 40, skill.relPath + ": ## " + section + " is too thin");
  }
});
