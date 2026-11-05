import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as catalogModule from "../mcp-server/src/catalog.ts";

const { parseFrontmatter, loadCatalog, filterEntries, getEntryById, searchCatalog, validateRegistry } = catalogModule;
import { repoRoot } from "./helpers/markdown.mjs";

const fixture = (name) => fs.readFileSync(path.join(repoRoot, "test/fixtures/frontmatter", name), "utf8");

test("parseFrontmatter reads scalars and single-line tag lists", () => {
  const { data, body } = parseFrontmatter(fixture("valid-agent.md"));
  assert.equal(data.name, "sample-agent");
  assert.equal(data.category, "systems");
  assert.deepEqual(data.tags, ["tokens", "quoted-tag", "wcag-2.2"]);
  assert.match(body, /^# Sample Agent/);
});

test("parseFrontmatter returns an empty tag list for tags: []", () => {
  const { data } = parseFrontmatter(fixture("empty-tags.md"));
  assert.deepEqual(data.tags, []);
});

