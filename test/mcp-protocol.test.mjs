import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { loadCatalog, searchCatalog } from "../mcp-server/src/catalog.ts";
import * as serverModule from "../mcp-server/src/server.ts";

const { handleRequest, extractFrames, encodeFrame } = serverModule;
import { repoRoot } from "./helpers/markdown.mjs";

const catalog = loadCatalog(repoRoot);
const cli = path.join(repoRoot, "mcp-server/src/cli.ts");

function call(id, name, args = {}) {
  return handleRequest(catalog, { jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } });
}

function toolJson(res) {
  assert.equal(res.result.isError, undefined, "tool call unexpectedly failed");
  return JSON.parse(res.result.content[0].text);
}

function runCli(args, input) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", input });
}

test("unknown JSON-RPC methods return -32601 with the request id", () => {
  const res = handleRequest(catalog, { jsonrpc: "2.0", id: 41, method: "tools/unknown" });
  assert.equal(res.id, 41);
  assert.equal(res.error.code, -32601);
  assert.match(res.error.message, /Unknown method: tools\/unknown/);
  assert.equal(res.result, undefined);
});

test("notifications (requests without an id) produce no response", () => {
  assert.equal(handleRequest(catalog, { jsonrpc: "2.0", method: "notifications/initialized" }), null);
});

test("ping returns an empty result object", () => {
  const res = handleRequest(catalog, { jsonrpc: "2.0", id: "ping-1", method: "ping" });
  assert.equal(res.id, "ping-1");
  assert.deepEqual(res.result, {});
});

test("calling an unknown tool returns -32602 invalid params", () => {
  const res = call(42, "delete_everything");
  assert.equal(res.error.code, -32602);
  assert.match(res.error.message, /Unknown tool: delete_everything/);
});

test("tools/call without a tool name returns -32602", () => {
  const res = handleRequest(catalog, { jsonrpc: "2.0", id: 43, method: "tools/call", params: {} });
  assert.equal(res.error.code, -32602);
});

test("list_skills and list_agents filter by category case-insensitively", () => {
  const exact = toolJson(call(70, "list_skills", { category: "motion-and-interaction" }));
  const upper = toolJson(call(71, "list_skills", { category: "MOTION-AND-INTERACTION" }));
  const padded = toolJson(call(72, "list_skills", { category: "  motion-and-interaction " }));
  assert.equal(exact.count, 6);
  assert.deepEqual(upper.skills.map((s) => s.id), exact.skills.map((s) => s.id));
  assert.deepEqual(padded.skills.map((s) => s.id), exact.skills.map((s) => s.id));
  assert.ok(exact.skills.every((s) => s.category === "motion-and-interaction"));

  const agents = toolJson(call(73, "list_agents", { category: "Systems" }));
  assert.equal(agents.count, 3);
  assert.ok(agents.agents.every((a) => a.category === "systems"));
});

test("category and tag filters combine, and unknown categories return an empty list", () => {
  const tagged = toolJson(call(74, "list_skills", { category: "accessibility-and-craft", tag: "WCAG-2.2" }));
  assert.ok(tagged.count >= 1);
  assert.ok(tagged.skills.every((s) => s.category === "accessibility-and-craft" && s.tags.includes("wcag-2.2")));

  const none = toolJson(call(75, "list_skills", { category: "not-a-category" }));
  assert.equal(none.count, 0);
  assert.deepEqual(none.skills, []);
});

test("get_agent and get_skill report missing ids as tool errors, not protocol errors", () => {
  const agent = call(76, "get_agent", { id: "nobody" });
  assert.equal(agent.error, undefined);
  assert.equal(agent.result.isError, true);
  assert.match(agent.result.content[0].text, /Agent not found: nobody/);

  const skill = call(77, "get_skill", { id: "TOKEN-ARCHITECT" });
  assert.equal(skill.result.isError, true, "skill lookup should not resolve an agent id");

  const found = toolJson(call(78, "get_skill", { id: "DTCG-Token-Layering" }));
  assert.equal(found.id, "dtcg-token-layering");
});

test("search_toolkit treats empty and whitespace-only queries as a tool error", () => {
  for (const query of ["", "   ", "\t\n"]) {
    const res = call(60, "search_toolkit", { query });
    assert.equal(res.result.isError, true, `query ${JSON.stringify(query)} should be rejected`);
    assert.match(res.result.content[0].text, /Missing required query parameter/);
  }
  const missing = call(61, "search_toolkit", {});
  assert.equal(missing.result.isError, true);
});

test("search is case-insensitive across ids, tags, and descriptions", () => {
  const lower = searchCatalog(catalog, "wcag").map((h) => [h.entry.id, h.score]);
  const upper = searchCatalog(catalog, "WCAG").map((h) => [h.entry.id, h.score]);
  const mixed = searchCatalog(catalog, "WcAg").map((h) => [h.entry.id, h.score]);
  assert.ok(lower.length > 0);
  assert.deepEqual(upper, lower);
  assert.deepEqual(mixed, lower);

  const toolLower = toolJson(call(62, "search_toolkit", { query: "spring physics" }));
  const toolUpper = toolJson(call(63, "search_toolkit", { query: "SPRING PHYSICS" }));
  assert.deepEqual(toolUpper.hits.map((h) => h.id), toolLower.hits.map((h) => h.id));
  assert.equal(toolLower.hits[0].id, "spring-physics-calibration");
});

