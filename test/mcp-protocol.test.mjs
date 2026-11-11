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

