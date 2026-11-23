#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, resolveRepoRoot, validateRegistry } from "./catalog.ts";
import { encodeFrame, extractFrames, handleRequest, type JsonRpcRequest } from "./server.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = resolveRepoRoot(__dirname);
const args = process.argv.slice(2);

if (args.includes("--check")) {
  const report = validateRegistry(rootDir);
  if (report.ok) {
    console.log(`OK: ${report.agentCount} agents and ${report.skillCount} skills validated with 0 errors.`);
    process.exit(0);
  } else {
    console.error(`Registry validation failed (${report.errors.length} error(s)):`);
    for (const err of report.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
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
