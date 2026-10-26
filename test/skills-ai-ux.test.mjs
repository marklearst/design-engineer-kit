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