test("search respects kind filters and result limits", () => {
  const skillsOnly = toolJson(call(64, "search_toolkit", { query: "motion", kind: "skill", limit: 50 }));
  assert.ok(skillsOnly.hits.length > 0);
  assert.ok(skillsOnly.hits.every((h) => h.kind === "skill"));

  const limited = toolJson(call(65, "search_toolkit", { query: "motion", limit: 2 }));
  assert.equal(limited.hits.length, 2);
  assert.equal(limited.count, 2);

  const scores = limited.hits.map((h) => h.score);
  assert.ok(scores[0] >= scores[1], "hits should be sorted by descending score");
});

test("search returns zero hits for terms that match nothing", () => {
  const res = toolJson(call(66, "search_toolkit", { query: "zzqxv-no-such-term" }));
  assert.equal(res.count, 0);
  assert.deepEqual(res.hits, []);
});

test("stdio server answers NDJSON and Content-Length requests with matching framing", () => {
  const ndjson = runCli([], '{"jsonrpc":"2.0","id":80,"method":"tools/list"}\n');
  assert.equal(ndjson.status, 0);
  const ndLines = ndjson.stdout.trim().split("\n");
  assert.equal(ndLines.length, 1);
  assert.equal(JSON.parse(ndLines[0]).result.tools.length, 11);

  const payload = JSON.stringify({ jsonrpc: "2.0", id: 81, method: "initialize" });
  const framed = `Content-Length: ${Buffer.byteLength(payload)}\r\n\r\n${payload}`;
  const cl = runCli([], framed);
  assert.equal(cl.status, 0);
  assert.match(cl.stdout, /^Content-Length: \d+\r\n\r\n/);
  const parsed = extractFrames(cl.stdout);
  assert.equal(parsed.frames[0].framing, "content-length");
  assert.equal(JSON.parse(parsed.frames[0].payload).result.serverInfo.name, "design-engineer-kit");
});

test("stdio server returns -32700 parse errors for malformed JSON", () => {
  const res = runCli([], "not json\n");
  const parsed = JSON.parse(res.stdout.trim());
  assert.equal(parsed.error.code, -32700);
  assert.equal(parsed.id, null);
});

test("extractFrames keeps partial frames in rest until the full payload arrives", () => {
  const msg = { jsonrpc: "2.0", id: 90, result: { ok: true } };
  const framed = encodeFrame(msg, "content-length");
  const partial = extractFrames(framed.slice(0, framed.length - 5));
  assert.equal(partial.frames.length, 0);
  assert.equal(partial.rest, framed.slice(0, framed.length - 5));

  const two = extractFrames(encodeFrame(msg, "ndjson") + '{"jsonrpc":"2.0","id":91');
  assert.equal(two.frames.length, 1);
  assert.equal(two.rest, '{"jsonrpc":"2.0","id":91');
});

test("CLI --list and --search expose every agent and skill", () => {
  const list = runCli(["--list"]);
  assert.equal(list.status, 0);
  const agentLines = list.stdout.split("\n").filter((l) => /^\s+- /.test(l));
  assert.equal(agentLines.length, 40);

  const search = runCli(["--search", "SPRING"]);
  assert.equal(search.status, 0);
  assert.match(search.stdout.split("\n")[0], /^\[skill\] spring-physics-calibration/);

  const empty = runCli(["--search", ""]);
  assert.equal(empty.status, 0);
  assert.equal(empty.stdout.trim(), "");
});
test("resources/read rejects unknown resource URIs with -32602", () => {
  const unknownSkill = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 50,
    method: "resources/read",
    params: { uri: "dek://skills/does-not-exist" }
  });
  assert.equal(unknownSkill.error.code, -32602);
  assert.match(unknownSkill.error.message, /Unknown skill resource/);

  const unknownAgent = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: 51,
    method: "resources/read",
    params: { uri: "dek://agents/does-not-exist" }
  });
  assert.equal(unknownAgent.error.code, -32602);
  assert.match(unknownAgent.error.message, /Unknown agent resource/);
});

test("resources/read rejects malformed, foreign, and missing URIs with -32602", () => {
  for (const params of [{ uri: "file:///etc/passwd" }, { uri: "dek://skills/" }, { uri: "dek://tokens/x" }, {}]) {
    const res = handleRequest(catalog, { jsonrpc: "2.0", id: 52, method: "resources/read", params });
    assert.equal(res.error?.code, -32602, `expected -32602 for ${JSON.stringify(params)}`);
  }
});

test("resources/read returns markdown for every listed resource", () => {
  const all = handleRequest(catalog, { jsonrpc: "2.0", id: 53, method: "resources/list" }).result.resources;
  const list = all.filter((resource) => resource.uri.startsWith("dek://"));
  assert.equal(list.length, 40);
  for (const resource of list) {
    assert.match(resource.uri, /^dek:\/\/(agents|skills)\/[a-z0-9-]+$/);
    assert.equal(resource.mimeType, "text/markdown");
    const read = handleRequest(catalog, { jsonrpc: "2.0", id: 54, method: "resources/read", params: { uri: resource.uri } });
    assert.equal(read.result.contents[0].uri, resource.uri);
    assert.ok(read.result.contents[0].text.length > 100, `${resource.uri}: resource body too short`);
  }
});

test("CLI --check --json prints the validation report contract and exits 0", () => {
  const res = runCli(["--check", "--json"]);
  assert.equal(res.status, 0, res.stderr);
  const report = JSON.parse(res.stdout);
  assert.deepEqual(Object.keys(report).sort(), ["agentCount", "errors", "ok", "skillCount"]);
  assert.equal(report.ok, true);
  assert.equal(report.agentCount, 10);
  assert.equal(report.skillCount, 30);
  assert.deepEqual(report.errors, []);
  assert.equal(res.stderr, "");
});

