# Changelog

## 1.0.0 — 2026-12-23
- Initial public-ready release of Design Engineer Kit.
- Added 10 specialist Design Engineer & Design Systems review agents in `agents/`.
- Added 30 focused skills across 5 categories in `skills/`.
- Added `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, and `catalog/registry.json`.
- Added zero-dependency TypeScript MCP server with stdio framing (`Content-Length` and NDJSON), 6 tools, `resources/list` & `resources/read`, CLI validator (`--check`, `--json`, `--list`, `--search`), and `node:test` suite.
- Added GitHub Actions CI workflow and DTCG/MCP example fixtures.
- Added agent, skill-category, MCP protocol, plugin manifest, and example fixture test suites under test/, plus authoring and architecture guides under docs/.
