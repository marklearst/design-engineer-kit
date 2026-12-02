import test from "node:test";
import assert from "node:assert/strict";
import {
  listAgents,
  listSkills,
  loadRegistry,
  readMarkdown,
  headings,
  sectionLines,
  listItems,
  markdownReferences,
  exists,
  TAG_PATTERN,
  SLUG_PATTERN
} from "./helpers/markdown.mjs";

const REQUIRED_KEYS = ["name", "description", "category", "tags"];
const AGENT_CATEGORIES = new Set(["systems", "components", "accessibility", "motion", "craft", "performance", "tooling"]);

test("frontmatter reader parses scalars, quoted list items, and dotted tags", () => {
  const sample = readMarkdown("test/fixtures/frontmatter/valid-agent.md");
  assert.equal(sample.ok, true);
  assert.equal(sample.data.name, "sample-agent");
  assert.deepEqual(sample.data.tags, ["tokens", "quoted-tag", "wcag-2.2"]);
  assert.match(sample.body, /^# Sample Agent/);
});

test("frontmatter reader rejects files without a closed frontmatter block", () => {
  const missingClose = readMarkdown("test/fixtures/frontmatter/missing-closing-fence.md");
  assert.equal(missingClose.ok, false);
  assert.match(missingClose.error, /closing frontmatter fence/);

  const none = readMarkdown("test/fixtures/frontmatter/no-frontmatter.md");
  assert.equal(none.ok, false);
  assert.match(none.error, /opening frontmatter fence/);

  const emptyTags = readMarkdown("test/fixtures/frontmatter/empty-tags.md");
  assert.equal(emptyTags.ok, true);
  assert.deepEqual(emptyTags.data.tags, []);
});

test("every agent file opens with valid frontmatter containing the required keys", () => {
  const agents = listAgents();
  assert.ok(agents.length > 0, "expected at least one agent");
  for (const agent of agents) {
    assert.equal(agent.ok, true, `${agent.relPath}: ${agent.error}`);
    for (const key of REQUIRED_KEYS) {
      assert.ok(agent.keys.includes(key), `${agent.relPath}: missing frontmatter "${key}"`);
    }
    assert.deepEqual(
      agent.keys.filter((k) => !REQUIRED_KEYS.includes(k)),
      [],
      `${agent.relPath}: unexpected frontmatter keys`
    );
  }
});

test("agent frontmatter name matches the file slug and uses kebab-case", () => {
  for (const agent of listAgents()) {
    assert.equal(agent.data.name, agent.id, `${agent.relPath}: name "${agent.data.name}" should equal file slug`);
    assert.match(agent.id, SLUG_PATTERN, `${agent.relPath}: slug is not kebab-case`);
  }
});

test("agent descriptions are specific sentences and categories are known", () => {
  for (const agent of listAgents()) {
    const description = String(agent.data.description ?? "");
    assert.ok(description.length >= 40, `${agent.relPath}: description is too short to be useful`);
    assert.ok(description.length <= 200, `${agent.relPath}: description is too long for catalog listings`);
    assert.ok(AGENT_CATEGORIES.has(agent.data.category), `${agent.relPath}: unknown category "${agent.data.category}"`);
  }
});

test("agent tags are non-empty, unique, and use tag-safe characters", () => {
  for (const agent of listAgents()) {
    const tags = agent.data.tags;
    assert.ok(Array.isArray(tags), `${agent.relPath}: tags must be a list`);
    assert.ok(tags.length >= 3, `${agent.relPath}: expected at least 3 tags`);
    assert.equal(new Set(tags).size, tags.length, `${agent.relPath}: duplicate tags`);
    for (const tag of tags) assert.match(tag, TAG_PATTERN, `${agent.relPath}: malformed tag "${tag}"`);
  }
});

test("agent ids are unique across agents/ and registry agent records", () => {
  const ids = listAgents().map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate agent files");
  const registryIds = loadRegistry().agents.map((a) => a.id);
  assert.equal(new Set(registryIds).size, registryIds.length, "duplicate agent ids in registry");
});

test("every agent starts with one H1 title and defines Core Rules and Review Checklist", () => {
  for (const agent of listAgents()) {
    const hs = headings(agent.body);
    const h1 = hs.filter((h) => h.level === 1);
    assert.equal(h1.length, 1, `${agent.relPath}: expected exactly one H1`);
    assert.equal(hs[0]?.level, 1, `${agent.relPath}: body should start with its H1 title`);
    const titles = hs.filter((h) => h.level === 2).map((h) => h.text);
    assert.ok(titles.includes("Core Rules"), `${agent.relPath}: missing ## Core Rules`);
    assert.ok(titles.includes("Review Checklist"), `${agent.relPath}: missing ## Review Checklist`);
  }
});

test("agent Core Rules and Review Checklist sections contain concrete list items", () => {
  for (const agent of listAgents()) {
    const rules = listItems(sectionLines(agent.body, "Core Rules"));
    const checklist = listItems(sectionLines(agent.body, "Review Checklist"));
    assert.ok(rules.length >= 3, `${agent.relPath}: Core Rules should list at least 3 rules`);
    assert.ok(checklist.length >= 3, `${agent.relPath}: Review Checklist should list at least 3 checks`);
  }
});

test("agent prompts are complete: role paragraph followed by substantial guidance", () => {
  for (const agent of listAgents()) {
    assert.ok(agent.body.length >= 600, agent.relPath + ": prompt body is too short (" + agent.body.length + " chars)");
    const lines = agent.body.split("\n");
    const h1 = lines.findIndex((l) => /^# /.test(l));
    const firstSection = lines.findIndex((l) => /^## /.test(l));
    const role = lines.slice(h1 + 1, firstSection).join(" ").trim();
    assert.ok(role.length >= 80, agent.relPath + ": role paragraph before the first section is too thin");
    assert.equal(lines[firstSection].trim(), "## Core Rules", agent.relPath + ": Core Rules should be the first section");
  }
});

test("agent H1 titles match the registry display names", () => {
  const names = new Map(loadRegistry().agents.map((a) => [a.id, a.name]));
  for (const agent of listAgents()) {
    const h1 = headings(agent.body).find((h) => h.level === 1);
    assert.equal(h1?.text, names.get(agent.id), agent.relPath + ": H1 should match registry name");
  }
});

test("agent markdown has no trailing whitespace or tab indentation", () => {
  for (const agent of listAgents()) {
    const lines = agent.raw.split("\n");
    lines.forEach((line, i) => {
      assert.doesNotMatch(line, / +$/, agent.relPath + ":" + (i + 1) + ": trailing whitespace");
      assert.doesNotMatch(line, /\t/, agent.relPath + ":" + (i + 1) + ": tab character");
    });
  }
});

test("registry agent records match agent frontmatter and file paths", () => {
  const agents = new Map(listAgents().map((a) => [a.id, a]));
  const records = loadRegistry().agents;
  assert.equal(records.length, agents.size, "registry agent count differs from agents/ on disk");
  for (const rec of records) {
    const agent = agents.get(rec.id);
    assert.ok(agent, `registry agent not on disk: ${rec.id}`);
    assert.equal(rec.path, agent.relPath, `${rec.id}: registry path mismatch`);
    assert.equal(rec.category, agent.data.category, `${rec.id}: registry category mismatch`);
    assert.deepEqual(rec.tags, agent.data.tags, `${rec.id}: registry tags differ from frontmatter`);
    assert.equal(rec.summary, agent.data.description, `${rec.id}: registry summary differs from description`);
    assert.ok(rec.name && rec.name !== rec.id, `${rec.id}: registry display name should be human readable`);
  }
});

test("cross-referenced agent and skill files resolve on disk", () => {
  const entries = [...listAgents(), ...listSkills()];
  let refs = 0;
  for (const entry of entries) {
    for (const ref of markdownReferences(entry.body)) {
      refs++;
      const target = ref.startsWith("skills/") && !ref.endsWith("SKILL.md") ? `${ref}/SKILL.md` : ref;
      assert.ok(exists(target), `${entry.relPath}: broken reference ${ref}`);
    }
  }
});

test("paired agent references point at real specialist agents", () => {
  const agentIds = new Set(listAgents().map((a) => a.id));
  for (const skill of listSkills()) {
    const paired = sectionLines(skill.body, "Paired Agent");
    if (!paired) continue;
    const match = /agents\/([a-z0-9-]+)\.md/.exec(paired.join("\n"));
    assert.ok(match, `${skill.relPath}: Paired Agent section should link agents/<id>.md`);
    assert.ok(agentIds.has(match[1]), `${skill.relPath}: paired agent ${match[1]} does not exist`);
  }
});

test("each agent includes its specialist review section", () => {
  const expected = {
    "token-architect": "Output Format",
    "component-api-reviewer": "React 19 Review Matrix",
    "a11y-auditor": "WCAG 2.2 Specific Checks",
    "motion-choreographer": "Spring Guardrails",
    "ui-craft-critic": "High-Signal Anti-Patterns to Flag",
    "css-architecture-lead": "Standard Layer Order",
    "perf-budget-guardian": "Hard Budget Thresholds",
    "design-to-code-bridge": "Parity Sign-Off Checklist",
    "codemod-migration-engineer": "Safety Rules",
    "storybook-docs-editor": "Play-Function Coverage"
  };
  const agents = new Map(listAgents().map((a) => [a.id, a]));
  assert.equal(agents.size, 10, "expected 10 specialist agents");
  for (const [id, section] of Object.entries(expected)) {
    const agent = agents.get(id);
    const lines = sectionLines(agent.body, section);
    assert.ok(lines, agent.relPath + ": missing specialist section ## " + section);
    assert.ok(lines.join("\n").trim().length >= 80, agent.relPath + ": ## " + section + " is too thin");
  }
});
