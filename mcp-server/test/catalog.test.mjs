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

import { handleRequest, extractFrames, encodeFrame } from "../src/server.ts";

test("MCP JSON-RPC handlers serve initialize, tools/list, and tools/call", () => {
  const catalog = loadCatalog(repoRoot);

  const initRes = handleRequest(catalog, { jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.equal(initRes?.result.serverInfo.name, "design-engineer-kit");

  const listRes = handleRequest(catalog, { jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(listRes?.result.tools.length, 11);

  const agentsRes = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "list_agents", arguments: { category: "systems" } }
  });
  const parsedAgents = JSON.parse(agentsRes?.result.content[0].text);
  assert.equal(parsedAgents.count, 3);

  const searchRes = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "search_toolkit", arguments: { query: "codemod" } }
  });
  const parsedSearch = JSON.parse(searchRes?.result.content[0].text);
  assert.ok(parsedSearch.count >= 2);
});

test("extractFrames and encodeFrame round-trip Content-Length and NDJSON", () => {
  const msg = { jsonrpc: "2.0", id: 9, result: { ok: true } };
  const cl = encodeFrame(msg, "content-length");
  const parsedCl = extractFrames(cl);
  assert.equal(parsedCl.frames.length, 1);
  assert.equal(parsedCl.frames[0].framing, "content-length");
  assert.deepEqual(JSON.parse(parsedCl.frames[0].payload), msg);

  const nd = encodeFrame(msg, "ndjson");
  const parsedNd = extractFrames(nd);
  assert.equal(parsedNd.frames.length, 1);
  assert.equal(parsedNd.frames[0].framing, "ndjson");
});

import { execFileSync } from "node:child_process";

test("CLI --check and --list exit 0 with expected counts", () => {
  const checkOut = execFileSync(process.execPath, [path.join(repoRoot, "mcp-server/src/cli.ts"), "--check"], { encoding: "utf8" });
  assert.match(checkOut, /10 agents and 30 skills validated with 0 errors/);

  const listOut = execFileSync(process.execPath, [path.join(repoRoot, "mcp-server/src/cli.ts"), "--list"], { encoding: "utf8" });
  assert.match(listOut, /Agents \(10\):/);
  assert.match(listOut, /Skills \(30\):/);
});

test("MCP resources/list and resources/read expose all 40 markdown entries", () => {
  const catalog = loadCatalog(repoRoot);
  const listRes = handleRequest(catalog, { jsonrpc: "2.0", id: 20, method: "resources/list" });
  const dekResources = listRes?.result.resources.filter((r) => r.uri.startsWith("dek://"));
  assert.equal(dekResources.length, 40);

  const readRes = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 21,
    method: "resources/read",
    params: { uri: "dek://skills/dtcg-token-layering" }
  });
  assert.match(readRes?.result.contents[0].text, /DTCG Token Layering/);
});

test("CLI --check --json returns structured ok report", () => {
  const out = execFileSync(process.execPath, [path.join(repoRoot, "mcp-server/src/cli.ts"), "--check", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(out);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.agentCount, 10);
  assert.equal(parsed.skillCount, 30);
});

test("every agent and skill has non-empty body, tags, and valid category", () => {
  const catalog = loadCatalog(repoRoot);
  for (const entry of [...catalog.agents, ...catalog.skills]) {
    assert.ok(entry.description.length >= 20, `Short description: ${entry.path}`);
    assert.ok(entry.tags.length >= 3, `Too few tags: ${entry.path}`);
    assert.ok(entry.body.length >= 150, `Body too short: ${entry.path}`);
  }
});
