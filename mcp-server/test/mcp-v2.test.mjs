import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { loadCatalog, resolveRepoRoot } from "../src/catalog.ts";
import { handleRequest } from "../src/server.ts";
import { loadReferences } from "../src/references.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = resolveRepoRoot(here);

test("MCP initialize advertises tools, resources, and prompts capabilities (v2.0.0)", () => {
  const catalog = loadCatalog(repoRoot);
  const res = handleRequest(catalog, { jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.equal(res?.result.serverInfo.version, "2.0.0");
  assert.ok(res?.result.capabilities.tools);
  assert.ok(res?.result.capabilities.resources);
  assert.ok(res?.result.capabilities.prompts);
});

test("MCP tools/list exposes all 11 backward-compatible + v2 design-engineering tools", () => {
  const catalog = loadCatalog(repoRoot);
  const res = handleRequest(catalog, { jsonrpc: "2.0", id: 2, method: "tools/list" });
  const names = res?.result.tools.map((t) => t.name);
  assert.equal(names.length, 11);
  for (const required of [
    "list_agents",
    "get_agent",
    "list_skills",
    "get_skill",
    "search_toolkit",
    "validate_registry",
    "audit_motion_physics",
    "audit_color_and_contrast",
    "audit_visual_craft",
    "recommend_interaction_spec",
    "get_reference"
  ]) {
    assert.ok(names.includes(required), `Missing MCP tool: ${required}`);
  }
});

test("MCP resources expose all 5 canonical references and evals/summary", () => {
  const catalog = loadCatalog(repoRoot);
  const refs = loadReferences(repoRoot);
  assert.equal(refs.length, 5);
  for (const ref of refs) {
    assert.ok(ref.body.length >= 400, `Reference too short: ${ref.slug}`);
    assert.ok(ref.title.length >= 5);
  }

  const listRes = handleRequest(catalog, { jsonrpc: "2.0", id: 3, method: "resources/list" });
  const uris = listRes?.result.resources.map((r) => r.uri);
  assert.ok(uris.includes("design-engineer://references/motion-choreography"));
  assert.ok(uris.includes("design-engineer://references/optical-craft"));
  assert.ok(uris.includes("design-engineer://references/anti-slop-heuristics"));
  assert.ok(uris.includes("design-engineer://references/a11y-and-contrast"));
  assert.ok(uris.includes("design-engineer://references/mcp-and-evals-architecture"));
  assert.ok(uris.includes("design-engineer://evals/summary"));

  const readRef = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 4,
    method: "resources/read",
    params: { uri: "design-engineer://references/motion-choreography" }
  });
  assert.match(readRef?.result.contents[0].text, /Spring Physics/);

  const readEval = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 5,
    method: "resources/read",
    params: { uri: "design-engineer://evals/summary" }
  });
  const evalJson = JSON.parse(readEval?.result.contents[0].text);
  assert.equal(evalJson.ok, true);
  assert.equal(evalJson.passRate, 100);
});

test("MCP prompts/list and prompts/get serve all 4 design-engineering workflows", () => {
  const catalog = loadCatalog(repoRoot);
  const listRes = handleRequest(catalog, { jsonrpc: "2.0", id: 6, method: "prompts/list" });
  const names = listRes?.result.prompts.map((p) => p.name);
  assert.deepEqual(names, ["critique-ui", "motion-spec", "anti-slop-refactor", "a11y-audit"]);

  for (const name of names) {
    const getRes = handleRequest(catalog, {
      jsonrpc: "2.0",
      id: 7,
      method: "prompts/get",
      params: { name, arguments: { snippet: "<button>Save</button>", pattern: "drawer" } }
    });
    assert.ok(getRes?.result.messages.length >= 1, `Prompt ${name} returned no messages`);
  }

  const badPrompt = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 8,
    method: "prompts/get",
    params: { name: "nonexistent-prompt" }
  });
  assert.equal(badPrompt?.error?.code, -32602);
});

test("get_reference MCP tool lists all references and fetches by slug", () => {
  const catalog = loadCatalog(repoRoot);
  const listCall = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 9,
    method: "tools/call",
    params: { name: "get_reference", arguments: {} }
  });
  const listPayload = JSON.parse(listCall?.result.content[0].text);
  assert.equal(listPayload.count, 5);

  const fetchCall = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 10,
    method: "tools/call",
    params: { name: "get_reference", arguments: { slug: "optical-craft" } }
  });
  const docPayload = JSON.parse(fetchCall?.result.content[0].text);
  assert.equal(docPayload.slug, "optical-craft");
  assert.match(docPayload.body, /Concentric Border Radii/);
});

test("evals/run.ts --json --no-write exits 0 with 100% deterministic pass rate", () => {
  const out = execFileSync(process.execPath, [path.join(repoRoot, "evals/run.ts"), "--json", "--no-write"], {
    encoding: "utf8"
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.totalCases, 20);
  assert.equal(parsed.passedCases, 20);
  assert.equal(parsed.passRate, 100);
  assert.equal(parsed.categories.length, 5);
});
