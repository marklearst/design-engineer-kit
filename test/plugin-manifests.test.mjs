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

test("marketplace agentCount and skillCount match the catalog", () => {
  const entry = marketplace.plugins[0];
  assert.equal(entry.agentCount, 10);
  assert.equal(entry.skillCount, 30);
  assert.equal(entry.agentCount, plugin.agents.length);
  assert.equal(entry.skillCount, plugin.skills.length);
});

test("plugin MCP server command points at the stdio CLI entrypoint", () => {
  const server = plugin.mcpServers["design-engineer-kit"];
  assert.ok(server, "plugin.json should register the design-engineer-kit MCP server");
  assert.equal(server.command, "node");
  assert.equal(server.args.length, 1);
  const target = server.args[0].replace(/^\.\//, "");
  assert.equal(target, "mcp-server/src/cli.ts");
  assert.ok(exists(target));
  const firstLine = fs.readFileSync(path.join(repoRoot, target), "utf8").split("\n")[0];
  assert.equal(firstLine, "#!/usr/bin/env node");
});

test("registry paths are repo-relative and resolve to the listed plugin entries", () => {
  const registry = loadRegistry();
  const pluginAgents = new Set(plugin.agents.map((p) => p.slice(2)));
  const pluginSkills = new Set(plugin.skills.map((p) => p.slice(2)));
  for (const rec of registry.agents) {
    assert.ok(!path.isAbsolute(rec.path));
    assert.ok(pluginAgents.has(rec.path), `registry agent ${rec.id} missing from plugin.json`);
  }
  for (const rec of registry.skills) {
    assert.ok(pluginSkills.has(path.dirname(rec.path)), `registry skill ${rec.id} missing from plugin.json`);
  }
});
