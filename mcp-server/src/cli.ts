#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, resolveRepoRoot, validateRegistry } from "./catalog.ts";
import { handleRequest, type JsonRpcRequest } from "./server.ts";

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
  const lines = buffer.split("\n");
  buffer = lines.pop() ?? "";
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const req = JSON.parse(trimmed) as JsonRpcRequest;
      const res = handleRequest(catalog, req);
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
    }
  }
});
