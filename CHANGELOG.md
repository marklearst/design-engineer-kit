# Changelog

## 2.0.0 — 2026-12-27
- **Upgraded MCP Server (v2.0.0):**
  - Added 5 real-time Design Engineering tools alongside all 6 existing catalog tools: `audit_motion_physics`, `audit_color_and_contrast` (WCAG 2.1/2.2 + APCA-W3 `Lc` + OKLCH + surface elevation), `audit_visual_craft` (concentric radii, spacing rhythm, touch targets, prose measure, `tabular-nums`, and anti-slop heuristics), `recommend_interaction_spec` (9 UI patterns), and `get_reference`.
  - Added `design-engineer://references/<slug>` and `design-engineer://evals/summary` MCP resources.
  - Added MCP `prompts/list` and `prompts/get` capabilities with 4 workflows: `critique-ui`, `motion-spec`, `anti-slop-refactor`, and `a11y-audit`.
- **Two-Tier AI Evals Suite (`evals/`):**
  - Added 20 deterministic eval cases across 5 categories (`motion-physics`, `optical-craft`, `anti-slop`, `a11y-contrast`, `interaction-specs`) wired to `npm run eval` with a 100% pass gate and reproducible JSON reporting.
  - Added structured 0–3 LLM-as-judge rubric (`evals/rubrics/judge-rubric.json`) and optional live runner (`evals/graders/llm-judge.ts`) with clean offline fallback.
- **Canonical Reference Library (`references/`):**
  - Added 5 technical guides covering motion choreography, optical craft, anti-slop heuristics, accessibility & APCA contrast, and MCP/evals architecture.
- **Tests & CI:**
  - Expanded `node:test` suite with `analyzers.test.mjs` and `mcp-v2.test.mjs`, and added `npm run eval` to GitHub Actions CI.

## 1.0.0 — 2026-12-23
- Initial public-ready release of Design Engineer Kit.
- Added 10 specialist Design Engineer & Design Systems review agents in `agents/`.
- Added 30 focused skills across 5 categories in `skills/`.
- Added `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, and `catalog/registry.json`.
- Added zero-dependency TypeScript MCP server with stdio framing (`Content-Length` and NDJSON), 6 tools, `resources/list` & `resources/read`, CLI validator (`--check`, `--json`, `--list`, `--search`), and `node:test` suite.
- Added GitHub Actions CI workflow and DTCG/MCP example fixtures.
- Added agent, skill-category, MCP protocol, plugin manifest, and example fixture test suites under test/, plus authoring and architecture guides under docs/.
