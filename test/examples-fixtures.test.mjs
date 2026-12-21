import test from "node:test";
import assert from "node:assert/strict";
import { readJson, readMarkdown, exists } from "./helpers/markdown.mjs";

const tokens = readJson("examples/tokens.sample.json");
const config = readJson("examples/mcp-config.json");

const DTCG_TYPES = new Set(["color", "dimension", "fontFamily", "fontWeight", "duration", "cubicBezier", "number", "shadow", "typography"]);

/** Walk a DTCG tree and yield [path, token] for every leaf that declares $value. */
function leaves(node, prefix = []) {
  const out = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (value && typeof value === "object" && "$value" in value) out.push([[...prefix, key], value]);
    else if (value && typeof value === "object") out.push(...leaves(value, [...prefix, key]));
  }
  return out;
}

function resolveType(node, parts) {
  let current = node;
  let inherited;
  for (const part of parts) {
    if (current && typeof current === "object" && current.$type) inherited = current.$type;
    current = current?.[part];
  }
  return current?.$type ?? inherited;
}

function lookup(node, parts) {
  return parts.reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), node);
}

test("DTCG sample fixture parses and separates primitive and semantic groups", () => {
  assert.equal(typeof tokens, "object");
  assert.ok(tokens.primitive, "fixture should define a primitive group");
  assert.ok(tokens.color, "fixture should define a semantic color group");
  assert.ok(leaves(tokens).length >= 6);
});

test("every primitive token declares a valid $type and a raw $value", () => {
  for (const [parts, token] of leaves(tokens.primitive)) {
    const type = token.$type ?? resolveType(tokens.primitive, parts);
    assert.ok(DTCG_TYPES.has(type), `primitive.${parts.join(".")}: invalid or missing $type`);
    assert.equal(typeof token.$value, "string");
    assert.doesNotMatch(token.$value, /^\{.+\}$/, `primitive.${parts.join(".")} should not alias another token`);
  }
});

test("primitive colors use OKLCH and dimensions carry units", () => {
  for (const [parts, token] of leaves(tokens.primitive)) {
    const type = token.$type ?? resolveType(tokens.primitive, parts);
    if (type === "color") assert.match(token.$value, /^oklch\(/, `primitive.${parts.join(".")} should use oklch()`);
    if (type === "dimension") assert.match(token.$value, /^-?\d+(\.\d+)?(px|rem|em)$/, `primitive.${parts.join(".")} needs a unit`);
  }
});

test("semantic color tokens alias primitives instead of repeating raw values", () => {
  const semantic = leaves(tokens.color);
  assert.ok(semantic.length >= 3);
  for (const [parts, token] of semantic) {
    assert.match(String(token.$value), /^\{primitive\.[a-z0-9.-]+\}$/, `color.${parts.join(".")} should alias a primitive`);
  }
});

test("every alias in the fixture resolves to a leaf with a compatible $type", () => {
  for (const [parts, token] of leaves(tokens)) {
    const m = /^\{(.+)\}$/.exec(String(token.$value));
    if (!m) continue;
    const targetParts = m[1].split(".");
    const target = lookup(tokens, targetParts);
    assert.ok(target && "$value" in target, `${parts.join(".")}: alias {${m[1]}} does not resolve to a token`);
    const sourceType = token.$type ?? resolveType(tokens, parts);
    const targetType = target.$type ?? resolveType(tokens, targetParts);
    assert.equal(sourceType, targetType, `${parts.join(".")}: alias type ${sourceType} differs from target ${targetType}`);
  }
});

test("sample MCP client config launches the kit server with node", () => {
  const server = config.mcpServers?.["design-engineer-kit"];
  assert.ok(server, "examples/mcp-config.json should configure design-engineer-kit");
  assert.equal(server.command, "node");
  assert.ok(Array.isArray(server.args));
  assert.equal(server.args.length, 1);
  assert.match(server.args[0], /mcp-server\/src\/cli\.ts$/);
  assert.ok(exists("mcp-server/src/cli.ts"));
});

test("MCP README documents the tools, resources, and CLI modes the server implements", () => {
  const readme = readMarkdown("mcp-server/README.md").raw;
  for (const tool of ["list_agents", "get_agent", "list_skills", "get_skill", "search_toolkit", "validate_registry"]) {
    assert.ok(readme.includes(`\`${tool}\``), `MCP README should document ${tool}`);
  }
  for (const flag of ["--check", "--check --json", "--list", "--search"]) {
    assert.ok(readme.includes(flag), `MCP README should document ${flag}`);
  }
  assert.match(readme, /resources\/list/);
  assert.match(readme, /resources\/read/);
});
