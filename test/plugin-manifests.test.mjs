import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readJson, loadRegistry, listAgents, listSkills, exists, repoRoot } from "./helpers/markdown.mjs";

const plugin = readJson(".claude-plugin/plugin.json");
const marketplace = readJson(".claude-plugin/marketplace.json");
const rootPkg = readJson("package.json");
const mcpPkg = readJson("mcp-server/package.json");

test("plugin.json and marketplace.json declare the same plugin name and version", () => {
  assert.equal(marketplace.plugins.length, 1);
  const entry = marketplace.plugins[0];
  assert.equal(entry.name, plugin.name);
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
  assert.equal(marketplace.metadata.version, plugin.version);
});

test("root and MCP server package versions match each other", () => {
  assert.equal(rootPkg.version, mcpPkg.version);
  assert.equal(loadRegistry().version, plugin.version);
});

test("plugin and marketplace metadata name Mark Learst and use the MIT license", () => {
  assert.equal(plugin.author.name, "Mark Learst");
  assert.equal(plugin.author.url, "https://marklearst.com");
  assert.equal(plugin.license, "MIT");
  assert.equal(marketplace.owner.name, "Mark Learst");
  assert.equal(marketplace.plugins[0].source, "./");
  assert.ok(exists("LICENSE"));
});

test("plugin.json lists every agent file exactly once and each path exists", () => {
  const listed = plugin.agents;
  assert.equal(new Set(listed).size, listed.length, "duplicate agent paths in plugin.json");
  for (const rel of listed) {
    assert.match(rel, /^\.\/agents\/[a-z0-9-]+\.md$/);
    assert.ok(exists(rel.slice(2)), `plugin.json references missing ${rel}`);
  }
  const onDisk = listAgents().map((a) => `./${a.relPath}`).sort();
  assert.deepEqual([...listed].sort(), onDisk);
});

test("plugin.json lists every skill directory exactly once and each contains SKILL.md", () => {
  const listed = plugin.skills;
  assert.equal(new Set(listed).size, listed.length, "duplicate skill paths in plugin.json");
  for (const rel of listed) {
    assert.match(rel, /^\.\/skills\/[a-z0-9-]+$/);
    assert.ok(exists(`${rel.slice(2)}/SKILL.md`), `plugin.json references missing ${rel}/SKILL.md`);
  }
  const onDisk = listSkills().map((s) => `./skills/${s.id}`).sort();
  assert.deepEqual([...listed].sort(), onDisk);
});

