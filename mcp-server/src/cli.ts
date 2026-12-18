#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, resolveRepoRoot, searchCatalog, validateRegistry } from "./catalog.ts";
import { encodeFrame, extractFrames, handleRequest, type JsonRpcRequest } from "./server.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = resolveRepoRoot(__dirname);
const args = process.argv.slice(2);

if (args.includes("--check")) {
  const report = validateRegistry(rootDir);
  if (args.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.ok ? 0 : 1);
  }
  if (report.ok) {
    console.log(`OK: ${report.agentCount} agents and ${report.skillCount} skills validated with 0 errors.`);
    process.exit(0);
  } else {
    console.error(`Registry validation failed (${report.errors.length} error(s)):`);
    for (const err of report.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
}

if (args.includes("--list")) {
  const catalog = loadCatalog(rootDir);
  console.log(`Agents (${catalog.agents.length}):`);
  for (const a of catalog.agents) console.log(`  - ${a.id} [${a.category}]`);
  console.log(`Skills (${catalog.skills.length}):`);
  for (const s of catalog.skills) console.log(`  - ${s.id} [${s.category}]`);
  process.exit(0);
}

const searchIdx = args.indexOf("--search");
if (searchIdx !== -1) {
  const query = args.slice(searchIdx + 1).join(" ").trim();
  const catalog = loadCatalog(rootDir);
  const hits = searchCatalog(catalog, query, { limit: 10 });
  for (const { entry, score } of hits) {
    console.log(`[${entry.kind}] ${entry.id} (score ${score}) — ${entry.description}`);
  }
  process.exit(0);
}

const catalog = loadCatalog(rootDir);
let buffer = "";

process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => {
  buffer += chunk;
  const { frames, rest } = extractFrames(buffer);
  buffer = rest;
  for (const frame of frames) {
    try {
      const req = JSON.parse(frame.payload) as JsonRpcRequest;
      const res = handleRequest(catalog, req);
      if (res) process.stdout.write(encodeFrame(res, frame.framing));
    } catch {
      const errRes = { jsonrpc: "2.0" as const, id: null, error: { code: -32700, message: "Parse error" } };
      process.stdout.write(encodeFrame(errRes, frame.framing));
    }
  }
});
